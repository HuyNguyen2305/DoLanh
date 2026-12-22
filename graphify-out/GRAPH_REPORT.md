# Graph Report - DoLanh  (2026-12-22)

## Corpus Check
- 195 files · ~59,410 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .css 5, (none) 3, .example 1)

## Summary
- 1150 nodes · 3151 edges · 77 communities (48 shown, 29 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 174 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `421053ca`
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
- accounts/handler.go
- New
- compilerOptions
- api/package.json
- context.Context
- Service
- photo_test.go
- api_test.go
- github.com/HuyNguyen2305/DoLanh/apps/api
- app.go
- 00002_create_sign_in.sql
- items/service.go
- github.com/jackc/pgx/v5/pgtype.UUID
- site-header.tsx
- Result
- Handoff (2026-12-22)
- listings/service.go
- Đồ Lành
- Memory
- 0001-stack.md
- Progress
- 0009-listings.md
- helpers.ts
- file-sections.tsx
- DBTX
- vi.ts
- Service
- lockUnlisted
- signInPath
- github.com/jackc/pgx/v5/pgtype.Text
- listings/service.go
- do-cua-toi/[id]/page.tsx
- Website (Next.js)
- User
- dat-giu/page.tsx
- Service
- accounts/service.go
- Listing
- listOutput
- .routeSeller
- ownOutput
- API (Go)
- architecture.md
- seed.sql
- read-form.ts

## God Nodes (most connected - your core abstractions)
1. `vi` - 56 edges
2. `signInPath()` - 42 edges
3. `New()` - 41 edges
4. `apiClient()` - 38 edges
5. `next` - 33 edges
6. `getSessionToken()` - 28 edges
7. `client` - 26 edges
8. `getUser` - 25 edges
9. `react` - 20 edges
10. `TestSignIn()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `0008: Photos and papers` --references--> `Files`  [INFERRED]
  docs/decisions/0008-photos-and-papers.md → apps/api/internal/platform/storage/storage.go
- `0005: Seller verification` --references--> `Provider`  [INFERRED]
  docs/decisions/0005-seller-verification.md → apps/api/internal/platform/identity/identity.go
- `Website (Next.js)` --references--> `components`  [INFERRED]
  apps/web/CLAUDE.md → packages/api/src/generated/schema.d.ts
- `Rules` --references--> `getViewer()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/session.ts
- `Website (Next.js)` --references--> `signInPath()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/next-path.ts

## Import Cycles
- None detected.

## Communities (77 total, 29 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.07
Nodes (39): devDependencies, eslint@^10.17.0, eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, globals@^17.15.1, @next/eslint-plugin-next@^16.5.3, prettier@^3.10.3 (+31 more)

### Community 1 - "index.md"
Cohesion: 0.22
Nodes (5): 0002: Go libraries for the API foundation, 0006: Public website, 0007: Item records, Đồ Lành notes, Rules to agree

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
Cohesion: 0.10
Nodes (35): metadata, SavedPage(), generateMetadata(), HomePage(), toggleSaved(), CategoryLinks(), FilterBar(), FilterMenu() (+27 more)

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
Cohesion: 0.17
Nodes (17): metadata, SignInPage(), NameState, saveName(), sendCode(), signIn(), SignInState, signOut() (+9 more)

### Community 11 - "client"
Cohesion: 0.07
Nodes (41): main(), main(), run(), Service, NewService(), New(), NewService(), NewService() (+33 more)

### Community 16 - "do/[id]/page.tsx"
Cohesion: 0.14
Nodes (27): ListingPage(), metadata, ReviewPage(), Facts(), Gallery(), categoryHref(), icons, Photo() (+19 more)

### Community 18 - "accounts/handler.go"
Cohesion: 0.40
Nodes (3): checkOutput, codeOutput, userOutput

### Community 19 - "New"
Cohesion: 0.14
Nodes (10): Contact, store, toUser(), toListing(), toListings(), toText(), toUUIDs(), New() (+2 more)

### Community 22 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "api/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, openapi-typescript@^7.13.0, name, private, scripts, generate, types, version (+1 more)

### Community 24 - "context.Context"
Cohesion: 0.09
Nodes (6): Queries, CountIdentityChecksRow, CountLoginCodesRow, CreateLoginCodeParams, TryLoginCodeRow, Local

### Community 25 - "Service"
Cohesion: 0.11
Nodes (13): operation(), checkPickup(), toUUID(), Offer, Hold, User, HoldListingParams, IdentityCheck (+5 more)

### Community 27 - "photo_test.go"
Cohesion: 0.12
Nodes (11): cleanFileName(), cleanPhoto(), exifOrientation(), orientation(), FuzzOrientation(), phonePhoto(), TestCleanFileName(), TestCleanPhotoRefusesBadFiles() (+3 more)

### Community 28 - "api_test.go"
Cohesion: 0.14
Nodes (9): TestSetNameRejectsBadNames(), TestCheckPickup(), get(), TestHealthHidesDatabaseError(), TestHealthOK(), TestOpenAPIListsHealth(), newMigrations(), TestMigrations() (+1 more)

### Community 31 - "app.go"
Cohesion: 0.09
Nodes (6): Load(), TestLoad(), TestFake(), TestLocal(), Config, healthOutput

### Community 33 - "00002_create_sign_in.sql"
Cohesion: 0.11
Nodes (21): users, login_codes, login_codes_phone_idx, sessions, sessions_user_id_idx, identity_checks, identity_checks_user_id_idx, coverages (+13 more)

### Community 34 - "items/service.go"
Cohesion: 0.21
Nodes (12): CheckPrice(), clean(), cleanCoverage(), CleanText(), ParseDate(), TestCleanFillsInAndTrims(), TestCleanNamesTheWrongField(), valid() (+4 more)

### Community 35 - "github.com/jackc/pgx/v5/pgtype.UUID"
Cohesion: 0.04
Nodes (21): ConfirmHoldParams, CountFilesRow, CreateFileParams, CreateHoldParams, CreateIdentityCheckParams, CreateSessionParams, DeleteFileParams, DeleteItemParams (+13 more)

### Community 36 - "site-header.tsx"
Cohesion: 0.25
Nodes (10): metadata, RootLayout(), viewport, SiteFooter(), AccountNav(), SiteHeader(), HeaderSearch(), SearchField() (+2 more)

### Community 37 - "Result"
Cohesion: 0.23
Nodes (6): Person, Result, answer(), outage(), Fake, checker

### Community 39 - "Handoff (2026-12-22)"
Cohesion: 0.25
Nodes (8): Build order, Decisions, Handoff (2026-12-22), Idea, Legal points to confirm with a lawyer, Still open, Where we are, Working style

### Community 40 - "listings/service.go"
Cohesion: 0.19
Nodes (7): patterns(), plain(), publicItem(), TestPlainAndPatterns(), TestPublicItemLeavesOutPrivateThings(), PublicCoverage, PublicItem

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
Cohesion: 0.13
Nodes (17): config, envFile, apiLog, env, database, inContainer(), prepare(), root (+9 more)

### Community 47 - "file-sections.tsx"
Cohesion: 0.29
Nodes (11): DeleteFile(), fileHref(), FileKind, ItemFile, maxFileBytes, paperKinds, PaperSection(), PhotoSection() (+3 more)

### Community 49 - "vi.ts"
Cohesion: 0.18
Nodes (9): Field(), Props, CoverageFields(), Errors, Field(), Item, SellForm(), vi (+1 more)

### Community 51 - "Service"
Cohesion: 0.24
Nodes (4): operation(), Item, Service, Details

### Community 52 - "lockUnlisted"
Cohesion: 0.12
Nodes (16): createCoverages(), lockUnlisted(), notFound(), readItems(), toDate(), toFile(), toItem(), toText() (+8 more)

### Community 53 - "signInPath"
Cohesion: 0.14
Nodes (31): GET(), GET(), metadata, VerifyPage(), verifySeller(), VerifyForm(), acceptHold(), change() (+23 more)

### Community 54 - "github.com/jackc/pgx/v5/pgtype.Text"
Cohesion: 0.09
Nodes (14): toCoverage(), toDate(), Coverage, Item, AcceptHoldParams, CreateCoverageParams, CreateItemParams, CreateListingParams (+6 more)

### Community 55 - "listings/service.go"
Cohesion: 0.33
Nodes (4): contentOutput, itemOutput, listOutput, photoOutput

### Community 56 - "do-cua-toi/[id]/page.tsx"
Cohesion: 0.13
Nodes (30): SellPage(), inDays(), metadata, SellItemPage(), ListedPanel(), metadata, MyItemPage(), metadata (+22 more)

### Community 58 - "User"
Cohesion: 0.18
Nodes (5): Session, httpError(), User, normalizePhone(), TestNormalizePhone()

### Community 59 - "dat-giu/page.tsx"
Cohesion: 0.18
Nodes (20): Accepted(), HoldsPage(), metadata, Requested(), AccountPage(), metadata, AcceptForm(), keepAnswers() (+12 more)

### Community 60 - "Service"
Cohesion: 0.33
Nodes (5): own(), Listing, OwnListing, Search, Service

### Community 64 - ".routeSeller"
Cohesion: 0.22
Nodes (4): httpError(), HTTPError(), httpError(), operation()

### Community 67 - "API (Go)"
Cohesion: 0.25
Nodes (7): API (Go), Files in a module, Tests, Which module owns what, SessionInput, FilePath, ItemPath

### Community 68 - "architecture.md"
Cohesion: 0.33
Nodes (3): Architecture, 0004: Sign-in by phone, 0008: Photos and papers

### Community 75 - "read-form.ts"
Cohesion: 0.70
Nodes (3): Details, readDong(), readForm()

## Knowledge Gaps
- **1 isolated node(s):** `github.com/HuyNguyen2305/DoLanh/apps/api`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 287 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Files` connect `client` to `context.Context`, `Service`, `architecture.md`, `app.go`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **What connects `github.com/HuyNguyen2305/DoLanh/apps/api` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06585365853658537 - nodes in this community are weakly interconnected._
- **Why does `0008: Photos and papers` connect `architecture.md` to `client`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `sql` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `Provider` connect `client` to `Result`, `accounts/service.go`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `[id]/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09663120567375887 - nodes in this community are weakly interconnected._