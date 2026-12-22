package handovers

import (
	"context"
	"errors"
	"net/http"
	"time"

	"github.com/danielgtaylor/huma/v2"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/accounts"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/items"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/listings"
)

type listOutput struct {
	Body struct {
		Holds []Hold `json:"holds" nullable:"false"`
	}
}

// Routes adds the hold endpoints to the API.
func (s *Service) Routes(api huma.API) {
	request := operation("request-hold", http.MethodPost, "/listings/{id}/holds", "Ask to hold a listing for a pickup",
		http.StatusForbidden, http.StatusNotFound, http.StatusConflict, http.StatusTooManyRequests)
	request.DefaultStatus = http.StatusCreated
	huma.Register(api, request, func(ctx context.Context, in *struct {
		accounts.SessionInput
		ID   string `path:"id" format:"uuid"`
		Body struct {
			PickupAt time.Time `json:"pickupAt"`
		}
	}) (*struct{ Body Hold }, error) {
		user, err := s.accounts.Authenticate(ctx, in.Token())
		if err != nil {
			return nil, httpError(ctx, err)
		}
		hold, err := s.Request(ctx, user, in.ID, in.Body.PickupAt)
		if err != nil {
			return nil, httpError(ctx, err)
		}
		return &struct{ Body Hold }{hold}, nil
	})

	huma.Register(api, operation("list-my-holds", http.MethodGet, "/me/holds", "Get my holds as buyer and as seller"),
		func(ctx context.Context, in *accounts.SessionInput) (*listOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			holds, err := s.List(ctx, user.ID)
			if err != nil {
				return nil, httpError(ctx, err)
			}
			out := &listOutput{}
			out.Body.Holds = holds
			return out, nil
		})

	huma.Register(api, operation("accept-hold", http.MethodPost, "/holds/{id}/accept", "Accept a request and share the address",
		http.StatusForbidden, http.StatusNotFound, http.StatusConflict),
		func(ctx context.Context, in *struct {
			accounts.SessionInput
			ID   string `path:"id" format:"uuid"`
			Body struct {
				Address string `json:"address" maxLength:"200" doc:"Shown only to this buyer, while the hold lasts"`
			}
		}) (*struct{}, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			if err := s.Accept(ctx, user.ID, in.ID, in.Body.Address); err != nil {
				return nil, httpError(ctx, err)
			}
			return nil, nil
		})

	huma.Register(api, operation("get-hold-paper", http.MethodGet, "/holds/{id}/papers/{fileId}", "Read a paper of the item I hold", http.StatusNotFound),
		func(ctx context.Context, in *items.FilePath) (*items.ContentOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			file, data, err := s.ReadPaper(ctx, user.ID, in.ID, in.FileID)
			if err != nil {
				return nil, httpError(ctx, err)
			}
			return items.NewContent(file, data), nil
		})

	for _, step := range []struct {
		name, summary string
		do            func(ctx context.Context, userID, id string) error
	}{
		{"decline", "Refuse a request", s.Decline},
		{"cancel", "End my request, or an accepted hold", s.Cancel},
		{"confirm", "Say that the item changed hands", s.Confirm},
	} {
		huma.Register(api, operation(step.name+"-hold", http.MethodPost, "/holds/{id}/"+step.name, step.summary,
			http.StatusForbidden, http.StatusNotFound, http.StatusConflict),
			func(ctx context.Context, in *struct {
				accounts.SessionInput
				ID string `path:"id" format:"uuid"`
			}) (*struct{}, error) {
				user, err := s.accounts.Authenticate(ctx, in.Token())
				if err != nil {
					return nil, httpError(ctx, err)
				}
				if err := step.do(ctx, user.ID, in.ID); err != nil {
					return nil, httpError(ctx, err)
				}
				return nil, nil
			})
	}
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
	case errors.Is(err, ErrNotAllowed):
		return huma.Error403Forbidden(err.Error())
	case errors.Is(err, ErrAlreadyOpen), errors.Is(err, ErrNotOpen), errors.Is(err, listings.ErrHeld):
		return huma.Error409Conflict(err.Error())
	case errors.Is(err, ErrTooMany):
		return huma.Error429TooManyRequests(err.Error())
	default:
		return items.HTTPError(ctx, err)
	}
}
