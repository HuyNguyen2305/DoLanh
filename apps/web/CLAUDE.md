# Website (Next.js)

Next.js itself is added in the foundation stage. For now this is only the folder plan.

- `src/app` - routes and layouts. Pages only put features together.
- `src/features/<name>` - one folder per feature, named after the API modules: accounts, items, listings, messages, handovers, moderation.
- `src/components` - shared interface parts with no API calls.
- `src/lib` - API client, formatting for đồng and dates, and other helpers.
- `tests/unit` - Vitest. `tests/e2e` - Playwright.

`app` may import `features`, `components` and `lib`. `features` may import `components` and `lib`. Features do not import each other.

## Rules

- Get data only through types from `packages/api`. Never connect to the database.
- Public listing pages render on the server, so search engines and link previews can read them.
- Interface text is Vietnamese first, kept in message files instead of inside components.
