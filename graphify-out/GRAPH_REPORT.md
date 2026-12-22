# Graph Report - DoLanh  (2026-12-22)

## Corpus Check
- 210 files · ~63,968 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .css 6, (none) 3, .example 1)

## Summary
- 1221 nodes · 3412 edges · 75 communities (43 shown, 32 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 200 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6f15aca3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- index.md
- Đồ Lành
- sql
- .golangci.yml
- listings.ts
- helpers.ts
- api
- db
- apiClient
- .prettierrc.json
- client
- mobile/CLAUDE.md
- db/CLAUDE.md
- packages/api/CLAUDE.md
- accounts/service.go
- items/store.go
- New
- compilerOptions
- api/package.json
- context.Context
- Service
- Service
- Queries
- github.com/HuyNguyen2305/DoLanh/apps/api
- app.go
- 00002_create_sign_in.sql
- listings/service.go
- Queries
- site-header.tsx
- Result
- Handoff (2026-12-22)
- photo_test.go
- Đồ Lành
- Memory
- 0001-stack.md
- Progress
- 0009-listings.md
- listOutput
- vi.ts
- DBTX
- selling/actions.ts
- Service
- lockUnlisted
- apiClient
- github.com/jackc/pgx/v5/pgtype.UUID
- CodeSender
- getUser
- listOutput
- User
- dat-giu/page.tsx
- Service
- .Routes
- 0002-api-libraries.md
- seed.sql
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

## Communities (75 total, 32 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.07
Nodes (39): devDependencies, eslint@^10.17.0, eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, globals@^17.15.1, @next/eslint-plugin-next@^16.5.3, prettier@^3.10.3 (+31 more)

### Community 1 - "index.md"
Cohesion: 0.20
Nodes (7): Architecture, 0004: Sign-in by phone, 0005: Seller verification, 0007: Item records, 0008: Photos and papers, Đồ Lành notes, Rules to agree

### Community 2 - "Đồ Lành"
Cohesion: 0.25
Nodes (8): Checks, Each session, graphify, How it links, Map, Rules, Skills, Đồ Lành

### Community 3 - "sql"
Cohesion: 0.14
Nodes (13): go, out, overrides, package, sql_package, db_type, go_type, sql (+5 more)

### Community 4 - ".golangci.yml"
Cohesion: 0.29
Nodes (6): formatters, enable, linters, default, enable, version

### Community 5 - "listings.ts"
Cohesion: 0.07
Nodes (69): metadata, SavedPage(), ListedPanel(), metadata, MyItemsPage(), generateMetadata(), ListingPage(), HomePage() (+61 more)

### Community 6 - "helpers.ts"
Cohesion: 0.05
Nodes (49): config, envFile, dependencies, @dolanh/api@0.0.0, @fontsource/be-vietnam-pro@^5.3.1, lucide-react@^1.95.0, next@^16.5.3, openapi-fetch@^0.17.0 (+41 more)

### Community 7 - "api"
Cohesion: 0.08
Nodes (27): defaults, runs-on, steps, timeout-minutes, run, jobs, api, web (+19 more)

### Community 8 - "db"
Cohesion: 0.11
Nodes (17): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+9 more)

### Community 9 - "apiClient"
Cohesion: 0.17
Nodes (17): metadata, SignInPage(), NameState, saveName(), sendCode(), signIn(), SignInState, signOut() (+9 more)

### Community 11 - "client"
Cohesion: 0.08
Nodes (44): main(), run(), TestSetNameRejectsBadNames(), cleanFileName(), cleanPhoto(), phonePhoto(), TestCleanFileName(), TestCleanPhotoRefusesBadFiles() (+36 more)

### Community 16 - "accounts/service.go"
Cohesion: 0.09
Nodes (7): checkOutput, codeOutput, userOutput, healthOutput, contentOutput, itemOutput, listOutput

### Community 19 - "New"
Cohesion: 0.12
Nodes (13): store, toUser(), patterns(), plain(), TestPlainAndPatterns(), toDate(), toListing(), toListings() (+5 more)

### Community 22 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "api/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, openapi-typescript@^7.13.0, name, private, scripts, generate, types, version (+1 more)

### Community 24 - "context.Context"
Cohesion: 0.06
Nodes (12): Session, Queries, AddNotificationParams, ConfirmHoldParams, CountIdentityChecksRow, CountLoginCodesRow, CreateLoginCodeParams, EndHoldParams (+4 more)

### Community 25 - "Service"
Cohesion: 0.24
Nodes (4): operation(), toUUID(), Hold, Service

### Community 27 - "Service"
Cohesion: 0.22
Nodes (13): Contact, main(), Service, NewService(), New(), NewService(), NewService(), NewService() (+5 more)

### Community 28 - "Queries"
Cohesion: 0.16
Nodes (5): Queries, HoldListingParams, SearchListingsRow, SetHeldUntilParams, WithdrawListingParams

