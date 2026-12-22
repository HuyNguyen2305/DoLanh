package integration

import (
	"strings"
)

// news returns what a person was told, newest first, with a star for unread.
func (c client) news(token string) string {
	c.t.Helper()
	_, got, raw := c.call("GET", "/me/notifications", token, nil)
	if strings.Contains(raw, address) || strings.Contains(raw, "+84") {
		c.t.Fatalf("private details: %s", raw)
	}
	kinds, unread := []string{}, 0.0
	for _, n := range got["notifications"].([]any) {
		n := n.(map[string]any)
		kind := n["kind"].(string)
		if n["read"] == false {
			kind += "*"
			unread++
		}
		kinds = append(kinds, kind)
	}
	if n := c.want(200, "GET", "/me/notifications/unread", token, nil)["unread"]; n != unread {
		c.t.Fatalf("count says %v: %s", n, raw)
	}
	return strings.Join(kinds, " ")
}

func (c client) lastNews(token string) string {
	c.t.Helper()
	return c.want(200, "GET", "/me/notifications", token, nil)["notifications"].([]any)[0].(map[string]any)["id"].(string)
}

// notificationTests share the database that TestSignIn starts.
func notificationTests(run func(string, func(client, string))) {
	const one, two = "+84355", "+84344"

	run("each side hears once what the other did", func(c client, phone string) {
		seller, _, listing := c.published(phone)
		buyer, other := c.buyer(one, phone), c.buyer(two, phone)
		told := func(who, want string) {
			c.t.Helper()
			if got := c.news(who); got != want {
				c.t.Fatalf("got %q, want %q", got, want)
			}
		}
		id := c.request(buyer, listing)
		told(seller, "hold_requested*")
		told(buyer, "")
		second := c.request(other, listing)
		c.want(204, "POST", "/holds/"+id+"/accept", seller, body{"address": address})
		c.want(409, "POST", "/holds/"+second+"/accept", seller, body{"address": address})
		told(buyer, "hold_accepted*")
		told(other, "")
		c.want(204, "POST", "/holds/"+second+"/decline", seller, nil)
		told(other, "hold_declined*")

		// Seen by the buyer, then nothing new when the seller presses confirm twice.
		c.want(204, "POST", "/holds/"+id+"/confirm", seller, nil)
		told(buyer, "hold_confirmed* hold_accepted*")
		c.want(204, "POST", "/me/notifications/read", buyer, body{"upTo": c.lastNews(buyer)})
		c.want(204, "POST", "/holds/"+id+"/confirm", seller, nil)
		told(buyer, "hold_confirmed hold_accepted")
		c.want(204, "POST", "/holds/"+id+"/confirm", buyer, nil)
		told(seller, "hold_completed* hold_requested*")
	})

	run("asking and cancelling again and again is one piece of news", func(c client, phone string) {
		seller, _, listing := c.published(phone)
		buyer := c.buyer(one, phone)
		for range 3 {
			c.want(204, "POST", "/holds/"+c.request(buyer, listing)+"/cancel", buyer, nil)
		}
		if got := c.news(seller); got != "hold_cancelled* hold_requested*" {
			c.t.Fatalf("got %q", got)
		}
		// What comes after the page was opened stays unread, even when it is the same news.
		seen := c.lastNews(seller)
		c.request(buyer, listing)
		c.want(204, "POST", "/me/notifications/read", seller, body{"upTo": seen})
		if got := c.news(seller); got != "hold_requested* hold_cancelled" {
			c.t.Fatalf("got %q", got)
		}
		// Nobody can mark another person's news.
		c.want(204, "POST", "/me/notifications/read", buyer, body{"upTo": c.lastNews(seller)})
		if got := c.news(seller); got != "hold_requested* hold_cancelled" {
			c.t.Fatalf("got %q", got)
		}
		c.want(401, "GET", "/me/notifications", "", nil)
		c.want(401, "GET", "/me/notifications/unread", "", nil)
		c.want(401, "POST", "/me/notifications/read", "", body{"upTo": seen})
		c.want(422, "POST", "/me/notifications/read", seller, body{"upTo": "x"})
	})

	run("a seller hears about the review", func(c client, phone string) {
		token, itemID := c.seller(phone, sofa())
		admin := c.admin(phone)
		for _, answer := range []body{{"approve": false, "note": "Ảnh mờ"}, {"approve": true}} {
			id := c.want(201, "POST", "/listings", token, draft(itemID))["id"].(string)
			c.want(204, "POST", "/admin/listings/"+id+"/review", admin, answer)
		}
		if got := c.news(token); got != "listing_approved* listing_rejected*" {
			c.t.Fatalf("got %q", got)
		}
	})
}
