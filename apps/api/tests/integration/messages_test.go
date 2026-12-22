package integration

import (
	"strings"
)

func (c client) write(token, listing, text string) string {
	c.t.Helper()
	return c.want(201, "POST", "/listings/"+listing+"/messages", token, body{"body": text})["conversationId"].(string)
}

// chat returns the texts of a conversation, with > before the reader's own, and the id of the last one.
func (c client) chat(token, id string) (texts, last string) {
	c.t.Helper()
	got := c.want(200, "GET", "/conversations/"+id, token, nil)
	for _, m := range got["messages"].([]any) {
		m := m.(map[string]any)
		if m["mine"] == true {
			texts += ">"
		}
		texts += m["body"].(string) + "|"
		last = m["id"].(string)
	}
	return texts, last
}

// messageTests share the database that TestSignIn starts.
func messageTests(run func(string, func(client, string))) {
	const one, two = "+84355", "+84344"

	run("a buyer writes, the seller answers, and nobody else reads it", func(c client, phone string) {
		seller, itemID, listing := c.published(phone)
		buyer, other := c.buyer(one, phone), c.buyer(two, phone)
		id := c.write(buyer, listing, " Còn không ạ?\nEm qua xem ")
		if again := c.write(buyer, listing, "Alo"); again != id {
			c.t.Fatal("a second conversation about the same listing")
		}
		c.want(204, "POST", "/conversations/"+id+"/messages", seller, body{"body": "Còn nhé"})
		if got, _ := c.chat(buyer, id); got != ">Còn không ạ?\nEm qua xem|>Alo|Còn nhé|" {
			c.t.Fatalf("got %q", got)
		}
		for _, who := range []string{buyer, seller} {
			_, got, raw := c.call("GET", "/me/conversations", who, nil)
			first := got["conversations"].([]any)[0].(map[string]any)
			if first["lastMessage"] != "Còn nhé" || first["otherName"] == "" || strings.Contains(raw, "+84") {
				c.t.Fatalf("got %s", raw)
			}
		}

		_, last := c.chat(buyer, id)
		c.want(404, "GET", "/conversations/"+id, other, nil)
		c.want(404, "POST", "/conversations/"+id+"/messages", other, body{"body": "x"})
		c.want(404, "POST", "/conversations/"+id+"/read", other, body{"upTo": last})
		c.want(401, "GET", "/conversations/"+id, "", nil)
		c.want(401, "GET", "/me/conversations", "", nil)
		c.want(401, "POST", "/listings/"+listing+"/messages", "", body{"body": "x"})
		c.want(403, "POST", "/listings/"+listing+"/messages", seller, body{"body": "x"})
		c.want(422, "POST", "/conversations/"+id+"/messages", buyer, body{"body": " \n"})
		c.want(422, "POST", "/conversations/"+id+"/messages", buyer, body{"body": strings.Repeat("a", 1001)})

		// Taken down: no new conversations, but this one goes on.
		c.want(204, "POST", "/listings/"+listing+"/withdraw", seller, nil)
		c.want(404, "POST", "/listings/"+listing+"/messages", other, body{"body": "x"})
		c.want(204, "POST", "/conversations/"+id+"/messages", buyer, body{"body": "Sao gỡ vậy?"})
		// Deleted: the buyer keeps what was said.
		c.want(204, "DELETE", "/items/"+itemID, seller, nil)
		c.want(409, "POST", "/conversations/"+id+"/messages", seller, body{"body": "x"})
		if got, _ := c.chat(buyer, id); !strings.HasSuffix(got, ">Sao gỡ vậy?|") {
			c.t.Fatalf("got %q", got)
		}
		c.want(204, "POST", "/conversations/"+id+"/read", buyer, body{"upTo": last})
	})

	run("the news goes away once every conversation about the item is read", func(c client, phone string) {
		seller, _, listing := c.published(phone)
		a := c.write(c.buyer(one, phone), listing, "Một")
		b := c.write(c.buyer(two, phone), listing, "Hai")
		unread := func(want string, conversations int) {
			c.t.Helper()
			_, _, raw := c.call("GET", "/me/conversations", seller, nil)
			if got := c.news(seller); got != want || strings.Count(raw, `"unread":true`) != conversations {
				c.t.Fatalf("got %q, %s", got, raw)
			}
		}
		unread("message_received*", 2)
		_, last := c.chat(seller, a)
		c.want(204, "POST", "/conversations/"+a+"/read", seller, body{"upTo": last})
		unread("message_received*", 1)
		_, last = c.chat(seller, b)
		c.want(204, "POST", "/conversations/"+b+"/read", seller, body{"upTo": last})
		unread("message_received", 0)
		// Marking an older message later does not bring anything back.
		c.want(204, "POST", "/conversations/"+b+"/read", seller, body{"upTo": "00000000-0000-7000-8000-000000000000"})
		unread("message_received", 0)
	})

	run("parallel first messages make one conversation, and there is a limit", func(c client, phone string) {
		_, _, listing := c.published(phone)
		buyer := c.buyer(one, phone)
		got := inParallel(5, func() int {
			status, _, _ := c.call("POST", "/listings/"+listing+"/messages", buyer, body{"body": "Alo"})
			return status
		})
		if got[201] != 5 {
			c.t.Fatalf("got %v", got)
		}
		if n := c.count("SELECT count(*) FROM conversations WHERE listing_id = $1", listing); n != 1 {
			c.t.Fatalf("%d conversations", n)
		}
		id := c.write(buyer, listing, "Alo")
		c.exec("INSERT INTO messages (conversation_id, sender_id, body) SELECT id, buyer_id, 'x' FROM conversations, generate_series(1, 94) WHERE id = $1", id)
		c.want(429, "POST", "/conversations/"+id+"/messages", buyer, body{"body": "x"})
		c.exec("UPDATE messages SET sent_at = now() - interval '2 hours' WHERE conversation_id = $1", id)
		c.want(204, "POST", "/conversations/"+id+"/messages", buyer, body{"body": "x"})
	})
}
