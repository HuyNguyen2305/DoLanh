package integration

import (
	"bytes"
	"encoding/json"
	"image"
	"image/png"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"
)

func sofa() body {
	return body{
		"category": "sofa", "name": "Sofa vải", "brand": "Nhà Mộc", "purchasedOn": "2026-03-14",
		"purchaseTime": "14:30", "pricePaid": 9800000,
		"warranty": body{"provider": "Nhà Mộc", "number": "BH-1", "endsOn": "2028-03-14", "transferable": true},
	}
}

// itemTests share the database that TestSignIn starts.
func itemTests(run func(string, func(client, string))) {
	run("items need a session", func(c client, _ string) {
		c.want(401, "GET", "/items", "", nil)
		c.want(401, "POST", "/items", "", sofa())
	})

	run("an owner records, changes and deletes an item", func(c client, phone string) {
		token := c.signIn(phone)
		if raw := list(c, token); !strings.Contains(raw, `"items":[]`) {
			c.t.Fatalf("a new user has %s", raw)
		}
		id := c.want(201, "POST", "/items", token, sofa())["id"].(string)

		got := c.want(200, "GET", "/items/"+id, token, nil)
		warranty := got["warranty"].(map[string]any)
		if got["purchasedOn"] != "2026-03-14" || got["purchaseTime"] != "14:30" || got["pricePaid"] != 9800000.0 {
			c.t.Fatalf("got %v", got)
		}
		if warranty["startsOn"] != "2026-03-14" || warranty["number"] != "BH-1" || warranty["transferable"] != true {
			c.t.Fatalf("got %v", warranty)
		}

		change := sofa()
		delete(change, "warranty")
		delete(change, "purchaseTime")
		change["name"] = "Sofa cũ"
		change["insurance"] = body{"provider": "An Gia", "startsOn": "2026-04-01", "endsOn": "2027-03-31", "transferable": false}
		c.want(200, "PUT", "/items/"+id, token, change)
		got = c.want(200, "GET", "/items/"+id, token, nil)
		if got["name"] != "Sofa cũ" || got["warranty"] != nil || got["purchaseTime"] != nil || got["insurance"] == nil {
			c.t.Fatalf("after the change: %v", got)
		}

		second := c.want(201, "POST", "/items", token, sofa())["id"].(string)
		if raw := list(c, token); strings.Index(raw, second) > strings.Index(raw, id) || strings.Count(raw, `"warranty"`) != 1 {
			c.t.Fatalf("not newest first, or coverages mixed up: %s", raw)
		}

		c.want(204, "DELETE", "/items/"+id, token, nil)
		c.want(404, "GET", "/items/"+id, token, nil)
		c.want(404, "DELETE", "/items/"+id, token, nil)
		if n := c.count("SELECT count(*) FROM coverages WHERE item_id = $1", id); n != 0 {
			c.t.Fatalf("%d coverages stayed behind", n)
		}
	})

	run("nobody else can see or touch an item", func(c client, phone string) {
		owner := c.signIn(phone)
		id := c.want(201, "POST", "/items", owner, sofa())["id"].(string)
		stranger := c.signIn("+84399" + phone[len(phone)-6:])
		c.want(404, "GET", "/items/"+id, stranger, nil)
		c.want(404, "PUT", "/items/"+id, stranger, sofa())
		c.want(404, "DELETE", "/items/"+id, stranger, nil)
		if raw := list(c, stranger); strings.Contains(raw, id) {
			c.t.Fatal("a stranger sees the item")
		}
		if got := c.want(200, "GET", "/items/"+id, owner, nil); got["warranty"] == nil {
			c.t.Fatal("a stranger changed the item")
		}
	})

	run("mistakes name their field and save nothing", func(c client, phone string) {
		token := c.signIn(phone)
		for location, change := range map[string]func(body){
			"body.category":        func(b body) { b["category"] = "xe" },
			"body.purchasedOn":     func(b body) { b["purchasedOn"] = "2999-01-01" },
			"body.pricePaid":       func(b body) { b["pricePaid"] = 95 },
			"body.warranty.endsOn": func(b body) { b["warranty"].(body)["endsOn"] = "2020-01-01" },
		} {
			item := sofa()
			change(item)
			status, _, raw := c.call("POST", "/items", token, item)
			if status != 422 || !strings.Contains(raw, `"location":"`+location+`"`) {
				c.t.Errorf("%s: got %d %s", location, status, raw)
			}
		}
		if raw := list(c, token); !strings.Contains(raw, `"items":[]`) {
			c.t.Fatalf("saved %s", raw)
		}
	})

	run("one person can record 200 items", func(c client, phone string) {
		token := c.signIn(phone)
		c.exec(`INSERT INTO items (owner_id, category, name, purchased_on, price_paid)
			SELECT id, 'den', 'Đèn', '2026-01-01', 100000 FROM users, generate_series(1, 199) WHERE phone = $1`, phone)
		c.want(201, "POST", "/items", token, sofa())
		c.want(409, "POST", "/items", token, sofa())
	})

	run("photos and papers are kept, shown and deleted with their item", func(c client, phone string) {
		token := c.signIn(phone)
		id := c.want(201, "POST", "/items", token, sofa())["id"].(string)
		photo := c.upload(201, id, "photo", "IMG_1.png", token, picture(c.t))
		paper := c.upload(201, id, "receipt", "hóa đơn.pdf", token, pdf)
		if photo["contentType"] != "image/jpeg" || paper["name"] != "hóa đơn.pdf" {
			c.t.Fatalf("got %v and %v", photo, paper)
		}

		path := "/items/" + id + "/files/"
		rec := c.download(path+paper["id"].(string), token)
		if rec.Code != 200 || rec.Body.String() != string(pdf) || rec.Header().Get("Content-Type") != "application/pdf" ||
			!strings.HasPrefix(rec.Header().Get("Content-Disposition"), "attachment") ||
			rec.Header().Get("X-Content-Type-Options") != "nosniff" || rec.Header().Get("Cache-Control") != "private, no-store" {
			c.t.Fatalf("got %d %v", rec.Code, rec.Header())
		}
		if rec := c.download(path+photo["id"].(string), token); rec.Header().Get("Content-Type") != "image/jpeg" {
			c.t.Fatalf("got %d %v", rec.Code, rec.Header())
		}
		// Changing the details must not lose the files.
		if got := c.want(200, "PUT", "/items/"+id, token, sofa()); len(got["files"].([]any)) != 2 {
			c.t.Fatalf("got %v", got["files"])
		}

		key := func(file body) (key string) {
			if err := c.pool.QueryRow(c.t.Context(), "SELECT storage_key FROM item_files WHERE id = $1", file["id"]).Scan(&key); err != nil {
				c.t.Fatal(err)
			}
			return key
		}
		photoKey, paperKey := key(photo), key(paper)
		c.want(204, "DELETE", path+photo["id"].(string), token, nil)
		c.want(404, "GET", path+photo["id"].(string), token, nil)
		c.want(204, "DELETE", "/items/"+id, token, nil)
		for _, key := range []string{photoKey, paperKey} {
			if _, err := c.files.Get(c.t.Context(), key); err == nil {
				c.t.Errorf("%s is still in storage", key)
			}
		}
	})

	run("nobody else can reach a file", func(c client, phone string) {
		owner := c.signIn(phone)
		id := c.want(201, "POST", "/items", owner, sofa())["id"].(string)
		path := "/items/" + id + "/files/" + c.upload(201, id, "receipt", "a.pdf", owner, pdf)["id"].(string)
		stranger := c.signIn("+84388" + phone[len(phone)-6:])
		theirs := c.want(201, "POST", "/items", stranger, sofa())["id"].(string)
		c.want(401, "GET", path, "", nil)
		c.want(404, "GET", path, stranger, nil)
		c.want(404, "GET", strings.Replace(path, id, theirs, 1), stranger, nil)
		c.want(404, "DELETE", path, stranger, nil)
		c.upload(404, id, "photo", "a.png", stranger, picture(c.t))
		c.want(200, "GET", "/items/"+id, owner, nil)
		if rec := c.download(path, owner); rec.Code != 200 {
			c.t.Fatalf("the owner gets %d", rec.Code)
		}
	})

	run("wrong, large and too many files are refused", func(c client, phone string) {
		token := c.signIn(phone)
		id := c.want(201, "POST", "/items", token, sofa())["id"].(string)
		c.upload(415, id, "photo", "a.jpg", token, []byte("<script>alert(1)</script>"))
		c.upload(415, id, "photo", "a.pdf", token, pdf)
		c.upload(415, id, "receipt", "a.html", token, []byte("<html></html>"))
		c.upload(422, id, "passport", "a.pdf", token, pdf)
		c.upload(413, id, "receipt", "a.pdf", token, append(pdf, make([]byte, 10<<20)...))
		var got map[int]int
		raw := picture(c.t)
		got = inParallel(14, func() int { return c.send(id, "photo", "a.png", token, raw).Code })
		if got[201] != 12 || got[409] != 2 {
			c.t.Fatalf("got %v", got)
		}
		c.upload(201, id, "manual", "a.pdf", token, pdf) // Papers have their own limit.
	})
}

