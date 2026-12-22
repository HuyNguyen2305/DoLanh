package accounts

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/database/db"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/identity"
)

// Problems with a seller check that a caller can explain.
var (
	ErrCheckRunning     = errors.New("an identity check is already running")
	ErrTooManyChecks    = errors.New("too many identity checks today")
	ErrCheckUnavailable = errors.New("identity service unavailable")
)

const (
	maxChecksPerDay = 3
	checkTimeout    = 10 * time.Second
	saveTimeout     = 5 * time.Second
)

// VerifySeller checks the user's identity and reports whether they are now verified.
// A user who is already verified is not checked again.
func (s *Service) VerifySeller(ctx context.Context, user User) (bool, error) {
	checkID, verified, err := s.store.beginCheck(ctx, user.ID, s.identity.Name())
	if err != nil || verified {
		return verified, err
	}

	checkCtx, cancel := context.WithTimeout(ctx, checkTimeout)
	defer cancel()
	result, checkErr := s.identity.Check(checkCtx, identity.Person{Phone: user.Phone})

	// Save the answer even if the visitor has left, because the check may have cost money.
	saveCtx, cancelSave := context.WithTimeout(context.WithoutCancel(ctx), saveTimeout)
	defer cancelSave()
	outcome := "refused"
	switch {
	case checkErr != nil:
		outcome = "error"
	case result.Verified:
		outcome = "verified"
	}
	if err := s.store.finishCheck(saveCtx, checkID, user.ID, outcome, result.Reference); err != nil {
		return false, err
	}
	if checkErr != nil {
		return false, fmt.Errorf("%w: %w", ErrCheckUnavailable, checkErr)
	}
	return result.Verified, nil
}

// beginCheck reserves a check, or reports that the user is already verified.
func (s store) beginCheck(ctx context.Context, userID, method string) (checkID pgtype.UUID, verified bool, err error) {
	var id pgtype.UUID
	if err := id.Scan(userID); err != nil {
		return checkID, false, err
	}
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := db.New(tx)
		// The lock makes parallel requests wait here, so a double click starts one check.
		user, err := q.LockUser(ctx, id)
		if err != nil {
			return err
		}
		if user.VerifiedAt.Valid {
			verified = true
			return nil
		}
		n, err := q.CountIdentityChecks(ctx, id)
		if err != nil {
			return err
		}
		if n.Running > 0 {
			return ErrCheckRunning
		}
		if n.LastDay >= maxChecksPerDay {
			return ErrTooManyChecks
		}
		checkID, err = q.CreateIdentityCheck(ctx, db.CreateIdentityCheckParams{UserID: id, Method: method})
		return err
	})
	return checkID, verified, err
}

func (s store) finishCheck(ctx context.Context, checkID pgtype.UUID, userID, outcome, reference string) error {
	var id pgtype.UUID
	if err := id.Scan(userID); err != nil {
		return err
	}
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := db.New(tx)
		err := q.FinishIdentityCheck(ctx, db.FinishIdentityCheckParams{
			ID: checkID, Result: outcome,
			ProviderReference: pgtype.Text{String: reference, Valid: reference != ""},
		})
		if err != nil || outcome != "verified" {
			return err
		}
		return q.MarkUserVerified(ctx, id)
	})
}
