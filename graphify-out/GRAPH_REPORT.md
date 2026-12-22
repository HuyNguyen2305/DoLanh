# Graph Report - DoLanh  (2026-12-22)

## Corpus Check
- 124 files · ~23,868 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .css 2, .example 1)

## Summary
- 652 nodes · 1415 edges · 33 communities (17 shown, 16 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 83 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `acd51d8f`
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
- actions.ts
- .prettierrc.json
- sign_in_test.go
- mobile/CLAUDE.md
- db/CLAUDE.md
- packages/api/CLAUDE.md
- Result
- compilerOptions
- api/package.json
- context.Context
- github.com/HuyNguyen2305/DoLanh/apps/api
- service.go
- 00002_create_sign_in.sql

## God Nodes (most connected - your core abstractions)
1. `vi` - 32 edges
2. `next` - 23 edges
3. `Queries` - 21 edges
4. `signInPath()` - 17 edges
5. `TestSignIn()` - 16 edges
6. `compilerOptions` - 16 edges
7. `Service` - 13 edges
8. `New()` - 13 edges
9. `getUser` - 13 edges
10. `client` - 12 edges

## Surprising Connections (you probably didn't know these)
- `0005: Seller verification` --references--> `Provider`  [INFERRED]
  docs/decisions/0005-seller-verification.md → apps/api/internal/platform/identity/identity.go
- `Website (Next.js)` --references--> `components`  [INFERRED]
  apps/web/CLAUDE.md → packages/api/src/generated/schema.d.ts
- `Rules` --references--> `getViewer()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/session.ts
- `Files in a module` --references--> `SessionInput`  [INFERRED]
  apps/api/CLAUDE.md → apps/api/internal/accounts/handler.go
- `Files in a module` --references--> `httpError()`  [INFERRED]
  apps/api/CLAUDE.md → apps/api/internal/accounts/handler.go

## Import Cycles
- None detected.

## Communities (33 total, 16 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.07
Nodes (38): devDependencies, eslint@^10.17.0, eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, globals@^17.15.1, @next/eslint-plugin-next@^16.5.3, prettier@^3.10.3 (+30 more)

### Community 1 - "index.md"
Cohesion: 0.06
Nodes (26): Architecture, Data model, 0001: Go, PostgreSQL, Next.js and Expo, 0002: Go libraries for the API foundation, 0003: Libraries for the website foundation, 0004: Sign-in by phone, 0006: Public website, Build order (+18 more)

### Community 2 - "Đồ Lành"
Cohesion: 0.13
Nodes (13): Checks, Each session, graphify, How it links, Map, Rules, Skills, Đồ Lành (+5 more)

### Community 3 - "sql"
Cohesion: 0.14
Nodes (13): go, out, overrides, package, sql_package, db_type, go_type, sql (+5 more)

### Community 4 - ".golangci.yml"
Cohesion: 0.29
Nodes (6): formatters, enable, linters, default, enable, version

### Community 5 - "[id]/page.tsx"
Cohesion: 0.07
Nodes (54): metadata, SavedPage(), generateMetadata(), ListingPage(), HomePage(), SiteFooter(), Logo(), toggleSaved() (+46 more)

### Community 6 - "web/package.json"
Cohesion: 0.06
Nodes (34): config, envFile, dependencies, @dolanh/api@0.0.0, @fontsource/be-vietnam-pro@^5.3.1, lucide-react@^1.95.0, next@^16.5.3, openapi-fetch@^0.17.0 (+26 more)

### Community 7 - "api"
Cohesion: 0.08
Nodes (27): defaults, runs-on, steps, timeout-minutes, run, jobs, api, web (+19 more)

### Community 8 - "db"
Cohesion: 0.11
Nodes (17): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+9 more)

### Community 9 - "actions.ts"
Cohesion: 0.07
Nodes (55): Rules, Website (Next.js), apiLog, env, metadata, SellPage(), metadata, SignInPage() (+47 more)

### Community 11 - "sign_in_test.go"
Cohesion: 0.08
Nodes (33): main(), main(), run(), NewService(), TestSetNameRejectsBadNames(), New(), Open(), New() (+25 more)

### Community 16 - "Result"
Cohesion: 0.20
Nodes (8): Person, Provider, Result, answer(), outage(), 0005: Seller verification, Fake, checker

### Community 22 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "api/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, openapi-typescript@^7.13.0, name, private, scripts, generate, types, version (+1 more)

### Community 24 - "context.Context"
Cohesion: 0.06
Nodes (26): Service, Session, SessionInput, store, User, API (Go), Files in a module, Tests (+18 more)

### Community 31 - "service.go"
Cohesion: 0.06
Nodes (9): checkOutput, codeOutput, userOutput, normalizePhone(), TestNormalizePhone(), Load(), TestLoad(), Config (+1 more)

### Community 33 - "00002_create_sign_in.sql"
Cohesion: 0.27
Nodes (7): users, login_codes, login_codes_phone_idx, sessions, sessions_user_id_idx, identity_checks, identity_checks_user_id_idx

## Knowledge Gaps
- **1 isolated node(s):** `github.com/HuyNguyen2305/DoLanh/apps/api`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 223 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Provider` connect `Result` to `context.Context`, `sign_in_test.go`, `service.go`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **What connects `github.com/HuyNguyen2305/DoLanh/apps/api` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06794871794871794 - nodes in this community are weakly interconnected._
- **Why does `0005: Seller verification` connect `Result` to `index.md`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `index.md` be split into smaller, more focused modules?**
  _Cohesion score 0.06477732793522267 - nodes in this community are weakly interconnected._
- **Why does `next` connect `actions.ts` to `[id]/page.tsx`, `web/package.json`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `Đồ Lành` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._