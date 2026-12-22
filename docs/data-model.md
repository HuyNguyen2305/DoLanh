# Data model

An item keeps its record for life. A listing is one attempt to pass it on.

| Table                       | Holds                                                                                         | Module     |
| --------------------------- | --------------------------------------------------------------------------------------------- | ---------- |
| `users`                     | phone, display name, role, verified at                                                        | accounts   |
| `login_codes`               | hashed sign-in code, phone, attempts, expires at                                              | accounts   |
| `sessions`                  | hashed token, user, expires at                                                                | accounts   |
| `identity_checks`           | method, provider reference, result, created and finished at. No ID numbers or photos          | accounts   |
| `items`                     | owner, category, name, brand, model, size, material, purchase date, purchase time, price paid | items      |
| `coverages`                 | warranty or insurance: provider, number, start, end, transferable                             | items      |
| `documents`                 | receipts, warranty cards, policies, manuals                                                   | items      |
| `properties`                | ward, city, exact address, floor, lift                                                        | listings   |
| `batches`                   | property, move-out date, whole-apartment discount                                             | listings   |
| `listings`                  | item, price, condition, flaws, must go by, status                                             | listings   |
| `photos`                    | listing, file, order                                                                          | listings   |
| `conversations`, `messages` | buyer, seller, text, sent at                                                                  | messages   |
| `holds`                     | listing, buyer, pick-up time, expires at                                                      | handovers  |
| `handovers`                 | buyer, agreed price, both confirmations, completed at                                         | handovers  |
| `reports`, `audit_log`      | who, what, when, action taken                                                                 | moderation |

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> InReview: verified seller submits
  InReview --> Draft: check fails
  InReview --> Published: check passes
  Published --> Held: seller accepts a pick-up
  Held --> Published: expires or cancelled
  Held --> HandedOver: both confirm
  Published --> Expired: must-go-by date passes
  HandedOver --> [*]
  Expired --> [*]
```
