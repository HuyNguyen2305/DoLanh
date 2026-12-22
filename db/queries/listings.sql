-- name: CreateListing :one
INSERT INTO listings (item_id, seller_id, price, condition, flaws, ward, city, must_go_by, item, category, warranty_ends_on, search_text)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
RETURNING *;

-- What everyone may see. "Today" is the date in Vietnam.
-- name: SearchListings :many
SELECT sqlc.embed(listings), count(*) OVER () AS total
FROM listings
WHERE status = 'published'
    AND must_go_by >= (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
    AND (sqlc.narg(category)::text IS NULL OR category = sqlc.narg(category))
    AND (sqlc.narg(max_price)::bigint IS NULL OR price <= sqlc.narg(max_price))
    AND (NOT sqlc.arg(warranty)::boolean OR warranty_ends_on >= (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date)
    AND search_text LIKE ALL (sqlc.arg(patterns)::text[])
    AND (sqlc.narg(ids)::uuid[] IS NULL OR id = ANY (sqlc.narg(ids)::uuid[]))
ORDER BY
    CASE WHEN sqlc.arg(sort)::text = 'cheapest' THEN price END,
    CASE WHEN sqlc.arg(sort)::text = 'dearest' THEN price END DESC,
    published_at DESC, id DESC
LIMIT sqlc.arg(page_size) OFFSET sqlc.arg(page_offset);

-- name: GetListing :one
SELECT * FROM listings WHERE id = $1;

-- The latest listing of each item.
-- name: ListOwnListings :many
SELECT DISTINCT ON (item_id) * FROM listings WHERE seller_id = $1 ORDER BY item_id, id DESC;

-- name: ListForReview :many
SELECT * FROM listings WHERE status = 'in_review' ORDER BY created_at LIMIT 50;

-- name: WithdrawListing :one
UPDATE listings SET status = 'withdrawn'
WHERE id = $1 AND seller_id = $2 AND status IN ('in_review', 'published')
    AND (held_until IS NULL OR held_until <= now())
RETURNING item_id;

-- name: ReviewListing :one
UPDATE listings
SET status = sqlc.arg(status), review_note = sqlc.arg(note), reviewed_by = sqlc.arg(reviewer), reviewed_at = now(),
    published_at = CASE WHEN sqlc.arg(status) = 'published' THEN now() END
WHERE id = sqlc.arg(id) AND status = 'in_review'
RETURNING item_id, seller_id, (item->>'name')::text AS item_name;

-- Only one buyer can win, because the row changes only while nobody holds it.
-- name: HoldListing :execrows
UPDATE listings SET held_until = sqlc.arg(until)::timestamptz
WHERE id = sqlc.arg(id) AND status = 'published' AND (held_until IS NULL OR held_until <= now());

-- name: SetHeldUntil :exec
UPDATE listings SET held_until = sqlc.narg(until) WHERE id = sqlc.arg(id);

-- name: MarkSold :one
UPDATE listings SET status = 'sold', held_until = NULL WHERE id = $1 RETURNING item_id;

-- name: ListAvailable :many
SELECT id FROM listings
WHERE id = ANY (sqlc.arg(ids)::uuid[]) AND status = 'published' AND (held_until IS NULL OR held_until <= now());

-- An admin removes it. Kept as rejected, so the seller reads why and can correct the item.
-- With a seller, all of theirs. A held one is left out, because its hold has to end first.
-- name: TakeDownListings :many
UPDATE listings SET status = 'rejected', review_note = sqlc.arg(note), held_until = NULL,
    reviewed_by = coalesce(sqlc.narg(reviewer), reviewed_by), reviewed_at = now()
WHERE (id = sqlc.narg(id) OR seller_id = sqlc.narg(seller_id)) AND status IN ('in_review', 'published')
    AND (held_until IS NULL OR held_until <= now())
RETURNING id, item_id, seller_id, (item->>'name')::text AS item_name;
