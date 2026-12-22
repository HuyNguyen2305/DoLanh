package items

import (
	"context"
	"errors"
	"log/slog"
	"net/http"

	"github.com/danielgtaylor/huma/v2"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/accounts"
)

type itemPath struct {
	accounts.SessionInput
	ID string `path:"id" format:"uuid"`
}

type itemOutput struct{ Body Item }

type listOutput struct {
	Body struct {
		Items []Item `json:"items" nullable:"false"`
	}
}

// Routes adds the item endpoints to the API. Every one of them works on the signed-in user's own items.
func (s *Service) Routes(api huma.API) {
	operation := func(id, method, path, summary string, errors ...int) huma.Operation {
		return huma.Operation{
			OperationID: id, Method: method, Path: path, Summary: summary,
			Security: []map[string][]string{{"session": {}}},
			Errors:   append(errors, http.StatusUnauthorized),
		}
	}

	huma.Register(api, operation("list-items", http.MethodGet, "/items", "List my items"),
		func(ctx context.Context, in *accounts.SessionInput) (*listOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			items, err := s.List(ctx, user.ID)
			if err != nil {
				return nil, httpError(ctx, err)
			}
			out := &listOutput{}
			out.Body.Items = items
			return out, nil
		})

	create := operation("create-item", http.MethodPost, "/items", "Record an item", http.StatusConflict)
	create.DefaultStatus = http.StatusCreated
	huma.Register(api, create, func(ctx context.Context, in *struct {
		accounts.SessionInput
		Body Details
	}) (*itemOutput, error) {
		user, err := s.accounts.Authenticate(ctx, in.Token())
		if err != nil {
			return nil, httpError(ctx, err)
		}
		item, err := s.Create(ctx, user.ID, in.Body)
		if err != nil {
			return nil, httpError(ctx, err)
		}
		return &itemOutput{item}, nil
	})

	huma.Register(api, operation("get-item", http.MethodGet, "/items/{id}", "Get one of my items", http.StatusNotFound),
		func(ctx context.Context, in *itemPath) (*itemOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			item, err := s.Get(ctx, user.ID, in.ID)
			if err != nil {
				return nil, httpError(ctx, err)
			}
			return &itemOutput{item}, nil
		})

	huma.Register(api, operation("update-item", http.MethodPut, "/items/{id}", "Replace the details of my item", http.StatusNotFound),
		func(ctx context.Context, in *struct {
			accounts.SessionInput
			ID   string `path:"id" format:"uuid"`
			Body Details
		}) (*itemOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			item, err := s.Update(ctx, user.ID, in.ID, in.Body)
			if err != nil {
				return nil, httpError(ctx, err)
			}
			return &itemOutput{item}, nil
		})

	huma.Register(api, operation("delete-item", http.MethodDelete, "/items/{id}", "Delete my item", http.StatusNotFound),
		func(ctx context.Context, in *itemPath) (*struct{}, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			if err := s.Delete(ctx, user.ID, in.ID); err != nil {
				return nil, httpError(ctx, err)
			}
			return nil, nil
		})
}

// httpError maps the known problems. Huma would put the text of any other error in the response.
func httpError(ctx context.Context, err error) error {
	var field *FieldError
	switch {
	case errors.As(err, &field):
		// The same form Huma uses for its own checks.
		return huma.Error422UnprocessableEntity("validation failed",
			&huma.ErrorDetail{Location: "body." + field.Field, Message: field.Message})
	case errors.Is(err, accounts.ErrSignedOut):
		return huma.Error401Unauthorized(err.Error())
	case errors.Is(err, ErrNotFound):
		return huma.Error404NotFound(err.Error())
	case errors.Is(err, ErrTooMany):
		return huma.Error409Conflict(err.Error())
	default:
		slog.ErrorContext(ctx, "items request failed", "error", err)
		return huma.Error500InternalServerError("internal error")
	}
}
