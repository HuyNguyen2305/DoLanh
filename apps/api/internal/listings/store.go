package listings

import (
	"context"
	"encoding/json"
	"errors"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/items"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/notifications"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/database/db"
)

type store struct {
	pool  *pgxpool.Pool
	items *items.Service
	news  *notifications.Service
}

func (s store) create(ctx context.Context, sellerID string, d Draft) (Listing, error) {
	ids, err := toUUIDs(sellerID, d.ItemID)
	if err != nil {
		return Listing{}, err
	}
	var row db.Listing
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		item, err := s.items.MarkListed(ctx, tx, sellerID, d.ItemID)
		if err != nil {
			return err
		}
		public := publicItem(item)
		if len(public.Photos) == 0 {
			return &items.FieldError{Field: "itemId", Message: "needs at least one photo"}
		}
		stored, err := json.Marshal(public)
		if err != nil {
			return err
		}
		var warrantyEnds pgtype.Date
		if public.Warranty != nil {
			warrantyEnds = toDate(public.Warranty.EndsOn)
		}
		row, err = db.New(tx).CreateListing(ctx, db.CreateListingParams{
			ItemID: ids[1], SellerID: ids[0], Price: d.Price, Condition: d.Condition, Flaws: toText(d.Flaws),
			Ward: d.Ward, City: city, MustGoBy: toDate(d.MustGoBy),
			Item: stored, Category: public.Category, WarrantyEndsOn: warrantyEnds,
			SearchText: plain(strings.Join([]string{
				public.Name, public.Brand, public.Model, categoryNames[public.Category], d.Ward, city,
			}, " ")),
		})
		return err
	})
	if err != nil {
		return Listing{}, err
	}
	return toListing(row)
}

// shortcut: reads every public listing on each search, add a trigram index when there are tens of thousands.
func (s store) search(ctx context.Context, search Search) ([]Listing, int64, error) {
	var ids []pgtype.UUID // nil means any.
	if search.IDs != nil {
		var err error
		if ids, err = toUUIDs(search.IDs...); err != nil {
			return nil, 0, &items.FieldError{Field: "ids", Message: "must be listing ids"}
		}
	}
	rows, err := db.New(s.pool).SearchListings(ctx, db.SearchListingsParams{
		Category: toText(search.Category),
		MaxPrice: pgtype.Int8{Int64: search.MaxPrice, Valid: search.MaxPrice > 0},
		Warranty: search.Warranty,
		Patterns: patterns(search.Text),
		Ids:      ids,
		Sort:     search.Sort,
		// Saved items are asked for by id and come on one page.
		PageSize:   int32(max(pageSize, len(ids))),      //nolint:gosec // At most 50 ids.
		PageOffset: int32((search.Page - 1) * pageSize), //nolint:gosec // At most 1000 pages.
	})
	if err != nil {
		return nil, 0, err
	}
	found := make([]Listing, len(rows))
	var total int64
	for i, row := range rows {
		total = row.Total
		if found[i], err = toListing(row.Listing); err != nil {
			return nil, 0, err
		}
	}
	return found, total, nil
}

func (s store) get(ctx context.Context, id string) (Listing, error) {
	ids, err := toUUIDs(id)
	if err != nil {
		return Listing{}, err
	}
	row, err := db.New(s.pool).GetListing(ctx, ids[0])
	if errors.Is(err, pgx.ErrNoRows) {
		return Listing{}, items.ErrNotFound
	}
	if err != nil {
		return Listing{}, err
	}
	return toListing(row)
}

func (s store) own(ctx context.Context, sellerID string) ([]Listing, error) {
	ids, err := toUUIDs(sellerID)
	if err != nil {
		return nil, err
	}
	rows, err := db.New(s.pool).ListOwnListings(ctx, ids[0])
	if err != nil {
		return nil, err
	}
	return toListings(rows)
}

func (s store) waiting(ctx context.Context) ([]Listing, error) {
	rows, err := db.New(s.pool).ListForReview(ctx)
	if err != nil {
		return nil, err
	}
	return toListings(rows)
}

func (s store) withdraw(ctx context.Context, sellerID, id string) error {
	ids, err := toUUIDs(id, sellerID)
	if err != nil {
		return err
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		item, err := db.New(tx).WithdrawListing(ctx, db.WithdrawListingParams{ID: ids[0], SellerID: ids[1]})
		if errors.Is(err, pgx.ErrNoRows) {
			row, err := db.New(tx).GetListing(ctx, ids[0])
			if err == nil && row.SellerID == ids[1] && row.Status == published && row.HeldUntil.Valid {
				return ErrHeld
			}
			return items.ErrNotFound
		}
		if err != nil {
			return err
		}
		return s.items.Release(ctx, tx, item.String())
	})
}

func (s store) review(ctx context.Context, adminID, id, status, note string) error {
	ids, err := toUUIDs(id, adminID)
	if err != nil {
		return err
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		row, err := db.New(tx).ReviewListing(ctx, db.ReviewListingParams{
			ID: ids[0], Reviewer: ids[1], Status: status, Note: toText(note),
		})
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrNotWaiting
		}
		if err != nil {
			return err
		}
		if status == published {
			return s.news.Add(ctx, tx, row.SellerID, ids[0], notifications.ListingApproved, row.ItemName)
		}
		if err := s.news.Add(ctx, tx, row.SellerID, ids[0], notifications.ListingRejected, row.ItemName); err != nil {
			return err
		}
		// Rejected, so the seller can correct the item and try again.
		return s.items.Release(ctx, tx, row.ItemID.String())
	})
}

func toListings(rows []db.Listing) ([]Listing, error) {
	out := make([]Listing, len(rows))
	for i, row := range rows {
		var err error
		if out[i], err = toListing(row); err != nil {
			return nil, err
		}
	}
	return out, nil
}

func toListing(row db.Listing) (Listing, error) {
	l := Listing{
		ID: row.ID.String(), Price: row.Price, Condition: row.Condition, Flaws: row.Flaws.String,
		Ward: row.Ward, City: row.City, MustGoBy: row.MustGoBy.Time.Format(time.DateOnly),
		itemID: row.ItemID.String(), sellerID: row.SellerID.String(), status: row.Status, note: row.ReviewNote.String,
	}
	l.Held = row.HeldUntil.Valid && row.HeldUntil.Time.After(time.Now())
	if row.PublishedAt.Valid {
		l.PublishedAt = &row.PublishedAt.Time
	}
	err := json.Unmarshal(row.Item, &l.Item)
	return l, err
}

func toUUIDs(ids ...string) ([]pgtype.UUID, error) {
	out := make([]pgtype.UUID, len(ids))
	for i, id := range ids {
		if err := out[i].Scan(id); err != nil {
			return nil, err
		}
	}
	return out, nil
}

// An empty text is stored as NULL.
func toText(s string) pgtype.Text { return pgtype.Text{String: s, Valid: s != ""} }

// The dates have been checked before, so one that does not parse becomes NULL.
func toDate(s string) pgtype.Date {
	t, err := time.Parse(time.DateOnly, s)
	return pgtype.Date{Time: t, Valid: err == nil}
}
