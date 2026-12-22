# 0009: Listings

**Date:** 2026-12-22. **Status:** accepted. Continued in [0010](0010-holds-and-handovers.md), [0011](0011-notifications-and-locked-records.md) and [0012](0012-messages-and-papers-during-a-hold.md).

**Decision:** a verified seller submits one of their items, an admin approves or rejects it, and only then does it appear in the shop. Ho Chi Minh City is the first city.

```mermaid
stateDiagram-v2
  [*] --> InReview: verified seller submits
  InReview --> Published: admin approves
  InReview --> Rejected: admin gives a reason
  InReview --> Withdrawn: seller
  Published --> Withdrawn: seller
  Published --> Hidden: last day passes
  Hidden --> Withdrawn: seller
```

- **No swapping after approval.** While an item is listed, its details, photos and papers cannot change. The seller withdraws it, corrects it and submits again.
- **The listing keeps a copy** of what the public sees, as it was reviewed. The copy never holds policy numbers or papers, only which kinds of paper come with the item.
- **At least one photo,** and a last day within 90 days. After that day the listing hides itself.
- **Address:** only the ward is asked for and shown. The exact address will be asked for with reserving, when someone needs it.
- **Admins** see what the public will see, not the private papers. Who reviewed what, and when, is kept.
- **Batches** for a whole apartment are left out until someone asks for them.
- **Search** ignores Vietnamese marks. It reads every public listing each time, which is fine up to tens of thousands.

**Made-up items:** `npm run seed` puts eight of them in the local database. Never run it on a real one.

**Making someone an admin:** see the README. There is no page for it on purpose.
