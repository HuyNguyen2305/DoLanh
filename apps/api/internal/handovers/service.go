package handovers

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/accounts"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/items"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/listings"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/notifications"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/database/db"
)

// Problems a caller can explain, besides those of the listings module.
var (
	ErrNotAllowed  = errors.New("this person cannot do that")
	ErrAlreadyOpen = errors.New("this buyer already asked for the listing")
	ErrTooMany     = errors.New("too many open requests")
	ErrNotOpen     = errors.New("the hold is no longer in a state that allows this")
)

const (
	grace       = 24 * time.Hour // How long a hold lasts after the pickup time.
	maxRequests = 10

	requested = "requested"
	accepted  = "accepted"
	declined  = "declined"
	cancelled = "cancelled"
)

// Hold is a request to collect an item, as one of the two people sees it.
type Hold struct {
	ID        string    `json:"id" format:"uuid"`
	ListingID string    `json:"listingId" format:"uuid"`
	Role      string    `json:"role" enum:"buyer,seller" doc:"What the signed-in user is"`
	Status    string    `json:"status" enum:"requested,accepted,declined,cancelled,expired,completed"`
	ItemName  string    `json:"itemName"`
	Price     int64     `json:"price"`
	PickupAt  time.Time `json:"pickupAt"`
	ExpiresAt time.Time `json:"expiresAt"`
	OtherID   string    `json:"otherId" format:"uuid" doc:"For blocking them"`
	OtherName string    `json:"otherName"`
	// Shared only while the hold is accepted.
	OtherPhone     string  `json:"otherPhone,omitempty" doc:"Only while the hold is accepted"`
	Address        string  `json:"address,omitempty" doc:"Only while the hold is accepted"`
	Available      bool    `json:"available" doc:"For a request: the listing can be held now"`
	IConfirmed     bool    `json:"iConfirmed"`
	OtherConfirmed bool    `json:"otherConfirmed"`
	Papers         []Paper `json:"papers,omitempty" doc:"Only for the buyer, while the hold is accepted"`
}

// Paper is a receipt, policy or similar the buyer may compare with the real one.
type Paper struct {
	ID   string `json:"id" format:"uuid"`
	Kind string `json:"kind" enum:"receipt,warranty,insurance,manual,other"`
	Name string `json:"name"`
}

// Service holds the rules for holding and handing over.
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

// Request asks the seller to keep a listing for a pickup time.
func (s *Service) Request(ctx context.Context, buyer accounts.User, listingID string, pickupAt time.Time) (Hold, error) {
	if buyer.DisplayName == nil {
		return Hold{}, ErrNotAllowed
	}
	offer, err := s.listings.Offer(ctx, listingID)
	if err != nil {
		return Hold{}, err
	}
	if offer.SellerID == buyer.ID {
		return Hold{}, ErrNotAllowed
	}
	if offer.Held {
		return Hold{}, listings.ErrHeld
	}
	if err := checkPickup(pickupAt, offer.MustGoBy, time.Now()); err != nil {
		return Hold{}, err
	}
	ids, err := toUUIDs(buyer.ID, offer.SellerID)
	if err != nil {
		return Hold{}, err
	}
	if err := s.accounts.CheckContact(ctx, s.pool, ids[0], ids[1]); err != nil {
		return Hold{}, err
	}
	row, err := s.create(ctx, buyer.ID, listingID, offer, pickupAt)
	if err != nil {
		return Hold{}, err
	}
	out, err := s.view(ctx, buyer.ID, []db.Hold{row})
	if err != nil {
		return Hold{}, err
	}
	return out[0], nil
}

// List returns the user's holds as buyer and as seller, newest first.
func (s *Service) List(ctx context.Context, userID string) ([]Hold, error) {
	id, err := toUUID(userID)
	if err != nil {
		return nil, err
	}
	q := db.New(s.pool)
	if err := q.ExpireHolds(ctx, id); err != nil {
		return nil, err
	}
	rows, err := q.ListHolds(ctx, id)
	if err != nil {
		return nil, err
	}
	return s.view(ctx, userID, rows)
}

// Accept keeps the listing for this buyer and shares the address with them.
func (s *Service) Accept(ctx context.Context, sellerID, id, address string) error {
	if err := items.CleanText("address", &address, true); err != nil {
		return err
	}
	return s.change(ctx, sellerID, id, func(tx pgx.Tx, h db.Hold, isSeller bool) error {
		if !isSeller {
			return ErrNotAllowed
		}
		if h.Status != requested {
			return ErrNotOpen
		}
		// Again, because they may have fallen out since the request, and this shares an address.
		if err := s.accounts.CheckContact(ctx, tx, h.BuyerID, h.SellerID); err != nil {
			return err
		}
		until := h.PickupAt.Add(grace)
		if err := s.listings.Hold(ctx, tx, h.ListingID.String(), until); err != nil {
			return err
		}
		err := db.New(tx).AcceptHold(ctx, db.AcceptHoldParams{
			ID: h.ID, Address: pgtype.Text{String: address, Valid: true}, ExpiresAt: until,
		})
		if err != nil {
			return err
		}
		return s.tellOther(ctx, tx, h, isSeller, notifications.HoldAccepted)
	})
}

