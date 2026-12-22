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
