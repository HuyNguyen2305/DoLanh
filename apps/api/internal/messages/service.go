package messages

import (
	"context"
	"errors"
	"slices"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/accounts"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/items"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/listings"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/notifications"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/database/db"
)

// Problems a caller can explain, besides those of the items module.
var (
	ErrNotAllowed = errors.New("this person cannot write about this listing")
	ErrClosed     = errors.New("the item was deleted, so the conversation is closed")
	ErrTooMany    = errors.New("too many messages, try again later")
)

const (
	maxLength       = 1000
	maxPerHour      = 100
	maxStartsPerDay = 30
)

// Conversation is what a buyer and a seller say about one listing, as one of them sees it.
type Conversation struct {
	ID          string    `json:"id" format:"uuid"`
	ListingID   string    `json:"listingId,omitempty" format:"uuid" doc:"Missing once the item was deleted, which closes the conversation"`
	Role        string    `json:"role" enum:"buyer,seller" doc:"What the signed-in user is"`
	ItemName    string    `json:"itemName"`
	OtherID     string    `json:"otherId" format:"uuid" doc:"For blocking them"`
	OtherName   string    `json:"otherName"`
	LastMessage string    `json:"lastMessage"`
	LastAt      time.Time `json:"lastAt"`
	Unread      bool      `json:"unread"`
}

// Message is one text in a conversation.
type Message struct {
	ID     string    `json:"id" format:"uuid"`
	Mine   bool      `json:"mine"`
	Body   string    `json:"body"`
	SentAt time.Time `json:"sentAt"`
}

// Service holds the rules for writing to each other.
type Service struct {
	pool     *pgxpool.Pool
	accounts *accounts.Service
	listings *listings.Service
	news     *notifications.Service
}

// NewService connects the rules to the database, the accounts, the listings and the news.
func NewService(pool *pgxpool.Pool, accounts *accounts.Service, listings *listings.Service, news *notifications.Service) *Service {
	return &Service{pool: pool, accounts: accounts, listings: listings, news: news}
}

// Start sends a buyer's message about a public listing and returns the id of the conversation.
func (s *Service) Start(ctx context.Context, buyer accounts.User, listingID, body string) (string, error) {
	if buyer.DisplayName == nil {
		return "", ErrNotAllowed
	}
	offer, err := s.listings.Offer(ctx, listingID)
	if err != nil {
		return "", err
	}
	if offer.SellerID == buyer.ID {
		return "", ErrNotAllowed
	}
	var ids [3]pgtype.UUID
	for i, id := range []string{listingID, offer.SellerID, buyer.ID} {
		if ids[i], err = toUUID(id); err != nil {
			return "", err
		}
	}
	n, err := db.New(s.pool).CountStartedLastDay(ctx, ids[2])
	if err != nil {
		return "", err
	}
	if n >= maxStartsPerDay {
		return "", ErrTooMany
	}
	return s.send(ctx, ids[2], body, func(q *db.Queries) (db.Conversation, error) {
		return q.StartConversation(ctx, db.StartConversationParams{
			ListingID: ids[0], SellerID: ids[1], BuyerID: ids[2], ItemName: offer.ItemName,
		})
	})
}

// Reply adds a message to a conversation the user is part of, whatever happened to the listing since.
func (s *Service) Reply(ctx context.Context, userID, id, body string) error {
	user, conversation, err := toUUIDs(userID, id)
	if err != nil {
		return err
	}
	_, err = s.send(ctx, user, body, func(q *db.Queries) (db.Conversation, error) {
		c, err := q.ContinueConversation(ctx, db.ContinueConversationParams{ID: conversation, UserID: user})
		if err == nil && !c.ListingID.Valid {
			err = ErrClosed
		}
		return c, notFound(err)
	})
	return err
}

// send saves the message and tells the other person, or does neither.
func (s *Service) send(ctx context.Context, sender pgtype.UUID, body string, open func(*db.Queries) (db.Conversation, error)) (string, error) {
	body, err := Clean("body", body, 1)
	if err != nil {
		return "", err
	}
	var c db.Conversation
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := db.New(tx)
		// shortcut: parallel messages can pass the limit by a few, lock the user if it must be exact.
		n, err := q.CountSentLastHour(ctx, sender)
		if err != nil {
			return err
		}
		if n >= maxPerHour {
			return ErrTooMany
		}
		if c, err = open(q); err != nil {
			return err
		}
		if err := s.accounts.CheckContact(ctx, tx, c.SellerID, c.BuyerID); err != nil {
			return err
		}
		if err := q.AddMessage(ctx, db.AddMessageParams{ConversationID: c.ID, SenderID: sender, Body: body}); err != nil {
			return err
		}
		to := c.SellerID
		if to == sender {
			to = c.BuyerID
		}
		return s.news.Add(ctx, tx, to, c.ListingID, notifications.MessageReceived, c.ItemName)
	})
	return c.ID.String(), err
}

// List returns the user's conversations, the latest first.
func (s *Service) List(ctx context.Context, userID string) ([]Conversation, error) {
	user, err := toUUID(userID)
	if err != nil {
		return nil, err
	}
	return s.list(ctx, user, pgtype.UUID{})
}

