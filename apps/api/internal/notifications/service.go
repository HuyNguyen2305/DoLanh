package notifications

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/accounts"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/database/db"
)

// Kind says what happened. The website turns it into a sentence.
type Kind string

// Everything a person can be told.
const (
	ListingApproved Kind = "listing_approved"
	ListingRejected Kind = "listing_rejected"
	ListingRemoved  Kind = "listing_removed"
	HoldRequested   Kind = "hold_requested"
	HoldAccepted    Kind = "hold_accepted"
	HoldDeclined    Kind = "hold_declined"
	HoldCancelled   Kind = "hold_cancelled"
	HoldConfirmed   Kind = "hold_confirmed"
	HoldCompleted   Kind = "hold_completed"
	MessageReceived Kind = "message_received"
)

// Notification is one piece of news.
type Notification struct {
	ID        string    `json:"id" format:"uuid"`
	Kind      string    `json:"kind" enum:"listing_approved,listing_rejected,listing_removed,hold_requested,hold_accepted,hold_declined,hold_cancelled,hold_confirmed,hold_completed,message_received"`
	ItemName  string    `json:"itemName"`
	CreatedAt time.Time `json:"createdAt"`
	Read      bool      `json:"read"`
}

// Service keeps the news.
type Service struct {
	pool     *pgxpool.Pool
	accounts *accounts.Service
}

// NewService connects the news to the database and the accounts.
func NewService(pool *pgxpool.Pool, accounts *accounts.Service) *Service {
	return &Service{pool: pool, accounts: accounts}
}

// Add tells a person something. It joins the transaction of what happened, so there is never one without the other.
func (s *Service) Add(ctx context.Context, tx pgx.Tx, userID, listingID pgtype.UUID, kind Kind, itemName string) error {
	return db.New(tx).AddNotification(ctx, db.AddNotificationParams{
		UserID: userID, ListingID: listingID, Kind: string(kind), ItemName: itemName,
	})
}

// Clear marks one kind of news about a listing as seen, because the person saw it elsewhere.
func (s *Service) Clear(ctx context.Context, tx pgx.Tx, userID, listingID pgtype.UUID, kind Kind) error {
	return db.New(tx).ClearNotification(ctx, db.ClearNotificationParams{
		UserID: userID, ListingID: listingID, Kind: string(kind),
	})
}

// List returns the latest news of a person, newest first.
func (s *Service) List(ctx context.Context, userID string) ([]Notification, error) {
	id, err := toUUID(userID)
	if err != nil {
		return nil, err
	}
	rows, err := db.New(s.pool).ListNotifications(ctx, id)
	out := make([]Notification, len(rows))
	for i, row := range rows {
		out[i] = Notification{
			ID: row.ID.String(), Kind: row.Kind, ItemName: row.ItemName, CreatedAt: row.CreatedAt, Read: row.ReadAt.Valid,
		}
	}
	return out, err
}

// Unread counts what a person has not seen.
func (s *Service) Unread(ctx context.Context, userID string) (int64, error) {
	id, err := toUUID(userID)
	if err != nil {
		return 0, err
	}
	return db.New(s.pool).CountUnread(ctx, id)
}

// Read marks everything up to one notification as seen. What came later stays unread.
func (s *Service) Read(ctx context.Context, userID, upTo string) error {
	user, err := toUUID(userID)
	if err != nil {
		return err
	}
	last, err := toUUID(upTo)
	if err != nil {
		return err
	}
	return db.New(s.pool).ReadNotifications(ctx, db.ReadNotificationsParams{UserID: user, UpTo: last})
}

func toUUID(s string) (id pgtype.UUID, err error) {
	err = id.Scan(s)
	return id, err
}
