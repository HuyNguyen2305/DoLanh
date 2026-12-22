-- +goose Up
-- News for one person. The website turns the kind into a sentence, so no address or phone is ever in here.
CREATE TABLE notifications (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    listing_id uuid NOT NULL REFERENCES listings (id) ON DELETE CASCADE,
    kind text NOT NULL CHECK (kind IN (
        'listing_approved', 'listing_rejected',
        'hold_requested', 'hold_accepted', 'hold_declined', 'hold_cancelled', 'hold_confirmed', 'hold_completed'
    )),
    item_name text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    read_at timestamptz
);
CREATE INDEX notifications_user_id_idx ON notifications (user_id, id);
CREATE INDEX notifications_listing_id_idx ON notifications (listing_id);
-- The same unread news is kept once, so nobody can flood a person by asking and cancelling.
CREATE UNIQUE INDEX notifications_one_unread_idx ON notifications (user_id, listing_id, kind) WHERE read_at IS NULL;

-- +goose Down
DROP TABLE notifications;
