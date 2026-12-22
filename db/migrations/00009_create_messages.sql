-- +goose Up
CREATE TABLE conversations (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    -- Empty once the seller deleted the item. The buyer keeps the text, but nobody can write any more.
    listing_id uuid REFERENCES listings (id) ON DELETE SET NULL,
    seller_id uuid NOT NULL REFERENCES users (id),
    buyer_id uuid NOT NULL REFERENCES users (id) CHECK (buyer_id <> seller_id),
    item_name text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    last_message_at timestamptz NOT NULL DEFAULT now(),
    -- The newest message each side has seen.
    seller_read uuid,
    buyer_read uuid,
    UNIQUE (listing_id, buyer_id)
);
CREATE INDEX conversations_seller_id_idx ON conversations (seller_id);
CREATE INDEX conversations_buyer_id_idx ON conversations (buyer_id);

CREATE TABLE messages (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    conversation_id uuid NOT NULL REFERENCES conversations (id) ON DELETE CASCADE,
    sender_id uuid NOT NULL REFERENCES users (id),
    body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1000),
    sent_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX messages_conversation_id_idx ON messages (conversation_id, id);
CREATE INDEX messages_sender_id_idx ON messages (sender_id, sent_at);

ALTER TABLE notifications DROP CONSTRAINT notifications_kind_check;
ALTER TABLE notifications ADD CONSTRAINT notifications_kind_check CHECK (kind IN (
    'listing_approved', 'listing_rejected',
    'hold_requested', 'hold_accepted', 'hold_declined', 'hold_cancelled', 'hold_confirmed', 'hold_completed',
    'message_received'
));

-- +goose Down
DELETE FROM notifications WHERE kind = 'message_received';
ALTER TABLE notifications DROP CONSTRAINT notifications_kind_check;
ALTER TABLE notifications ADD CONSTRAINT notifications_kind_check CHECK (kind IN (
    'listing_approved', 'listing_rejected',
    'hold_requested', 'hold_accepted', 'hold_declined', 'hold_cancelled', 'hold_confirmed', 'hold_completed'
));
DROP TABLE messages;
DROP TABLE conversations;
