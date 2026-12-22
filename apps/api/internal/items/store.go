package items

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/database/db"
)

type store struct{ pool *pgxpool.Pool }

// list returns one owner's items. With an id it returns that item only, if it is theirs.
func (s store) list(ctx context.Context, ownerID, id string) ([]Item, error) {
	owner, err := toUUID(ownerID)
	if err != nil {
		return nil, err
	}
	var only pgtype.UUID
	if id != "" {
		if only, err = toUUID(id); err != nil {
			return nil, err
		}
	}
	var items []Item
	// One snapshot, so an edit between the reads cannot mix old and new.
	err = pgx.BeginTxFunc(ctx, s.pool, pgx.TxOptions{IsoLevel: pgx.RepeatableRead, AccessMode: pgx.ReadOnly}, func(tx pgx.Tx) error {
		items, err = readItems(ctx, db.New(tx), owner, only)
		return err
	})
	return items, err
}

func readItems(ctx context.Context, q *db.Queries, owner, only pgtype.UUID) ([]Item, error) {
	rows, err := q.ListItems(ctx, db.ListItemsParams{OwnerID: owner, ID: only})
	if err != nil {
		return nil, err
	}
	coverages, err := q.ListCoverages(ctx, db.ListCoveragesParams{OwnerID: owner, ID: only})
	if err != nil {
		return nil, err
	}
	files, err := q.ListFiles(ctx, db.ListFilesParams{OwnerID: owner, ID: only})
	if err != nil {
		return nil, err
	}
	items := []Item{}
	position := map[pgtype.UUID]int{}
	for i, row := range rows {
		position[row.ID] = i
		items = append(items, toItem(row))
	}
	for _, c := range coverages {
		item := &items[position[c.ItemID]]
		if c.Kind == "warranty" {
			item.Warranty = toCoverage(c)
		} else {
			item.Insurance = toCoverage(c)
		}
	}
	for _, f := range files {
		item := &items[position[f.ItemID]]
		file := toFile(f)
		file.Locked = isLocked(f, rows[position[f.ItemID]].HandedOverAt)
		item.Files = append(item.Files, file)
	}
	return items, nil
}

// lockUnlisted holds an item still and refuses if it is not the owner's or is for sale.
func lockUnlisted(ctx context.Context, q *db.Queries, id, owner pgtype.UUID) (db.LockItemRow, error) {
	row, err := q.LockItem(ctx, db.LockItemParams{ID: id, OwnerID: owner})
	if err == nil && row.Listed {
		err = ErrListed
	}
	return row, notFound(err)
}

// isLocked is true for papers that came with a handover. Photos show how the item looks now, so they can change.
func isLocked(f db.ItemFile, handedOverAt pgtype.Timestamptz) bool {
	return f.Kind != kindPhoto && handedOverAt.Valid && !f.CreatedAt.After(handedOverAt.Time)
}

func (s store) create(ctx context.Context, ownerID string, d Details) (string, error) {
	owner, err := toUUID(ownerID)
	if err != nil {
		return "", err
	}
	var id pgtype.UUID
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := db.New(tx)
		// shortcut: parallel requests can pass the limit by a few, lock the user if it must be exact.
		n, err := q.CountItems(ctx, owner)
		if err != nil {
			return err
		}
		if n >= maxItems {
			return ErrTooMany
		}
		id, err = q.CreateItem(ctx, db.CreateItemParams{
			OwnerID: owner, Category: d.Category, Name: d.Name,
			Brand: toText(d.Brand), Model: toText(d.Model), Size: toText(d.Size), Material: toText(d.Material),
			PurchasedOn: toDate(d.PurchasedOn), PurchaseTime: toTime(d.PurchaseTime), PricePaid: d.PricePaid,
		})
		if err != nil {
			return err
		}
		return createCoverages(ctx, q, id, d)
	})
	return id.String(), err
}

func (s store) update(ctx context.Context, ownerID, itemID string, d Details) error {
	owner, id, err := toUUIDs(ownerID, itemID)
	if err != nil {
		return err
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := db.New(tx)
		row, err := lockUnlisted(ctx, q, id, owner)
		if err != nil {
			return err
		}
		if row.HandedOverAt.Valid {
			return ErrHistory
		}
		_, err = q.UpdateItem(ctx, db.UpdateItemParams{
			ID: id, OwnerID: owner, Category: d.Category, Name: d.Name,
			Brand: toText(d.Brand), Model: toText(d.Model), Size: toText(d.Size), Material: toText(d.Material),
			PurchasedOn: toDate(d.PurchasedOn), PurchaseTime: toTime(d.PurchaseTime), PricePaid: d.PricePaid,
		})
		if err != nil {
			return err
		}
		if err := q.DeleteCoverages(ctx, id); err != nil {
			return err
		}
		return createCoverages(ctx, q, id, d)
	})
}

// delete returns the storage keys of the files the item had.
func (s store) delete(ctx context.Context, ownerID, itemID string) (keys []string, err error) {
	owner, id, err := toUUIDs(ownerID, itemID)
	if err != nil {
		return nil, err
	}
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := db.New(tx)
		// The lock keeps an upload from adding a file that nobody would then delete.
		row, err := lockUnlisted(ctx, q, id, owner)
		if err != nil {
			return err
		}
		if row.HandedOverAt.Valid {
			return ErrHistory
		}
		if keys, err = q.DeleteItemFiles(ctx, id); err != nil {
			return err
		}
		_, err = q.DeleteItem(ctx, db.DeleteItemParams{ID: id, OwnerID: owner})
		return err
	})
	return keys, err
}

