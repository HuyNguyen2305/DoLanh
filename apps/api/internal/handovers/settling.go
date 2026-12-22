package handovers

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

// These are for the moderation module, which decides who may call them. Those with a tx join its transaction.

// Facts is a hold as an admin sees it. The address and the phones are left out.
type Facts struct {
	Status          string    `json:"status" enum:"requested,accepted,declined,cancelled,expired,completed"`
	Price           int64     `json:"price"`
	PickupAt        time.Time `json:"pickupAt"`
	SellerConfirmed bool      `json:"sellerConfirmed"`
	BuyerConfirmed  bool      `json:"buyerConfirmed"`

	SellerID  pgtype.UUID `json:"-"`
	BuyerID   pgtype.UUID `json:"-"`
	ListingID pgtype.UUID `json:"-"`
	ItemName  string      `json:"-"`
}

// Facts returns a hold by its id.
func (s *Service) Facts(ctx context.Context, id pgtype.UUID) (Facts, error) {
	h, err := db.New(s.pool).GetHold(ctx, id)
	if errors.Is(err, pgx.ErrNoRows) {
		return Facts{}, items.ErrNotFound
	}
	f := Facts{
		Status: h.Status, Price: h.Price, PickupAt: h.PickupAt,
		SellerConfirmed: h.SellerConfirmedAt.Valid, BuyerConfirmed: h.BuyerConfirmedAt.Valid,
		SellerID: h.SellerID, BuyerID: h.BuyerID, ListingID: h.ListingID, ItemName: h.ItemName,
	}
	if isOver(h) {
		f.Status = "expired"
	}
	return f, err
}

// Settle ends a hold two people disagree about. Either the item is the buyer's, which one of them must have said,
// or the hold is cancelled and the listing taken down, so that it is checked before it is for sale again.
func (s *Service) Settle(ctx context.Context, tx pgx.Tx, id, admin pgtype.UUID, handedOver bool, note string) error {
	h, err := db.New(tx).LockAnyHold(ctx, id)
	if errors.Is(err, pgx.ErrNoRows) {
		return items.ErrNotFound
	}
	if err != nil {
		return err
	}
	confirmed := h.SellerConfirmedAt.Valid || h.BuyerConfirmedAt.Valid
	if h.Status != accepted || isOver(h) || handedOver && !confirmed {
		return ErrNotOpen
	}
	kind := notifications.HoldCancelled
	if handedOver {
		kind = notifications.HoldCompleted
	}
	for _, bySeller := range []bool{true, false} {
		if err := s.tellOther(ctx, tx, h, bySeller, kind); err != nil {
			return err
		}
	}
	if handedOver {
		return s.complete(ctx, tx, h)
	}
	if err := s.end(ctx, tx, h); err != nil {
		return err
	}
	_, err = s.listings.TakeDown(ctx, tx, h.ListingID, pgtype.UUID{}, admin, note)
	return err
}

// EndOpen cancels every request and hold of a person, or about a listing, and tells the other people.
// Give one of the two. Holds that one side confirmed stay, because the item may have changed hands.
func (s *Service) EndOpen(ctx context.Context, tx pgx.Tx, userID, listingID pgtype.UUID) error {
	rows, err := db.New(tx).LockUnconfirmed(ctx, db.LockUnconfirmedParams{UserID: userID, ListingID: listingID})
	if err != nil {
		return err
	}
	for _, h := range rows {
		if err := s.end(ctx, tx, h); err != nil {
			return err
		}
		// The seller of a listing that goes is told about the listing itself.
		if err := s.tellOther(ctx, tx, h, h.BuyerID != userID, notifications.HoldCancelled); err != nil {
			return err
		}
	}
	return nil
}

// end cancels a hold and frees its listing.
func (s *Service) end(ctx context.Context, tx pgx.Tx, h db.Hold) error {
	if h.Status == accepted {
		if err := s.listings.ChangeHold(ctx, tx, h.ListingID.String(), time.Time{}); err != nil {
			return err
		}
	}
	return db.New(tx).EndHold(ctx, db.EndHoldParams{ID: h.ID, Status: cancelled})
}

// free puts the listing of a hold back on sale, unless its seller was suspended meanwhile.
func (s *Service) free(ctx context.Context, tx pgx.Tx, h db.Hold) error {
	if err := s.listings.ChangeHold(ctx, tx, h.ListingID.String(), time.Time{}); err != nil {
		return err
	}
	seller, err := s.accounts.Users(ctx, tx, h.SellerID)
	if err != nil || seller[0].Suspension == "" {
		return err
	}
	_, err = s.listings.TakeDown(ctx, tx, h.ListingID, pgtype.UUID{}, pgtype.UUID{}, seller[0].Suspension)
	return err
}

// complete makes the item the buyer's.
func (s *Service) complete(ctx context.Context, tx pgx.Tx, h db.Hold) error {
	if err := db.New(tx).CompleteHold(ctx, h.ID); err != nil {
		return err
	}
	return s.listings.Sell(ctx, tx, h.ListingID.String(), h.BuyerID.String())
}

// isOver finds a hold whose time ran out but that nobody has looked at since. See ExpireHolds.
func isOver(h db.Hold) bool {
	return (h.Status == requested || h.Status == accepted) &&
		!h.ExpiresAt.After(time.Now()) && !h.SellerConfirmedAt.Valid && !h.BuyerConfirmedAt.Valid
}
