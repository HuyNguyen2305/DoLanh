# 0012: Messages, and papers during a hold

**Date:** 2026-12-22. **Status:** accepted. Blocking and reporting are in [0013](0013-blocking-and-reporting.md).

## Messages

**Decision:** a buyer can write to the seller of a public listing, and both can go on from there. Writing needs an account.

- **One conversation** for each buyer and listing. Only the buyer can start it.
- **A window,** opened by a bubble on every page, lists all of a person's conversations and stays open while they move around. On an item's page it opens the chat with that seller, and guests only see it there. Each chat also has its own page under Tin nhắn, with reporting and blocking (added 2026-12-23).
- **Plain text,** 1 to 1000 characters. No pictures, and links cannot be clicked.
- **Limits:** 100 messages an hour, and 30 new conversations a day.
- **Private:** only the two people can read it. They see each other's display name, not the phone number.
- **When the listing is taken down or sold** the conversation goes on. When the seller deletes the item, both can still read it but not write, so a seller cannot erase what was said.
- **News:** a message adds one notification for each listing. It goes away once every conversation about that listing is read.
- **Updates:** an open conversation asks for news every 5 seconds while it is on screen. Server-Sent Events, the first plan, can replace this when many people chat at the same time.
- **Known limits:** a page shows the latest 200 messages. A price change makes a new listing, so writing again about the same item starts a second conversation.
- **Safety:** every message form says not to pay before seeing the item.

**Left out for now:** pictures, and sellers writing first.

## Papers during a hold

**Decision:** while a hold is accepted, the buyer can open the receipts and other papers of that item, but not change them. Before, they saw them only after both had confirmed, when the record was already locked.

- Access ends when the hold is cancelled, runs out or is completed. After completion the papers are the buyer's.
- The seller is told before accepting, because papers can show their name or address, or those of an earlier owner.
- A paper the buyer downloaded meanwhile stays with them. We cannot take that back.
