# 0010: Holds and handovers

**Date:** 2026-12-22. **Status:** accepted. Messages are in [0012](0012-messages-and-papers-during-a-hold.md). Notifications are in [0011](0011-notifications-and-locked-records.md).

**Decision:** a buyer asks to hold an item for a pickup time, the seller accepts one buyer, and when both confirm the handover the item and its record move to the buyer.

```mermaid
stateDiagram-v2
  [*] --> Requested: buyer picks a time
  Requested --> Accepted: seller gives the address
  Requested --> Declined: seller
  Requested --> Cancelled: buyer
  Requested --> Expired: pickup time passes
  Accepted --> Completed: both confirm, or an admin decides
  Accepted --> Cancelled: either side, or an admin
  Accepted --> Expired: 24 hours after the pickup time
```

- **One hold per item.** Several buyers may ask, but only one can be accepted. The database refuses a second one. A request alone does not block the item.
- **Private until accepted:** the exact address and both phone numbers show only to these two people, and only while the hold is accepted. It is never shown after that. The stored address is erased when the hold is completed or cancelled, or, if it ran out, the next time either person opens their holds.
- **Papers:** the accepted buyer can read the item's papers while the hold lasts, see [0012](0012-messages-and-papers-during-a-hold.md).
- **Ending by time needs no background job.** Every read and change compares the end with the clock.
- **The first confirmation stops the clock,** so an item that was collected cannot go back on sale. The side that confirmed can still cancel, which is the way out of a mistake. The other side cannot, and reports a problem instead.
- **After the handover** the item, its photos, receipts and papers belong to the buyer, and the seller cannot see them any more. The seller is told this before confirming. The buyer cannot delete the record, but can sell the item again.
- **While held,** the seller cannot take the listing down. They cancel the hold first.
- **Payment** stays between the two people, at the pickup.
- **Limit:** 10 open requests per buyer.

**When two people disagree** about a handover, an admin decides, see [0013](0013-blocking-and-reporting.md).
