package integration

import (
	"strings"
	"time"
)

// me returns the user's id.
func (c client) me(token string) string {
	c.t.Helper()
	return c.want(200, "GET", "/me", token, nil)["id"].(string)
}

func (c client) report(want int, token, about, id string) {
	c.t.Helper()
	c.want(want, "POST", "/reports", token, body{"about": about, "targetId": id, "reason": "scam", "note": "Đòi cọc trước"})
}

// reported returns the id of the case about something. Other tests share the list.
func (c client) reported(about, target string) (id string) {
	c.t.Helper()
	if err := c.pool.QueryRow(c.t.Context(), "SELECT id FROM reports WHERE about = $1 AND target_id = $2 AND closed_at IS NULL ORDER BY id LIMIT 1", about, target).Scan(&id); err != nil {
		c.t.Fatal(err)
	}
	return id
}

func (c client) audited(action, admin string) int {
	c.t.Helper()
	return c.count("SELECT count(*) FROM audit_log WHERE action = $1 AND admin_id = $2", action, admin)
}

// moderationTests share the database that TestSignIn starts.
func moderationTests(run func(string, func(client, string))) {
	const one, two, three = "+84355", "+84344", "+84333"
	accept := body{"address": address}

	run("a block stops messages, new requests and accepting, in both directions", func(c client, phone string) {
		seller, _, listing := c.published(phone)
		buyer := c.buyer(one, phone)
		chat := c.write(buyer, listing, "Alo")
		hold := c.request(buyer, listing)
		other := c.want(200, "GET", "/conversations/"+chat, seller, nil)["conversation"].(map[string]any)["otherId"].(string)
		if h, _ := c.hold(seller, hold); h["otherId"] != other || other != c.me(buyer) {
			c.t.Fatalf("got %v", h)
		}
		for _, side := range []struct{ blocker, blocked, id string }{{seller, buyer, other}, {buyer, seller, c.me(seller)}} {
			c.want(204, "PUT", "/me/blocks/"+side.id, side.blocker, nil)
			c.want(204, "PUT", "/me/blocks/"+side.id, side.blocker, nil)
			if _, _, raw := c.call("GET", "/me/blocks", side.blocker, nil); strings.Count(raw, side.id) != 1 || strings.Contains(raw, "+84") {
				c.t.Fatalf("got %s", raw)
			}
			if _, _, raw := c.call("GET", "/me/blocks", side.blocked, nil); strings.Contains(raw, `"id"`) {
				c.t.Fatalf("the other person sees a block: %s", raw)
			}
			for _, who := range []string{seller, buyer} {
				c.want(403, "POST", "/conversations/"+chat+"/messages", who, body{"body": "x"})
				if got := c.want(200, "GET", "/conversations/"+chat, who, nil); got["canWrite"] != false {
					c.t.Fatalf("got %v", got)
				}
			}
			c.want(403, "POST", "/listings/"+listing+"/messages", buyer, body{"body": "x"})
			c.want(403, "POST", "/listings/"+listing+"/holds", buyer, pickup(time.Hour))
			c.want(403, "POST", "/holds/"+hold+"/accept", seller, accept)
			c.want(204, "DELETE", "/me/blocks/"+side.id, side.blocker, nil)
			c.want(204, "DELETE", "/me/blocks/"+side.id, side.blocker, nil)
		}
		c.want(204, "POST", "/conversations/"+chat+"/messages", buyer, body{"body": "x"})
		c.want(204, "POST", "/holds/"+hold+"/accept", seller, accept)
		// An accepted hold goes on.
		c.want(204, "PUT", "/me/blocks/"+other, seller, nil)
		c.want(204, "POST", "/holds/"+hold+"/confirm", buyer, nil)

		c.want(404, "PUT", "/me/blocks/"+other, buyer, nil)
		c.want(404, "PUT", "/me/blocks/00000000-0000-0000-0000-000000000009", buyer, nil)
		c.want(401, "PUT", "/me/blocks/"+other, "", nil)
		c.want(401, "GET", "/me/blocks", "", nil)
	})

	run("only people who may see a thing report it, once, and only admins read reports", func(c client, phone string) {
		seller, _, listing := c.published(phone)
		buyer, stranger := c.buyer(one, phone), c.buyer(two, phone)
		chat, hold := c.write(buyer, listing, "Alo"), c.request(buyer, listing)
		c.report(401, "", "listing", listing)
		c.report(403, seller, "listing", listing)
		c.report(404, stranger, "conversation", chat)
		c.report(404, stranger, "hold", hold)
		c.report(404, stranger, "listing", chat)
		c.want(422, "POST", "/reports", buyer, body{"about": "hold", "targetId": hold, "reason": "scam", "note": " "})
		c.want(422, "POST", "/reports", buyer, body{"about": "listing", "targetId": listing, "reason": "other"})
		c.report(204, buyer, "listing", listing)
		c.report(409, buyer, "listing", listing)
		c.report(204, seller, "conversation", chat)
		c.report(204, seller, "hold", hold)
		id := c.reported("listing", listing)
		for _, who := range []string{buyer, seller} {
			c.want(403, "GET", "/admin/reports", who, nil)
			c.want(403, "GET", "/admin/reports/"+id, who, nil)
			c.want(403, "POST", "/admin/reports/"+id+"/decision", who, body{"action": "dismiss"})
			c.want(403, "GET", "/admin/suspended", who, nil)
			c.want(403, "DELETE", "/admin/suspended/"+c.me(who), who, nil)
		}
		c.want(401, "GET", "/admin/reports/"+id, "", nil)
		if got := c.news(seller); strings.Contains(got, "listing_removed") {
			c.t.Fatalf("got %q", got)
		}

		c.exec("INSERT INTO reports (reporter_id, subject_id, about, target_id, item_name, reason) SELECT reporter_id, subject_id, about, uuidv7(), 'x', 'scam' FROM reports, generate_series(1, 9) WHERE id = $1", id)
		c.report(429, buyer, "conversation", chat)
		c.exec("UPDATE reports SET closed_at = now() WHERE item_name = 'x' AND reporter_id = $1", c.me(buyer))
	})

	run("an admin reads a reported conversation up to the report, and that is written down", func(c client, phone string) {
		seller, itemID, listing := c.published(phone)
		buyer, admin := c.buyer(one, phone), c.admin(phone)
		chat := c.write(buyer, listing, "Trước khi báo")
		c.report(204, buyer, "conversation", chat)
		c.want(204, "POST", "/conversations/"+chat+"/messages", buyer, body{"body": "Sau khi báo"})
		id := c.reported("conversation", chat)
		// Both may use the same name, and the item may be gone, so the case itself says who sells.
		c.want(204, "POST", "/listings/"+listing+"/withdraw", seller, nil)
		c.want(204, "DELETE", "/items/"+itemID, seller, nil)
		_, got, raw := c.call("GET", "/admin/reports/"+id, admin, nil)
		if !strings.Contains(raw, "Trước khi báo") || strings.Contains(raw, "Sau khi báo") || len(got["people"].([]any)) != 2 || got["sellerId"] != c.me(seller) || got["listing"] != nil {
			c.t.Fatalf("got %s", raw)
		}
		if n := c.audited("read_conversation", c.me(admin)); n != 1 {
			c.t.Fatalf("%d entries", n)
		}
		// Only through a report: not as an admin, and not once it is closed.
		c.want(404, "GET", "/conversations/"+chat, admin, nil)
		c.want(204, "POST", "/admin/reports/"+id+"/decision", admin, body{"action": "dismiss"})
		c.want(404, "GET", "/admin/reports/"+id, admin, nil)
		c.report(204, buyer, "conversation", chat)
	})

	run("a listing is taken down while someone holds it", func(c client, phone string) {
		seller, itemID, listing := c.published(phone)
		first, second, admin := c.buyer(one, phone), c.buyer(two, phone), c.admin(phone)
		held, asked := c.request(first, listing), c.request(second, listing)
		c.want(204, "POST", "/holds/"+held+"/accept", seller, accept)
		c.report(204, first, "listing", listing)
		c.report(204, second, "listing", listing)
		id := c.reported("listing", listing)
		c.want(422, "POST", "/admin/reports/"+id+"/decision", admin, body{"action": "take_down"})
		c.want(409, "POST", "/admin/reports/"+id+"/decision", admin, body{"action": "cancel_hold", "note": "x"})
		if got := c.want(200, "GET", "/admin/reports/"+id, admin, nil); len(got["complaints"].([]any)) != 2 || got["listing"] == nil || got["sellerId"] != c.me(seller) {
			c.t.Fatalf("got %v", got)
		}
		got := inParallel(2, func() int {
			status, _, _ := c.call("POST", "/admin/reports/"+id+"/decision", admin, body{"action": "take_down", "note": "Ảnh lấy trên mạng"})
			return status
		})
		if got[204] != 1 || got[404] != 1 {
			c.t.Fatalf("got %v", got)
		}
		c.want(404, "GET", "/listings/"+listing, "", nil)
		for token, id := range map[string]string{first: held, second: asked} {
			if h, raw := c.hold(token, id); h["status"] != "cancelled" || strings.Contains(raw, address) {
				c.t.Fatalf("got %s", raw)
			}
		}
		if n := c.count("SELECT count(*) FROM reports WHERE target_id = $1 AND closed_at IS NULL", listing); n != 0 {
			c.t.Fatalf("%d still open", n)
		}
		if got := c.news(seller); !strings.HasPrefix(got, "listing_removed*") {
			c.t.Fatalf("got %q", got)
		}
		_, own, raw := c.call("GET", "/me/listings", seller, nil)
		if own["listings"].([]any)[0].(map[string]any)["reviewNote"] != "Ảnh lấy trên mạng" {
			c.t.Fatalf("got %s", raw)
		}
		// The seller can correct the item and send it in again.
		c.want(201, "POST", "/listings", seller, draft(itemID))
	})

	run("every admin but the reporter hears about a report", func(c client, phone string) {
		seller, itemID, listing := c.published(phone)
		buyer, admin := c.buyer(one, phone), c.admin(phone)
		reporter := c.buyer(two, phone)
		c.exec("UPDATE users SET role = 'admin' WHERE id = $1", c.me(reporter))
		told := func(who string) int {
			c.t.Helper()
			// Other tests report too, so only this item's news counts.
			return c.count("SELECT count(*) FROM notifications WHERE user_id = $1 AND kind = 'report_received' AND listing_id = $2 AND read_at IS NULL", c.me(who), listing)
		}
		c.report(204, reporter, "listing", listing)
		if told(admin) != 1 || told(reporter) != 0 || told(seller) != 0 {
			c.t.Fatalf("got %d, %d, %d", told(admin), told(reporter), told(seller))
		}
		c.report(204, buyer, "listing", listing)
		if told(admin) != 1 || told(reporter) != 1 {
			c.t.Fatalf("the second report: got %d, %d", told(admin), told(reporter))
		}
		if got := c.news(admin); !strings.Contains(got, "report_received*") {
			c.t.Fatalf("got %q", got)
		}

		// The item can be gone by the time someone reports what was said about it.
		chat := c.write(buyer, listing, "Alo")
		c.want(204, "POST", "/listings/"+listing+"/withdraw", seller, nil)
		c.want(204, "DELETE", "/items/"+itemID, seller, nil)
		before := c.count("SELECT count(*) FROM notifications WHERE user_id = $1 AND listing_id IS NULL", c.me(admin))
		c.report(204, buyer, "conversation", chat)
		if n := c.count("SELECT count(*) FROM notifications WHERE user_id = $1 AND listing_id IS NULL", c.me(admin)); n <= before {
			c.t.Fatal("no news about a deleted item")
		}
	})

	run("a report outlives the item", func(c client, phone string) {
		seller, itemID, listing := c.published(phone)
		admin := c.admin(phone)
		c.report(204, c.buyer(one, phone), "listing", listing)
		id := c.reported("listing", listing)
		c.want(204, "POST", "/listings/"+listing+"/withdraw", seller, nil)
		c.want(409, "POST", "/admin/reports/"+id+"/decision", admin, body{"action": "take_down", "note": "x"})
		c.want(204, "DELETE", "/items/"+itemID, seller, nil)
		if got := c.want(200, "GET", "/admin/reports/"+id, admin, nil); got["listing"] != nil || got["itemName"] == "" {
			c.t.Fatalf("got %v", got)
		}
		c.want(409, "POST", "/admin/reports/"+id+"/decision", admin, body{"action": "take_down", "note": "x"})
		c.want(204, "POST", "/admin/reports/"+id+"/decision", admin, body{"action": "dismiss", "suspend": c.me(seller), "note": "Lừa đảo"})
	})

	run("a suspended person cannot trade, and the people waiting for them are told", func(c client, phone string) {
		bad, itemID, theirs := c.published(phone)
		_, _, listing := c.published(three + phone[len(phone)-6:])
		buyer, admin := c.buyer(one, phone), c.admin(phone)
		chat := c.write(buyer, theirs, "Alo")
		sold, bought := c.request(buyer, theirs), c.request(bad, listing)
		c.want(204, "POST", "/holds/"+sold+"/accept", bad, accept)
		c.report(204, buyer, "conversation", chat)
		id, badID := c.reported("conversation", chat), c.me(bad)
		decide := func(want int, who string) {
			c.t.Helper()
			c.want(want, "POST", "/admin/reports/"+id+"/decision", admin, body{"action": "dismiss", "suspend": who, "note": "Đòi cọc trước"})
		}
		decide(404, c.me(admin)) // Not part of the case.
		c.exec("UPDATE users SET role = 'admin' WHERE id = $1", badID)
		decide(409, badID)
		c.exec("UPDATE users SET role = 'user' WHERE id = $1", badID)
		decide(204, badID)

		if me := c.want(200, "GET", "/me", bad, nil); me["suspension"] != "Đòi cọc trước" {
			c.t.Fatalf("got %v", me)
		}
		c.want(404, "GET", "/listings/"+theirs, "", nil)
		c.want(200, "GET", "/listings/"+listing, "", nil)
		for _, id := range []string{sold, bought} {
			if h, _ := c.hold(bad, id); h["status"] != "cancelled" {
				c.t.Fatalf("got %v", h)
			}
		}
		if got := c.news(buyer); !strings.HasPrefix(got, "hold_cancelled*") {
			c.t.Fatalf("got %q", got)
		}
		c.want(403, "POST", "/listings", bad, draft(itemID))
		c.want(403, "POST", "/listings/"+listing+"/holds", bad, pickup(time.Hour))
		c.want(403, "POST", "/listings/"+listing+"/messages", bad, body{"body": "x"})
		c.want(403, "POST", "/conversations/"+chat+"/messages", bad, body{"body": "x"})
		c.want(403, "POST", "/conversations/"+chat+"/messages", buyer, body{"body": "x"})
		c.want(200, "GET", "/items/"+itemID, bad, nil)

		if _, _, raw := c.call("GET", "/admin/suspended", admin, nil); !strings.Contains(raw, badID) {
			c.t.Fatalf("got %s", raw)
		}
		c.want(204, "DELETE", "/admin/suspended/"+badID, admin, nil)
		c.want(404, "DELETE", "/admin/suspended/"+badID, admin, nil)
		c.want(201, "POST", "/listings", bad, draft(itemID))
		if c.audited("suspend", c.me(admin)) != 1 || c.audited("restore", c.me(admin)) != 1 {
			c.t.Fatal("not written down")
		}
	})

	run("once one side says it changed hands, the other cannot cancel and an admin decides", func(c client, phone string) {
		admin, buyer := c.admin(phone), c.buyer(three, phone)
		for _, handedOver := range []bool{true, false} {
			prefix := map[bool]string{true: one, false: two}[handedOver]
			seller, itemID, listing := c.published(prefix + phone[len(phone)-6:])
			hold := c.request(buyer, listing)
			c.want(204, "POST", "/holds/"+hold+"/accept", seller, accept)
			c.report(204, buyer, "hold", hold)
			id := c.reported("hold", hold)
			action := map[bool]string{true: "complete_hold", false: "cancel_hold"}[handedOver]
			c.want(409, "POST", "/admin/reports/"+id+"/decision", admin, body{"action": "complete_hold", "note": "x"})
			c.want(204, "POST", "/holds/"+hold+"/confirm", seller, nil)
			c.want(409, "POST", "/holds/"+hold+"/cancel", buyer, nil)
			c.want(409, "POST", "/admin/reports/"+id+"/decision", admin, body{"action": "take_down", "note": "x"})
			got := c.want(200, "GET", "/admin/reports/"+id, admin, nil)
			if h := got["hold"].(map[string]any); h["sellerConfirmed"] != true || h["buyerConfirmed"] != false || got["sellerId"] != c.me(seller) {
				c.t.Fatalf("got %v", got)
			}
			c.want(204, "POST", "/admin/reports/"+id+"/decision", admin, body{"action": action, "note": "Đã gọi cả hai"})
			owner, status := seller, "cancelled"
			if handedOver {
				owner, status = buyer, "completed"
			}
			if item := c.want(200, "GET", "/items/"+itemID, owner, nil); item["listed"] != false {
				c.t.Fatalf("got %v", item)
			}
			for _, who := range []string{seller, buyer} {
				if h, raw := c.hold(who, hold); h["status"] != status || strings.Contains(raw, address) {
					c.t.Fatalf("got %s", raw)
				}
				if got := c.news(who); !strings.Contains(got, "hold_"+status+"*") {
					c.t.Fatalf("got %q", got)
				}
			}
			c.want(404, "GET", "/listings/"+listing, "", nil)
		}
	})

	run("a suspended seller's half-finished handover can end either way, but is never for sale again", func(c client, phone string) {
		seller, itemID, listing := c.published(phone)
		buyer, admin := c.buyer(one, phone), c.admin(phone)
		hold := c.request(buyer, listing)
		c.want(204, "POST", "/holds/"+hold+"/accept", seller, accept)
		c.want(204, "POST", "/holds/"+hold+"/confirm", buyer, nil)
		c.report(204, buyer, "listing", listing)
		c.want(204, "POST", "/admin/reports/"+c.reported("listing", listing)+"/decision", admin,
			body{"action": "dismiss", "suspend": c.me(seller), "note": "Bán hàng giả"})
		if h, _ := c.hold(buyer, hold); h["status"] != "accepted" {
			c.t.Fatalf("got %v", h)
		}
		c.want(409, "POST", "/holds/"+hold+"/cancel", seller, nil)
		c.want(204, "POST", "/holds/"+hold+"/cancel", buyer, nil)
		c.want(404, "GET", "/listings/"+listing, "", nil)
		if item := c.want(200, "GET", "/items/"+itemID, seller, nil); item["listed"] != false {
			c.t.Fatalf("got %v", item)
		}
	})
}
