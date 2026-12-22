# Graph Report - DoLanh  (2026-12-22)

## Corpus Check
- 210 files · ~63,790 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .css 6, (none) 3, .example 1)

## Summary
- 1217 nodes · 3399 edges · 79 communities (49 shown, 30 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 200 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `80f038b3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- index.md
- Đồ Lành
- sql
- .golangci.yml
- [id]/page.tsx
- helpers.ts
- api
- db
- apiClient
- .prettierrc.json
- client
- mobile/CLAUDE.md
- db/CLAUDE.md
- packages/api/CLAUDE.md
- do/[id]/page.tsx
- do-cua-toi/[id]/page.tsx
- New
- compilerOptions
- api/package.json
- context.Context
- Service
- Service
- Queries
- github.com/HuyNguyen2305/DoLanh/apps/api
- items/store.go
- 00002_create_sign_in.sql
- items/service.go
- GetFileParams
- site-header.tsx
- Result
- Handoff (2026-12-22)
- da-luu/page.tsx
- Đồ Lành
- Memory
- 0001-stack.md
- Progress
- 0009-listings.md
- helpers.ts
- file-sections.tsx
- DBTX
- selling/actions.ts
- Service
- lockUnlisted
- apiClient
- github.com/jackc/pgx/v5/pgtype.UUID
- CodeSender
- signInPath
- api.ts
- User
- dat-giu/page.tsx
- Service
- .Routes
- CreateHoldParams
- ListCoveragesParams
- ListItemsParams
- 0011: Notifications and locked records
- 0002-api-libraries.md
- architecture.md
- seed.sql
- read-form.ts
- 0006-public-website.md

## God Nodes (most connected - your core abstractions)
1. `vi` - 58 edges
2. `New()` - 45 edges
3. `apiClient()` - 44 edges
4. `signInPath()` - 44 edges
5. `next` - 35 edges
6. `getSessionToken()` - 34 edges
7. `client` - 29 edges
8. `getUser` - 27 edges
9. `react` - 22 edges
10. `formatDong()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `0005: Seller verification` --references--> `Provider`  [INFERRED]
  docs/decisions/0005-seller-verification.md → apps/api/internal/platform/identity/identity.go
- `0008: Photos and papers` --references--> `Files`  [INFERRED]
  docs/decisions/0008-photos-and-papers.md → apps/api/internal/platform/storage/storage.go
- `Website (Next.js)` --references--> `components`  [INFERRED]
  apps/web/CLAUDE.md → packages/api/src/generated/schema.d.ts
- `Website (Next.js)` --references--> `signInPath()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/next-path.ts
- `Rules` --references--> `getViewer()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/session.ts

## Import Cycles
- None detected.

## Communities (79 total, 30 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.07
Nodes (39): devDependencies, eslint@^10.17.0, eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, globals@^17.15.1, @next/eslint-plugin-next@^16.5.3, prettier@^3.10.3 (+31 more)

### Community 1 - "index.md"
Cohesion: 0.29
Nodes (4): 0005: Seller verification, 0007: Item records, Đồ Lành notes, Rules to agree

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
Cohesion: 0.15
Nodes (23): generateMetadata(), HomePage(), CategoryLinks(), FilterBar(), FilterMenu(), ApiListing, apiSorts, Filters (+15 more)

### Community 6 - "helpers.ts"
Cohesion: 0.07
Nodes (32): dependencies, @dolanh/api@0.0.0, @fontsource/be-vietnam-pro@^5.3.1, lucide-react@^1.95.0, next@^16.5.3, openapi-fetch@^0.17.0, react@^19.3.1, react-dom@^19.3.1 (+24 more)

### Community 7 - "api"
Cohesion: 0.08
Nodes (27): defaults, runs-on, steps, timeout-minutes, run, jobs, api, web (+19 more)

### Community 8 - "db"
Cohesion: 0.11
Nodes (17): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+9 more)

### Community 9 - "apiClient"
Cohesion: 0.15
Nodes (20): Rules, metadata, SignInPage(), metadata, NameState, saveName(), sendCode(), signIn() (+12 more)

