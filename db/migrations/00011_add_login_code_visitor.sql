-- +goose Up
-- The network address that asked for the code, to limit codes per visitor. Rows are deleted after a day.
ALTER TABLE login_codes ADD COLUMN visitor text NOT NULL DEFAULT '';

-- +goose Down
ALTER TABLE login_codes DROP COLUMN visitor;
