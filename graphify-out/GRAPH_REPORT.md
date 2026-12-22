# Graph Report - DoLanh  (2026-12-22)

## Corpus Check
- 143 files · ~31,574 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .css 3, .example 1)

## Summary
- 769 nodes · 1814 edges · 51 communities (28 shown, 23 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 99 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1c28c2e6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- index.md
- Đồ Lành
- sql
- .golangci.yml
- [id]/page.tsx
- web/package.json
- api
- db
- accounts/actions.ts
- .prettierrc.json
- sign_in_test.go
- mobile/CLAUDE.md
- db/CLAUDE.md
- packages/api/CLAUDE.md
- github.com/jackc/pgx/v5/pgtype.UUID
- compilerOptions
- api/package.json
- context.Context
- signInPath
- items.ts
- github.com/HuyNguyen2305/DoLanh/apps/api
- service.go
- 00002_create_sign_in.sql
- clean
- vi.ts
- site-header.tsx
- api.ts
- Handoff (2026-12-22)
- vitest
- Đồ Lành
- Memory
- 0001-stack.md
- Progress
- data-model.md
- 0002-api-libraries.md
- 0006-public-website.md

## God Nodes (most connected - your core abstractions)
1. `vi` - 38 edges
2. `signInPath()` - 27 edges
3. `next` - 27 edges
4. `Queries` - 22 edges
5. `getUser` - 19 edges
6. `TestSignIn()` - 16 edges
7. `apiClient()` - 16 edges
8. `compilerOptions` - 16 edges
9. `New()` - 15 edges
10. `New()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `0005: Seller verification` --references--> `Provider`  [INFERRED]
  docs/decisions/0005-seller-verification.md → apps/api/internal/platform/identity/identity.go
- `Website (Next.js)` --references--> `components`  [INFERRED]
  apps/web/CLAUDE.md → packages/api/src/generated/schema.d.ts
- `Rules` --references--> `getViewer()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/session.ts
- `Website (Next.js)` --references--> `signInPath()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/next-path.ts
- `Files in a module` --references--> `httpError()`  [INFERRED]
  apps/api/CLAUDE.md → apps/api/internal/accounts/handler.go

## Import Cycles
- None detected.

## Communities (51 total, 23 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.07
Nodes (38): devDependencies, eslint@^10.17.0, eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, globals@^17.15.1, @next/eslint-plugin-next@^16.5.3, prettier@^3.10.3 (+30 more)

### Community 1 - "index.md"
Cohesion: 0.24
Nodes (5): Architecture, 0004: Sign-in by phone, 0007: Item records, Đồ Lành notes, Rules to agree

### Community 2 - "Đồ Lành"
Cohesion: 0.25
Nodes (8): Checks, Each session, graphify, How it links, Map, Rules, Skills, Đồ Lành

### Community 3 - "sql"
Cohesion: 0.14
Nodes (13): go, out, overrides, package, sql_package, db_type, go_type, sql (+5 more)

### Community 4 - ".golangci.yml"
Cohesion: 0.29
Nodes (6): formatters, enable, linters, default, enable, version

### Community 5 - "[id]/page.tsx"
Cohesion: 0.07
Nodes (54): metadata, SavedPage(), metadata, MyItemsPage(), generateMetadata(), ListingPage(), HomePage(), timelineDates() (+46 more)

### Community 6 - "web/package.json"
Cohesion: 0.08
Nodes (31): dependencies, @dolanh/api@0.0.0, @fontsource/be-vietnam-pro@^5.3.1, lucide-react@^1.95.0, next@^16.5.3, openapi-fetch@^0.17.0, react@^19.3.1, react-dom@^19.3.1 (+23 more)

### Community 7 - "api"
Cohesion: 0.08
Nodes (27): defaults, runs-on, steps, timeout-minutes, run, jobs, api, web (+19 more)

### Community 8 - "db"
Cohesion: 0.11
Nodes (17): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+9 more)

### Community 9 - "accounts/actions.ts"
Cohesion: 0.17
Nodes (19): metadata, SignInPage(), NameState, saveName(), sendCode(), signIn(), SignInState, signOut() (+11 more)

### Community 11 - "sign_in_test.go"
Cohesion: 0.07
Nodes (39): main(), main(), run(), NewService(), TestSetNameRejectsBadNames(), New(), NewService(), Open() (+31 more)

### Community 16 - "github.com/jackc/pgx/v5/pgtype.UUID"
Cohesion: 0.08
Nodes (30): createCoverages(), toCoverage(), toDate(), toItem(), toText(), toTime(), toUUID(), toUUIDs() (+22 more)

### Community 22 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "api/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, openapi-typescript@^7.13.0, name, private, scripts, generate, types, version (+1 more)

### Community 24 - "context.Context"
Cohesion: 0.06
Nodes (19): Session, store, User, API (Go), Files in a module, Tests, Which module owns what, httpError() (+11 more)

### Community 25 - "signInPath"
Cohesion: 0.21
Nodes (17): SellPage(), EditItemPage(), metadata, metadata, NewItemPage(), AccountPage(), metadata, metadata (+9 more)

### Community 27 - "items.ts"
Cohesion: 0.18
Nodes (16): deleteItem(), ItemState, saveItem(), signal(), CoverageFields(), Errors, Field(), Details (+8 more)

### Community 31 - "service.go"
Cohesion: 0.06
Nodes (12): checkOutput, codeOutput, userOutput, normalizePhone(), TestNormalizePhone(), Load(), TestLoad(), Config (+4 more)

### Community 33 - "00002_create_sign_in.sql"
Cohesion: 0.20
Nodes (10): users, login_codes, login_codes_phone_idx, sessions, sessions_user_id_idx, identity_checks, identity_checks_user_id_idx, coverages (+2 more)

### Community 34 - "clean"
Cohesion: 0.16
Nodes (12): httpError(), clean(), cleanCoverage(), cleanText(), parseDate(), TestCleanFillsInAndTrims(), TestCleanNamesTheWrongField(), valid() (+4 more)

### Community 35 - "vi.ts"
Cohesion: 0.24
Nodes (7): apiLog, env, vi, codeFor(), newPhone(), signIn(), @playwright/test

### Community 36 - "site-header.tsx"
Cohesion: 0.22
Nodes (12): metadata, RootLayout(), viewport, SiteFooter(), AccountNav(), SiteHeader(), HeaderSearch(), SearchField() (+4 more)

### Community 37 - "api.ts"
Cohesion: 0.22
Nodes (8): Rules, Website (Next.js), User, components, $defs, operations, paths, webhooks

### Community 39 - "Handoff (2026-12-22)"
Cohesion: 0.25
Nodes (8): Build order, Decisions, Handoff (2026-12-22), Idea, Legal points to confirm with a lawyer, Still open, Where we are, Working style

### Community 40 - "vitest"
Cohesion: 0.29
Nodes (3): config, envFile, vitest

### Community 41 - "Đồ Lành"
Cohesion: 0.29
Nodes (5): Checks, Run the API (PowerShell), Run the website, Tools needed, Đồ Lành

### Community 42 - "Memory"
Cohesion: 0.40
Nodes (5): Legal, to confirm with a lawyer, Memory, Product, Technical, Working style

### Community 44 - "Progress"
Cohesion: 0.50
Nodes (4): Blocked or waiting, Done, Next, Progress

## Knowledge Gaps
- **1 isolated node(s):** `github.com/HuyNguyen2305/DoLanh/apps/api`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 235 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Provider` connect `sign_in_test.go` to `context.Context`, `service.go`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **What connects `github.com/HuyNguyen2305/DoLanh/apps/api` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06794871794871794 - nodes in this community are weakly interconnected._
- **Why does `0005: Seller verification` connect `sign_in_test.go` to `index.md`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `sql` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `next` connect `signInPath` to `vi.ts`, `site-header.tsx`, `[id]/page.tsx`, `web/package.json`, `vitest`, `accounts/actions.ts`, `items.ts`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `[id]/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07450444292549556 - nodes in this community are weakly interconnected._