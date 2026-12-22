-- +goose Up
-- The files themselves are in file storage. This says whose they are and what they show.
CREATE TABLE item_files (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    item_id uuid NOT NULL REFERENCES items (id) ON DELETE CASCADE,
    kind text NOT NULL CHECK (kind IN ('photo', 'receipt', 'warranty', 'insurance', 'manual', 'other')),
    name text NOT NULL,
    content_type text NOT NULL,
    size integer NOT NULL CHECK (size > 0),
    storage_key text NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX item_files_item_id_idx ON item_files (item_id, created_at);

-- +goose Down
DROP TABLE item_files;
