# 0005: Seller verification

**Date:** 2026-12-22. **Status:** accepted, with a fake identity service until a real one is chosen.

**Decision:** a user passes one identity check before publishing. `users.verified_at` records it, and `User.Verified` tells other modules. Listings must check it before publishing.

**What we store:** the method, the service's reference, the result and the times. ID numbers and photos stay with the identity service.

**Limits**

- 3 checks a day for each person, because real checks cost money. Checks that end in an outage do not count.
- One check at a time. A verified user is not checked again.
- The result is saved even if the person leaves the page.

**Before a real service is connected**

- Real services usually send people to another site or ask for photos, so the `identity.Provider` interface and the page will probably change.
- Remove fake approvals: clear `verified_at` for users whose only verified check has the method `fake`.
- Find out whether a check that times out is billed. If so, outages should count too.
- Ask the lawyer about publishing a seller's name and address, and about recording consent. Neither is stored yet.
