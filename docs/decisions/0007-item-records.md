# 0007: Item records

**Date:** 2026-12-22. **Status:** accepted. Papers and photos come later.

**Decision:** anyone signed in can record what they own. Publishing is a separate step and still needs a verified seller.

- **Private:** only the owner can see an item. For everyone else it does not exist, not even its address. Warranty and policy numbers must never be published.
- **Purchase date and time** are stored as written on the receipt, in Vietnamese time, and not in UTC. They are facts from a paper, and many receipts show no time. The time is optional.
- **Price** is whole đồng, from 1.000 to 10.000.000.000. The form refuses unclear amounts such as "9,5".
- **Coverage:** at most one warranty and one insurance policy for each item. Without a start date, the purchase date is used. The end date is the last day covered.
- **Transferable** means the owner checked that the coverage passes to the next owner. Otherwise we do not claim it.
- **Limit:** 200 items for each person.
- Deleting an item removes its whole record. Once listings and handovers exist, an item with a history must not be deletable.
