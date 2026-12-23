package accounts

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/database/db"
)

const (
	maxCodesPerMinute = 1
	maxCodesPerHour   = 5
	maxCodesPerDay    = 10
	// Higher than for a phone, because mobile networks put many customers behind one address.
	maxVisitorCodesPerHour = 20
	maxVisitorCodesPerDay  = 50
	// Caps what one day can cost.
	maxTotalCodesPerDay = 500
)

type store struct{ pool *pgxpool.Pool }

func (s store) saveCode(ctx context.Context, phone, visitor string, challengeHash, codeHash []byte) error {
	// shortcut: old rows are removed here, move this to the worker once it exists.
	if err := db.New(s.pool).DeleteOldLoginCodes(ctx); err != nil {
		return err
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := db.New(tx)
		// One request at a time, or parallel requests would all pass the count.
		if err := q.LockLoginCodes(ctx); err != nil {
			return err
		}
		n, err := q.CountLoginCodes(ctx, db.CountLoginCodesParams{Phone: phone, Visitor: visitor})
		if err != nil {
			return err
		}
		if n.PhoneMinute >= maxCodesPerMinute || n.PhoneHour >= maxCodesPerHour || n.PhoneDay >= maxCodesPerDay ||
			n.VisitorHour >= maxVisitorCodesPerHour || n.VisitorDay >= maxVisitorCodesPerDay {
			return ErrTooManyCodes
		}
		if n.TotalDay >= maxTotalCodesPerDay {
			return ErrDailyTotal
		}
		return q.CreateLoginCode(ctx, db.CreateLoginCodeParams{
			ChallengeHash: challengeHash, CodeHash: codeHash, Phone: phone, Visitor: visitor,
		})
	})
}

func (s store) tryCode(ctx context.Context, challengeHash []byte) (phone string, codeHash []byte, err error) {
	row, err := db.New(s.pool).TryLoginCode(ctx, challengeHash)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", nil, ErrWrongCode
	}
	return row.Phone, row.CodeHash, err
}

func (s store) startSession(ctx context.Context, phone string, challengeHash, tokenHash []byte) (User, time.Time, error) {
	// shortcut: expired sessions are removed here, move this to the worker once it exists.
	if err := db.New(s.pool).DeleteExpiredSessions(ctx); err != nil {
		return User{}, time.Time{}, err
	}
	var user User
	var expiresAt time.Time
	err := pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := db.New(tx)
		used, err := q.UseLoginCode(ctx, challengeHash)
		if err != nil {
			return err
		}
		if used == 0 {
			return ErrWrongCode
		}
		row, err := q.FindOrCreateUser(ctx, phone)
		if err != nil {
			return err
		}
		user = toUser(row)
		expiresAt, err = q.CreateSession(ctx, db.CreateSessionParams{TokenHash: tokenHash, UserID: row.ID})
		return err
	})
	if err != nil {
		return User{}, time.Time{}, err
	}
	return user, expiresAt, nil
}

func (s store) sessionUser(ctx context.Context, tokenHash []byte) (User, error) {
	row, err := db.New(s.pool).GetSessionUser(ctx, tokenHash)
	if errors.Is(err, pgx.ErrNoRows) {
		return User{}, ErrSignedOut
	}
	return toUser(row), err
}

func (s store) endSession(ctx context.Context, tokenHash []byte) error {
	return db.New(s.pool).DeleteSession(ctx, tokenHash)
}

func (s store) setName(ctx context.Context, userID, name string) (User, error) {
	var id pgtype.UUID
	if err := id.Scan(userID); err != nil {
		return User{}, err
	}
	row, err := db.New(s.pool).SetDisplayName(ctx, db.SetDisplayNameParams{
		ID: id, DisplayName: pgtype.Text{String: name, Valid: true},
	})
	return toUser(row), err
}

func (s store) contacts(ctx context.Context, userIDs []string) (map[string]Contact, error) {
	ids := make([]pgtype.UUID, len(userIDs))
	for i, id := range userIDs {
		if err := ids[i].Scan(id); err != nil {
			return nil, err
		}
	}
	rows, err := db.New(s.pool).ListContacts(ctx, ids)
	found := map[string]Contact{}
	for _, row := range rows {
		found[row.ID.String()] = Contact{Name: row.DisplayName.String, Phone: row.Phone}
	}
	return found, err
}

func toUser(row db.User) User {
	u := User{ID: row.ID.String(), Phone: row.Phone, Role: row.Role, Verified: row.VerifiedAt.Valid, Suspension: row.SuspendedFor.String}
	if row.DisplayName.Valid {
		u.DisplayName = &row.DisplayName.String
	}
	return u
}