// CanWrite tells whether a conversation the user is part of can go on.
func (s *Service) CanWrite(ctx context.Context, userID string, c Conversation) (bool, error) {
	user, other, err := toUUIDs(userID, c.OtherID)
	if err != nil || c.ListingID == "" {
		return false, err
	}
	err = s.accounts.CheckContact(ctx, s.pool, user, other)
	if errors.Is(err, accounts.ErrBlocked) || errors.Is(err, accounts.ErrSuspended) {
		return false, nil
	}
	return err == nil, err
}

// Get returns a conversation the user is part of, with its latest messages in the order they were sent.
func (s *Service) Get(ctx context.Context, userID, id string) (Conversation, []Message, error) {
	user, conversation, err := toUUIDs(userID, id)
	if err != nil {
		return Conversation{}, nil, err
	}
	found, err := s.list(ctx, user, conversation)
	if err != nil {
		return Conversation{}, nil, err
	}
	if len(found) == 0 {
		return Conversation{}, nil, items.ErrNotFound
	}
	rows, err := db.New(s.pool).ListMessages(ctx, conversation)
	if err != nil {
		return Conversation{}, nil, err
	}
	slices.Reverse(rows)
	out := make([]Message, len(rows))
	for i, m := range rows {
		out[i] = Message{ID: m.ID.String(), Mine: m.SenderID == user, Body: m.Body, SentAt: m.SentAt}
	}
	return found[0], out, nil
}

// Read marks a conversation as seen up to one message. The news about it goes away
// once the user has seen everything about that listing.
func (s *Service) Read(ctx context.Context, userID, id, upTo string) error {
	user, conversation, err := toUUIDs(userID, id)
	if err != nil {
		return err
	}
	last, err := toUUID(upTo)
	if err != nil {
		return err
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := db.New(tx)
		listing, err := q.ReadConversation(ctx, db.ReadConversationParams{ID: conversation, UserID: user, UpTo: last})
		if err != nil {
			return notFound(err)
		}
		more, err := q.HasUnreadAbout(ctx, db.HasUnreadAboutParams{ListingID: listing, UserID: user})
		if err != nil || more {
			return err
		}
		return s.news.Clear(ctx, tx, user, listing, notifications.MessageReceived)
	})
}

func (s *Service) list(ctx context.Context, user, only pgtype.UUID) ([]Conversation, error) {
	rows, err := db.New(s.pool).ListConversations(ctx, db.ListConversationsParams{UserID: user, ID: only})
	if err != nil {
		return nil, err
	}
	others := make([]string, len(rows))
	for i, row := range rows {
		others[i] = row.Conversation.SellerID.String()
		if row.Conversation.SellerID == user {
			others[i] = row.Conversation.BuyerID.String()
		}
	}
	people, err := s.accounts.Contacts(ctx, others)
	if err != nil {
		return nil, err
	}
	out := make([]Conversation, len(rows))
	for i, row := range rows {
		c := row.Conversation
		out[i] = Conversation{
			ID: c.ID.String(), Role: "buyer", ItemName: c.ItemName,
			OtherID: others[i], OtherName: people[others[i]].Name,
			LastMessage: row.LastBody, LastAt: c.LastMessageAt, Unread: row.Unread,
		}
		if c.SellerID == user {
			out[i].Role = "seller"
		}
		if c.ListingID.Valid {
			out[i].ListingID = c.ListingID.String()
		}
	}
	return out, nil
}

// Said is one message as an admin sees it.
type Said struct {
	BySeller bool      `json:"bySeller"`
	Body     string    `json:"body"`
	SentAt   time.Time `json:"sentAt"`
}

// Until returns the seller in a conversation and what was said up to a moment. It is for the moderation module,
// which calls it only for a reported conversation.
func (s *Service) Until(ctx context.Context, id pgtype.UUID, moment time.Time) (sellerID string, said []Said, err error) {
	q := db.New(s.pool)
	c, err := q.GetConversation(ctx, id)
	if err != nil {
		return "", nil, notFound(err)
	}
	rows, err := q.ListMessagesUntil(ctx, db.ListMessagesUntilParams{ConversationID: id, SentAt: moment})
	slices.Reverse(rows)
	said = make([]Said, len(rows))
	for i, m := range rows {
		said[i] = Said{BySeller: m.SenderID == c.SellerID, Body: m.Body, SentAt: m.SentAt}
	}
	return c.SellerID.String(), said, err
}

// Clean trims a text of up to 1000 characters and drops characters that cannot be shown. Line breaks stay.
func Clean(field, body string, shortest int) (string, error) {
	body = strings.TrimSpace(strings.Map(func(r rune) rune {
		if r != '\n' && unicode.IsControl(r) || r == '\uFFFD' {
			return -1
		}
		return r
	}, body))
	if n := utf8.RuneCountInString(body); n < shortest || n > maxLength {
		return "", &items.FieldError{Field: field, Message: "must not be empty or longer than 1000 characters"}
	}
	return body, nil
}

func notFound(err error) error {
	if errors.Is(err, pgx.ErrNoRows) {
		return items.ErrNotFound
	}
	return err
}

func toUUID(s string) (id pgtype.UUID, err error) {
	err = id.Scan(s)
	return id, err
}

func toUUIDs(userID, id string) (user, other pgtype.UUID, err error) {
	if user, err = toUUID(userID); err == nil {
		other, err = toUUID(id)
	}
	return user, other, err
}