### Community 31 - "app.go"
Cohesion: 0.09
Nodes (3): Load(), TestLoad(), Config

### Community 33 - "00002_create_sign_in.sql"
Cohesion: 0.10
Nodes (25): users, login_codes, login_codes_phone_idx, sessions, sessions_user_id_idx, identity_checks, identity_checks_user_id_idx, coverages (+17 more)

### Community 34 - "listings/service.go"
Cohesion: 0.10
Nodes (19): checkPickup(), TestCheckPickup(), CheckPrice(), clean(), cleanCoverage(), CleanText(), ParseDate(), TestCleanFillsInAndTrims() (+11 more)

### Community 35 - "Queries"
Cohesion: 0.07
Nodes (11): CountFilesRow, DeleteFileParams, DeleteItemParams, GetFileParams, GetPhotoParams, ListCoveragesParams, ListFilesParams, ListItemsParams (+3 more)

### Community 36 - "site-header.tsx"
Cohesion: 0.14
Nodes (18): Rules, Website (Next.js), metadata, RootLayout(), viewport, SiteFooter(), AccountNav(), SiteHeader() (+10 more)

### Community 37 - "Result"
Cohesion: 0.23
Nodes (6): Person, Result, answer(), outage(), Fake, checker

### Community 39 - "Handoff (2026-12-22)"
Cohesion: 0.25
Nodes (8): Build order, Decisions, Handoff (2026-12-22), Idea, Legal points to confirm with a lawyer, Still open, Where we are, Working style

### Community 40 - "photo_test.go"
Cohesion: 0.14
Nodes (7): exifOrientation(), orientation(), FuzzOrientation(), ownOutput, page, photoOutput, waitingOutput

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
Cohesion: 0.20
Nodes (6): Data model, 0009: Listings, 0010: Holds and handovers, 0011: Notifications and locked records, Locked records, Notifications

### Community 47 - "vi.ts"
Cohesion: 0.14
Nodes (29): metadata, MyItemPage(), metadata, NewItemPage(), addFile(), deleteFile(), deleteItem(), ItemState (+21 more)

### Community 49 - "selling/actions.ts"
Cohesion: 0.19
Nodes (12): Details, readDong(), readForm(), conditions, reviewListing(), SellState, signal(), submitListing() (+4 more)

### Community 51 - "Service"
Cohesion: 0.24
Nodes (4): operation(), Item, Service, Details

### Community 52 - "lockUnlisted"
Cohesion: 0.11
Nodes (18): createCoverages(), isLocked(), lockUnlisted(), notFound(), readItems(), toCoverage(), toDate(), toFile() (+10 more)

### Community 53 - "apiClient"
Cohesion: 0.14
Nodes (23): GET(), GET(), metadata, NotificationsPage(), GET(), markRead(), MarkRead(), getNotifications() (+15 more)

### Community 54 - "github.com/jackc/pgx/v5/pgtype.UUID"
Cohesion: 0.09
Nodes (26): Coverage, Hold, Item, Listing, AcceptHoldParams, CreateCoverageParams, CreateFileParams, CreateHoldParams (+18 more)

### Community 55 - "CodeSender"
Cohesion: 0.24
Nodes (5): CodeSender, sendWithin(), inbox, Fake, withBackup

### Community 56 - "getUser"
Cohesion: 0.22
Nodes (11): SellPage(), inDays(), metadata, SellItemPage(), metadata, VerifyPage(), verifySeller(), VerifyForm() (+3 more)

### Community 58 - "User"
Cohesion: 0.14
Nodes (10): API (Go), Files in a module, Tests, Which module owns what, SessionInput, httpError(), normalizePhone(), TestNormalizePhone() (+2 more)

### Community 59 - "dat-giu/page.tsx"
Cohesion: 0.13
Nodes (28): Accepted(), HoldsPage(), metadata, Requested(), AccountPage(), metadata, Field(), Props (+20 more)

### Community 60 - "Service"
Cohesion: 0.13
Nodes (11): User, httpError(), HTTPError(), httpError(), operation(), Offer, own(), Listing (+3 more)

### Community 61 - ".Routes"
Cohesion: 0.28
Nodes (3): operation(), toUUID(), Notification

## Knowledge Gaps
- **1 isolated node(s):** `github.com/HuyNguyen2305/DoLanh/apps/api`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 302 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Files` connect `Service` to `index.md`, `client`, `Service`, `context.Context`, `app.go`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **What connects `github.com/HuyNguyen2305/DoLanh/apps/api` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06585365853658537 - nodes in this community are weakly interconnected._
- **Why does `0008: Photos and papers` connect `index.md` to `Service`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `sql` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `vi` connect `vi.ts` to `site-header.tsx`, `listings.ts`, `helpers.ts`, `apiClient`, `selling/actions.ts`, `apiClient`, `getUser`, `dat-giu/page.tsx`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `listings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0662739322533137 - nodes in this community are weakly interconnected._