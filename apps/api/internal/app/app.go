// Package app joins the modules into one API, for the server, the type generator and the tests.
package app

import (
	"net/http"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/accounts"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/httpserver"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/notify"
)

// New builds the whole API.
func New(pool *pgxpool.Pool, sender notify.CodeSender) http.Handler {
	return httpserver.New(pool.Ping, accounts.NewService(pool, sender).Routes)
}
