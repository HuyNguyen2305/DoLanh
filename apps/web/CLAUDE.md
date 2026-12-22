# Website (Next.js)

Everyone can browse, search, save and share without an account. Only posting and reserving ask for sign-in, and `signInPath` in `src/lib/next-path.ts` brings people back to where they were.

**Temporary:** listings come from `src/features/listings/sample.ts`, not from the API. When the API has listings, change `listings.ts` in that folder, delete `sample.ts`, remove the `sample-strip` line from `src/app/site-header.tsx`, and remove `robots` from `src/app/layout.tsx`.

- `src/app` - routes and layouts. Pages only put features together.
- `src/features/<name>` - one folder per feature, named after the API modules: accounts, items, listings, messages, handovers, moderation.
- `src/components` - shared interface parts with no API calls.
- `src/lib` - API client, formatting for đồng and dates, and other helpers.
- `src/messages` - all interface text, one file per language. Vietnamese is `vi.ts`.
- `tests/unit` - Vitest. `tests/e2e` - Playwright.

`app` may import `features`, `components` and `lib`. `features` may import `components` and `lib`. Features do not import each other.

## Rules

- Get data only through types from `packages/api`. Never connect to the database.
- Public listing pages render on the server, so search engines and link previews can read them.
- Settings come from the `.env` in the project root, not from this folder.
- The header is on every page, so it must work when the API is down. Use `getViewer` there and on guest pages, and `getUser` on pages that need an account.
- Colours, buttons and form styles are in `src/app/globals.css`. Reuse them. The look is described in `docs/decisions/0006-public-website.md`.
- Interface text is Vietnamese first, kept in `src/messages` instead of inside components.
