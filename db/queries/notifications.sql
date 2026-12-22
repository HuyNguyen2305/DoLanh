-- Repeated news gets a new id and moves to the top, so a page opened before it does not mark it as read.
-- name: AddNotification :exec
INSERT INTO notifications (user_id, listing_id, kind, item_name) VALUES ($1, $2, $3, $4)
ON CONFLICT (user_id, listing_id, kind) WHERE read_at IS NULL
DO UPDATE SET id = uuidv7(), created_at = now();

-- name: ListNotifications :many
SELECT * FROM notifications WHERE user_id = $1 ORDER BY id DESC LIMIT 50;

-- name: CountUnread :one
SELECT count(*) FROM notifications WHERE user_id = $1 AND read_at IS NULL;

-- name: ReadNotifications :exec
UPDATE notifications SET read_at = now() WHERE user_id = $1 AND id <= sqlc.arg(up_to) AND read_at IS NULL;

-- name: ClearNotification :exec
UPDATE notifications SET read_at = now() WHERE user_id = $1 AND listing_id = $2 AND kind = $3 AND read_at IS NULL;