// Decline refuses a request.
func (s *Service) Decline(ctx context.Context, sellerID, id string) error {
	return s.change(ctx, sellerID, id, func(tx pgx.Tx, h db.Hold, isSeller bool) error {
		if !isSeller {
			return ErrNotAllowed
		}
		if h.Status != requested {
			return ErrNotOpen
		}
		if err := db.New(tx).EndHold(ctx, db.EndHoldParams{ID: h.ID, Status: declined}); err != nil {
			return err
		}
		return s.tellOther(ctx, tx, h, isSeller, notifications.HoldDeclined)
	})
}

// Cancel ends a request by its buyer, or an accepted hold by either side. The listing is free again.
// Once the other side says that the item changed hands, only an admin can end it.
func (s *Service) Cancel(ctx context.Context, userID, id string) error {
	return s.change(ctx, userID, id, func(tx pgx.Tx, h db.Hold, isSeller bool) error {
		switch {
		case h.Status == requested && isSeller:
			return ErrNotAllowed // A seller declines instead.
		case h.Status == accepted:
			if isSeller && h.BuyerConfirmedAt.Valid || !isSeller && h.SellerConfirmedAt.Valid {
				return ErrNotOpen
			}
			if err := s.free(ctx, tx, h); err != nil {
				return err
			}
		case h.Status != requested:
			return ErrNotOpen
		}
		if err := db.New(tx).EndHold(ctx, db.EndHoldParams{ID: h.ID, Status: cancelled}); err != nil {
			return err
		}
		return s.tellOther(ctx, tx, h, isSeller, notifications.HoldCancelled)
	})
}

// Confirm says that the handover happened. When both sides have said so, the item is the buyer's.
func (s *Service) Confirm(ctx context.Context, userID, id string) error {
	return s.change(ctx, userID, id, func(tx pgx.Tx, h db.Hold, isSeller bool) error {
		if h.Status != accepted {
			return ErrNotOpen
		}
		q := db.New(tx)
		if err := q.ConfirmHold(ctx, db.ConfirmHoldParams{ID: h.ID, BySeller: isSeller}); err != nil {
			return err
		}
		mine, other := h.BuyerConfirmedAt, h.SellerConfirmedAt
		if isSeller {
			mine, other = other, mine
		}
		if !other.Valid {
			if !mine.Valid {
				if err := s.tellOther(ctx, tx, h, isSeller, notifications.HoldConfirmed); err != nil {
					return err
				}
			}
			// The clock stops, or the item would go back on sale after it was collected.
			return s.listings.ChangeHold(ctx, tx, h.ListingID.String(), time.Now().AddDate(100, 0, 0))
		}
		if err := s.tellOther(ctx, tx, h, isSeller, notifications.HoldCompleted); err != nil {
			return err
		}
		return s.complete(ctx, tx, h)
	})
}

// ReadPaper returns a paper of the item to the buyer whose hold is accepted, and to nobody else.
func (s *Service) ReadPaper(ctx context.Context, buyerID, id, fileID string) (items.File, []byte, error) {
	buyer, err := toUUID(buyerID)
	if err != nil {
		return items.File{}, nil, err
	}
	hold, err := toUUID(id)
	if err != nil {
		return items.File{}, nil, err
	}
	q := db.New(s.pool)
	if err := q.ExpireHolds(ctx, buyer); err != nil {
		return items.File{}, nil, err
	}
	listing, err := q.GetAcceptedListing(ctx, db.GetAcceptedListingParams{ID: hold, BuyerID: buyer})
	if errors.Is(err, pgx.ErrNoRows) {
		return items.File{}, nil, items.ErrNotFound
	}
	if err != nil {
		return items.File{}, nil, err
	}
	return s.listings.ReadPaper(ctx, listing.String(), fileID)
}

// tellOther tells the seller what the buyer did, or the other way round.
func (s *Service) tellOther(ctx context.Context, tx pgx.Tx, h db.Hold, bySeller bool, kind notifications.Kind) error {
	to := h.SellerID
	if bySeller {
		to = h.BuyerID
	}
	return s.news.Add(ctx, tx, to, h.ListingID, kind, h.ItemName)
}