### Community 11 - "client"
Cohesion: 0.07
Nodes (45): main(), run(), TestSetNameRejectsBadNames(), cleanFileName(), cleanPhoto(), phonePhoto(), TestCleanFileName(), TestCleanPhotoRefusesBadFiles() (+37 more)

### Community 16 - "do/[id]/page.tsx"
Cohesion: 0.22
Nodes (13): ListingPage(), ListingGrid(), icons, Photo(), SaveButton(), ShareButton(), Dates, Timeline() (+5 more)

### Community 18 - "do-cua-toi/[id]/page.tsx"
Cohesion: 0.17
Nodes (24): ListedPanel(), metadata, metadata, MyItemsPage(), metadata, ReviewPage(), ItemRecord(), timelineDates() (+16 more)

### Community 19 - "New"
Cohesion: 0.12
Nodes (13): Contact, store, toUser(), patterns(), plain(), TestPlainAndPatterns(), toDate(), toListing() (+5 more)

### Community 22 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "api/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, openapi-typescript@^7.13.0, name, private, scripts, generate, types, version (+1 more)

### Community 24 - "context.Context"
Cohesion: 0.04
Nodes (18): Session, Queries, ConfirmHoldParams, CountFilesRow, CountIdentityChecksRow, CountLoginCodesRow, CreateIdentityCheckParams, CreateLoginCodeParams (+10 more)

### Community 25 - "Service"
Cohesion: 0.20
Nodes (5): operation(), toUUID(), Offer, Hold, Service

### Community 27 - "Service"
Cohesion: 0.20
Nodes (13): main(), Service, NewService(), New(), NewService(), NewService(), NewService(), Kind (+5 more)

### Community 28 - "Queries"
Cohesion: 0.16
Nodes (5): Queries, HoldListingParams, SearchListingsRow, SetHeldUntilParams, WithdrawListingParams

### Community 31 - "items/store.go"
Cohesion: 0.05
Nodes (21): checkOutput, codeOutput, userOutput, exifOrientation(), orientation(), FuzzOrientation(), Load(), TestLoad() (+13 more)

### Community 33 - "00002_create_sign_in.sql"
Cohesion: 0.10
Nodes (25): users, login_codes, login_codes_phone_idx, sessions, sessions_user_id_idx, identity_checks, identity_checks_user_id_idx, coverages (+17 more)

### Community 34 - "items/service.go"
Cohesion: 0.17
Nodes (14): checkPickup(), TestCheckPickup(), CheckPrice(), clean(), cleanCoverage(), CleanText(), ParseDate(), TestCleanFillsInAndTrims() (+6 more)

### Community 35 - "GetFileParams"
Cohesion: 0.29
Nodes (3): GetFileParams, GetPhotoParams, ListFilesParams

### Community 36 - "site-header.tsx"
Cohesion: 0.15
Nodes (17): metadata, RootLayout(), viewport, SiteFooter(), AccountNav(), SiteHeader(), HeaderSearch(), SearchField() (+9 more)

### Community 37 - "Result"
Cohesion: 0.23
Nodes (6): Person, Result, answer(), outage(), Fake, checker

### Community 39 - "Handoff (2026-12-22)"
Cohesion: 0.25
Nodes (8): Build order, Decisions, Handoff (2026-12-22), Idea, Legal points to confirm with a lawyer, Still open, Where we are, Working style

### Community 40 - "da-luu/page.tsx"
Cohesion: 0.29
Nodes (7): metadata, SavedPage(), toggleSaved(), getListings(), getSavedIds(), toggleSavedId(), jar

### Community 41 - "Đồ Lành"
Cohesion: 0.29
Nodes (5): Checks, Run the API (PowerShell), Run the website, Tools needed, Đồ Lành

### Community 42 - "Memory"
Cohesion: 0.40
Nodes (5): Legal, to confirm with a lawyer, Memory, Product, Technical, Working style

### Community 44 - "Progress"
Cohesion: 0.50
Nodes (4): Blocked or waiting, Done, Next, Progress

