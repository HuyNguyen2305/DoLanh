# 0011: Notifications and locked records

**Date:** 2026-12-22. **Status:** accepted. Zalo, SMS and email come later.

## Notifications

**Decision:** people see their news on the website under "Thông báo", with an unread count in the header.

| Who              | Is told when                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------- |
| Seller           | an admin takes their listing down, someone asks to hold an item                             |
| Buyer            | the seller accepts or declines                                                              |
| The other person | a request or hold is cancelled, the first side confirms a handover, a handover is completed |
| Admins           | someone else sends a report                                                                 |

- News is saved in the same transaction as the event, so there is never one without the other.
- It holds only a kind and the item's name. The website writes the sentence. Addresses and phone numbers are never in it.
- The same unread news about the same listing is kept once, so nobody can flood a seller.
- Opening the page marks what it showed as read. News that arrives meanwhile stays unread.
- The count is asked for on every page, and when the tab is shown again. It is not live.

**Left out for now:** a hold that runs out of time (nothing runs at that moment), telling other waiting buyers that an item is held, sold or taken down, and deleting old news. The first needs the background worker, which Zalo and SMS will need too.

## Locked records

**Decision:** after a handover the item's details, warranty, insurance and older papers cannot be changed or deleted, so the next buyer can trust them.

- The new owner can add papers, and delete the ones they added. At the next handover those are locked too.
- The papers that came with the item do not count towards the new owner's limit of 12.
- Photos can change, because they show how the item looks now.
- A mistake in a locked record cannot be corrected, and a new insurance can only be added as a paper. The buyer is told to check before confirming.
- Before the first handover the owner can still change everything. The record is what they said, not something Đồ Lành checked.
