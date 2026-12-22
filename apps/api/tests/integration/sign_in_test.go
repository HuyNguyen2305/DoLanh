package integration

import (
	"bytes"
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"sync/atomic"
	"testing"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/app"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/database"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/identity"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/notify"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/storage"
)

// inbox stands in for the phones: it keeps the last code sent to each.
type inbox struct {
	codes sync.Map
	down  atomic.Bool
}

func (i *inbox) SendCode(_ context.Context, phone, code string) error {
	if i.down.Load() {
		return errors.New("secret-provider-key rejected")
	}
	i.codes.Store(phone, code)
	return nil
}

type client struct {
	t     *testing.T
	api   http.Handler
	pool  *pgxpool.Pool
	inbox *inbox
	files storage.Files
}

type body map[string]any

func (c client) call(method, path, token string, in body) (int, body, string) {
	c.t.Helper()
	raw, err := json.Marshal(in)
	if err != nil {
		c.t.Fatal(err)
	}
	req := httptest.NewRequestWithContext(c.t.Context(), method, path, bytes.NewReader(raw))
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	rec := httptest.NewRecorder()
	c.api.ServeHTTP(rec, req)
	out := body{}
	_ = json.Unmarshal(rec.Body.Bytes(), &out)
	return rec.Code, out, rec.Body.String()
}

func (c client) want(want int, method, path, token string, in body) body {
	c.t.Helper()
	status, out, raw := c.call(method, path, token, in)
	if status != want {
		c.t.Fatalf("%s %s: got %d, want %d: %s", method, path, status, want, raw)
	}
	return out
}

func (c client) exec(query string, args ...any) {
	c.t.Helper()
	if _, err := c.pool.Exec(c.t.Context(), query, args...); err != nil {
		c.t.Fatal(err)
	}
}

func (c client) count(query string, args ...any) (n int) {
	c.t.Helper()
	if err := c.pool.QueryRow(c.t.Context(), query, args...).Scan(&n); err != nil {
		c.t.Fatal(err)
	}
	return n
}

// signIn returns a session token for the phone.
func (c client) signIn(phone string) string {
	c.t.Helper()
	challenge, code := c.requestCode(phone)
	return c.want(200, "POST", "/auth/sessions", "", body{"challenge": challenge, "code": code})["token"].(string)
}

// requestCode returns the challenge and the code that arrived.
func (c client) requestCode(phone string) (challenge, code string) {
	c.t.Helper()
	challenge = c.want(200, "POST", "/auth/codes", "", body{"phone": phone})["challenge"].(string)
	sent, ok := c.inbox.codes.Load(phone)
	if !ok {
		c.t.Fatal("no code arrived")
	}
	return challenge, sent.(string)
}

func wrong(code string) string {
	if code == "000000" {
		return "000001"
	}
	return "000000"
}

// inParallel runs f n times at once and counts the statuses it returns.
func inParallel(n int, f func() int) map[int]int {
	statuses := make(chan int, n)
	var wg sync.WaitGroup
	for range n {
		wg.Go(func() { statuses <- f() })
	}
	wg.Wait()
	close(statuses)
	counts := map[int]int{}
	for s := range statuses {
		counts[s]++
	}
	return counts
}

