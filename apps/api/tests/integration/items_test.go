package integration

import (
	"strings"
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
}

func list(c client, token string) string {
	c.t.Helper()
	status, _, raw := c.call("GET", "/items", token, nil)
	if status != 200 {
		c.t.Fatalf("listing: %d %s", status, raw)
	}
	return raw
}
