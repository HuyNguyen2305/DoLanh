# Graph Report - DoLanh  (2026-12-23)

## Corpus Check
- 250 files · ~89,533 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: .css 8, (none) 3, .example 1)

## Summary
- 1517 nodes · 4506 edges · 88 communities (51 shown, 37 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 263 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `841d15ac`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- index.md
- Đồ Lành
- sql
- .golangci.yml
- web/package.json
- getSessionToken
- api
- db
- accounts/actions.ts
- .prettierrc.json
- client
- mobile/CLAUDE.md
- db/CLAUDE.md
- packages/api/CLAUDE.md
- Service
- New
- compilerOptions
- api/package.json
- time.Time
- New
- Service
- github.com/HuyNguyen2305/DoLanh/apps/api
- app.go
- 00002_create_sign_in.sql
- CodeSender
- context.Context
- file-sections.tsx
- Result
- items/handler.go
- Handoff (2026-12-22)
- do/[id]/page.tsx
- listings.ts
- Memory
- User
- Progress
- 0011-notifications-and-locked-records.md
- next
- item-form.tsx
- next-path.ts
- HTTPError
- 0012-messages-and-papers-during-a-hold.md
- lockUnlisted
- apiClient
- github.com/jackc/pgx/v5/pgtype.UUID
- go_pkg_context
- format.ts
- listings/service.go
- .Token
- getUser
- Service
- .Routes
- site-header.tsx
- photo_test.go
- api.ts
- seed.sql
- db.DBTX
- read-form.ts
- API (Go)
- .Add
- 0001-stack.md
- listOutput
- 0002-api-libraries.md
- 0006-public-website.md

## God Nodes (most connected - your core abstractions)
1. `New()` - 76 edges
2. `vi` - 73 edges
3. `signInPath()` - 67 edges
4. `apiClient()` - 64 edges
5. `getSessionToken()` - 52 edges
6. `next` - 46 edges
7. `getUser` - 41 edges
8. `client` - 37 edges
9. `react` - 27 edges
10. `Queries` - 26 edges

## Surprising Connections (you probably didn't know these)
- `0005: Seller verification` --references--> `Provider`  [INFERRED]
  docs/decisions/0005-seller-verification.md → apps/api/internal/platform/identity/identity.go
- `0008: Photos and papers` --references--> `Files`  [INFERRED]
  docs/decisions/0008-photos-and-papers.md → apps/api/internal/platform/storage/storage.go
- `Website (Next.js)` --references--> `components`  [INFERRED]
  apps/web/CLAUDE.md → packages/api/src/generated/schema.d.ts
- `Rules` --references--> `getViewer()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/session.ts
- `Website (Next.js)` --references--> `signInPath()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/next-path.ts

## Import Cycles
- None detected.

## Communities (88 total, 37 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.07
Nodes (39): devDependencies, eslint@^10.17.0, eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, globals@^17.15.1, @next/eslint-plugin-next@^16.5.3, prettier@^3.10.3 (+31 more)

### Community 1 - "index.md"
Cohesion: 0.21
Nodes (7): Architecture, 0004: Sign-in by phone, 0005: Seller verification, 0007: Item records, 0008: Photos and papers, Đồ Lành notes, Rules to agree

### Community 2 - "Đồ Lành"
Cohesion: 0.13
Nodes (13): Checks, Each session, graphify, How it links, Map, Rules, Skills, Đồ Lành (+5 more)

### Community 3 - "sql"
Cohesion: 0.14
Nodes (13): go, out, overrides, package, sql_package, db_type, go_type, sql (+5 more)

### Community 4 - ".golangci.yml"
Cohesion: 0.29
Nodes (6): formatters, enable, linters, default, enable, version

### Community 5 - "web/package.json"
Cohesion: 0.08
Nodes (31): dependencies, @dolanh/api@0.0.0, @fontsource/be-vietnam-pro@^5.3.1, lucide-react@^1.95.0, next@^16.5.3, openapi-fetch@^0.17.0, react@^19.3.1, react-dom@^19.3.1 (+23 more)

### Community 6 - "getSessionToken"
Cohesion: 0.11
Nodes (30): CasePage(), metadata, metadata, ReportsPage(), actions, decide(), restore(), sendReport() (+22 more)

### Community 7 - "api"
Cohesion: 0.08
Nodes (27): defaults, runs-on, steps, timeout-minutes, run, jobs, api, web (+19 more)

### Community 8 - "db"
Cohesion: 0.11
Nodes (17): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+9 more)

