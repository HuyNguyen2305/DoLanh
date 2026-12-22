-- +goose Up
-- An item keeps its record for life, so deleting a user must not silently delete it.
CREATE TABLE items (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    owner_id uuid NOT NULL REFERENCES users (id),
    category text NOT NULL CHECK (category IN ('sofa', 'ban-ghe', 'giuong', 'tu-lanh', 'may-giat', 'den')),
    name text NOT NULL CHECK (btrim(name) <> ''),
    brand text,
    model text,
    size text,
    material text,
    -- Written as on the receipt, in Vietnam. Many receipts show no time.
    purchased_on date NOT NULL,
    purchase_time time,
    price_paid bigint NOT NULL CHECK (price_paid > 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX items_owner_id_idx ON items (owner_id, created_at);

CREATE TABLE coverages (
    item_id uuid NOT NULL REFERENCES items (id) ON DELETE CASCADE,
    kind text NOT NULL CHECK (kind IN ('warranty', 'insurance')),
    provider text NOT NULL CHECK (btrim(provider) <> ''),
    -- Private: a policy or warranty number can be misused.
    number text,
    starts_on date NOT NULL,
    ends_on date NOT NULL CHECK (ends_on >= starts_on),
    transferable boolean NOT NULL,
    PRIMARY KEY (item_id, kind)
);

-- +goose Down
DROP TABLE coverages;
DROP TABLE items;
