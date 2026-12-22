package notifications

import (
	"context"
	"net/http"

	"github.com/danielgtaylor/huma/v2"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/accounts"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/items"
)

type listOutput struct {
	Body struct {
		Notifications []Notification `json:"notifications" nullable:"false" doc:"The latest 50, newest first"`
	}
}

type unreadOutput struct {
	Body struct {
		Unread int64 `json:"unread"`
	}
}

// Routes adds the notification endpoints to the API.
func (s *Service) Routes(api huma.API) {
	huma.Register(api, operation("list-my-notifications", http.MethodGet, "/me/notifications", "Get my latest news"),
		func(ctx context.Context, in *accounts.SessionInput) (*listOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, items.HTTPError(ctx, err)
			}
			found, err := s.List(ctx, user.ID)
			if err != nil {
				return nil, items.HTTPError(ctx, err)
			}
			out := &listOutput{}
			out.Body.Notifications = found
			return out, nil
		})

	huma.Register(api, operation("count-unread-notifications", http.MethodGet, "/me/notifications/unread", "Count the news I have not seen"),
		func(ctx context.Context, in *accounts.SessionInput) (*unreadOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, items.HTTPError(ctx, err)
			}
			n, err := s.Unread(ctx, user.ID)
			if err != nil {
				return nil, items.HTTPError(ctx, err)
			}
			out := &unreadOutput{}
			out.Body.Unread = n
			return out, nil
		})

	huma.Register(api, operation("read-notifications", http.MethodPost, "/me/notifications/read", "Mark my news as seen"),
		func(ctx context.Context, in *struct {
			accounts.SessionInput
			Body struct {
				UpTo string `json:"upTo" format:"uuid" doc:"The newest notification that was shown"`
			}
		}) (*struct{}, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, items.HTTPError(ctx, err)
			}
			if err := s.Read(ctx, user.ID, in.Body.UpTo); err != nil {
				return nil, items.HTTPError(ctx, err)
			}
			return nil, nil
		})
}

func operation(id, method, path, summary string) huma.Operation {
	return huma.Operation{
		OperationID: id, Method: method, Path: path, Summary: summary,
		Security: []map[string][]string{{"session": {}}},
		Errors:   []int{http.StatusUnauthorized},
	}
}
