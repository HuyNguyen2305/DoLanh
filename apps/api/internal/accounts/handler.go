package accounts

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"net/netip"
	"strings"

	"github.com/danielgtaylor/huma/v2"
)

// SessionInput reads the session token. Embed it in the input of any endpoint that needs a signed-in user.
// It must stay exported, because Huma skips private embedded types.
type SessionInput struct {
	Authorization string `header:"Authorization" hidden:"true"`
}

// Token returns the session token, or nothing if there is none.
func (in SessionInput) Token() string {
	token, _ := strings.CutPrefix(in.Authorization, "Bearer ")
	return token
}

type userOutput struct{ Body User }

type codeInput struct {
	Body struct {
		Phone string `json:"phone" maxLength:"30"`
	}
	visitor string
}

// Resolve notes who is asking. Huma calls it before the handler.
func (in *codeInput) Resolve(ctx huma.Context) []error {
	var forwarded []string
	ctx.EachHeader(func(name, value string) {
		if name == "X-Forwarded-For" {
			forwarded = append(forwarded, value)
		}
	})
	in.visitor = visitor(ctx.RemoteAddr(), strings.Join(forwarded, ","))
	return nil
}

// visitor returns the address to count codes by. Only our own network, where the website runs, may pass one on.
// The last address is the one our side added. A visitor can make up those before it.
func visitor(peer, forwarded string) string {
	from, _ := netip.ParseAddrPort(peer)
	addr := from.Addr().Unmap()
	if addr.IsLoopback() || addr.IsPrivate() {
		last := forwarded[strings.LastIndex(forwarded, ",")+1:]
		if passedOn, err := netip.ParseAddr(strings.TrimSpace(last)); err == nil {
			addr = passedOn.Unmap()
		}
	}
	if addr.Is6() {
		// One home or phone gets a whole /64 and can change address within it.
		network, _ := addr.Prefix(64)
		return network.String()
	}
	return addr.String()
}

type codeOutput struct {
	Body struct {
		Challenge string `json:"challenge" doc:"Present this together with the code"`
	}
}

var needsSession = []map[string][]string{{"session": {}}}

// Routes adds the account endpoints to the API.
func (s *Service) Routes(api huma.API) {
	s.routeVerification(api)
	s.routeBlocks(api)

	huma.Register(api, huma.Operation{
		OperationID: "request-code",
		Method:      http.MethodPost,
		Path:        "/auth/codes",
		Summary:     "Send a sign-in code to a phone",
		Errors:      []int{http.StatusTooManyRequests, http.StatusServiceUnavailable},
	}, func(ctx context.Context, in *codeInput) (*codeOutput, error) {
		challenge, err := s.RequestCode(ctx, in.Body.Phone, in.visitor)
		if err != nil {
			return nil, httpError(ctx, err)
		}
		out := &codeOutput{}
		out.Body.Challenge = challenge
		return out, nil
	})

	huma.Register(api, huma.Operation{
		OperationID: "sign-in",
		Method:      http.MethodPost,
		Path:        "/auth/sessions",
		Summary:     "Sign in with a code",
		Errors:      []int{http.StatusUnauthorized},
	}, func(ctx context.Context, in *struct {
		Body struct {
			Challenge string `json:"challenge" maxLength:"100"`
			Code      string `json:"code" maxLength:"20"`
		}
	}) (*struct{ Body Session }, error) {
		session, err := s.SignIn(ctx, in.Body.Challenge, in.Body.Code)
		if err != nil {
			return nil, httpError(ctx, err)
		}
		return &struct{ Body Session }{session}, nil
	})

	huma.Register(api, huma.Operation{
		OperationID: "sign-out",
		Method:      http.MethodDelete,
		Path:        "/auth/sessions/current",
		Summary:     "Sign out",
		Security:    needsSession,
	}, func(ctx context.Context, in *SessionInput) (*struct{}, error) {
		if err := s.SignOut(ctx, in.Token()); err != nil {
			return nil, httpError(ctx, err)
		}
		return nil, nil
	})

	huma.Register(api, huma.Operation{
		OperationID: "get-me",
		Method:      http.MethodGet,
		Path:        "/me",
		Summary:     "Get the signed-in user",
		Security:    needsSession,
		Errors:      []int{http.StatusUnauthorized},
	}, func(ctx context.Context, in *SessionInput) (*userOutput, error) {
		user, err := s.Authenticate(ctx, in.Token())
		if err != nil {
			return nil, httpError(ctx, err)
		}
		return &userOutput{user}, nil
	})

	huma.Register(api, huma.Operation{
		OperationID: "update-me",
		Method:      http.MethodPatch,
		Path:        "/me",
		Summary:     "Change the signed-in user's name",
		Security:    needsSession,
		Errors:      []int{http.StatusUnauthorized},
	}, func(ctx context.Context, in *struct {
		SessionInput
		Body struct {
			DisplayName string `json:"displayName" maxLength:"200"`
		}
	}) (*userOutput, error) {
		user, err := s.Authenticate(ctx, in.Token())
		if err != nil {
			return nil, httpError(ctx, err)
		}
		user, err = s.SetName(ctx, user.ID, in.Body.DisplayName)
		if err != nil {
			return nil, httpError(ctx, err)
		}
		return &userOutput{user}, nil
	})
}

