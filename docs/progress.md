# Progress

## Done

- 2026-12-22: chose the name and stack, and created the starter structure.
- 2026-12-22: installed the skills and Graphify (tested and working), and wrote the [handoff](handoff.md).
- 2026-12-22: agreed all 7 [rules](rules.md), created the git repository, and installed goose.
- 2026-12-22: first part of the foundation: Go API with a health check, PostgreSQL in Docker, the `users` table, unit and integration tests, and checks on every push.
- 2026-12-22: second part of the foundation: Next.js website with a placeholder page, types generated from the API, Vitest and Playwright tests, and website checks on every push.
- 2026-12-22: sign-in by phone with a code, sessions, display name and sign-out, in the API and on the website. The sender is still a fake.
- 2026-12-22: seller verification with a fake identity service, in the API and on the website. The foundation and sign-in are merged into `main`.
- 2026-12-22: public website for guests: browse, search, filter, item page, saved items, sharing, and sign-in only when reserving or selling. The items are samples.
- 2026-12-22: redesigned the website with a full header and footer, a logo, an introduction and "how it works".
- 2026-12-22: item cards of one size, and new filter menus that apply a choice at once.
- 2026-12-22: item records: purchase, warranty and insurance, in the API and on the website under "Đồ của tôi".
- 2026-12-22: photos and papers for items, kept on the local disk for now.
- 2026-12-22: listings: sell an item, review by an admin, search in the database, and real items in the shop instead of samples.
- 2026-12-22: reserving: ask for a pickup time, accept and share the address, confirm the handover, and the item moves to its new owner.
- 2026-12-22: notifications on the website, and item records that are locked after a handover.
- 2026-12-22: messages between buyers and sellers, and papers that an accepted buyer can read before confirming.
- 2026-12-22: blocking, reporting, and an admin page that takes listings down, settles handovers and suspends accounts.
- 2026-12-23: sign-in codes are limited per visitor and by a daily total, not only per phone.
- 2026-12-23: moved the Obsidian settings to `docs`, so the project notes open as the vault.
- 2026-12-23: listings appear at once, without an admin approving them first.
- 2026-12-23: an admin home page at `/quan-tri` with waiting reports, the newest listings and suspended accounts.
- 2026-12-23: admins get a notification on the website when someone sends a report.
- 2026-12-23: real photos for the made-up items, and screenshots in the README for the portfolio.
- 2026-12-23: a green home page banner with our own drawing of furniture.
- 2026-12-23: a finished account page with a way to change your name, and similar items on every item page.
- 2026-12-23: removed the demo notices and the Next.js button, for clean screenshots.
- 2026-12-23: writing to a seller opens a chat window on the item's page, and a reservation can be cancelled there.
- 2026-12-23: the chat bubble is on every page for signed-in people. Its window lists all their conversations and stays open while they move around.
- 2026-12-23: photos can be chosen while adding an item, with previews, instead of only after saving it.

## Next

1. Check demand: ask 5 to 10 people who recently sold or bought used furniture whether they would use this.
2. News by Zalo or SMS, which needs the accounts below.

## Blocked or waiting

- Company and registration
- Identity-check provider
- Zalo and SMS accounts for sign-in codes. Before connecting them, follow the list in [sign-in](decisions/0004-sign-in.md).
- File hosting in Vietnam, before anyone else uses the site
- How the app earns money
