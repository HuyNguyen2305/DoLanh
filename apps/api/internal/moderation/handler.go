package moderation

import (
	"context"
	"errors"
	"net/http"

	"github.com/danielgtaylor/huma/v2"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/accounts"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/handovers"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/items"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/listings"
)

type reportsOutput struct {
	Body struct {
		Reports []Summary `json:"reports" nullable:"false" doc:"At most 100, the longest waiting first"`
	}
}

type suspendedOutput struct {
	Body struct {
		People []Party `json:"people" nullable:"false"`
	}
}

type pathInput struct {
	accounts.SessionInput
	ID string `path:"id" format:"uuid"`
}

// Routes adds the report endpoints to the API.
func (s *Service) Routes(api huma.API) {
	report := operation("report", http.MethodPost, "/reports", "Tell the admins about a listing, a conversation or a hold",
		http.StatusForbidden, http.StatusNotFound, http.StatusConflict, http.StatusTooManyRequests)
	huma.Register(api, report, func(ctx context.Context, in *struct {
		accounts.SessionInput
		Body NewReport
	}) (*struct{}, error) {
		user, err := s.accounts.Authenticate(ctx, in.Token())
		if err != nil {
			return nil, httpError(ctx, err)
		}
		if err := s.Report(ctx, user.ID, in.Body); err != nil {
			return nil, httpError(ctx, err)
		}
		return nil, nil
	})

	huma.Register(api, operation("list-reports", http.MethodGet, "/admin/reports", "Get what was reported and not decided yet", http.StatusForbidden),
		func(ctx context.Context, in *accounts.SessionInput) (*reportsOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			found, err := s.Waiting(ctx, user)
			if err != nil {
				return nil, httpError(ctx, err)
			}
			out := &reportsOutput{}
			out.Body.Reports = found
			return out, nil
		})

	huma.Register(api, operation("get-report", http.MethodGet, "/admin/reports/{id}", "Read a report and what it is about. Reading a conversation is logged",
		http.StatusForbidden, http.StatusNotFound),
		func(ctx context.Context, in *pathInput) (*struct{ Body Case }, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			found, err := s.Open(ctx, user, in.ID)
			if err != nil {
				return nil, httpError(ctx, err)
			}
			return &struct{ Body Case }{found}, nil
		})

	huma.Register(api, operation("decide-report", http.MethodPost, "/admin/reports/{id}/decision", "Act on a report and close it, with every other one about the same thing",
		http.StatusForbidden, http.StatusNotFound, http.StatusConflict),
		func(ctx context.Context, in *struct {
			accounts.SessionInput
			ID   string `path:"id" format:"uuid"`
			Body Decision
		}) (*struct{}, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			if err := s.Decide(ctx, user, in.ID, in.Body); err != nil {
				return nil, httpError(ctx, err)
			}
			return nil, nil
		})

	huma.Register(api, operation("list-suspended", http.MethodGet, "/admin/suspended", "Get the suspended accounts", http.StatusForbidden),
		func(ctx context.Context, in *accounts.SessionInput) (*suspendedOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			found, err := s.Suspended(ctx, user)
			if err != nil {
				return nil, httpError(ctx, err)
			}
			out := &suspendedOutput{}
			out.Body.People = found
			return out, nil
		})

	huma.Register(api, operation("restore-user", http.MethodDelete, "/admin/suspended/{id}", "End a suspension", http.StatusForbidden, http.StatusNotFound),
		func(ctx context.Context, in *pathInput) (*struct{}, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			if err := s.Restore(ctx, user, in.ID); err != nil {
				return nil, httpError(ctx, err)
			}
			return nil, nil
		})
}

func operation(id, method, path, summary string, errors ...int) huma.Operation {
	return huma.Operation{
		OperationID: id, Method: method, Path: path, Summary: summary,
		Security: []map[string][]string{{"session": {}}},
		Errors:   append(errors, http.StatusUnauthorized),
	}
}

func httpError(ctx context.Context, err error) error {
	switch {
	case errors.Is(err, ErrOwn), errors.Is(err, listings.ErrNotAdmin):
		return huma.Error403Forbidden(err.Error())
	case errors.Is(err, accounts.ErrNoUser):
		return huma.Error404NotFound(err.Error())
	case errors.Is(err, ErrReported), errors.Is(err, ErrGone), errors.Is(err, handovers.ErrNotOpen), errors.Is(err, accounts.ErrIsAdmin):
		return huma.Error409Conflict(err.Error())
	case errors.Is(err, ErrTooMany):
		return huma.Error429TooManyRequests(err.Error())
	default:
		return items.HTTPError(ctx, err)
	}
}