### Community 9 - "accounts/actions.ts"
Cohesion: 0.13
Nodes (22): metadata, SignInPage(), metadata, VerifyPage(), NameState, saveName(), sendCode(), setBlock() (+14 more)

### Community 11 - "client"
Cohesion: 0.08
Nodes (47): main(), run(), TestSetNameRejectsBadNames(), cleanFileName(), cleanPhoto(), phonePhoto(), TestCleanFileName(), TestCleanPhotoRefusesBadFiles() (+39 more)

### Community 19 - "Service"
Cohesion: 0.21
Nodes (7): operation(), Service, notFound(), toUUID(), toUUIDs(), Conversation, Message

### Community 21 - "New"
Cohesion: 0.07
Nodes (17): blocksOutput, Person, store, toUUIDs(), toUser(), Facts, isOver(), patterns() (+9 more)

### Community 22 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "api/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, openapi-typescript@^7.13.0, name, private, scripts, generate, types, version (+1 more)

### Community 24 - "time.Time"
Cohesion: 0.09
Nodes (27): toDate(), Said, User, AcceptHoldParams, AddAuditParams, AuditLog, Block, Conversation (+19 more)

### Community 25 - "New"
Cohesion: 0.16
Nodes (9): httpError(), operation(), Service, toUUID(), toUUIDs(), NewContent(), Hold, Paper (+1 more)

### Community 27 - "Service"
Cohesion: 0.24
Nodes (13): main(), NewService(), New(), NewService(), NewService(), NewService(), NewService(), NewService() (+5 more)

### Community 31 - "app.go"
Cohesion: 0.07
Nodes (5): normalizePhone(), TestNormalizePhone(), Load(), TestLoad(), Config

### Community 33 - "00002_create_sign_in.sql"
Cohesion: 0.07
Nodes (37): users, login_codes, login_codes_phone_idx, sessions, sessions_user_id_idx, identity_checks, identity_checks_user_id_idx, coverages (+29 more)

### Community 34 - "CodeSender"
Cohesion: 0.19
Nodes (6): CodeSender, sendWithin(), inbox, Fake, stub, withBackup

### Community 35 - "context.Context"
Cohesion: 0.06
Nodes (17): BlockUserParams, CheckContactParams, CheckContactRow, CountIdentityChecksRow, CountLoginCodesParams, CountLoginCodesRow, CreateIdentityCheckParams, CreateLoginCodeParams (+9 more)

### Community 36 - "file-sections.tsx"
Cohesion: 0.28
Nodes (11): DeleteFile(), fileHref(), FileKind, ItemFile, maxFileBytes, paperKinds, PaperSection(), PhotoSection() (+3 more)

### Community 37 - "Result"
Cohesion: 0.23
Nodes (6): Person, Result, answer(), outage(), Fake, checker

### Community 38 - "items/handler.go"
Cohesion: 0.07
Nodes (18): checkOutput, codeInput, codeOutput, userOutput, visitor(), TestVisitor(), healthOutput, FilePath (+10 more)

### Community 39 - "Handoff (2026-12-22)"
Cohesion: 0.25
Nodes (8): Build order, Decisions, Handoff (2026-12-22), Idea, Legal points to confirm with a lawyer, Still open, Where we are, Working style

### Community 40 - "do/[id]/page.tsx"
Cohesion: 0.14
Nodes (20): metadata, SavedPage(), generateMetadata(), ListingPage(), toggleSaved(), Facts(), Gallery(), ListingGrid() (+12 more)

### Community 41 - "listings.ts"
Cohesion: 0.15
Nodes (21): HomePage(), CategoryLinks(), FilterBar(), FilterMenu(), Option, ApiListing, apiSorts, Filters (+13 more)

### Community 42 - "Memory"
Cohesion: 0.40
Nodes (5): Legal, to confirm with a lawyer, Memory, Product, Technical, Working style

### Community 43 - "User"
Cohesion: 0.15
Nodes (13): Clean(), TestClean(), operation(), audit(), name(), toUUID(), Case, Complaint (+5 more)

### Community 44 - "Progress"
Cohesion: 0.50
Nodes (4): Blocked or waiting, Done, Next, Progress

### Community 45 - "0011-notifications-and-locked-records.md"
Cohesion: 0.50
Nodes (3): 0011: Notifications and locked records, Locked records, Notifications

