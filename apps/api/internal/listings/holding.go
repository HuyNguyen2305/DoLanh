package listings

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/items"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/notifications"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/database/db"
)

// These are for the handovers and moderation modules. Those with a tx join its transaction, so a hold and its listing always agree.

// ErrHeld means someone else holds the listing, or it is not for sale any more.
var ErrHeld = errors.New("the listing cannot be held now")

// Offer is what a buyer asks to hold.
type Offer struct {
	SellerID, ItemName, MustGoBy string
	Price                        int64
	Held                         bool
}

// Offer returns a public listing for someone who wants to hold it.
func (s *Service) Offer(ctx context.Context, id string) (Offer, error) {
	l, err := s.Get(ctx, id)
	return Offer{SellerID: l.sellerID, ItemName: l.Item.Name, MustGoBy: l.MustGoBy, Price: l.Price, Held: l.Held}, err
}

// Hold keeps the listing for one buyer until a time. Only one can succeed.
func (s *Service) Hold(ctx context.Context, tx pgx.Tx, id string, until time.Time) error {
	ids, err := toUUIDs(id)
	if err != nil {
		return err
	}
	n, err := db.New(tx).HoldListing(ctx, db.HoldListingParams{ID: ids[0], Until: until})
	if err == nil && n == 0 {
		return ErrHeld
	}
	return err
}

// ChangeHold moves the end of a hold. The zero time ends it now.
func (s *Service) ChangeHold(ctx context.Context, tx pgx.Tx, id string, until time.Time) error {
	ids, err := toUUIDs(id)
	if err != nil {
		return err
	}
	return db.New(tx).SetHeldUntil(ctx, db.SetHeldUntilParams{
		ID: ids[0], Until: pgtype.Timestamptz{Time: until, Valid: !until.IsZero()},
	})
}

// Sell closes the listing and gives the item to the buyer.
func (s *Service) Sell(ctx context.Context, tx pgx.Tx, id, buyerID string) error {
	ids, err := toUUIDs(id)
	if err != nil {
		return err
	}
	item, err := db.New(tx).MarkSold(ctx, ids[0])
	if err != nil {
		return err
	}
	return s.items.Transfer(ctx, tx, item.String(), buyerID)
}

// TakeDown removes a listing, or all listings of a seller, and tells the seller. The note says why.
// Those with a running hold stay, so end their holds first. It returns how many went.
func (s *Service) TakeDown(ctx context.Context, tx pgx.Tx, id, sellerID, reviewer pgtype.UUID, note string) (int, error) {
	rows, err := db.New(tx).TakeDownListings(ctx, db.TakeDownListingsParams{
		ID: id, SellerID: sellerID, Reviewer: reviewer, Note: toText(note),
	})
	if err != nil {
		return 0, err
	}
	for _, row := range rows {
		if err := s.items.Release(ctx, tx, row.ItemID.String()); err != nil {
			return 0, err
		}
		if err := s.store.news.Add(ctx, tx, row.SellerID, row.ID, notifications.ListingRemoved, row.ItemName); err != nil {
			return 0, err
		}
	}
	return len(rows), nil
}

// Any returns a listing whatever its state. It is for admins.
func (s *Service) Any(ctx context.Context, id string) (OwnListing, error) {
	l, err := s.store.get(ctx, id)
	if err != nil {
		return OwnListing{}, err
	}
	one := []Listing{l}
	err = s.addNames(ctx, one)
	return own(one[0]), err
}

// Available tells which of these listings can be held now.
func (s *Service) Available(ctx context.Context, listingIDs []string) (map[string]bool, error) {
	ids, err := toUUIDs(listingIDs...)
	if err != nil {
		return nil, err
	}
	rows, err := db.New(s.store.pool).ListAvailable(ctx, ids)
	free := map[string]bool{}
	for _, id := range rows {
		free[id.String()] = true
	}
	return free, err
}

// Papers returns the papers of the item in a listing. The caller decides who may see them.
func (s *Service) Papers(ctx context.Context, id string) ([]items.File, error) {
	l, err := s.store.get(ctx, id)
	if err != nil {
		return nil, err
	}
	return s.items.Papers(ctx, l.itemID)
}

// ReadPaper returns one of those papers.
func (s *Service) ReadPaper(ctx context.Context, id, fileID string) (items.File, []byte, error) {
	l, err := s.store.get(ctx, id)
	if err != nil {
		return items.File{}, nil, err
	}
	return s.items.ReadPaper(ctx, l.itemID, fileID)
}