var pdf = []byte("%PDF-1.7\nexample")

func picture(t *testing.T) []byte {
	t.Helper()
	var buf bytes.Buffer
	if err := png.Encode(&buf, image.NewGray(image.Rect(0, 0, 30, 20))); err != nil {
		t.Fatal(err)
	}
	return buf.Bytes()
}

func (c client) send(itemID, kind, name, token string, data []byte) *httptest.ResponseRecorder {
	query := url.Values{"kind": {kind}, "name": {name}}
	req := httptest.NewRequestWithContext(c.t.Context(), http.MethodPost, "/items/"+itemID+"/files?"+query.Encode(), bytes.NewReader(data))
	req.Header.Set("Content-Type", "application/octet-stream")
	req.Header.Set("Authorization", "Bearer "+token)
	rec := httptest.NewRecorder()
	c.api.ServeHTTP(rec, req)
	return rec
}

func (c client) upload(want int, itemID, kind, name, token string, data []byte) body {
	c.t.Helper()
	rec := c.send(itemID, kind, name, token, data)
	if rec.Code != want {
		c.t.Fatalf("uploading %s %s: got %d, want %d: %s", kind, name, rec.Code, want, rec.Body)
	}
	out := body{}
	_ = json.Unmarshal(rec.Body.Bytes(), &out)
	return out
}

func (c client) download(path, token string) *httptest.ResponseRecorder {
	req := httptest.NewRequestWithContext(c.t.Context(), http.MethodGet, path, nil)
	req.Header.Set("Authorization", "Bearer "+token)
	rec := httptest.NewRecorder()
	c.api.ServeHTTP(rec, req)
	return rec
}

func list(c client, token string) string {
	c.t.Helper()
	status, _, raw := c.call("GET", "/items", token, nil)
	if status != 200 {
		c.t.Fatalf("listing: %d %s", status, raw)
	}
	return raw
}
