# 0009: Listings

**Date:** 2026-12-22. **Status:** accepted, changed on 2026-12-23. Continued in [0010](0010-holds-and-handovers.md), [0011](0011-notifications-and-locked-records.md) and [0012](0012-messages-and-papers-during-a-hold.md).

**Decision:** a verified seller puts up one of their items, and it appears in the shop at once. Admins act only on [reports](0013-blocking-and-reporting.md). Ho Chi Minh City is the first city.

**Changed on 2026-12-23:** before, an admin approved every listing first. The owner wants a simple app without that wait. The price is that a bad listing is public until someone reports it and an admin takes it down.

```mermaid
stateDiagram-v2
  [*] --> Published: verified seller puts it up
  Published --> Withdrawn: seller
  Published --> Rejected: admin takes it down, with a reason
  Published --> Hidden: last day passes
  Hidden --> Withdrawn: seller
```

- **No swapping while it is for sale.** While an item is listed, its details, photos and papers cannot change. The seller withdraws it, corrects it and puts it up again.
- **The listing keeps a copy** of what the public sees. The copy never holds policy numbers or papers, only which kinds of paper come with the item.
- **At least one photo,** and a last day within 90 days. After that day the listing hides itself.
- **Address:** only the ward is asked for and shown. The exact address will be asked for with reserving, when someone needs it.
- **After a take-down** the seller can put the item up again at once. Suspend the person to stop that.
- **Batches** for a whole apartment are left out until someone asks for them.
- **Search** ignores Vietnamese marks. It reads every public listing each time, which is fine up to tens of thousands.

**Made-up items:** `npm run seed` puts eight of them in the local database. Never run it on a real one.

**Making someone an admin:** see the README. There is no page for it on purpose.