// change runs f on a hold that nobody else can change meanwhile.
func (s *Service) change(ctx context.Context, userID, id string, f func(tx pgx.Tx, h db.Hold, isSeller bool) error) error {
	user, err := toUUID(userID)
	if err != nil {
		return err
	}
	hold, err := toUUID(id)
	if err != nil {
		return err
	}
	// On its own, so that a hold found to be over stays over when f refuses.
	if err := db.New(s.pool).ExpireHolds(ctx, user); err != nil {
		return err
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		h, err := db.New(tx).LockHold(ctx, db.LockHoldParams{ID: hold, UserID: user})
		if errors.Is(err, pgx.ErrNoRows) {
			return items.ErrNotFound
		}
		if err != nil {
			return err
		}
		return f(tx, h, h.SellerID == user)
	})
}

func (s *Service) create(ctx context.Context, buyerID, listingID string, offer listings.Offer, pickupAt time.Time) (row db.Hold, err error) {
	var ids [3]pgtype.UUID
	for i, id := range []string{buyerID, listingID, offer.SellerID} {
		if ids[i], err = toUUID(id); err != nil {
			return row, err
		}
	}
	q := db.New(s.pool)
	if err := q.ExpireHolds(ctx, ids[0]); err != nil {
		return row, err
	}
	// shortcut: parallel requests can pass the limit by a few, lock the user if it must be exact.
	n, err := q.CountOpenRequests(ctx, ids[0])
	if err != nil {
		return row, err
	}
	if n >= maxRequests {
		return row, ErrTooMany
	}
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		row, err = db.New(tx).CreateHold(ctx, db.CreateHoldParams{
			BuyerID: ids[0], ListingID: ids[1], SellerID: ids[2],
			ItemName: offer.ItemName, Price: offer.Price, PickupAt: pickupAt,
		})
		if err != nil {
			return err
		}
		return s.tellOther(ctx, tx, row, false, notifications.HoldRequested)
	})
	if errors.Is(err, pgx.ErrNoRows) {
		return row, ErrAlreadyOpen
	}
	return row, err
}

// view turns holds into what this user may see of them.
func (s *Service) view(ctx context.Context, userID string, rows []db.Hold) ([]Hold, error) {
	people, places := make([]string, len(rows)), make([]string, len(rows))
	for i, h := range rows {
		people[i], places[i] = h.SellerID.String(), h.ListingID.String()
		if people[i] == userID {
			people[i] = h.BuyerID.String()
		}
	}
	contacts, err := s.accounts.Contacts(ctx, people)
	if err != nil {
		return nil, err
	}
	free, err := s.listings.Available(ctx, places)
	if err != nil {
		return nil, err
	}
	out := make([]Hold, len(rows))
	for i, h := range rows {
		other := contacts[people[i]]
		out[i] = Hold{
			ID: h.ID.String(), ListingID: places[i], Role: "buyer", Status: h.Status,
			ItemName: h.ItemName, Price: h.Price, PickupAt: h.PickupAt, ExpiresAt: h.ExpiresAt,
			OtherID: people[i], OtherName: other.Name, Available: free[places[i]],
			IConfirmed: h.BuyerConfirmedAt.Valid, OtherConfirmed: h.SellerConfirmedAt.Valid,
		}
		if h.SellerID.String() == userID {
			out[i].Role = "seller"
			out[i].IConfirmed, out[i].OtherConfirmed = out[i].OtherConfirmed, out[i].IConfirmed
		}
		if h.Status == accepted {
			out[i].OtherPhone, out[i].Address = other.Phone, h.Address.String
			if out[i].Role == "seller" {
				continue // Their own papers are on the item's page.
			}
			papers, err := s.listings.Papers(ctx, places[i])
			if err != nil {
				return nil, err
			}
			for _, p := range papers {
				out[i].Papers = append(out[i].Papers, Paper{ID: p.ID, Kind: p.Kind, Name: p.Name})
			}
		}
	}
	return out, nil
}

// checkPickup allows any moment from now to the end of the listing's last day.
func checkPickup(at time.Time, mustGoBy string, now time.Time) error {
	last, err := items.ParseDate("mustGoBy", mustGoBy)
	if err != nil {
		return err
	}
	if !at.After(now) || !at.Before(last.AddDate(0, 0, 1)) {
		return &items.FieldError{Field: "pickupAt", Message: "must be in the future and not after the last day"}
	}
	return nil
}

func toUUIDs(ids ...string) ([]pgtype.UUID, error) {
	out := make([]pgtype.UUID, len(ids))
	for i, id := range ids {
		var err error
		if out[i], err = toUUID(id); err != nil {
			return nil, err
		}
	}
	return out, nil
}

func toUUID(s string) (id pgtype.UUID, err error) {
	err = id.Scan(s)
	return id, err
}
