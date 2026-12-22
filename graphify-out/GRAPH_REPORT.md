# Graph Report - DoLanh  (2026-12-22)

## Corpus Check
- 180 files · ~50,096 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .css 4, (none) 3, .example 1)

## Summary
- 1036 nodes · 2750 edges · 73 communities (46 shown, 27 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 137 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f606842f`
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
- apiClient
- .prettierrc.json
- TestSignIn
- mobile/CLAUDE.md
- db/CLAUDE.md
- packages/api/CLAUDE.md
- GetFileParams
- listings/service.go
- .create
- compilerOptions
- api/package.json
- context.Context
- New
- photo_test.go
- testing.T
- github.com/HuyNguyen2305/DoLanh/apps/api
- 00002_create_sign_in.sql
- Service
- github.com/jackc/pgx/v5/pgtype.UUID
- CodeSender
- Result
- Handoff (2026-12-22)
- New
- Đồ Lành
- Memory
- 0001-stack.md
- Progress
- 0009-listings.md
- 0002-api-libraries.md
- file-sections.tsx
- readItems
- selling/actions.ts
- Service
- lockUnlisted
- items.ts
- helpers.ts
- do-cua-toi/[id]/page.tsx
- selling.ts
- database.mjs
- signInPath
- dependencies
- pass-file.ts
- item-form.tsx
- scripts
- config.go
- httpserver.go
- ListCoveragesParams
- ListItemsParams
- listings_test.go
- playwright.config.ts
- seed.sql

## God Nodes (most connected - your core abstractions)
1. `vi` - 52 edges
2. `signInPath()` - 37 edges
3. `apiClient()` - 32 edges
4. `next` - 31 edges
5. `New()` - 29 edges
6. `getSessionToken()` - 23 edges
7. `getUser` - 23 edges
8. `client` - 21 edges
9. `TestSignIn()` - 19 edges
10. `react` - 19 edges

## Surprising Connections (you probably didn't know these)
- `0005: Seller verification` --references--> `Provider`  [INFERRED]
  docs/decisions/0005-seller-verification.md → apps/api/internal/platform/identity/identity.go
- `0008: Photos and papers` --references--> `Files`  [INFERRED]
  docs/decisions/0008-photos-and-papers.md → apps/api/internal/platform/storage/storage.go
- `Rules` --references--> `getViewer()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/session.ts
- `Website (Next.js)` --references--> `components`  [INFERRED]
  apps/web/CLAUDE.md → packages/api/src/generated/schema.d.ts
- `Website (Next.js)` --references--> `signInPath()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/next-path.ts

## Import Cycles
- None detected.

## Communities (73 total, 27 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.07
Nodes (39): devDependencies, eslint@^10.17.0, eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, globals@^17.15.1, @next/eslint-plugin-next@^16.5.3, prettier@^3.10.3 (+31 more)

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
Nodes (74): metadata, SavedPage(), metadata, MyItemsPage(), generateMetadata(), ListingPage(), metadata, RootLayout() (+66 more)

### Community 6 - "web/package.json"
Cohesion: 0.17
Nodes (14): devDependencies, @playwright/test@^1.66.1, @types/node@^24.0.0, @types/react@^19.0.0, @types/react-dom@^19.0.0, vitest@^5.1.2, name, private (+6 more)

### Community 7 - "api"
Cohesion: 0.08
Nodes (27): defaults, runs-on, steps, timeout-minutes, run, jobs, api, web (+19 more)

### Community 8 - "db"
Cohesion: 0.11
Nodes (17): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+9 more)

### Community 9 - "apiClient"
Cohesion: 0.18
Nodes (19): metadata, SignInPage(), NameState, saveName(), sendCode(), signIn(), SignInState, signOut() (+11 more)

### Community 11 - "TestSignIn"
Cohesion: 0.30
Nodes (11): itemTests(), list(), picture(), sofa(), listingTests(), inParallel(), TestSignIn(), wrong() (+3 more)

### Community 16 - "GetFileParams"
Cohesion: 0.29
Nodes (3): GetFileParams, GetPhotoParams, ListFilesParams

### Community 18 - "listings/service.go"
Cohesion: 0.11
Nodes (15): checkOutput, codeOutput, userOutput, publicItem(), TestPublicItemLeavesOutPrivateThings(), contentOutput, FieldError, itemOutput (+7 more)

### Community 19 - ".create"
Cohesion: 0.26
Nodes (9): patterns(), plain(), TestPlainAndPatterns(), toDate(), toListing(), toListings(), toText(), toUUIDs() (+1 more)

### Community 22 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "api/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, openapi-typescript@^7.13.0, name, private, scripts, generate, types, version (+1 more)

### Community 24 - "context.Context"
Cohesion: 0.05
Nodes (11): CountFilesRow, CountIdentityChecksRow, CountLoginCodesRow, CreateLoginCodeParams, DeleteFileParams, DeleteItemParams, SearchListingsRow, SetDisplayNameParams (+3 more)

### Community 25 - "New"
Cohesion: 0.32
Nodes (3): store, toUser(), New()

### Community 27 - "photo_test.go"
Cohesion: 0.18
Nodes (3): exifOrientation(), orientation(), FuzzOrientation()

### Community 28 - "testing.T"
Cohesion: 0.11
Nodes (22): TestSetNameRejectsBadNames(), cleanFileName(), cleanPhoto(), phonePhoto(), TestCleanFileName(), TestCleanPhotoRefusesBadFiles(), TestCleanPhotoRemovesPlaceAndTurnsUpright(), TestCleanPhotoShrinksAndFillsTransparency() (+14 more)

### Community 33 - "00002_create_sign_in.sql"
Cohesion: 0.13
Nodes (16): users, login_codes, login_codes_phone_idx, sessions, sessions_user_id_idx, identity_checks, identity_checks_user_id_idx, coverages (+8 more)

### Community 34 - "Service"
Cohesion: 0.13
Nodes (15): HTTPError(), operation(), CheckPrice(), clean(), cleanCoverage(), CleanText(), Item, Service (+7 more)

### Community 35 - "github.com/jackc/pgx/v5/pgtype.UUID"
Cohesion: 0.09
Nodes (22): Coverage, Item, ItemFile, Listing, User, CreateCoverageParams, CreateFileParams, CreateIdentityCheckParams (+14 more)

### Community 36 - "CodeSender"
Cohesion: 0.13
Nodes (12): main(), run(), CodeSender, sendWithin(), TestWithBackup(), WithBackup(), OpenLocal(), TestLocal() (+4 more)

### Community 37 - "Result"
Cohesion: 0.23
Nodes (6): Person, Result, answer(), outage(), Fake, checker

### Community 39 - "Handoff (2026-12-22)"
Cohesion: 0.25
Nodes (8): Build order, Decisions, Handoff (2026-12-22), Idea, Legal points to confirm with a lawyer, Still open, Where we are, Working style

### Community 40 - "New"
Cohesion: 0.16
Nodes (13): main(), Service, NewService(), normalizePhone(), TestNormalizePhone(), New(), NewService(), NewService() (+5 more)

### Community 41 - "Đồ Lành"
Cohesion: 0.29
Nodes (5): Checks, Run the API (PowerShell), Run the website, Tools needed, Đồ Lành

### Community 42 - "Memory"
Cohesion: 0.40
Nodes (5): Legal, to confirm with a lawyer, Memory, Product, Technical, Working style

### Community 44 - "Progress"
Cohesion: 0.50
Nodes (4): Blocked or waiting, Done, Next, Progress

### Community 47 - "file-sections.tsx"
Cohesion: 0.28
Nodes (12): addFile(), DeleteFile(), fileHref(), FileKind, ItemFile, maxFileBytes, paperKinds, PaperSection() (+4 more)

### Community 48 - "readItems"
Cohesion: 0.14
Nodes (5): readItems(), toCoverage(), toItem(), Queries, DBTX

### Community 49 - "selling/actions.ts"
Cohesion: 0.21
Nodes (11): Field(), Props, conditions, reviewListing(), SellState, signal(), submitListing(), text() (+3 more)

### Community 51 - "Service"
Cohesion: 0.09
Nodes (18): Session, API (Go), Files in a module, Tests, Which module owns what, SessionInput, httpError(), User (+10 more)

### Community 52 - "lockUnlisted"
Cohesion: 0.16
Nodes (12): createCoverages(), lockUnlisted(), notFound(), toDate(), toFile(), toText(), toTime(), toUUID() (+4 more)

### Community 53 - "items.ts"
Cohesion: 0.28
Nodes (12): deleteFile(), deleteItem(), saveItem(), signal(), Details, getItems(), signal(), timelineDates() (+4 more)

### Community 54 - "helpers.ts"
Cohesion: 0.29
Nodes (8): codeFor(), newPhone(), png, signIn(), pdf, lastDay, sellerWithItem(), @playwright/test

### Community 56 - "do-cua-toi/[id]/page.tsx"
Cohesion: 0.28
Nodes (13): inDays(), metadata, SellItemPage(), ListedPanel(), metadata, MyItemPage(), DeleteForm(), getItem() (+5 more)

### Community 57 - "selling.ts"
Cohesion: 0.20
Nodes (10): Rules, Website (Next.js), getWaitingListings(), signal(), User, components, $defs, operations (+2 more)

### Community 58 - "database.mjs"
Cohesion: 0.21
Nodes (7): config, envFile, database, inContainer(), prepare(), root, sql()

### Community 59 - "signInPath"
Cohesion: 0.32
Nodes (9): SellPage(), metadata, NewItemPage(), AccountPage(), metadata, VerifyPage(), VerifyForm(), signInPath() (+1 more)

### Community 60 - "dependencies"
Cohesion: 0.17
Nodes (12): dependencies, @dolanh/api@0.0.0, @fontsource/be-vietnam-pro@^5.3.1, lucide-react@^1.95.0, next@^16.5.3, openapi-fetch@^0.17.0, react@^19.3.1, react-dom@^19.3.1 (+4 more)

### Community 62 - "pass-file.ts"
Cohesion: 0.48
Nodes (4): GET(), GET(), passed, passFile()

### Community 63 - "item-form.tsx"
Cohesion: 0.43
Nodes (6): ItemState, CoverageFields(), Errors, Field(), ItemForm(), Item

### Community 64 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, test:e2e

### Community 65 - "config.go"
Cohesion: 0.50
Nodes (3): Load(), TestLoad(), Config

## Knowledge Gaps
- **1 isolated node(s):** `github.com/HuyNguyen2305/DoLanh/apps/api`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 275 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Files` connect `New` to `context.Context`, `Service`, `TestSignIn`, `app.go`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **What connects `github.com/HuyNguyen2305/DoLanh/apps/api` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06585365853658537 - nodes in this community are weakly interconnected._
- **Why does `0008: Photos and papers` connect `New` to `index.md`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `sql` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `Provider` connect `New` to `Result`, `app.go`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `[id]/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05658263305322129 - nodes in this community are weakly interconnected._