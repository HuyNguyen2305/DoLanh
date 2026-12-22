package integration

import (
	"fmt"
	"strings"
	"time"
)

// seller signs in a verified person with a name, who owns one item with a photo.
func (c client) seller(phone string, item body) (token, itemID string) {
	c.t.Helper()
	token = c.signIn(phone)
	c.want(200, "PATCH", "/me", token, body{"displayName": "Chị Hoa"})
	c.exec("UPDATE users SET verified_at = now() WHERE phone = $1", phone)
	itemID = c.want(201, "POST", "/items", token, item)["id"].(string)
	c.upload(201, itemID, "photo", "a.png", token, picture(c.t))
	return token, itemID
}

func (c client) admin(phone string) string {
	c.t.Helper()
	token := c.signIn("+84377" + phone[len(phone)-6:])
	c.exec("UPDATE users SET role = 'admin' WHERE phone = $1", "+84377"+phone[len(phone)-6:])
	return token
}

func day(offset int) string { return time.Now().AddDate(0, 0, offset).Format(time.DateOnly) }

func draft(itemID string) body {
	return body{"itemId": itemID, "price": 5200000, "condition": "tot", "ward": "Phường Bình Thạnh", "mustGoBy": day(10)}
}

// listingTests share the database that TestSignIn starts.
func listingTests(run func(string, func(client, string))) {
	run("a listing goes from review to the shop and back", func(c client, phone string) {
		mark := "Mã" + phone[len(phone)-6:] // Finds only this test's listing.
		item := sofa()
		item["name"] = "Sofa vải " + mark
		token, itemID := c.seller(phone, item)
		c.upload(201, itemID, "receipt", "a.pdf", token, pdf)
		admin := c.admin(phone)
		find := "/listings?q=" + strings.ToLower(strings.ReplaceAll(mark, "ã", "a"))

		l := c.want(201, "POST", "/listings", token, draft(itemID))
		id := l["id"].(string)
		photo := "/listings/" + id + "/photos/" + l["item"].(map[string]any)["photos"].([]any)[0].(string)
		if l["status"] != "in_review" {
			c.t.Fatalf("got %v", l)
		}
		// Waiting: hidden from everyone but the seller and the admin.
		c.want(404, "GET", "/listings/"+id, "", nil)
		c.want(404, "GET", photo, "", nil)
		if got := c.want(200, "GET", find, "", nil); got["total"] != 0.0 {
			c.t.Fatalf("public before review: %v", got)
		}
		for _, who := range []string{token, admin} {
			if rec := c.download(photo, who); rec.Code != 200 || rec.Header().Get("Cache-Control") != "private, no-store" {
				c.t.Fatalf("got %d %v", rec.Code, rec.Header())
			}
		}

		c.want(204, "POST", "/admin/listings/"+id+"/review", admin, body{"approve": true})
		c.want(409, "POST", "/admin/listings/"+id+"/review", admin, body{"approve": false, "note": "late"})
		status, got, raw := c.call("GET", "/listings/"+id, "", nil)
		if status != 200 || got["sellerName"] != "Chị Hoa" || got["publishedAt"] == nil {
			c.t.Fatalf("got %d %s", status, raw)
		}
		for _, private := range []string{"BH-1", phone, "a.pdf", itemID, "status"} {
			if strings.Contains(raw, private) {
				c.t.Errorf("the public sees %q: %s", private, raw)
			}
		}
		if got := c.want(200, "GET", find, "", nil); got["total"] != 1.0 {
			c.t.Fatalf("not found without marks: %v", got)
		}
		if rec := c.download(photo, ""); rec.Code != 200 || !strings.HasPrefix(rec.Header().Get("Cache-Control"), "public") {
			c.t.Fatalf("got %d %v", rec.Code, rec.Header())
		}

		// For sale means the item stays as it was reviewed.
		stored := c.want(200, "GET", "/items/"+itemID, token, nil)
		file := stored["files"].([]any)[0].(map[string]any)["id"].(string)
		c.want(409, "PUT", "/items/"+itemID, token, item)
		c.want(409, "DELETE", "/items/"+itemID, token, nil)
		c.want(409, "DELETE", "/items/"+itemID+"/files/"+file, token, nil)
		c.upload(409, itemID, "photo", "b.png", token, picture(c.t))
		c.want(409, "POST", "/listings", token, draft(itemID))

		c.want(204, "POST", "/listings/"+id+"/withdraw", token, nil)
		c.want(404, "POST", "/listings/"+id+"/withdraw", token, nil)
		c.want(404, "GET", "/listings/"+id, "", nil)
		c.want(404, "GET", photo, "", nil)
		c.want(200, "PUT", "/items/"+itemID, token, item)
		c.want(201, "POST", "/listings", token, draft(itemID))
	})

	run("only verified sellers with a name can sell", func(c client, phone string) {
		token, itemID := c.seller(phone, sofa())
		c.want(401, "POST", "/listings", "", draft(itemID))
		c.exec("UPDATE users SET verified_at = NULL WHERE phone = $1", phone)
		c.want(403, "POST", "/listings", token, draft(itemID))
		c.exec("UPDATE users SET verified_at = now(), display_name = NULL WHERE phone = $1", phone)
		c.want(403, "POST", "/listings", token, draft(itemID))
	})

	run("only admins review, and a seller cannot approve their own", func(c client, phone string) {
		token, itemID := c.seller(phone, sofa())
		id := c.want(201, "POST", "/listings", token, draft(itemID))["id"].(string)
		c.want(403, "GET", "/admin/listings", token, nil)
		c.want(403, "POST", "/admin/listings/"+id+"/review", token, body{"approve": true})
		c.want(401, "POST", "/admin/listings/"+id+"/review", "", body{"approve": true})
	})

	run("a rejection says why and lets the seller try again", func(c client, phone string) {
		token, itemID := c.seller(phone, sofa())
		admin := c.admin(phone)
		id := c.want(201, "POST", "/listings", token, draft(itemID))["id"].(string)
		if _, _, raw := c.call("GET", "/admin/listings", admin, nil); !strings.Contains(raw, id) {
			c.t.Fatal("the admin does not see it")
		}
		c.want(422, "POST", "/admin/listings/"+id+"/review", admin, body{"approve": false})
		c.want(204, "POST", "/admin/listings/"+id+"/review", admin, body{"approve": false, "note": "Ảnh mờ"})
		c.want(404, "GET", "/listings/"+id, "", nil)
		_, _, raw := c.call("GET", "/me/listings", token, nil)
		if !strings.Contains(raw, `"rejected"`) || !strings.Contains(raw, "Ảnh mờ") {
			c.t.Fatalf("got %s", raw)
		}
		c.want(200, "PUT", "/items/"+itemID, token, sofa())
		again := c.want(201, "POST", "/listings", token, draft(itemID))["id"].(string)
		if _, _, raw := c.call("GET", "/me/listings", token, nil); !strings.Contains(raw, again) || strings.Contains(raw, id) {
			c.t.Fatalf("not only the latest: %s", raw)
		}
	})

	run("an item needs a photo and an owner", func(c client, phone string) {
		token, _ := c.seller(phone, sofa())
		bare := c.want(201, "POST", "/items", token, sofa())["id"].(string)
		c.want(422, "POST", "/listings", token, draft(bare))
		if got := c.want(200, "GET", "/items/"+bare, token, nil); got["listed"] != false {
			c.t.Fatal("a refused item stays locked")
		}
		_, theirs := c.seller("+84366"+phone[len(phone)-6:], sofa())
		c.want(404, "POST", "/listings", token, draft(theirs))
	})

	run("parallel submissions make one listing", func(c client, phone string) {
		token, itemID := c.seller(phone, sofa())
		got := inParallel(5, func() int {
			status, _, _ := c.call("POST", "/listings", token, draft(itemID))
			return status
		})
		if got[201] != 1 || got[409] != 4 {
			c.t.Fatalf("got %v", got)
		}
	})

	run("search filters, sorts and hides what is over", func(c client, phone string) {
		mark := "k" + phone[len(phone)-6:]
		token := ""
		add := func(name, category, warranty string, price int) string {
			item := sofa()
			item["name"], item["category"] = name+" "+mark, category
			if warranty == "" {
				delete(item, "warranty")
			} else {
				item["warranty"].(body)["endsOn"] = warranty
			}
			if token == "" {
				token, _ = c.seller(phone, sofa())
			}
			id := c.want(201, "POST", "/items", token, item)["id"].(string)
			c.upload(201, id, "photo", "a.png", token, picture(c.t))
			d := draft(id)
			d["price"] = price
			listing := c.want(201, "POST", "/listings", token, d)["id"].(string)
			c.exec("UPDATE listings SET status = 'published', published_at = now() WHERE id = $1", listing)
			return listing
		}
		covered := add("Sofa", "sofa", day(1), 3000000)
		expired := add("Đèn 100%", "den", day(-1), 1000000)
		none := add("Giường", "giuong", "", 2000000)

		find := func(query string) string {
			got := c.want(200, "GET", "/listings?q="+mark+query, "", nil)
			ids := ""
			for _, l := range got["listings"].([]any) {
				ids += l.(map[string]any)["id"].(string) + " "
			}
			return ids
		}
		for query, want := range map[string][]string{
			"":                             {none, expired, covered},
			"&sort=cheapest":               {expired, none, covered},
			"&sort=dearest":                {covered, none, expired},
			"&category=sofa":               {covered},
			"&maxPrice=2000000":            {none, expired},
			"&warranty=true":               {covered},
			"+den":                         {expired},
			"+100%25":                      {expired},
			"+1_0":                         {},
			"&ids=" + none + "," + covered: {none, covered},
			"&page=2":                      {},
		} {
			if got := find(query); got != strings.Join(append(want, ""), " ") {
				c.t.Errorf("%q: got %s", query, got)
			}
		}
		c.want(422, "GET", "/listings?ids=x", "", nil)

		c.exec("UPDATE listings SET must_go_by = (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - 1 WHERE id = $1", covered)
		c.want(404, "GET", fmt.Sprintf("/listings/%s", covered), "", nil)
	})
}
