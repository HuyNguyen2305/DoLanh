-- +goose Up
-- Listings no longer wait for an admin. Any that still do are published.
UPDATE listings SET status = 'published', published_at = now() WHERE status = 'in_review';
ALTER TABLE listings ALTER COLUMN status SET DEFAULT 'published';
ALTER TABLE listings ALTER COLUMN published_at SET DEFAULT now();
ALTER TABLE listings DROP CONSTRAINT listings_status_check;
ALTER TABLE listings ADD CONSTRAINT listings_status_check
    CHECK (status IN ('rejected', 'published', 'withdrawn', 'sold'));

DELETE FROM notifications WHERE kind IN ('listing_approved', 'listing_rejected');
ALTER TABLE notifications DROP CONSTRAINT notifications_kind_check;
ALTER TABLE notifications ADD CONSTRAINT notifications_kind_check CHECK (kind IN (
    'listing_removed',
    'hold_requested', 'hold_accepted', 'hold_declined', 'hold_cancelled', 'hold_confirmed', 'hold_completed',
    'message_received'
));

-- +goose Down
ALTER TABLE notifications DROP CONSTRAINT notifications_kind_check;
ALTER TABLE notifications ADD CONSTRAINT notifications_kind_check CHECK (kind IN (
    'listing_approved', 'listing_rejected', 'listing_removed',
    'hold_requested', 'hold_accepted', 'hold_declined', 'hold_cancelled', 'hold_confirmed', 'hold_completed',
    'message_received'
));
ALTER TABLE listings DROP CONSTRAINT listings_status_check;
ALTER TABLE listings ADD CONSTRAINT listings_status_check
    CHECK (status IN ('in_review', 'rejected', 'published', 'withdrawn', 'sold'));
ALTER TABLE listings ALTER COLUMN published_at DROP DEFAULT;
ALTER TABLE listings ALTER COLUMN status SET DEFAULT 'in_review';
