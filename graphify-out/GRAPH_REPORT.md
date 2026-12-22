# Graph Report - DoLanh  (2026-12-22)

## Corpus Check
- 156 files · ~38,310 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 3, .css 3, .example 1)

## Summary
- 876 nodes · 2129 edges · 55 communities (30 shown, 25 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 129 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `623e7d64`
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
- vi.ts
- .prettierrc.json
- TestSignIn
- mobile/CLAUDE.md
- db/CLAUDE.md
- packages/api/CLAUDE.md
- github.com/jackc/pgx/v5/pgtype.UUID
- compilerOptions
- api/package.json
- context.Context
- New
- photo_test.go
- testing.T
- github.com/HuyNguyen2305/DoLanh/apps/api
- service.go
- 00002_create_sign_in.sql
- Service
- items.sql.go
- CodeSender
- Result
- Handoff (2026-12-22)
- New
- Đồ Lành
- Memory
- 0001-stack.md
- Progress
- data-model.md
- 0002-api-libraries.md
- 0006-public-website.md
- API (Go)

## God Nodes (most connected - your core abstractions)
1. `vi` - 42 edges
2. `signInPath()` - 29 edges
3. `next` - 27 edges
4. `Queries` - 22 edges
5. `apiClient()` - 20 edges
6. `getUser` - 19 edges
7. `client` - 18 edges
8. `TestSignIn()` - 18 edges
9. `New()` - 18 edges
10. `Service` - 16 edges

## Surprising Connections (you probably didn't know these)
- `0008: Photos and papers` --references--> `Files`  [INFERRED]
  docs/decisions/0008-photos-and-papers.md → apps/api/internal/platform/storage/storage.go
- `Website (Next.js)` --references--> `components`  [INFERRED]
  apps/web/CLAUDE.md → packages/api/src/generated/schema.d.ts
- `0005: Seller verification` --references--> `Provider`  [INFERRED]
  docs/decisions/0005-seller-verification.md → apps/api/internal/platform/identity/identity.go
- `Website (Next.js)` --references--> `signInPath()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/next-path.ts
- `Rules` --references--> `getViewer()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/session.ts

## Import Cycles
- None detected.

## Communities (55 total, 25 thin omitted)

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
Cohesion: 0.06
Nodes (70): Rules, Website (Next.js), metadata, SavedPage(), metadata, MyItemsPage(), generateMetadata(), ListingPage() (+62 more)

### Community 6 - "web/package.json"
Cohesion: 0.06
Nodes (34): config, envFile, dependencies, @dolanh/api@0.0.0, @fontsource/be-vietnam-pro@^5.3.1, lucide-react@^1.95.0, next@^16.5.3, openapi-fetch@^0.17.0 (+26 more)

### Community 7 - "api"
Cohesion: 0.08
Nodes (27): defaults, runs-on, steps, timeout-minutes, run, jobs, api, web (+19 more)

### Community 8 - "db"
Cohesion: 0.11
Nodes (17): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+9 more)

### Community 9 - "vi.ts"
Cohesion: 0.05
Nodes (79): apiLog, env, SellPage(), metadata, SignInPage(), EditItemPage(), metadata, GET() (+71 more)

### Community 11 - "TestSignIn"
Cohesion: 0.23
Nodes (13): main(), run(), WithBackup(), OpenLocal(), itemTests(), list(), sofa(), inParallel() (+5 more)

### Community 16 - "github.com/jackc/pgx/v5/pgtype.UUID"
Cohesion: 0.09
Nodes (14): Queries, CountFilesRow, CreateFileParams, CreateIdentityCheckParams, CreateSessionParams, DeleteFileParams, DeleteItemParams, FinishIdentityCheckParams (+6 more)

### Community 22 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "api/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, openapi-typescript@^7.13.0, name, private, scripts, generate, types, version (+1 more)

### Community 24 - "context.Context"
Cohesion: 0.14
Nodes (6): CountIdentityChecksRow, CountLoginCodesRow, CreateLoginCodeParams, DBTX, Queries, TryLoginCodeRow

### Community 25 - "New"
Cohesion: 0.17
Nodes (6): Session, store, User, httpError(), toUser(), New()

### Community 27 - "photo_test.go"
Cohesion: 0.13
Nodes (10): cleanPhoto(), exifOrientation(), orientation(), FuzzOrientation(), phonePhoto(), TestCleanPhotoRefusesBadFiles(), TestCleanPhotoRemovesPlaceAndTurnsUpright(), TestCleanPhotoShrinksAndFillsTransparency() (+2 more)

### Community 28 - "testing.T"
Cohesion: 0.18
Nodes (14): TestSetNameRejectsBadNames(), Open(), get(), TestHealthHidesDatabaseError(), TestHealthOK(), TestOpenAPIListsHealth(), TestFake(), TestLocal() (+6 more)

### Community 31 - "service.go"
Cohesion: 0.05
Nodes (15): checkOutput, codeOutput, userOutput, normalizePhone(), TestNormalizePhone(), Load(), TestLoad(), Config (+7 more)

### Community 33 - "00002_create_sign_in.sql"
Cohesion: 0.16
Nodes (12): users, login_codes, login_codes_phone_idx, sessions, sessions_user_id_idx, identity_checks, identity_checks_user_id_idx, coverages (+4 more)

### Community 34 - "Service"
Cohesion: 0.06
Nodes (32): cleanFileName(), httpError(), operation(), TestCleanFileName(), clean(), cleanCoverage(), cleanText(), NewService() (+24 more)

### Community 35 - "items.sql.go"
Cohesion: 0.25
Nodes (10): Coverage, Item, ItemFile, CreateCoverageParams, CreateItemParams, IdentityCheck, LoginCode, Session (+2 more)

### Community 36 - "CodeSender"
Cohesion: 0.18
Nodes (7): CodeSender, sendWithin(), TestWithBackup(), inbox, Fake, stub, withBackup

### Community 37 - "Result"
Cohesion: 0.23
Nodes (6): Person, Result, answer(), outage(), Fake, checker

### Community 39 - "Handoff (2026-12-22)"
Cohesion: 0.25
Nodes (8): Build order, Decisions, Handoff (2026-12-22), Idea, Legal points to confirm with a lawyer, Still open, Where we are, Working style

### Community 40 - "New"
Cohesion: 0.31
Nodes (6): main(), NewService(), New(), New(), Provider, 0005: Seller verification

### Community 41 - "Đồ Lành"
Cohesion: 0.29
Nodes (5): Checks, Run the API (PowerShell), Run the website, Tools needed, Đồ Lành

### Community 42 - "Memory"
Cohesion: 0.40
Nodes (5): Legal, to confirm with a lawyer, Memory, Product, Technical, Working style

### Community 44 - "Progress"
Cohesion: 0.50
Nodes (4): Blocked or waiting, Done, Next, Progress

### Community 51 - "API (Go)"
Cohesion: 0.40
Nodes (4): API (Go), Files in a module, Tests, Which module owns what

## Knowledge Gaps
- **1 isolated node(s):** `github.com/HuyNguyen2305/DoLanh/apps/api`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 252 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Files` connect `Service` to `New`, `TestSignIn`, `service.go`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **What connects `github.com/HuyNguyen2305/DoLanh/apps/api` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06794871794871794 - nodes in this community are weakly interconnected._
- **Why does `0008: Photos and papers` connect `Service` to `index.md`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `sql` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `Provider` connect `New` to `New`, `Result`, `service.go`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `[id]/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.057464569986410405 - nodes in this community are weakly interconnected._