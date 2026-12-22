-- +goose Up
-- Set when an identity check succeeds. Only these users may publish.
ALTER TABLE users ADD COLUMN verified_at timestamptz;

-- Holds no ID numbers or photos. Those stay with the identity service.
CREATE TABLE identity_checks (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    method text NOT NULL,
    provider_reference text,
    result text NOT NULL DEFAULT 'pending' CHECK (result IN ('pending', 'verified', 'refused', 'error')),
    created_at timestamptz NOT NULL DEFAULT now(),
    finished_at timestamptz
);
CREATE INDEX identity_checks_user_id_idx ON identity_checks (user_id, created_at);

-- +goose Down
DROP TABLE identity_checks;
ALTER TABLE users DROP COLUMN verified_at;
