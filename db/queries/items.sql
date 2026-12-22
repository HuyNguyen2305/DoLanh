-- One owner's items, newest first. With an id, only that one.
-- name: ListItems :many
SELECT * FROM items
WHERE owner_id = $1 AND (sqlc.narg(id)::uuid IS NULL OR id = sqlc.narg(id))
ORDER BY created_at DESC, id DESC;

-- name: ListCoverages :many
SELECT coverages.* FROM coverages
JOIN items ON items.id = coverages.item_id
WHERE items.owner_id = $1 AND (sqlc.narg(id)::uuid IS NULL OR items.id = sqlc.narg(id));

-- name: CountItems :one
SELECT count(*) FROM items WHERE owner_id = $1;

-- name: CreateItem :one
INSERT INTO items (owner_id, category, name, brand, model, size, material, purchased_on, purchase_time, price_paid)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
RETURNING id;

-- name: UpdateItem :execrows
UPDATE items
SET category = $3, name = $4, brand = $5, model = $6, size = $7, material = $8,
    purchased_on = $9, purchase_time = $10, price_paid = $11, updated_at = now()
WHERE id = $1 AND owner_id = $2;

-- name: DeleteItem :execrows
DELETE FROM items WHERE id = $1 AND owner_id = $2;

-- name: DeleteCoverages :exec
DELETE FROM coverages WHERE item_id = $1;

-- name: CreateCoverage :exec
INSERT INTO coverages (item_id, kind, provider, number, starts_on, ends_on, transferable)
VALUES ($1, $2, $3, $4, $5, $6, $7);

-- name: ListFiles :many
SELECT item_files.* FROM item_files
JOIN items ON items.id = item_files.item_id
WHERE items.owner_id = $1 AND (sqlc.narg(id)::uuid IS NULL OR items.id = sqlc.narg(id))
ORDER BY item_files.created_at, item_files.id;

-- Holds the item still while its files change. Returns nothing if it is not the owner's.
-- name: LockItem :one
SELECT id, listed, handed_over_at FROM items WHERE id = $1 AND owner_id = $2 FOR UPDATE;

-- name: SetListed :exec
UPDATE items SET listed = $2 WHERE id = $1;

-- name: GetPhoto :one
SELECT * FROM item_files WHERE id = $1 AND item_id = $2 AND kind = 'photo';

-- Papers from before a handover do not count, or they could fill the new owner's places.
-- name: CountFiles :one
SELECT
    count(*) FILTER (WHERE kind = 'photo') AS photos,
    count(*) FILTER (WHERE kind <> 'photo' AND (handed_over_at IS NULL OR item_files.created_at > handed_over_at)) AS papers
FROM item_files JOIN items ON items.id = item_id
WHERE item_id = $1;

-- name: CreateFile :one
INSERT INTO item_files (item_id, kind, name, content_type, size, storage_key)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING id;

-- name: GetFile :one
SELECT item_files.* FROM item_files
JOIN items ON items.id = item_files.item_id
WHERE item_files.id = $1 AND items.id = $2 AND items.owner_id = $3;

-- name: DeleteFile :one
DELETE FROM item_files USING items
WHERE item_files.id = $1 AND items.id = $2 AND items.owner_id = $3 AND items.id = item_files.item_id
RETURNING item_files.storage_key;

-- name: DeleteItemFiles :many
DELETE FROM item_files WHERE item_id = $1 RETURNING storage_key;

-- name: TransferItem :exec
UPDATE items SET owner_id = $2, listed = false, handed_over_at = now(), updated_at = now() WHERE id = $1;

-- name: ListPapers :many
SELECT * FROM item_files WHERE item_id = $1 AND kind <> 'photo' ORDER BY created_at, id;

-- name: GetPaper :one
SELECT * FROM item_files WHERE id = $1 AND item_id = $2 AND kind <> 'photo';
