-- name: LockPhone :exec
SELECT pg_advisory_xact_lock(hashtextextended(sqlc.arg(phone)::text, 0));

-- name: CountLoginCodes :one
SELECT
    count(*) FILTER (WHERE created_at > now() - interval '1 minute') AS last_minute,
    count(*) FILTER (WHERE created_at > now() - interval '1 hour') AS last_hour,
    count(*) FILTER (WHERE created_at > now() - interval '1 day') AS last_day
FROM login_codes
WHERE phone = $1;

-- name: CreateLoginCode :exec
INSERT INTO login_codes (challenge_hash, code_hash, phone, expires_at)
VALUES ($1, $2, $3, now() + interval '5 minutes');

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
