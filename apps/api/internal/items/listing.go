package items

import (
	"context"

	"github.com/jackc/pgx/v5"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/database/db"
)

// These are for the listings module. Those with a tx join its transaction, so an item and its listing always agree.

// MarkListed returns the owner's item and stops it from changing until Release.
func (s *Service) MarkListed(ctx context.Context, tx pgx.Tx, ownerID, id string) (Item, error) {
	owner, item, err := toUUIDs(ownerID, id)
	if err != nil {
		return Item{}, err
	}
	q := db.New(tx)
	if _, err := lockUnlisted(ctx, q, item, owner); err != nil {
		return Item{}, err
	}
	found, err := readItems(ctx, q, owner, item)
	if err != nil {
		return Item{}, err
	}
	return found[0], q.SetListed(ctx, db.SetListedParams{ID: item, Listed: true})
}

// Release lets the item change again.
func (s *Service) Release(ctx context.Context, tx pgx.Tx, id string) error {
	item, err := toUUID(id)
	if err != nil {
		return err
	}
	return db.New(tx).SetListed(ctx, db.SetListedParams{ID: item, Listed: false})
}

// Transfer gives the item, its record and its papers to a new owner.
func (s *Service) Transfer(ctx context.Context, tx pgx.Tx, id, newOwnerID string) error {
	owner, item, err := toUUIDs(newOwnerID, id)
	if err != nil {
		return err
	}
	return db.New(tx).TransferItem(ctx, db.TransferItemParams{ID: item, OwnerID: owner})
}

// ReadPhoto returns a photo without asking who wants it. The caller decides whether it is public.
func (s *Service) ReadPhoto(ctx context.Context, itemID, photoID string) ([]byte, error) {
	item, photo, err := toUUIDs(itemID, photoID)
	if err != nil {
		return nil, err
	}
	row, err := db.New(s.store.pool).GetPhoto(ctx, db.GetPhotoParams{ID: photo, ItemID: item})
	if err != nil {
		return nil, notFound(err)
	}
	return s.files.Get(ctx, row.StorageKey)
}

// Papers returns the papers of an item without asking who wants them. The caller decides who may see them.
func (s *Service) Papers(ctx context.Context, itemID string) ([]File, error) {
	item, err := toUUID(itemID)
	if err != nil {
		return nil, err
	}
	rows, err := db.New(s.store.pool).ListPapers(ctx, item)
	out := make([]File, len(rows))
	for i, row := range rows {
		out[i] = toFile(row)
	}
	return out, err
}

// ReadPaper is like ReadPhoto, for a paper.
func (s *Service) ReadPaper(ctx context.Context, itemID, fileID string) (File, []byte, error) {
	item, file, err := toUUIDs(itemID, fileID)
	if err != nil {
		return File{}, nil, err
	}
	row, err := db.New(s.store.pool).GetPaper(ctx, db.GetPaperParams{ID: file, ItemID: item})
	if err != nil {
		return File{}, nil, notFound(err)
	}
	data, err := s.files.Get(ctx, row.StorageKey)
	return toFile(row), data, err
}
