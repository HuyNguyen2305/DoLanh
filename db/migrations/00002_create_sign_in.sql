-- +goose Up
-- A new user has no name until they fill it in after their first sign-in.
ALTER TABLE users ALTER COLUMN display_name DROP NOT NULL;

CREATE TABLE login_codes (
    challenge_hash bytea PRIMARY KEY,
    code_hash bytea NOT NULL,
    phone text NOT NULL,
    attempts integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    used_at timestamptz
);
CREATE INDEX login_codes_phone_idx ON login_codes (phone, created_at);

CREATE TABLE sessions (
    token_hash bytea PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_user_id_idx ON sessions (user_id);

-- +goose Down
DROP TABLE sessions;
DROP TABLE login_codes;
UPDATE users SET display_name = 'Người dùng' WHERE display_name IS NULL;
ALTER TABLE users ALTER COLUMN display_name SET NOT NULL;
