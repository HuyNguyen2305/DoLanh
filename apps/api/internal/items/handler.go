package items

import (
	"context"
	"errors"
	"log/slog"
	"mime"
	"net/http"
	"strings"
	"time"

	"github.com/danielgtaylor/huma/v2"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/accounts"
)

// ItemPath names one item. Like SessionInput it must stay exported, because it is embedded.
type ItemPath struct {
	accounts.SessionInput
	ID string `path:"id" format:"uuid"`
}

type itemOutput struct{ Body Item }

type listOutput struct {
	Body struct {
		Items []Item `json:"items" nullable:"false"`
	}
}

func operation(id, method, path, summary string, errors ...int) huma.Operation {
	return huma.Operation{
		OperationID: id, Method: method, Path: path, Summary: summary,
		Security: []map[string][]string{{"session": {}}},
		Errors:   append(errors, http.StatusUnauthorized),
	}
}

// Routes adds the item endpoints to the API. Every one of them works on the signed-in user's own items.
func (s *Service) Routes(api huma.API) {
	s.routeFiles(api)

	huma.Register(api, operation("list-items", http.MethodGet, "/items", "List my items"),
		func(ctx context.Context, in *accounts.SessionInput) (*listOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, HTTPError(ctx, err)
			}
			items, err := s.List(ctx, user.ID)
			if err != nil {
				return nil, HTTPError(ctx, err)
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
			return nil, HTTPError(ctx, err)
		}
		item, err := s.Create(ctx, user.ID, in.Body)
		if err != nil {
			return nil, HTTPError(ctx, err)
		}
		return &itemOutput{item}, nil
	})

	huma.Register(api, operation("get-item", http.MethodGet, "/items/{id}", "Get one of my items", http.StatusNotFound),
		func(ctx context.Context, in *ItemPath) (*itemOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, HTTPError(ctx, err)
			}
			item, err := s.Get(ctx, user.ID, in.ID)
			if err != nil {
				return nil, HTTPError(ctx, err)
			}
			return &itemOutput{item}, nil
		})

	huma.Register(api, operation("update-item", http.MethodPut, "/items/{id}", "Replace the details of my item", http.StatusNotFound, http.StatusConflict),
		func(ctx context.Context, in *struct {
			accounts.SessionInput
			ID   string `path:"id" format:"uuid"`
			Body Details
		}) (*itemOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, HTTPError(ctx, err)
			}
			item, err := s.Update(ctx, user.ID, in.ID, in.Body)
			if err != nil {
				return nil, HTTPError(ctx, err)
			}
			return &itemOutput{item}, nil
		})

	huma.Register(api, operation("delete-item", http.MethodDelete, "/items/{id}", "Delete my item", http.StatusNotFound, http.StatusConflict),
		func(ctx context.Context, in *ItemPath) (*struct{}, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, HTTPError(ctx, err)
			}
			if err := s.Delete(ctx, user.ID, in.ID); err != nil {
				return nil, HTTPError(ctx, err)
			}
			return nil, nil
		})
}

type fileOutput struct{ Body File }

// FilePath names one file of an item.
type FilePath struct {
	ItemPath
	FileID string `path:"fileId" format:"uuid"`
}

// ContentOutput sends a private file to the browser.
type ContentOutput struct {
	ContentType  string `header:"Content-Type"`
	Disposition  string `header:"Content-Disposition"`
	CacheControl string `header:"Cache-Control"`
	NoSniff      string `header:"X-Content-Type-Options"`
	Body         []byte
}

// NewContent prepares a file so that nothing keeps it or runs it.
func NewContent(file File, data []byte) *ContentOutput {
	show := "inline"
	if !strings.HasPrefix(file.ContentType, "image/") {
		show = "attachment" // A PDF can hold scripts, so it does not open inside our site.
	}
	return &ContentOutput{
		ContentType:  file.ContentType,
		Disposition:  mime.FormatMediaType(show, map[string]string{"filename": file.Name}),
		CacheControl: "private, no-store",
		NoSniff:      "nosniff",
		Body:         data,
	}
}

func (s *Service) routeFiles(api huma.API) {
	add := operation("add-file", http.MethodPost, "/items/{id}/files", "Add a photo or a paper to my item",
		http.StatusNotFound, http.StatusConflict, http.StatusRequestEntityTooLarge, http.StatusUnsupportedMediaType)
	add.DefaultStatus = http.StatusCreated
	add.MaxBodyBytes = maxFileBytes
	add.BodyReadTimeout = time.Minute // Phones can be on a slow connection.
	huma.Register(api, add, func(ctx context.Context, in *struct {
		ItemPath
		Kind    string `query:"kind" required:"true" enum:"photo,receipt,warranty,insurance,manual,other"`
		Name    string `query:"name" maxLength:"500"`
		RawBody []byte `contentType:"application/octet-stream"`
	}) (*fileOutput, error) {
		user, err := s.accounts.Authenticate(ctx, in.Token())
		if err != nil {
			return nil, HTTPError(ctx, err)
		}
		file, err := s.AddFile(ctx, user.ID, in.ID, in.Kind, in.Name, in.RawBody)
		if err != nil {
			return nil, HTTPError(ctx, err)
		}
		return &fileOutput{file}, nil
	})

	huma.Register(api, operation("get-file", http.MethodGet, "/items/{id}/files/{fileId}", "Read a file of my item", http.StatusNotFound),
		func(ctx context.Context, in *FilePath) (*ContentOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, HTTPError(ctx, err)
			}
			file, data, err := s.ReadFile(ctx, user.ID, in.ID, in.FileID)
			if err != nil {
				return nil, HTTPError(ctx, err)
			}
			return NewContent(file, data), nil
		})

	huma.Register(api, operation("delete-file", http.MethodDelete, "/items/{id}/files/{fileId}", "Delete a file of my item", http.StatusNotFound, http.StatusConflict),
		func(ctx context.Context, in *FilePath) (*struct{}, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, HTTPError(ctx, err)
			}
			if err := s.DeleteFile(ctx, user.ID, in.ID, in.FileID); err != nil {
				return nil, HTTPError(ctx, err)
			}
			return nil, nil
		})
}

// HTTPError maps the known problems. Huma would put the text of any other error in the response.
func HTTPError(ctx context.Context, err error) error {
	var field *FieldError
	switch {
	case errors.As(err, &field):
		// The same form Huma uses for its own checks.
		return huma.Error422UnprocessableEntity("validation failed",
			&huma.ErrorDetail{Location: "body." + field.Field, Message: field.Message})
	case errors.Is(err, accounts.ErrSignedOut):
		return huma.Error401Unauthorized(err.Error())
	case errors.Is(err, accounts.ErrBlocked), errors.Is(err, accounts.ErrSuspended):
		return huma.Error403Forbidden(err.Error())
	case errors.Is(err, ErrNotFound):
		return huma.Error404NotFound(err.Error())
	case errors.Is(err, ErrTooMany), errors.Is(err, ErrTooManyFiles), errors.Is(err, ErrListed), errors.Is(err, ErrHistory):
		return huma.Error409Conflict(err.Error())
	case errors.Is(err, ErrUnsupported):
		return huma.Error415UnsupportedMediaType(err.Error())
	default:
		slog.ErrorContext(ctx, "request failed", "error", err)
		return huma.Error500InternalServerError("internal error")
	}
}
