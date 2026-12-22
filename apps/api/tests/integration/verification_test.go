package integration

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"

	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/app"
	"github.com/HuyNguyen2305/DoLanh/apps/api/internal/platform/identity"
)

// checker is an identity service whose answer the test decides.
type checker struct {
	calls atomic.Int64
	check func(context.Context) (identity.Result, error)
}

func (*checker) Name() string { return "test" }

func (p *checker) Check(ctx context.Context, _ identity.Person) (identity.Result, error) {
	p.calls.Add(1)
	return p.check(ctx)
}

func answer(verified bool) func(context.Context) (identity.Result, error) {
	return func(context.Context) (identity.Result, error) {
		return identity.Result{Verified: verified, Reference: "ref-1"}, nil
	}
}

func outage(context.Context) (identity.Result, error) {
	return identity.Result{}, errors.New("secret-identity-key rejected")
}

const checksPath = "/me/identity-checks"

const countChecks = `SELECT count(*) FROM identity_checks JOIN users ON users.id = user_id
	WHERE phone = $1 AND result = $2`

// verificationTests share the database that TestSignIn starts.
func verificationTests(run func(string, func(client, string))) {
	use := func(c *client, check func(context.Context) (identity.Result, error)) *checker {
		p := &checker{check: check}
		c.api = app.New(c.pool, c.inbox, p, nil)
		return p
	}

	run("a check needs a session", func(c client, _ string) {
		c.want(401, "POST", checksPath, "", nil)
	})

	run("an approved seller stays verified and is checked once", func(c client, phone string) {
		p := use(&c, answer(true))
		token := c.signIn(phone)
		if me := c.want(200, "GET", "/me", token, nil); me["verified"] != false {

			c.t.Fatalf("new user: %v", me)
		}
		for range 2 {
			if out := c.want(200, "POST", checksPath, token, nil); out["result"] != "verified" {
				c.t.Fatalf("got %v", out)
			}
		}
		if n := p.calls.Load(); n != 1 {
			c.t.Fatalf("identity service called %d times", n)
		}
		c.exec("UPDATE login_codes SET created_at = created_at - interval '2 minutes' WHERE phone = $1", phone)
		if me := c.want(200, "GET", "/me", c.signIn(phone), nil); me["verified"] != true {
			c.t.Fatalf("after a new sign-in: %v", me)
		}
		if n := c.count(countChecks+" AND method = 'test' AND provider_reference = 'ref-1' AND finished_at IS NOT NULL", phone, "verified"); n != 1 {
			c.t.Fatalf("got %d complete records", n)
		}
	})

	run("a refused seller is not verified and gets three tries a day", func(c client, phone string) {
		p := use(&c, answer(false))
		token := c.signIn(phone)
		for range 3 {
			if out := c.want(200, "POST", checksPath, token, nil); out["result"] != "refused" {
				c.t.Fatalf("got %v", out)
			}
		}
		c.want(429, "POST", checksPath, token, nil)
		if n := p.calls.Load(); n != 3 {
			c.t.Fatalf("identity service called %d times", n)
		}
		if me := c.want(200, "GET", "/me", token, nil); me["verified"] != false {
			c.t.Fatalf("got %v", me)
		}
		c.exec(`UPDATE identity_checks SET created_at = created_at - interval '25 hours'
			WHERE user_id = (SELECT id FROM users WHERE phone = $1)`, phone)
		c.want(200, "POST", checksPath, token, nil)
	})

	run("an outage is private and costs no try", func(c client, phone string) {
		p := use(&c, outage)
		token := c.signIn(phone)
		for range 4 {
			status, _, raw := c.call("POST", checksPath, token, nil)
			if status != 503 || strings.Contains(raw, "secret-identity-key") {
				c.t.Fatalf("got %d %s", status, raw)
			}
		}
		p.check = answer(true)
		c.want(200, "POST", checksPath, token, nil)
	})

	run("parallel starts make one check", func(c client, phone string) {
		release := make(chan struct{})
		p := use(&c, func(context.Context) (identity.Result, error) {
			<-release
			return identity.Result{Verified: true}, nil
		})
		token := c.signIn(phone)
		var refused atomic.Int64
		got := inParallel(5, func() int {
			status, _, _ := c.call("POST", checksPath, token, nil)
			if status == 409 && refused.Add(1) == 4 {
				close(release) // Only now may the one running check finish.
			}
			return status
		})
		if got[200] != 1 || got[409] != 4 || p.calls.Load() != 1 {
			c.t.Fatalf("got %v and %d calls", got, p.calls.Load())
		}
	})

	run("an interrupted check does not block the next one", func(c client, phone string) {
		use(&c, answer(true))
		token := c.signIn(phone)
		c.exec(`INSERT INTO identity_checks (user_id, method, created_at)
			SELECT id, 'test', now() - interval '2 minutes' FROM users WHERE phone = $1`, phone)
		c.want(200, "POST", checksPath, token, nil)
	})

	run("the answer is kept when the visitor leaves", func(c client, phone string) {
		ctx, leave := context.WithCancel(c.t.Context())
		use(&c, func(context.Context) (identity.Result, error) {
			leave()
			return identity.Result{Verified: true}, nil
		})
		token := c.signIn(phone)
		req := httptest.NewRequestWithContext(ctx, http.MethodPost, checksPath, nil)
		req.Header.Set("Authorization", "Bearer "+token)
		c.api.ServeHTTP(httptest.NewRecorder(), req)
		if me := c.want(200, "GET", "/me", token, nil); me["verified"] != true {
			c.t.Fatalf("got %v", me)
		}
	})
}
