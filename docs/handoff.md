# Handoff (2026-12-22)

What was discussed before building started. Read with [memory](memory.md), [progress](progress.md) and [rules](rules.md).

## Idea

Landlords in Vietnam furnish rentals. When a new tenant or buyer brings their own furniture, nearly new items have nowhere to go. Đồ Lành passes them on with a full record: purchase date and time, price paid, warranty, insurance, papers and flaws. A landlord can list a whole apartment as one batch with one move-out date.

## Decisions

- Go API on PostgreSQL, Next.js website first, Expo app second. Go was chosen for low memory use and cheap hosting; NestJS was the runner-up.
- One API program split into modules, with a River worker.
- Payment in person at first, one city, data hosted in Vietnam.
- TypeScript stays on 6.0 until typescript-eslint supports 7.
- The name Đồ Lành was chosen because Sang Tay (sangtay.vn) and Trao Tay (traotay.com.vn) are already second-hand sites. Trademark and domain are not confirmed.

## Legal points to confirm with a lawyer

- A company and approved registration are needed before opening.
- Sellers must be verified electronically from 1 January 2027.
- An individual seller's name and home address must be published.
- Listings must be screened before display and their data kept for at least one year.
- Sending personal data abroad needs an impact assessment.
- Ask whether a pick-up hold counts as online ordering, which would add duties.

## Working style

- The owner sets the direction.
- No code review, so unit and integration tests must be thorough and run on every push.
- ESLint and Prettier for TypeScript, gofmt and golangci-lint for Go.
- `CLAUDE.md` stays under 50 lines.
- Do one security review before opening to the public.

## Build order

1. Check demand
2. Foundation
3. Accounts and items
4. Listings and search
5. Messages and handover
6. Ready to open
7. Mobile app

## Where we are

Starter structure, skills, Graphify and Obsidian are in place according to the owner. Next: agree [the rules](rules.md), then begin the foundation stage.

## Still open

First city, company, identity-check provider, how it earns money.

Full plan: https://claude.ai/artifact/LnyrBWAFFkfHRYENENm6nM
