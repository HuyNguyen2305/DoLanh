-- One side's confirmation stops the clock, so a pickup that happened cannot expire.
-- name: ExpireHolds :exec
UPDATE holds SET status = 'expired', address = NULL
WHERE (buyer_id = sqlc.arg(user_id) OR seller_id = sqlc.arg(user_id)) AND status IN ('requested', 'accepted')
    AND expires_at <= now() AND seller_confirmed_at IS NULL AND buyer_confirmed_at IS NULL;

-- name: CountOpenRequests :one
SELECT count(*) FROM holds WHERE buyer_id = $1 AND status IN ('requested', 'accepted');

-- name: CreateHold :one
INSERT INTO holds (listing_id, seller_id, buyer_id, item_name, price, pickup_at, expires_at)
VALUES (sqlc.arg(listing_id), sqlc.arg(seller_id), sqlc.arg(buyer_id), sqlc.arg(item_name), sqlc.arg(price), sqlc.arg(pickup_at), sqlc.arg(pickup_at))
ON CONFLICT (listing_id, buyer_id) WHERE status IN ('requested', 'accepted') DO NOTHING
RETURNING *;

-- name: ListHolds :many
SELECT * FROM holds WHERE buyer_id = sqlc.arg(user_id) OR seller_id = sqlc.arg(user_id)
ORDER BY id DESC LIMIT 100;

-- Holds it still while it changes. Only the buyer and the seller find it.
-- name: LockHold :one
SELECT * FROM holds
WHERE id = sqlc.arg(id) AND (buyer_id = sqlc.arg(user_id) OR seller_id = sqlc.arg(user_id))
FOR UPDATE;

-- name: AcceptHold :exec
UPDATE holds SET status = 'accepted', address = $2, expires_at = $3 WHERE id = $1;

-- name: EndHold :exec
UPDATE holds SET status = $2, address = NULL WHERE id = $1;

-- name: ConfirmHold :exec
UPDATE holds SET
    seller_confirmed_at = CASE WHEN sqlc.arg(by_seller)::boolean THEN coalesce(seller_confirmed_at, now()) ELSE seller_confirmed_at END,
    buyer_confirmed_at = CASE WHEN sqlc.arg(by_seller)::boolean THEN buyer_confirmed_at ELSE coalesce(buyer_confirmed_at, now()) END
WHERE id = sqlc.arg(id);

-- name: CompleteHold :exec
UPDATE holds SET status = 'completed', address = NULL, completed_at = now() WHERE id = $1;

-- name: GetAcceptedListing :one
SELECT listing_id FROM holds WHERE id = $1 AND buyer_id = $2 AND status = 'accepted';

-- name: GetHold :one
SELECT * FROM holds WHERE id = $1;

-- For an admin, who is neither the buyer nor the seller.
-- name: LockAnyHold :one
SELECT * FROM holds WHERE id = $1 FOR UPDATE;

-- What is still open of one person, or about one listing. A hold that one side confirmed is left for a person to settle.
-- name: LockUnconfirmed :many
SELECT * FROM holds
WHERE (buyer_id = sqlc.narg(user_id) OR seller_id = sqlc.narg(user_id) OR listing_id = sqlc.narg(listing_id))
    AND status IN ('requested', 'accepted') AND expires_at > now()
    AND seller_confirmed_at IS NULL AND buyer_confirmed_at IS NULL
ORDER BY id
FOR UPDATE;