type checkOutput struct {
	Body struct {
		Result string `json:"result" enum:"verified,refused"`
	}
}

func (s *Service) routeVerification(api huma.API) {
	huma.Register(api, huma.Operation{
		OperationID: "verify-seller",
		Method:      http.MethodPost,
		Path:        "/me/identity-checks",
		Summary:     "Check the signed-in user's identity so they can sell",
		Security:    needsSession,
		Errors: []int{
			http.StatusUnauthorized, http.StatusConflict,
			http.StatusTooManyRequests, http.StatusServiceUnavailable,
		},
	}, func(ctx context.Context, in *SessionInput) (*checkOutput, error) {
		user, err := s.Authenticate(ctx, in.Token())
		if err != nil {
			return nil, httpError(ctx, err)
		}
		verified, err := s.VerifySeller(ctx, user)
		if err != nil {
			return nil, httpError(ctx, err)
		}
		out := &checkOutput{}
		out.Body.Result = "refused"
		if verified {
			out.Body.Result = "verified"
		}
		return out, nil
	})
}

// httpError maps the known problems. Huma would put the text of any other error in the response.
func httpError(ctx context.Context, err error) error {
	switch {
	case errors.Is(err, ErrInvalidPhone), errors.Is(err, ErrInvalidName):
		return huma.Error422UnprocessableEntity(err.Error())
	case errors.Is(err, ErrTooManyCodes), errors.Is(err, ErrTooManyChecks):
		return huma.Error429TooManyRequests(err.Error())
	case errors.Is(err, ErrWrongCode), errors.Is(err, ErrSignedOut):
		return huma.Error401Unauthorized(err.Error())
	case errors.Is(err, ErrNoUser):
		return huma.Error404NotFound(err.Error())
	case errors.Is(err, ErrCheckRunning):
		return huma.Error409Conflict(err.Error())
	case errors.Is(err, ErrCheckUnavailable):
		slog.ErrorContext(ctx, "identity check failed", "error", err)
		return huma.Error503ServiceUnavailable(ErrCheckUnavailable.Error())
	case errors.Is(err, ErrDailyTotal):
		slog.ErrorContext(ctx, "daily total of sign-in codes reached")
		return huma.Error503ServiceUnavailable(ErrDailyTotal.Error())
	case errors.Is(err, ErrSendFailed):
		slog.ErrorContext(ctx, "sign-in code not sent", "error", err)
		return huma.Error503ServiceUnavailable(ErrSendFailed.Error())
	default:
		slog.ErrorContext(ctx, "accounts request failed", "error", err)
		return huma.Error500InternalServerError("internal error")
	}
}