### Community 46 - "next"
Cohesion: 0.13
Nodes (25): metadata, ReportPage(), BlocksPage(), metadata, SellPage(), ConversationPage(), metadata, ConversationsPage() (+17 more)

### Community 47 - "item-form.tsx"
Cohesion: 0.15
Nodes (19): inDays(), metadata, SellItemPage(), MyItemPage(), metadata, NewItemPage(), Field(), Props (+11 more)

### Community 48 - "next-path.ts"
Cohesion: 0.12
Nodes (18): config, envFile, apiLog, env, vi, database, inContainer(), prepare() (+10 more)

### Community 49 - "HTTPError"
Cohesion: 0.31
Nodes (5): Service, HTTPError(), operation(), httpError(), httpError()

### Community 51 - "0012-messages-and-papers-during-a-hold.md"
Cohesion: 0.16
Nodes (10): Data model, 0009: Listings, 0010: Holds and handovers, 0012: Messages, and papers during a hold, Messages, Papers during a hold, 0013: Blocking and reporting, Blocking (+2 more)

### Community 52 - "lockUnlisted"
Cohesion: 0.11
Nodes (17): createCoverages(), isLocked(), lockUnlisted(), notFound(), readItems(), toCoverage(), toDate(), toFile() (+9 more)

### Community 53 - "apiClient"
Cohesion: 0.17
Nodes (25): GET(), GET(), GET(), GET(), addFile(), deleteFile(), deleteItem(), saveItem() (+17 more)

### Community 54 - "github.com/jackc/pgx/v5/pgtype.UUID"
Cohesion: 0.03
Nodes (40): AddMessageParams, AddNotificationParams, ClearNotificationParams, ConfirmHoldParams, ContinueConversationParams, CountFilesRow, CountReportsAboutRow, CreateFileParams (+32 more)

### Community 56 - "format.ts"
Cohesion: 0.15
Nodes (30): ListedPanel(), metadata, metadata, MyItemsPage(), metadata, ReviewPage(), ItemRecord(), getItems() (+22 more)

### Community 57 - "listings/service.go"
Cohesion: 0.16
Nodes (6): publicItem(), TestPublicItemLeavesOutPrivateThings(), listOutput, FieldError, PublicCoverage, PublicItem

### Community 58 - ".Token"
Cohesion: 0.19
Nodes (6): Contact, Service, Session, SessionInput, User, httpError()

### Community 59 - "getUser"
Cohesion: 0.14
Nodes (27): Accepted(), HoldsPage(), metadata, Requested(), Trouble(), AccountPage(), metadata, acceptHold() (+19 more)

### Community 60 - "Service"
Cohesion: 0.07
Nodes (26): checkPickup(), TestCheckPickup(), CheckPrice(), clean(), cleanCoverage(), CleanText(), Item, Service (+18 more)

### Community 61 - ".Routes"
Cohesion: 0.32
Nodes (3): operation(), toUUID(), Notification

### Community 62 - "site-header.tsx"
Cohesion: 0.19
Nodes (13): metadata, RootLayout(), viewport, SiteFooter(), AccountNav(), SiteHeader(), HeaderSearch(), Logo() (+5 more)

### Community 67 - "photo_test.go"
Cohesion: 0.13
Nodes (6): exifOrientation(), orientation(), FuzzOrientation(), page, photoOutput, waitingOutput

### Community 68 - "api.ts"
Cohesion: 0.15
Nodes (14): Rules, Website (Next.js), metadata, NotificationsPage(), MarkRead(), getNotifications(), Notification, notificationHref() (+6 more)

### Community 76 - "read-form.ts"
Cohesion: 0.53
Nodes (4): Details, readDong(), readForm(), categories

### Community 78 - "API (Go)"
Cohesion: 0.40
Nodes (4): API (Go), Files in a module, Tests, Which module owns what

## Knowledge Gaps
- **1 isolated node(s):** `github.com/HuyNguyen2305/DoLanh/apps/api`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 335 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **37 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Files` connect `Service` to `index.md`, `client`, `github.com/jackc/pgx/v5/pgtype.UUID`, `Service`, `app.go`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **What connects `github.com/HuyNguyen2305/DoLanh/apps/api` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06585365853658537 - nodes in this community are weakly interconnected._
- **Why does `0008: Photos and papers` connect `index.md` to `Service`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `Đồ Lành` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `Provider` connect `Service` to `index.md`, `.Token`, `Result`, `app.go`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `sql` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._