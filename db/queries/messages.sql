-- Finds the conversation if the buyer already has one. Either way the row stays locked until the message is in.
-- name: StartConversation :one
INSERT INTO conversations (listing_id, seller_id, buyer_id, item_name) VALUES ($1, $2, $3, $4)
ON CONFLICT (listing_id, buyer_id) DO UPDATE SET last_message_at = now()
RETURNING *;

-- Locks it, so messages get their ids in the order they are saved.
-- name: ContinueConversation :one
UPDATE conversations SET last_message_at = now()
WHERE id = sqlc.arg(id) AND (buyer_id = sqlc.arg(user_id) OR seller_id = sqlc.arg(user_id))
RETURNING *;

-- name: AddMessage :exec
INSERT INTO messages (conversation_id, sender_id, body) VALUES ($1, $2, $3);

-- name: CountSentLastHour :one
SELECT count(*) FROM messages WHERE sender_id = $1 AND sent_at > now() - interval '1 hour';

-- name: CountStartedLastDay :one
SELECT count(*) FROM conversations WHERE buyer_id = $1 AND created_at > now() - interval '1 day';

-- One person's conversations, the latest first. With an id, only that one.
-- name: ListConversations :many
SELECT sqlc.embed(conversations), last.body AS last_body,
    EXISTS (
        SELECT 1 FROM messages AS theirs
        WHERE theirs.conversation_id = conversations.id AND theirs.sender_id <> sqlc.arg(user_id)
            AND theirs.id > coalesce(
                CASE WHEN seller_id = sqlc.arg(user_id) THEN seller_read ELSE buyer_read END,
                '00000000-0000-0000-0000-000000000000'
            )
    ) AS unread
FROM conversations
JOIN LATERAL (
    SELECT m.body FROM messages AS m WHERE m.conversation_id = conversations.id ORDER BY m.id DESC LIMIT 1
) AS last ON true
WHERE (buyer_id = sqlc.arg(user_id) OR seller_id = sqlc.arg(user_id))
    AND (sqlc.narg(id)::uuid IS NULL OR conversations.id = sqlc.narg(id))
ORDER BY last_message_at DESC, conversations.id DESC
LIMIT 100;

-- name: ListMessages :many
SELECT * FROM messages WHERE conversation_id = $1 ORDER BY id DESC LIMIT 200;

-- name: ReadConversation :one
UPDATE conversations SET
    seller_read = CASE WHEN seller_id = sqlc.arg(user_id) THEN greatest(seller_read, sqlc.arg(up_to)) ELSE seller_read END,
    buyer_read = CASE WHEN buyer_id = sqlc.arg(user_id) THEN greatest(buyer_read, sqlc.arg(up_to)) ELSE buyer_read END
WHERE id = sqlc.arg(id) AND (buyer_id = sqlc.arg(user_id) OR seller_id = sqlc.arg(user_id))
RETURNING listing_id;

-- Two buyers can write about one listing, and their news is kept as one.
-- name: HasUnreadAbout :one
SELECT EXISTS (
    SELECT 1 FROM messages JOIN conversations ON conversations.id = conversation_id
    WHERE listing_id = sqlc.arg(listing_id) AND sender_id <> sqlc.arg(user_id)
        AND (seller_id = sqlc.arg(user_id) OR buyer_id = sqlc.arg(user_id))
        AND messages.id > coalesce(
            CASE WHEN seller_id = sqlc.arg(user_id) THEN seller_read ELSE buyer_read END,
            '00000000-0000-0000-0000-000000000000'
        )
);

-- name: GetConversation :one
SELECT * FROM conversations WHERE id = $1;

-- For an admin: only what was said before the report.
-- name: ListMessagesUntil :many
SELECT * FROM messages WHERE conversation_id = $1 AND sent_at <= $2 ORDER BY id DESC LIMIT 200;
