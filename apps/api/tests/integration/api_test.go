package integration

import (
	"context"
	"database/sql"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"

	"github.com/pressly/goose/v3"
	"github.com/testcontainers/testcontainers-go"
	"github.com/testcontainers/testcontainers-go/modules/postgres"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/app"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/database"

	_ "github.com/jackc/pgx/v5/stdlib"
)

// startDatabase runs an empty PostgreSQL in Docker and returns its URL.
func startDatabase(t *testing.T) string {
	t.Helper()
	ctr, err := postgres.Run(t.Context(), "postgres:18-alpine", postgres.BasicWaitStrategies())
	testcontainers.CleanupContainer(t, ctr)
	if err != nil {
		t.Fatal(err)
	}
	url, err := ctr.ConnectionString(t.Context(), "sslmode=disable")
	if err != nil {
		t.Fatal(err)
	}
	return url
}

func newMigrations(t *testing.T, db *sql.DB) *goose.Provider {
	t.Helper()
	migrations, err := goose.NewProvider(goose.DialectPostgres, db, os.DirFS("../../../../db/migrations"))
	if err != nil {
		t.Fatal(err)
	}
	return migrations
}

func TestMigrations(t *testing.T) {
	t.Parallel()
	db, err := sql.Open("pgx", startDatabase(t))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = db.Close() })
	migrations := newMigrations(t, db)
	// Up, down and up again proves every migration can be undone.
	if _, err := migrations.Up(t.Context()); err != nil {
		t.Fatal(err)
	}
	// A user without a name must not block going back to when names were required.
	if _, err := db.ExecContext(t.Context(), "INSERT INTO users (phone) VALUES ('+84900000009')"); err != nil {
		t.Fatal(err)
	}
	if _, err := migrations.DownTo(t.Context(), 0); err != nil {
		t.Fatal(err)
	}
	if _, err := migrations.Up(t.Context()); err != nil {
		t.Fatal(err)
	}

	insert := "INSERT INTO users (phone, display_name, role) VALUES ($1, $2, $3)"
	if _, err := db.ExecContext(t.Context(), insert, "+84900000001", "Test", "user"); err != nil {
		t.Fatal(err)
	}
	for _, bad := range []struct{ name, phone, display, role string }{
		{"same phone twice", "+84900000001", "Test", "user"},
		{"local phone format", "0900000002", "Test", "user"},
		{"blank name", "+84900000003", " ", "user"},
		{"unknown role", "+84900000004", "Test", "owner"},
	} {
		if _, err := db.ExecContext(t.Context(), insert, bad.phone, bad.display, bad.role); err == nil {
			t.Errorf("%s: insert should fail", bad.name)
		}
	}
}

func TestHealthFollowsDatabase(t *testing.T) {
	t.Parallel()
	pool, err := database.Open(t.Context(), startDatabase(t))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	api := app.New(pool, nil, nil, nil)

	check := func(want int) {
		t.Helper()
		rec := httptest.NewRecorder()
		api.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/health", nil))
		if rec.Code != want {
			t.Fatalf("got %d, want %d: %s", rec.Code, want, rec.Body)
		}
	}
	check(http.StatusOK)
	pool.Close()
	check(http.StatusServiceUnavailable)
}

func TestOpenFailsWithoutDatabase(t *testing.T) {
	t.Parallel()
	pool, err := database.Open(context.Background(), "postgres://x:x@127.0.0.1:1/x?connect_timeout=2")
	if err == nil {
		pool.Close()
		t.Fatal("expected an error")
	}
}