func TestSignIn(t *testing.T) {
	t.Parallel()
	url := startDatabase(t)
	db, err := sql.Open("pgx", url)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = db.Close() })
	if _, err := newMigrations(t, db).Up(t.Context()); err != nil {
		t.Fatal(err)
	}
	pool, err := database.Open(t.Context(), url)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)

	var phones atomic.Int64
	run := func(name string, f func(c client, phone string)) {
		t.Run(name, func(t *testing.T) {
			t.Parallel()
			in := &inbox{}
			files, err := storage.OpenLocal(t.TempDir())
			if err != nil {
				t.Fatal(err)
			}
			t.Cleanup(func() { _ = files.Close() })
			c := client{t, app.New(pool, in, identity.Fake{}, files), pool, in, files}
			f(c, fmt.Sprintf("+8490%07d", phones.Add(1)))
		})
	}

	run("new user signs in, sets a name and signs out", func(c client, phone string) {
		challenge, code := c.requestCode(phone)
		session := c.want(200, "POST", "/auth/sessions", "", body{"challenge": challenge, "code": code})
		token := session["token"].(string)
		me := c.want(200, "GET", "/me", token, nil)
		if me["phone"] != phone || me["displayName"] != nil || me["role"] != "user" {
			t.Fatalf("unexpected user: %v", me)
		}
		c.want(422, "PATCH", "/me", token, body{"displayName": "  "})
		if me = c.want(200, "PATCH", "/me", token, body{"displayName": " Chị Hoa "}); me["displayName"] != "Chị Hoa" {
			t.Fatalf("unexpected name: %v", me)
		}
		c.want(204, "DELETE", "/auth/sessions/current", token, nil)
		c.want(401, "GET", "/me", token, nil)
		c.want(401, "PATCH", "/me", token, body{"displayName": "X"})
	})

	run("same phone keeps the same account", func(c client, phone string) {
		ids := map[any]bool{}
		for range 2 {
			challenge, code := c.requestCode(phone)
			session := c.want(200, "POST", "/auth/sessions", "", body{"challenge": challenge, "code": code})
			ids[session["user"].(map[string]any)["id"]] = true
			c.exec("UPDATE login_codes SET created_at = created_at - interval '2 minutes' WHERE phone = $1", phone)
		}
		if len(ids) != 1 {
			t.Fatalf("got %d accounts", len(ids))
		}
	})

	run("missing or made-up session is refused", func(c client, _ string) {
		c.want(401, "GET", "/me", "", nil)
		c.want(401, "GET", "/me", "made-up", nil)
		c.want(401, "PATCH", "/me", "", body{"displayName": "X"})
	})

	run("expired session is refused", func(c client, phone string) {
		challenge, code := c.requestCode(phone)
		token := c.want(200, "POST", "/auth/sessions", "", body{"challenge": challenge, "code": code})["token"].(string)
		c.exec("UPDATE sessions SET expires_at = now() WHERE user_id = (SELECT id FROM users WHERE phone = $1)", phone)
		c.want(401, "GET", "/me", token, nil)
	})

	run("code works once, even in parallel", func(c client, phone string) {
		challenge, code := c.requestCode(phone)
		got := inParallel(5, func() int {
			status, _, _ := c.call("POST", "/auth/sessions", "", body{"challenge": challenge, "code": code})
			return status
		})
		if got[200] != 1 || got[401] != 4 {
			t.Fatalf("got %v", got)
		}
		if n := c.count("SELECT count(*) FROM sessions JOIN users ON users.id = user_id WHERE phone = $1", phone); n != 1 {
			t.Fatalf("got %d sessions", n)
		}
	})

	run("parallel wrong guesses stop at five", func(c client, phone string) {
		challenge, code := c.requestCode(phone)
		inParallel(30, func() int {
			status, _, _ := c.call("POST", "/auth/sessions", "", body{"challenge": challenge, "code": wrong(code)})
			return status
		})
		if n := c.count("SELECT attempts FROM login_codes WHERE phone = $1", phone); n != 5 {
			t.Fatalf("got %d attempts", n)
		}
		c.want(401, "POST", "/auth/sessions", "", body{"challenge": challenge, "code": code})
	})

	run("a wrong guess does not spoil the right one", func(c client, phone string) {
		challenge, code := c.requestCode(phone)
		c.want(401, "POST", "/auth/sessions", "", body{"challenge": challenge, "code": wrong(code)})
		c.want(401, "POST", "/auth/sessions", "", body{"challenge": "other", "code": code})
		c.want(200, "POST", "/auth/sessions", "", body{"challenge": challenge, "code": code})
	})

	run("expired code is refused", func(c client, phone string) {
		challenge, code := c.requestCode(phone)
		c.exec("UPDATE login_codes SET expires_at = now() WHERE phone = $1", phone)
		c.want(401, "POST", "/auth/sessions", "", body{"challenge": challenge, "code": code})
	})

	run("codes are limited per phone", func(c client, phone string) {
		got := inParallel(8, func() int {
			status, _, _ := c.call("POST", "/auth/codes", "", body{"phone": phone})
			return status
		})
		if got[200] != 1 || got[429] != 7 {
			t.Fatalf("parallel requests: got %v", got)
		}
		later := func(gap string, want int) {
			t.Helper()
			c.exec("UPDATE login_codes SET created_at = created_at - $2::text::interval WHERE phone = $1", phone, gap)
			c.want(want, "POST", "/auth/codes", "", body{"phone": phone})
		}
		for range 4 {
			later("2 minutes", 200)
		}
		later("2 minutes", 429) // Five in the last hour.
		for range 5 {
			later("61 minutes", 200)
		}
		later("61 minutes", 429) // Ten in the last day.
	})

	run("old codes are deleted", func(c client, phone string) {
		c.requestCode(phone)
		c.exec("UPDATE login_codes SET created_at = now() - interval '25 hours' WHERE phone = $1", phone)
		c.requestCode("+84980000001")
		if n := c.count("SELECT count(*) FROM login_codes WHERE phone = $1", phone); n != 0 {
			t.Fatalf("got %d old codes", n)
		}
	})

	run("bad phone is refused", func(c client, _ string) {
		c.want(422, "POST", "/auth/codes", "", body{"phone": "12345"})
	})

	run("backup channel delivers when the first fails", func(c client, phone string) {
		zalo := &inbox{}
		zalo.down.Store(true)
		c.api = app.New(pool, notify.WithBackup(zalo, c.inbox), nil, nil)
		challenge, code := c.requestCode(phone)
		c.want(200, "POST", "/auth/sessions", "", body{"challenge": challenge, "code": code})
	})

	run("failed sending is reported without details", func(c client, phone string) {
		c.inbox.down.Store(true)
		status, _, raw := c.call("POST", "/auth/codes", "", body{"phone": phone})
		if status != 503 || strings.Contains(raw, "secret-provider-key") {
			t.Fatalf("got %d %s", status, raw)
		}
	})

	verificationTests(run)
	itemTests(run)
	listingTests(run)
	handoverTests(run)
	notificationTests(run)
	messageTests(run)
	moderationTests(run)

	run("codes and tokens are not stored readable", func(c client, phone string) {
		challenge, code := c.requestCode(phone)
		token := c.want(200, "POST", "/auth/sessions", "", body{"challenge": challenge, "code": code})["token"].(string)
		for _, secret := range []string{challenge, code, token} {
			if n := c.count(`SELECT (SELECT count(*) FROM login_codes WHERE phone = $1 AND $2::text::bytea IN (challenge_hash, code_hash))
				+ (SELECT count(*) FROM sessions WHERE token_hash = $2::text::bytea)`, phone, secret); n != 0 {
				t.Fatal("found a readable secret")
			}
		}
	})
}

func TestDatabaseErrorsStayPrivate(t *testing.T) {
	t.Parallel()
	pool, err := database.Open(t.Context(), startDatabase(t)) // No migrations, so every query fails.
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	c := client{t, app.New(pool, &inbox{}, nil, nil), pool, nil, nil}
	status, _, raw := c.call("POST", "/auth/codes", "", body{"phone": "0901234567"})
	if status != 500 || strings.Contains(raw, "login_codes") {
		t.Fatalf("got %d %s", status, raw)
	}
}
