-- +goose Up
-- While this is in the future, one buyer holds the listing. It ends by itself, without a job.
ALTER TABLE listings ADD COLUMN held_until timestamptz;
ALTER TABLE listings DROP CONSTRAINT listings_status_check;
ALTER TABLE listings ADD CONSTRAINT listings_status_check
    CHECK (status IN ('in_review', 'rejected', 'published', 'withdrawn', 'sold'));

-- Set when the item passed to its present owner here. Such a record cannot be deleted.
ALTER TABLE items ADD COLUMN handed_over_at timestamptz;

CREATE TABLE holds (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    listing_id uuid NOT NULL REFERENCES listings (id) ON DELETE CASCADE,
    seller_id uuid NOT NULL REFERENCES users (id),
    buyer_id uuid NOT NULL REFERENCES users (id) CHECK (buyer_id <> seller_id),
    status text NOT NULL DEFAULT 'requested'
        CHECK (status IN ('requested', 'accepted', 'declined', 'cancelled', 'expired', 'completed')),
    -- Copied from the listing, which cannot change while it is public.
    item_name text NOT NULL,
    price bigint NOT NULL CHECK (price > 0),
    pickup_at timestamptz NOT NULL,
    -- A request ends at the pickup time. An accepted hold ends 24 hours after it.
    expires_at timestamptz NOT NULL,
    -- The exact address. Kept only while the hold is accepted.
    address text,
    seller_confirmed_at timestamptz,
    buyer_confirmed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    completed_at timestamptz
);
CREATE UNIQUE INDEX holds_one_open_idx ON holds (listing_id, buyer_id) WHERE status IN ('requested', 'accepted');
CREATE UNIQUE INDEX holds_one_accepted_idx ON holds (listing_id) WHERE status = 'accepted';
CREATE INDEX holds_seller_id_idx ON holds (seller_id);
CREATE INDEX holds_buyer_id_idx ON holds (buyer_id);

-- +goose Down
DROP TABLE holds;
ALTER TABLE items DROP COLUMN handed_over_at;
UPDATE listings SET status = 'withdrawn' WHERE status = 'sold';
ALTER TABLE listings DROP CONSTRAINT listings_status_check;
ALTER TABLE listings ADD CONSTRAINT listings_status_check
    CHECK (status IN ('in_review', 'rejected', 'published', 'withdrawn'));
ALTER TABLE listings DROP COLUMN held_until;
