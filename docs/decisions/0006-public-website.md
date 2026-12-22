# 0006: Public website

**Date:** 2026-12-22. **Status:** accepted. The items shown are samples.

**Decision:** people use the website without an account. Only selling and reserving need sign-in, and people return to the page they came from. Selling also needs verification.

| Page        | Address      | Needs                      |
| ----------- | ------------ | -------------------------- |
| Browse      | `/`          | nothing                    |
| Item        | `/do/[id]`   | nothing, except to reserve |
| Saved items | `/da-luu`    | nothing                    |
| Sell        | `/dang-ban`  | sign-in and verification   |
| Account     | `/tai-khoan` | sign-in                    |

- **Search** ignores Vietnamese marks, so `tu lanh` finds `Tủ lạnh`. Filters live in the address, so results can be shared.
- **Saved items** are kept in a cookie on the device, at most 50.
- **Exact addresses and papers** are never shown to guests. Only the ward and city are.

**Look**

- The item's record leads, because it is what other second-hand sites lack. Each item has a timeline: bought, today, end of warranty.
- Green is the brand colour, white the ground, and yellow marks what is still ahead: remaining warranty and move-out dates.
- Phones get a tab bar at the bottom, like the later app.
- Without a photo, an item shows an icon of its category.

**Libraries**

- `@fontsource/be-vietnam-pro`: a typeface drawn for Vietnamese marks, served from our own site.
- `lucide-react`: one consistent icon set.
