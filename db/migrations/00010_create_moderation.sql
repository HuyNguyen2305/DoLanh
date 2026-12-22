-- +goose Up
-- Why the account may not sell, reserve or write. Empty for almost everyone. The person can read it.
ALTER TABLE users ADD COLUMN suspended_for text;

CREATE TABLE blocks (
    blocker_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    blocked_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE CHECK (blocked_id <> blocker_id),
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (blocker_id, blocked_id)
);

CREATE TABLE reports (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    reporter_id uuid NOT NULL REFERENCES users (id),
    -- The person it is about: the seller of a listing, or the other person in a conversation or hold.
    subject_id uuid NOT NULL REFERENCES users (id) CHECK (subject_id <> reporter_id),
    about text NOT NULL CHECK (about IN ('listing', 'conversation', 'hold')),
    -- No foreign key, so deleting an item does not delete a report about it.
    target_id uuid NOT NULL,
    listing_id uuid REFERENCES listings (id) ON DELETE SET NULL,
    item_name text NOT NULL,
    reason text NOT NULL CHECK (reason IN ('scam', 'wrong_info', 'prohibited', 'abuse', 'handover', 'other')),
    note text,
    created_at timestamptz NOT NULL DEFAULT now(),
    closed_at timestamptz
);
CREATE UNIQUE INDEX reports_one_open_idx ON reports (reporter_id, target_id) WHERE closed_at IS NULL;
CREATE INDEX reports_target_id_idx ON reports (target_id);
CREATE INDEX reports_subject_id_idx ON reports (subject_id);

-- What admins did and read. Rows are only ever added.
CREATE TABLE audit_log (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    admin_id uuid NOT NULL REFERENCES users (id),
    action text NOT NULL CHECK (action IN (
        'read_conversation', 'dismiss', 'take_down', 'complete_hold', 'cancel_hold', 'suspend', 'restore'
    )),
    report_id uuid REFERENCES reports (id),
    user_id uuid REFERENCES users (id),
    note text,
    created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE notifications DROP CONSTRAINT notifications_kind_check;
ALTER TABLE notifications ADD CONSTRAINT notifications_kind_check CHECK (kind IN (
    'listing_approved', 'listing_rejected', 'listing_removed',
    'hold_requested', 'hold_accepted', 'hold_declined', 'hold_cancelled', 'hold_confirmed', 'hold_completed',
    'message_received'
));

-- +goose Down
DELETE FROM notifications WHERE kind = 'listing_removed';
ALTER TABLE notifications DROP CONSTRAINT notifications_kind_check;
ALTER TABLE notifications ADD CONSTRAINT notifications_kind_check CHECK (kind IN (
    'listing_approved', 'listing_rejected',
    'hold_requested', 'hold_accepted', 'hold_declined', 'hold_cancelled', 'hold_confirmed', 'hold_completed',
    'message_received'
));
DROP TABLE audit_log;
DROP TABLE reports;
DROP TABLE blocks;
ALTER TABLE users DROP COLUMN suspended_for;
