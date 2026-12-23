// Package app joins the modules into one API, for the server, the type generator and the tests.
package app

import (
	"net/http"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/accounts"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/handovers"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/items"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/listings"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/messages"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/moderation"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/notifications"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/httpserver"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/identity"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/notify"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/storage"
)

// New builds the whole API.
func New(pool *pgxpool.Pool, sender notify.CodeSender, provider identity.Provider, files storage.Files) http.Handler {
	users := accounts.NewService(pool, sender, provider)
	things := items.NewService(pool, users, files)
	news := notifications.NewService(pool, users)
	shop := listings.NewService(pool, users, things, news)
	holds := handovers.NewService(pool, users, shop, news)
	chats := messages.NewService(pool, users, shop, news)
	return httpserver.New(pool.Ping, users.Routes, things.Routes, shop.Routes, news.Routes, holds.Routes, chats.Routes,
		moderation.NewService(pool, users, shop, holds, chats, news).Routes)
}