### Community 45 - "0009-listings.md"
Cohesion: 0.33
Nodes (3): Data model, 0009: Listings, 0010: Holds and handovers

### Community 46 - "helpers.ts"
Cohesion: 0.12
Nodes (18): config, envFile, apiLog, env, vi, database, inContainer(), prepare() (+10 more)

### Community 47 - "file-sections.tsx"
Cohesion: 0.23
Nodes (13): DeleteFile(), fileHref(), FileKind, ItemFile, maxFileBytes, paperKinds, PaperSection(), PhotoSection() (+5 more)

### Community 49 - "selling/actions.ts"
Cohesion: 0.18
Nodes (15): Field(), Props, ItemState, CoverageFields(), Errors, Field(), ItemForm(), conditions (+7 more)

### Community 51 - "Service"
Cohesion: 0.16
Nodes (9): httpError(), HTTPError(), operation(), Item, Service, publicItem(), Details, PublicCoverage (+1 more)

### Community 52 - "lockUnlisted"
Cohesion: 0.11
Nodes (16): createCoverages(), lockUnlisted(), notFound(), readItems(), toCoverage(), toDate(), toFile(), toItem() (+8 more)

### Community 53 - "apiClient"
Cohesion: 0.19
Nodes (17): GET(), GET(), GET(), addFile(), deleteFile(), deleteItem(), saveItem(), signal() (+9 more)

### Community 54 - "github.com/jackc/pgx/v5/pgtype.UUID"
Cohesion: 0.09
Nodes (24): isLocked(), Coverage, Hold, Item, ItemFile, Listing, AcceptHoldParams, AddNotificationParams (+16 more)

### Community 55 - "CodeSender"
Cohesion: 0.24
Nodes (5): CodeSender, sendWithin(), inbox, Fake, withBackup

### Community 56 - "signInPath"
Cohesion: 0.17
Nodes (18): SellPage(), inDays(), metadata, SellItemPage(), MyItemPage(), metadata, NewItemPage(), metadata (+10 more)

### Community 57 - "api.ts"
Cohesion: 0.23
Nodes (8): Website (Next.js), Notification, User, components, $defs, operations, paths, webhooks

### Community 58 - "User"
Cohesion: 0.13
Nodes (10): API (Go), Files in a module, Tests, Which module owns what, SessionInput, httpError(), normalizePhone(), TestNormalizePhone() (+2 more)

### Community 59 - "dat-giu/page.tsx"
Cohesion: 0.16
Nodes (25): Accepted(), HoldsPage(), metadata, Requested(), AccountPage(), acceptHold(), change(), requestHold() (+17 more)

### Community 60 - "Service"
Cohesion: 0.17
Nodes (8): User, httpError(), operation(), Service, own(), Listing, OwnListing, Search

### Community 61 - ".Routes"
Cohesion: 0.28
Nodes (3): operation(), toUUID(), Notification

### Community 65 - "0011: Notifications and locked records"
Cohesion: 0.67
Nodes (3): 0011: Notifications and locked records, Locked records, Notifications

### Community 68 - "architecture.md"
Cohesion: 0.33
Nodes (3): Architecture, 0004: Sign-in by phone, 0008: Photos and papers

### Community 75 - "read-form.ts"
Cohesion: 0.42
Nodes (6): Details, getItem(), getItems(), signal(), readDong(), readForm()

## Knowledge Gaps
- **1 isolated node(s):** `github.com/HuyNguyen2305/DoLanh/apps/api`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 299 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Files` connect `Service` to `architecture.md`, `client`, `Service`, `context.Context`, `items/store.go`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **What connects `github.com/HuyNguyen2305/DoLanh/apps/api` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06585365853658537 - nodes in this community are weakly interconnected._
- **Why does `0008: Photos and papers` connect `architecture.md` to `Service`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `sql` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `Provider` connect `Service` to `index.md`, `Result`, `items/store.go`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `helpers.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07308377896613191 - nodes in this community are weakly interconnected._