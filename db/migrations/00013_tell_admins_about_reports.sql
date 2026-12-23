-- +goose Up
-- A conversation can be reported after its item was deleted, and then there is no listing.
ALTER TABLE notifications ALTER COLUMN listing_id DROP NOT NULL;
ALTER TABLE notifications DROP CONSTRAINT notifications_kind_check;
ALTER TABLE notifications ADD CONSTRAINT notifications_kind_check CHECK (kind IN (
    'listing_removed',
    'hold_requested', 'hold_accepted', 'hold_declined', 'hold_cancelled', 'hold_confirmed', 'hold_completed',
    'message_received', 'report_received'
));

-- +goose Down
DELETE FROM notifications WHERE kind = 'report_received';
ALTER TABLE notifications DROP CONSTRAINT notifications_kind_check;
ALTER TABLE notifications ADD CONSTRAINT notifications_kind_check CHECK (kind IN (
    'listing_removed',
    'hold_requested', 'hold_accepted', 'hold_declined', 'hold_cancelled', 'hold_confirmed', 'hold_completed',
    'message_received'
));
ALTER TABLE notifications ALTER COLUMN listing_id SET NOT NULL;
