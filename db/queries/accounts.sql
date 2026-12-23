-- name: LockLoginCodes :exec
SELECT pg_advisory_xact_lock(hashtextextended('login_codes', 0));

-- name: CountLoginCodes :one
SELECT
    count(*) FILTER (WHERE phone = $1 AND created_at > now() - interval '1 minute') AS phone_minute,
    count(*) FILTER (WHERE phone = $1 AND created_at > now() - interval '1 hour') AS phone_hour,
    count(*) FILTER (WHERE phone = $1) AS phone_day,
    count(*) FILTER (WHERE visitor = $2 AND created_at > now() - interval '1 hour') AS visitor_hour,
    count(*) FILTER (WHERE visitor = $2) AS visitor_day,
    count(*) AS total_day
FROM login_codes
WHERE created_at > now() - interval '1 day';

-- name: CreateLoginCode :exec
INSERT INTO login_codes (challenge_hash, code_hash, phone, visitor, expires_at)
VALUES ($1, $2, $3, $4, now() + interval '5 minutes');

-- name: DeleteOldLoginCodes :exec
DELETE FROM login_codes WHERE created_at < now() - interval '1 day';

-- Counts the attempt before the code is compared, so parallel guesses cannot pass the limit.
-- name: TryLoginCode :one
UPDATE login_codes
SET attempts = attempts + 1
WHERE challenge_hash = $1 AND used_at IS NULL AND expires_at > now() AND attempts < 5
RETURNING phone, code_hash;

-- name: UseLoginCode :execrows
UPDATE login_codes SET used_at = now() WHERE challenge_hash = $1 AND used_at IS NULL;

-- name: FindOrCreateUser :one
INSERT INTO users (phone) VALUES ($1)
ON CONFLICT (phone) DO UPDATE SET phone = excluded.phone
RETURNING *;

-- name: SetDisplayName :one
UPDATE users SET display_name = $2 WHERE id = $1 RETURNING *;

-- name: CreateSession :one
INSERT INTO sessions (token_hash, user_id, expires_at)
VALUES ($1, $2, now() + interval '30 days')
RETURNING expires_at;

-- name: GetSessionUser :one
SELECT users.* FROM sessions
JOIN users ON users.id = sessions.user_id
WHERE sessions.token_hash = $1 AND sessions.expires_at > now();

-- name: DeleteSession :exec
DELETE FROM sessions WHERE token_hash = $1;

-- name: DeleteExpiredSessions :exec
DELETE FROM sessions WHERE expires_at <= now();

-- name: LockUser :one
SELECT * FROM users WHERE id = $1 FOR UPDATE;

-- Checks that ended in an error do not count, because an outage is not the user's fault.
-- A pending check older than a minute was interrupted and no longer blocks a new one.
-- name: CountIdentityChecks :one
SELECT
    count(*) FILTER (WHERE result = 'pending' AND created_at > now() - interval '1 minute') AS running,
    count(*) FILTER (WHERE result <> 'error' AND created_at > now() - interval '1 day') AS last_day
FROM identity_checks
WHERE user_id = $1;

-- name: CreateIdentityCheck :one
INSERT INTO identity_checks (user_id, method) VALUES ($1, $2) RETURNING id;

-- name: FinishIdentityCheck :exec
UPDATE identity_checks
SET result = $2, provider_reference = $3, finished_at = now()
WHERE id = $1;

-- name: MarkUserVerified :exec
UPDATE users SET verified_at = now() WHERE id = $1 AND verified_at IS NULL;

-- name: ListContacts :many
SELECT id, display_name, phone FROM users WHERE id = ANY (sqlc.arg(ids)::uuid[]);

-- name: BlockUser :exec
INSERT INTO blocks (blocker_id, blocked_id) VALUES ($1, $2) ON CONFLICT DO NOTHING;

-- name: UnblockUser :exec
DELETE FROM blocks WHERE blocker_id = $1 AND blocked_id = $2;

-- name: ListBlocked :many
SELECT users.id, users.display_name FROM blocks JOIN users ON users.id = blocked_id
WHERE blocker_id = $1 ORDER BY blocks.created_at DESC;

-- name: CheckContact :one
SELECT
    EXISTS (SELECT 1 FROM users WHERE id IN (sqlc.arg(a), sqlc.arg(b)) AND suspended_for IS NOT NULL) AS suspended,
    EXISTS (
        SELECT 1 FROM blocks
        WHERE (blocker_id = sqlc.arg(a) AND blocked_id = sqlc.arg(b)) OR (blocker_id = sqlc.arg(b) AND blocked_id = sqlc.arg(a))
    ) AS blocked;

-- name: SuspendUser :execrows
UPDATE users SET suspended_for = sqlc.arg(reason)::text WHERE id = sqlc.arg(id) AND role <> 'admin';

-- name: RestoreUser :execrows
UPDATE users SET suspended_for = NULL WHERE id = $1 AND suspended_for IS NOT NULL;

-- Always in the same order, so two reports at once cannot block each other.
-- name: ListAdmins :many
SELECT id FROM users WHERE role = 'admin' ORDER BY id;

-- name: ListSuspended :many
SELECT * FROM users WHERE suspended_for IS NOT NULL ORDER BY display_name, id;

-- name: ListUsers :many
SELECT * FROM users WHERE id = ANY (sqlc.arg(ids)::uuid[]) ORDER BY id;
