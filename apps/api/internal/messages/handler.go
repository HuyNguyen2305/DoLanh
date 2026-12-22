package messages

import (
	"context"
	"errors"
	"net/http"

	"github.com/danielgtaylor/huma/v2"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/accounts"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/items"
)

type listOutput struct {
	Body struct {
		Conversations []Conversation `json:"conversations" nullable:"false" doc:"The latest 100"`
	}
}

type conversationOutput struct {
	Body struct {
		Conversation Conversation `json:"conversation"`
		Messages     []Message    `json:"messages" nullable:"false" doc:"The latest 200, oldest first"`
		CanWrite     bool         `json:"canWrite" doc:"False when the item was deleted, or one of the two blocked the other or is suspended"`
	}
}

type startedOutput struct {
	Body struct {
		ConversationID string `json:"conversationId" format:"uuid"`
	}
}

// messageInput is a message to a listing's seller or to a conversation.
type messageInput struct {
	accounts.SessionInput
	ID   string `path:"id" format:"uuid"`
	Body struct {
		Body string `json:"body" doc:"Plain text, 1 to 1000 characters"`
	}
}

// Routes adds the message endpoints to the API.
func (s *Service) Routes(api huma.API) {
	start := operation("start-conversation", http.MethodPost, "/listings/{id}/messages", "Write to the seller of a listing",
		http.StatusForbidden, http.StatusNotFound, http.StatusTooManyRequests)
	start.DefaultStatus = http.StatusCreated
	huma.Register(api, start, func(ctx context.Context, in *messageInput) (*startedOutput, error) {
		user, err := s.accounts.Authenticate(ctx, in.Token())
		if err != nil {
			return nil, httpError(ctx, err)
		}
		id, err := s.Start(ctx, user, in.ID, in.Body.Body)
		if err != nil {
			return nil, httpError(ctx, err)
		}
		out := &startedOutput{}
		out.Body.ConversationID = id
		return out, nil
	})

	huma.Register(api, operation("list-my-conversations", http.MethodGet, "/me/conversations", "Get my conversations"),
		func(ctx context.Context, in *accounts.SessionInput) (*listOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			found, err := s.List(ctx, user.ID)
			if err != nil {
				return nil, httpError(ctx, err)
			}
			out := &listOutput{}
			out.Body.Conversations = found
			return out, nil
		})

	huma.Register(api, operation("get-conversation", http.MethodGet, "/conversations/{id}", "Read a conversation of mine", http.StatusNotFound),
		func(ctx context.Context, in *struct {
			accounts.SessionInput
			ID string `path:"id" format:"uuid"`
		}) (*conversationOutput, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			out := &conversationOutput{}
			out.Body.Conversation, out.Body.Messages, err = s.Get(ctx, user.ID, in.ID)
			if err != nil {
				return nil, httpError(ctx, err)
			}
			if out.Body.CanWrite, err = s.CanWrite(ctx, user.ID, out.Body.Conversation); err != nil {
				return nil, httpError(ctx, err)
			}
			return out, nil
		})

	huma.Register(api, operation("send-message", http.MethodPost, "/conversations/{id}/messages", "Write in a conversation of mine",
		http.StatusForbidden, http.StatusNotFound, http.StatusConflict, http.StatusTooManyRequests),
		func(ctx context.Context, in *messageInput) (*struct{}, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			if err := s.Reply(ctx, user.ID, in.ID, in.Body.Body); err != nil {
				return nil, httpError(ctx, err)
			}
			return nil, nil
		})

	huma.Register(api, operation("read-conversation", http.MethodPost, "/conversations/{id}/read", "Mark a conversation as seen", http.StatusNotFound),
		func(ctx context.Context, in *struct {
			accounts.SessionInput
			ID   string `path:"id" format:"uuid"`
			Body struct {
				UpTo string `json:"upTo" format:"uuid" doc:"The newest message that was shown"`
			}
		}) (*struct{}, error) {
			user, err := s.accounts.Authenticate(ctx, in.Token())
			if err != nil {
				return nil, httpError(ctx, err)
			}
			if err := s.Read(ctx, user.ID, in.ID, in.Body.UpTo); err != nil {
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
	case errors.Is(err, ErrNotAllowed):
		return huma.Error403Forbidden(err.Error())
	case errors.Is(err, ErrClosed):
		return huma.Error409Conflict(err.Error())
	case errors.Is(err, ErrTooMany):
		return huma.Error429TooManyRequests(err.Error())
	default:
		return items.HTTPError(ctx, err)
	}
}
