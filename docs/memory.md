# Memory

Decisions and facts that stay true. Keep it short, and put daily progress in [progress](progress.md).

## Product

- Name: Đồ Lành. In code: `dolanh`.
- One kind of account: everyone can buy and sell. It is a marketplace, not social media. The admin role is only for the owner (decided 2026-12-23).
- Anyone can sell a piece of furniture to anyone else. Two people agree on one item. It is not about homes, and not only for landlords (decided 2026-12-23).
- An item record includes purchase date and time, price paid, warranty, insurance, papers and flaws.
- The first version covers Ho Chi Minh City, with listings, messages and payment in person.
- The website and the app work without signing in. Only posting and purchasing need an account (decided 2026-12-22). Messaging a seller also needs an account.
- The website design was approved on 2026-12-22. New pages should match it.
- For now this is a portfolio project on GitHub. Going live, with a server and real Zalo codes, is on hold (decided 2026-12-23).

## Technical

- Go API, PostgreSQL, Next.js website, then an Expo app. See [the stack decision](decisions/0001-stack.md).
- Personal data is hosted in Vietnam.
- Sign-in is by phone. Codes go through Zalo, with SMS as the backup. Both are fakes until the real accounts exist. See [sign-in](decisions/0004-sign-in.md).
- Sellers must pass one identity check before publishing. The service is a fake until one is chosen. See [seller verification](decisions/0005-seller-verification.md).
- Anyone signed in can record items, and only the owner sees them. See [item records](decisions/0007-item-records.md).
- Photos lose their hidden location when uploaded. Papers are private. Files are on the local disk until a host is chosen. See [photos and papers](decisions/0008-photos-and-papers.md).
- A verified seller's listing appears at once, and a listed item cannot change. Admins act only on reports (changed 2026-12-23). See [listings](decisions/0009-listings.md).
- A hold lasts until 24 hours after the pickup time. When both confirm the handover, the item and its papers become the buyer's. See [holds and handovers](decisions/0010-holds-and-handovers.md).
- After a handover the item's details and older papers are locked. News is shown on the website first, then by Zalo or SMS. See [notifications and locked records](decisions/0011-notifications-and-locked-records.md).
- Only the buyer can start a conversation, and an accepted buyer can read the item's papers. See [messages and papers](decisions/0012-messages-and-papers-during-a-hold.md).
- The chat window belongs to the root layout, not to a page, so it is on every page and stays open while people move around. A new chat is only for the item on screen.
- Admins read a conversation only after someone in it reports it, up to the report, and each reading is logged. See [blocking and reporting](decisions/0013-blocking-and-reporting.md).

## Working style

- No code review. Unit and integration tests carry that weight.
- ESLint and Prettier for TypeScript. gofmt and golangci-lint for Go.

## Legal, to confirm with a lawyer

- The platform needs a company and an approved registration before opening.
- Sellers must be verified electronically from 1 January 2027.
- An individual seller's name and home address must be published.
