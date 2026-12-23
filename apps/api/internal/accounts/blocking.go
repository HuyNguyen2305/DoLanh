package accounts

import (
	"context"
	"errors"
	"net/http"

	"github.com/danielgtaylor/huma/v2"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/database/db"
)

// Why two people may not deal with each other. Neither says who blocked whom.
var (
	ErrBlocked   = errors.New("these two people cannot contact each other")
	ErrSuspended = errors.New("a suspended account cannot sell, reserve or write")
	ErrNoUser    = errors.New("no such person")
	ErrIsAdmin   = errors.New("an admin cannot be suspended")
)

// Person is someone the user blocked.
type Person struct {
	ID   string `json:"id" format:"uuid"`
	Name string `json:"name"`
}

// Block stops two people from writing to each other or agreeing on a pickup. A hold that is already accepted goes on.
func (s *Service) Block(ctx context.Context, userID, otherID string) error {
	ids, err := toUUIDs(userID, otherID)
	if err != nil {
		return err
	}
	err = db.New(s.store.pool).BlockUser(ctx, db.BlockUserParams{BlockerID: ids[0], BlockedID: ids[1]})
	// Nobody has this id, or it is the user's own.
	if refused := (*pgconn.PgError)(nil); errors.As(err, &refused) && (refused.Code == "23503" || refused.Code == "23514") {
		return ErrNoUser
	}
	return err
}

// Unblock takes a block back. Without a block it does nothing.
func (s *Service) Unblock(ctx context.Context, userID, otherID string) error {
	ids, err := toUUIDs(userID, otherID)
	if err != nil {
		return err
	}
	return db.New(s.store.pool).UnblockUser(ctx, db.UnblockUserParams{BlockerID: ids[0], BlockedID: ids[1]})
}

// Blocked returns the people this user blocked, the latest first.
func (s *Service) Blocked(ctx context.Context, userID string) ([]Person, error) {
	ids, err := toUUIDs(userID)
	if err != nil {
		return nil, err
	}
	rows, err := db.New(s.store.pool).ListBlocked(ctx, ids[0])
	out := make([]Person, len(rows))
	for i, row := range rows {
		out[i] = Person{ID: row.ID.String(), Name: row.DisplayName.String}
	}
	return out, err
}

// CheckContact refuses two people when one blocked the other or is suspended.
// Other modules call it before anything new starts between them. conn may be a transaction.
func (s *Service) CheckContact(ctx context.Context, conn db.DBTX, a, b pgtype.UUID) error {
	found, err := db.New(conn).CheckContact(ctx, db.CheckContactParams{A: a, B: b})
	switch {
	case err != nil:
		return err
	case found.Suspended:
		return ErrSuspended
	case found.Blocked:
		return ErrBlocked
	}
	return nil
}

// These are for the moderation and handovers modules, which decide who may call them.

// Suspend stops a person from selling, reserving and writing. They can still sign in and read why.
func (s *Service) Suspend(ctx context.Context, tx pgx.Tx, id pgtype.UUID, reason string) error {
	n, err := db.New(tx).SuspendUser(ctx, db.SuspendUserParams{ID: id, Reason: reason})
	if err == nil && n == 0 {
		return ErrIsAdmin
	}
	return err
}

// Restore ends a suspension.
func (s *Service) Restore(ctx context.Context, tx pgx.Tx, id pgtype.UUID) error {
	n, err := db.New(tx).RestoreUser(ctx, id)
	if err == nil && n == 0 {
		return ErrNoUser
	}
	return err
}

// Admins returns the ids of all admins.
func (s *Service) Admins(ctx context.Context, tx pgx.Tx) ([]pgtype.UUID, error) {
	return db.New(tx).ListAdmins(ctx)
}

// Suspended returns everyone who is suspended.
func (s *Service) Suspended(ctx context.Context) ([]User, error) {
	rows, err := db.New(s.store.pool).ListSuspended(ctx)
	return toUsers(rows), err
}

// Users returns these people. conn may be a transaction.
func (s *Service) Users(ctx context.Context, conn db.DBTX, ids ...pgtype.UUID) ([]User, error) {
	rows, err := db.New(conn).ListUsers(ctx, ids)
	return toUsers(rows), err
}

func toUsers(rows []db.User) []User {
	out := make([]User, len(rows))
	for i, row := range rows {
		out[i] = toUser(row)
	}
	return out
}

func toUUIDs(ids ...string) ([]pgtype.UUID, error) {
	out := make([]pgtype.UUID, len(ids))
	for i, id := range ids {
		if err := out[i].Scan(id); err != nil {
			return nil, err
		}
	}
	return out, nil
}

type blocksOutput struct {
	Body struct {
		People []Person `json:"people" nullable:"false"`
	}
}

func (s *Service) routeBlocks(api huma.API) {
	huma.Register(api, huma.Operation{
		OperationID: "list-my-blocks", Method: http.MethodGet, Path: "/me/blocks",
		Summary: "Get the people I blocked", Security: needsSession, Errors: []int{http.StatusUnauthorized},
	}, func(ctx context.Context, in *SessionInput) (*blocksOutput, error) {
		user, err := s.Authenticate(ctx, in.Token())
		if err != nil {
			return nil, httpError(ctx, err)
		}
		people, err := s.Blocked(ctx, user.ID)
		if err != nil {
			return nil, httpError(ctx, err)
		}
		out := &blocksOutput{}
		out.Body.People = people
		return out, nil
	})

	for _, step := range []struct {
		id, method, summary string
		do                  func(ctx context.Context, userID, otherID string) error
	}{
		{"block-user", http.MethodPut, "Stop someone from writing to me or reserving from me", s.Block},
		{"unblock-user", http.MethodDelete, "Take a block back", s.Unblock},
	} {
		huma.Register(api, huma.Operation{
			OperationID: step.id, Method: step.method, Path: "/me/blocks/{userId}",
			Summary: step.summary, Security: needsSession, Errors: []int{http.StatusUnauthorized, http.StatusNotFound},
		}, func(ctx context.Context, in *struct {
			SessionInput
			UserID string `path:"userId" format:"uuid"`
		}) (*struct{}, error) {
			user, err := s.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			if err := step.do(ctx, user.ID, in.UserID); err != nil {
				return nil, httpError(ctx, err)
			}
			return nil, nil
		})
	}
}
