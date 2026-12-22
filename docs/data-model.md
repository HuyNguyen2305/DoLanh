# Data model

An item keeps its record for life. A listing is one attempt to pass it on.

| Table                  | Holds                                                                                               | Module        |
| ---------------------- | --------------------------------------------------------------------------------------------------- | ------------- |
| `users`                | phone, display name, role, verified at                                                              | accounts      |
| `login_codes`          | hashed sign-in code, phone, attempts, expires at                                                    | accounts      |
| `sessions`             | hashed token, user, expires at                                                                      | accounts      |
| `identity_checks`      | method, provider reference, result, created and finished at. No ID numbers or photos                | accounts      |
| `items`                | owner, category, name, brand, model, size, material, purchase date, purchase time, price paid       | items         |
| `coverages`            | warranty or insurance: provider, number, start, end, transferable                                   | items         |
| `item_files`           | photos, receipts, warranty cards, policies, manuals                                                 | items         |
| `listings`             | item, seller, price, condition, flaws, ward, must go by, status, copy of the public details, review | listings      |
| `conversations`        | listing, buyer, seller, item name, what each side has read                                          | messages      |
| `messages`             | conversation, sender, text, sent at                                                                 | messages      |
| `holds`                | listing, buyer, seller, price, pick-up time, expires at, address while accepted, both confirmations | handovers     |
| `notifications`        | person, listing, kind, item name, read at                                                           | notifications |
| `reports`, `audit_log` | who, what, when, action taken                                                                       | moderation    |

The states of a listing are in [the decision about listings](decisions/0009-listings.md). Those of a hold are in [holds and handovers](decisions/0010-holds-and-handovers.md).
