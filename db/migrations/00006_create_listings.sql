-- +goose Up
-- Set while an item is for sale or in review. Its record and files cannot change then.
ALTER TABLE items ADD COLUMN listed boolean NOT NULL DEFAULT false;

CREATE TABLE listings (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    item_id uuid NOT NULL REFERENCES items (id) ON DELETE CASCADE,
    seller_id uuid NOT NULL REFERENCES users (id),
    status text NOT NULL DEFAULT 'in_review' CHECK (status IN ('in_review', 'rejected', 'published', 'withdrawn')),
    price bigint NOT NULL CHECK (price > 0),
    condition text NOT NULL CHECK (condition IN ('nhu-moi', 'tot', 'da-dung')),
    flaws text,
    ward text NOT NULL CHECK (btrim(ward) <> ''),
    city text NOT NULL,
    must_go_by date NOT NULL,
    -- What the public sees of the item, as it was reviewed. Never holds policy numbers or papers.
    item jsonb NOT NULL,
    -- Copied out of the item for searching.
    category text NOT NULL,
    warranty_ends_on date,
    search_text text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    published_at timestamptz,
    reviewed_by uuid REFERENCES users (id),
    reviewed_at timestamptz,
    review_note text
);
CREATE UNIQUE INDEX listings_one_active_idx ON listings (item_id) WHERE status IN ('in_review', 'published');
CREATE INDEX listings_status_idx ON listings (status, published_at);
CREATE INDEX listings_seller_id_idx ON listings (seller_id);

-- +goose Down
DROP TABLE listings;
ALTER TABLE items DROP COLUMN listed;