func (s store) addFile(ctx context.Context, ownerID, itemID string, f File) (string, error) {
	owner, item, err := toUUIDs(ownerID, itemID)
	if err != nil {
		return "", err
	}
	var id pgtype.UUID
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := db.New(tx)
		// One upload per item at a time, or parallel ones would all pass the count.
		if _, err := lockUnlisted(ctx, q, item, owner); err != nil {
			return err
		}
		n, err := q.CountFiles(ctx, item)
		if err != nil {
			return err
		}
		if f.Kind == kindPhoto && n.Photos >= maxPhotos || f.Kind != kindPhoto && n.Papers >= maxPapers {
			return ErrTooManyFiles
		}
		id, err = q.CreateFile(ctx, db.CreateFileParams{
			ItemID: item, Kind: f.Kind, Name: f.Name, ContentType: f.ContentType, Size: f.Size, StorageKey: f.key,
		})
		return err
	})
	return id.String(), err
}

func (s store) file(ctx context.Context, ownerID, itemID, fileID string) (File, error) {
	owner, item, err := toUUIDs(ownerID, itemID)
	if err != nil {
		return File{}, err
	}
	id, err := toUUID(fileID)
	if err != nil {
		return File{}, err
	}
	row, err := db.New(s.pool).GetFile(ctx, db.GetFileParams{ID: id, ID_2: item, OwnerID: owner})
	return toFile(row), notFound(err)
}

// deleteFile returns the storage key the file had.
func (s store) deleteFile(ctx context.Context, ownerID, itemID, fileID string) (string, error) {
	owner, item, err := toUUIDs(ownerID, itemID)
	if err != nil {
		return "", err
	}
	id, err := toUUID(fileID)
	if err != nil {
		return "", err
	}
	var key string
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := db.New(tx)
		row, err := lockUnlisted(ctx, q, item, owner)
		if err != nil {
			return err
		}
		file, err := q.GetFile(ctx, db.GetFileParams{ID: id, ID_2: item, OwnerID: owner})
		if err != nil {
			return notFound(err)
		}
		if isLocked(file, row.HandedOverAt) {
			return ErrHistory
		}
		key, err = q.DeleteFile(ctx, db.DeleteFileParams{ID: id, ID_2: item, OwnerID: owner})
		return notFound(err)
	})
	return key, err
}

// notFound explains a missing row and passes on any other error.
func notFound(err error) error {
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	return err
}

func createCoverages(ctx context.Context, q *db.Queries, itemID pgtype.UUID, d Details) error {
	for kind, c := range map[string]*Coverage{"warranty": d.Warranty, "insurance": d.Insurance} {
		if c == nil {
			continue
		}
		err := q.CreateCoverage(ctx, db.CreateCoverageParams{
			ItemID: itemID, Kind: kind, Provider: c.Provider, Number: toText(c.Number),
			StartsOn: toDate(c.StartsOn), EndsOn: toDate(c.EndsOn), Transferable: c.Transferable,
		})
		if err != nil {
			return err
		}
	}
	return nil
}

func toItem(row db.Item) Item {
	item := Item{ID: row.ID.String(), Listed: row.Listed, HandedOver: row.HandedOverAt.Valid, Files: []File{}, Details: Details{
		Category: row.Category, Name: row.Name, Brand: row.Brand.String, Model: row.Model.String,
		Size: row.Size.String, Material: row.Material.String,
		PurchasedOn: row.PurchasedOn.Time.Format(time.DateOnly), PricePaid: row.PricePaid,
	}}
	if row.PurchaseTime.Valid {
		item.PurchaseTime = time.UnixMicro(row.PurchaseTime.Microseconds).UTC().Format(timeOnly)
	}
	return item
}

func toFile(row db.ItemFile) File {
	return File{
		ID: row.ID.String(), Kind: row.Kind, Name: row.Name,
		ContentType: row.ContentType, Size: row.Size, key: row.StorageKey,
	}
}

func toCoverage(row db.Coverage) *Coverage {
	return &Coverage{
		Provider: row.Provider, Number: row.Number.String, Transferable: row.Transferable,
		StartsOn: row.StartsOn.Time.Format(time.DateOnly), EndsOn: row.EndsOn.Time.Format(time.DateOnly),
	}
}

func toUUID(s string) (id pgtype.UUID, err error) {
	err = id.Scan(s)
	return id, err
}

func toUUIDs(ownerID, itemID string) (owner, item pgtype.UUID, err error) {
	if owner, err = toUUID(ownerID); err == nil {
		item, err = toUUID(itemID)
	}
	return owner, item, err
}

// An empty text is stored as NULL.
func toText(s string) pgtype.Text { return pgtype.Text{String: s, Valid: s != ""} }

// The service has already checked these two, so a value that does not parse becomes NULL.
func toDate(s string) pgtype.Date {
	t, err := time.Parse(time.DateOnly, s)
	return pgtype.Date{Time: t, Valid: err == nil}
}

func toTime(s string) pgtype.Time {
	t, err := time.Parse(timeOnly, s)
	return pgtype.Time{Microseconds: int64(t.Hour()*60+t.Minute()) * 60_000_000, Valid: err == nil}
}
