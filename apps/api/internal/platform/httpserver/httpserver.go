package httpserver

import (
	"context"
	"log/slog"
	"net/http"
	"time"

	"github.com/danielgtaylor/huma/v2"
	"github.com/danielgtaylor/huma/v2/adapters/humachi"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
)

type healthOutput struct {
	Body struct {
		Status string `json:"status" enum:"ok"`
	}
}

// New builds the API. ping reports whether the database can be reached.
func New(ping func(context.Context) error) http.Handler {
	router := chi.NewRouter()
	router.Use(middleware.Recoverer)
	api := humachi.New(router, huma.DefaultConfig("Đồ Lành API", "0.1.0"))

	huma.Register(api, huma.Operation{
		OperationID: "get-health",
		Method:      http.MethodGet,
		Path:        "/health",
		Summary:     "Check that the API and its database work",
		Errors:      []int{http.StatusServiceUnavailable},
	}, func(ctx context.Context, _ *struct{}) (*healthOutput, error) {
		ctx, cancel := context.WithTimeout(ctx, 2*time.Second)
		defer cancel()
		if err := ping(ctx); err != nil {
			// The cause can name hosts and users, so it goes to the log only.
			slog.ErrorContext(ctx, "health check failed", "error", err)
			return nil, huma.Error503ServiceUnavailable("database unavailable")
		}
		out := &healthOutput{}
		out.Body.Status = "ok"
		return out, nil
	})
	return router
}
