# Đồ Lành

Marketplace where people in Vietnam sell nearly new furniture to each other. Each item carries its purchase date and time, warranty, insurance and papers to its next owner.

## Map

- `apps/api` - Go API and background worker. The only code that touches the database.
  - `cmd/server`, `cmd/worker` - the two programs. They connect modules and hold no business rules.
  - `internal/<module>` - business rules: accounts, items, listings, notifications, messages, handovers, moderation.
  - `internal/platform` - shared tools: config, database, storage, jobs, identity, notify.
- `apps/web` - Next.js website and admin pages.
- `apps/mobile` - Expo app. Second stage, empty for now.
- `packages/api` - TypeScript types generated from the API. Never edit by hand.
- `db` - goose migrations and sqlc queries.
- `docs` - Obsidian vault. Start at `docs/index.md`.

Each area has its own `CLAUDE.md` with file-level detail. Read it before working there.

## How it links

- web and mobile -> `packages/api` -> `apps/api` -> PostgreSQL and file storage
- `db/migrations` + `db/queries` -> sqlc -> `apps/api/internal/platform/database/db`
- Go types in `apps/api` -> OpenAPI -> `packages/api`
- server -> job saved in PostgreSQL -> worker -> Zalo or SMS, email, push

## Rules

- A module uses another module only through its public Go functions, never its tables.
- Money is whole đồng in `BIGINT`. Times are stored in UTC and shown in Asia/Ho_Chi_Minh.
- Only verified sellers can publish. Only one active hold per listing.
- Receipts, policies and exact addresses are private by default.
- No secrets or real customer data in code, tests or `docs`.
- TypeScript, JSON, CSS and Markdown are formatted by Prettier only (`npm run format`). ESLint checks code quality and never formats. Do not hand-format or add style rules to ESLint.

## Skills

- Coding: always use `ponytail:ponytail` (smallest change that fully solves the task).
- Design: for any UI work in `apps/web` or `apps/mobile` (new, redesign, polish, review), invoke all of these before writing UI code: `emil-design-eng`, `design-taste-frontend`, `impeccable`, `stageshow`, `ui-ux-pro-max`. Use `stageshow` for faux product UI and demo illustrations.

## Checks

- There is no code review, so every change needs unit tests, plus integration tests if it touches the database or API.
- TypeScript: `npm run lint`, `npm run format:check`. Go, in `apps/api`: `gofmt -l .`, `golangci-lint run`, `go test ./...`.
- Never skip or weaken a test to make it pass.

## Each session

Read `docs/memory.md` and `docs/progress.md` first. Update them before finishing.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:

- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
