package integration

import (
	"strings"
	"time"
)

const address = "12 Đường Thử, Căn 3.04"

// published signs in a seller with one item for sale.
func (c client) published(phone string) (seller, itemID, listing string) {
	c.t.Helper()
	seller, itemID = c.seller(phone, sofa())
	c.upload(201, itemID, "receipt", "a.pdf", seller, pdf)
	listing = c.want(201, "POST", "/listings", seller, draft(itemID))["id"].(string)
	c.exec("UPDATE listings SET status = 'published', published_at = now() WHERE id = $1", listing)
	return seller, itemID, listing
}

// buyer signs in someone with a name, on a number made from the test's own.
func (c client) buyer(prefix, phone string) string {
	c.t.Helper()
	token := c.signIn(prefix + phone[len(phone)-6:])
	c.want(200, "PATCH", "/me", token, body{"displayName": "Anh Minh"})
	return token
}

func pickup(d time.Duration) body {
	return body{"pickupAt": time.Now().Add(d).UTC().Format(time.RFC3339)}
}

func (c client) request(token, listing string) string {
	c.t.Helper()
	return c.want(201, "POST", "/listings/"+listing+"/holds", token, pickup(48*time.Hour))["id"].(string)
}

// hold returns what this person sees of the hold, and the raw answer.
func (c client) hold(token, id string) (map[string]any, string) {
	c.t.Helper()
	_, got, raw := c.call("GET", "/me/holds", token, nil)
	for _, h := range got["holds"].([]any) {
		if h := h.(map[string]any); h["id"] == id {
			return h, raw
		}
	}
	c.t.Fatalf("hold %s not in %s", id, raw)
	return nil, ""
}

