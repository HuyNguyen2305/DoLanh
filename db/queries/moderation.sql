-- name: CountReportsLastDay :one
SELECT count(*) FROM reports WHERE reporter_id = $1 AND created_at > now() - interval '1 day';

-- name: CreateReport :execrows
INSERT INTO reports (reporter_id, subject_id, about, target_id, listing_id, item_name, reason, note)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
ON CONFLICT (reporter_id, target_id) WHERE closed_at IS NULL DO NOTHING;

-- One row for each reported thing, the longest waiting first.
-- name: ListOpenReports :many
SELECT sqlc.embed(reports), waiting.count FROM reports
JOIN (
    SELECT min(r.id::text)::uuid AS first_id, count(*) FROM reports AS r WHERE r.closed_at IS NULL GROUP BY r.target_id
) AS waiting ON waiting.first_id = reports.id
ORDER BY reports.id LIMIT 100;

-- Every open report about the same thing as this one.
-- name: ListSameTarget :many
SELECT * FROM reports
WHERE target_id = (SELECT r.target_id FROM reports AS r WHERE r.id = $1) AND closed_at IS NULL
ORDER BY id;

-- name: LockSameTarget :many
SELECT * FROM reports
WHERE target_id = (SELECT r.target_id FROM reports AS r WHERE r.id = $1) AND closed_at IS NULL
ORDER BY id
FOR UPDATE;

-- name: CloseReports :exec
UPDATE reports SET closed_at = now() WHERE id = ANY (sqlc.arg(ids)::uuid[]);

-- name: CountReportsAbout :many
SELECT subject_id, count(*) FROM reports WHERE subject_id = ANY (sqlc.arg(ids)::uuid[]) GROUP BY subject_id;

-- name: AddAudit :exec
INSERT INTO audit_log (admin_id, action, report_id, user_id, note) VALUES ($1, $2, $3, $4, $5);