// handoverTests share the database that TestSignIn starts.
func handoverTests(run func(string, func(client, string))) {
	const one, two = "+84355", "+84344"

	run("a request, a hold, a handover, and the item is the buyer's", func(c client, phone string) {
		seller, itemID, earlier := c.published(phone)
		c.want(204, "POST", "/listings/"+earlier+"/withdraw", seller, nil)
		for range 11 { // With the one it has, as many papers as an owner may add.
			c.upload(201, itemID, "receipt", "b.pdf", seller, pdf)
		}
		c.upload(409, itemID, "receipt", "c.pdf", seller, pdf)
		listing := c.want(201, "POST", "/listings", seller, draft(itemID))["id"].(string)
		c.exec("UPDATE listings SET status = 'published', published_at = now() WHERE id = $1", listing)
		buyer := c.buyer(one, phone)
		id := c.request(buyer, listing)
		private := []string{address, phone, one + phone[len(phone)-6:]}
		see := func(status string, shared bool) {
			c.t.Helper()
			for _, who := range []string{buyer, seller} {
				h, raw := c.hold(who, id)
				if h["status"] != status {
					c.t.Fatalf("got %v, want %s", h, status)
				}
				if (h["address"] == address && h["otherPhone"] != nil) != shared {
					c.t.Fatalf("shared: want %v, got %s", shared, raw)
				}
				for _, p := range private {
					if !shared && strings.Contains(raw, p) {
						c.t.Fatalf("%s shows %q: %s", status, p, raw)
					}
				}
			}
		}
		see("requested", false)
		public := c.want(200, "GET", "/listings/"+listing, "", nil)
		if public["held"] != false {
			c.t.Fatal("a request alone must not hold the listing")
		}
		photo := "/listings/" + listing + "/photos/" + public["item"].(map[string]any)["photos"].([]any)[0].(string)

		c.want(403, "POST", "/holds/"+id+"/accept", buyer, body{"address": address})
		c.want(422, "POST", "/holds/"+id+"/accept", seller, body{"address": " "})
		c.want(409, "POST", "/holds/"+id+"/confirm", buyer, nil)
		c.want(204, "POST", "/holds/"+id+"/accept", seller, body{"address": address})
		see("accepted", true)
		if _, got, raw := c.call("GET", "/listings/"+listing, "", nil); got["held"] != true || strings.Contains(raw, address) {
			c.t.Fatalf("got %s", raw)
		}
		c.want(409, "POST", "/listings/"+listing+"/withdraw", seller, nil)
		c.want(409, "POST", "/listings/"+listing+"/holds", c.buyer(two, phone), pickup(time.Hour))

		// A pickup that one side reported cannot expire.
		c.want(204, "POST", "/holds/"+id+"/confirm", seller, nil)
		c.exec("UPDATE holds SET expires_at = now() - interval '1 hour' WHERE id = $1", id)
		see("accepted", true)
		c.want(200, "GET", "/items/"+itemID, seller, nil)
		c.want(404, "GET", "/items/"+itemID, buyer, nil)

		c.want(204, "POST", "/holds/"+id+"/confirm", buyer, nil)
		see("completed", false)
		c.want(409, "POST", "/holds/"+id+"/confirm", buyer, nil)
		c.want(409, "POST", "/holds/"+id+"/cancel", seller, nil)
		c.want(404, "GET", "/listings/"+listing, "", nil)
		item := c.want(200, "GET", "/items/"+itemID, buyer, nil)
		if item["listed"] != false || item["handedOver"] != true {
			c.t.Fatalf("got %v", item)
		}
		c.want(404, "GET", "/items/"+itemID, seller, nil)
		c.want(404, "GET", photo, seller, nil)
		c.want(404, "GET", strings.Replace(photo, listing, earlier, 1), seller, nil)
		for _, f := range item["files"].([]any) {
			path := "/items/" + itemID + "/files/" + f.(map[string]any)["id"].(string)
			if rec := c.download(path, buyer); rec.Code != 200 {
				c.t.Errorf("the buyer cannot read a paper: %d", rec.Code)
			}
			if rec := c.download(path, seller); rec.Code != 404 {
				c.t.Errorf("the old owner still reads a paper: %d", rec.Code)
			}
		}
		// The record stays as it was, but the new owner can add to it and take new photos.
		c.want(409, "DELETE", "/items/"+itemID, buyer, nil)
		c.want(409, "PUT", "/items/"+itemID, buyer, sofa())
		c.upload(201, itemID, "photo", "b.png", buyer, picture(c.t))
		for _, f := range item["files"].([]any) {
			f := f.(map[string]any)
			want := map[bool]int{true: 409, false: 204}[f["kind"] != "photo"]
			if f["locked"] != (f["kind"] != "photo") {
				c.t.Errorf("got %v", f)
			}
			c.want(want, "DELETE", "/items/"+itemID+"/files/"+f["id"].(string), buyer, nil)
		}
		added := c.upload(201, itemID, "receipt", "mine.pdf", buyer, pdf)["id"].(string)
		c.want(204, "DELETE", "/items/"+itemID+"/files/"+added, buyer, nil)
		// The next owner can pass it on.
		c.exec("UPDATE users SET verified_at = now() WHERE phone = $1", one+phone[len(phone)-6:])
		c.want(201, "POST", "/listings", buyer, draft(itemID))
	})

	run("only one buyer can hold an item", func(c client, phone string) {
		seller, _, listing := c.published(phone)
		first, second := c.buyer(one, phone), c.buyer(two, phone)
		ids := make(chan string, 2)
		ids <- c.request(first, listing)
		ids <- c.request(second, listing)
		got := inParallel(2, func() int {
			status, _, _ := c.call("POST", "/holds/"+<-ids+"/accept", seller, body{"address": address})
			return status
		})
		if got[204] != 1 || got[409] != 1 {
			c.t.Fatalf("got %v", got)
		}
	})

	run("cancelling and declining free the item", func(c client, phone string) {
		seller, _, listing := c.published(phone)
		first, second := c.buyer(one, phone), c.buyer(two, phone)
		a, b := c.request(first, listing), c.request(second, listing)
		c.want(403, "POST", "/holds/"+a+"/decline", first, nil)
		c.want(403, "POST", "/holds/"+a+"/cancel", seller, nil)
		c.want(404, "POST", "/holds/"+a+"/cancel", second, nil)
		c.want(401, "POST", "/holds/"+a+"/cancel", "", nil)
		c.want(204, "POST", "/holds/"+a+"/accept", seller, body{"address": address})
		if h, _ := c.hold(second, b); h["available"] != false {
			c.t.Fatal("the other buyer is not told it is held")
		}
		c.want(204, "POST", "/holds/"+a+"/cancel", first, nil)
		if _, raw := c.hold(first, a); strings.Contains(raw, address) {
			c.t.Fatal("the address outlives the hold")
		}
		c.want(204, "POST", "/holds/"+b+"/accept", seller, body{"address": address})
		c.want(204, "POST", "/holds/"+b+"/cancel", seller, nil)
		c.want(204, "POST", "/holds/"+c.request(first, listing)+"/decline", seller, nil)
		c.want(204, "POST", "/listings/"+listing+"/withdraw", seller, nil)
	})

	run("a hold ends by itself", func(c client, phone string) {
		seller, _, listing := c.published(phone)
		first, second := c.buyer(one, phone), c.buyer(two, phone)
		a, b := c.request(first, listing), c.request(second, listing)
		c.want(204, "POST", "/holds/"+a+"/accept", seller, body{"address": address})
		if n := c.count("SELECT count(*) FROM holds h JOIN listings l ON l.id = h.listing_id WHERE h.id = $1 AND h.expires_at = h.pickup_at + interval '24 hours' AND l.held_until = h.expires_at", a); n != 1 {
			c.t.Fatal("it does not last until 24 hours after the pickup")
		}
		c.exec("UPDATE holds SET expires_at = now() WHERE id = $1", a)
		c.exec("UPDATE listings SET held_until = now() WHERE id = $1", listing)
		c.want(409, "POST", "/holds/"+a+"/confirm", first, nil)
		if h, raw := c.hold(first, a); h["status"] != "expired" || strings.Contains(raw, address) {
			c.t.Fatalf("got %s", raw)
		}
		if got := c.want(200, "GET", "/listings/"+listing, "", nil); got["held"] != false {
			c.t.Fatal("still held")
		}
		c.want(204, "POST", "/holds/"+b+"/accept", seller, body{"address": address})
	})

	run("only the accepted buyer reads the papers, and only meanwhile", func(c client, phone string) {
		seller, itemID, listing := c.published(phone)
		first, second := c.buyer(one, phone), c.buyer(two, phone)
		a, b := c.request(first, listing), c.request(second, listing)
		var photo, paper string
		for _, f := range c.want(200, "GET", "/items/"+itemID, seller, nil)["files"].([]any) {
			f := f.(map[string]any)
			if f["kind"] == "photo" {
				photo = f["id"].(string)
			} else {
				paper = f["id"].(string)
			}
		}
		read := func(hold, file, who string, want int) {
			c.t.Helper()
			rec := c.download("/holds/"+hold+"/papers/"+file, who)
			if rec.Code != want {
				c.t.Fatalf("got %d, want %d", rec.Code, want)
			}
			if want == 200 && (rec.Header().Get("Cache-Control") != "private, no-store" || !strings.HasPrefix(rec.Header().Get("Content-Disposition"), "attachment")) {
				c.t.Fatalf("got %v", rec.Header())
			}
		}
		read(a, paper, first, 404)
		if h, _ := c.hold(first, a); h["papers"] != nil {
			c.t.Fatal("papers before acceptance")
		}
		c.want(204, "POST", "/holds/"+a+"/accept", seller, body{"address": address})
		if h, _ := c.hold(first, a); h["papers"].([]any)[0].(map[string]any)["id"] != paper {
			c.t.Fatalf("got %v", h)
		}
		read(a, paper, first, 200)
		read(a, photo, first, 404)
		read(a, paper, second, 404)
		read(b, paper, second, 404)
		read(a, paper, seller, 404)
		read(a, paper, "", 401)
		c.exec("UPDATE holds SET expires_at = now() WHERE id = $1", a)
		read(a, paper, first, 404)
	})

	run("who can ask, and for when", func(c client, phone string) {
		seller, _, listing := c.published(phone)
		path := "/listings/" + listing + "/holds"
		c.want(401, "POST", path, "", pickup(time.Hour))
		c.want(403, "POST", path, seller, pickup(time.Hour))
		nameless := c.signIn(two + phone[len(phone)-6:])
		c.want(403, "POST", path, nameless, pickup(time.Hour))
		buyer := c.buyer(one, phone)
		c.want(422, "POST", path, buyer, pickup(-time.Hour))
		c.want(422, "POST", path, buyer, pickup(12*24*time.Hour)) // The last day is in 10 days.
		got := inParallel(4, func() int {
			status, _, _ := c.call("POST", path, buyer, pickup(time.Hour))
			return status
		})
		if got[201] != 1 || got[409] != 3 {
			c.t.Fatalf("got %v", got)
		}
		c.exec("UPDATE listings SET status = 'in_review' WHERE id = $1", listing)
		c.want(404, "POST", path, c.buyer("+84333", phone), pickup(time.Hour))
	})
}
