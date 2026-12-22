# Graph Report - DoLanh  (2026-12-22)

## Corpus Check
- 249 files · ~88,485 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: .css 8, (none) 3, .example 1)

## Summary
- 1510 nodes · 4531 edges · 85 communities (49 shown, 36 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 260 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9ab083a9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- index.md
- Đồ Lành
- sql
- .golangci.yml
- next
- moderation/forms.tsx
- api
- db
- accounts/actions.ts
- .prettierrc.json
- client
- mobile/CLAUDE.md
- db/CLAUDE.md
- packages/api/CLAUDE.md
- Service
- store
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
- vi.ts
- Result
- Handoff (2026-12-22)
- ItemFile
- Đồ Lành
- Memory
- listings/service.go
- Progress
- 0009-listings.md
- next
- go_pkg_context
- next-path.ts
- 0012-messages-and-papers-during-a-hold.md
- lockUnlisted
- apiClient
- github.com/jackc/pgx/v5/pgtype.UUID
- items/handler.go
- format.ts
- Service
- User
- getUser
- Service
- .Routes
- site-header.tsx
- photo_test.go
- seed.sql
- store
- Files
- Conversation
- messages/handler.go
- architecture.md
- checkPickup
- toCoverage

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
- `Website (Next.js)` --references--> `signInPath()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/next-path.ts
- `Rules` --references--> `getViewer()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/session.ts

## Import Cycles
- None detected.

## Communities (85 total, 36 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.07
Nodes (39): devDependencies, eslint@^10.17.0, eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, globals@^17.15.1, @next/eslint-plugin-next@^16.5.3, prettier@^3.10.3 (+31 more)

### Community 1 - "index.md"
Cohesion: 0.16
Nodes (8): 0001: Go, PostgreSQL, Next.js and Expo, 0002: Go libraries for the API foundation, 0003: Libraries for the website foundation, 0005: Seller verification, 0006: Public website, 0007: Item records, Đồ Lành notes, Rules to agree

### Community 2 - "Đồ Lành"
Cohesion: 0.25
Nodes (8): Checks, Each session, graphify, How it links, Map, Rules, Skills, Đồ Lành

### Community 3 - "sql"
Cohesion: 0.14
Nodes (13): go, out, overrides, package, sql_package, db_type, go_type, sql (+5 more)

### Community 4 - ".golangci.yml"
Cohesion: 0.29
Nodes (6): formatters, enable, linters, default, enable, version

### Community 5 - "next"
Cohesion: 0.11
Nodes (31): metadata, SavedPage(), HomePage(), toggleSaved(), CategoryLinks(), FilterBar(), FilterMenu(), Option (+23 more)

### Community 6 - "moderation/forms.tsx"
Cohesion: 0.27
Nodes (10): metadata, ReportsPage(), AdminNav(), Choice, Choices(), DecisionForm(), Problem(), ReportForm() (+2 more)

### Community 7 - "api"
Cohesion: 0.08
Nodes (27): defaults, runs-on, steps, timeout-minutes, run, jobs, api, web (+19 more)

### Community 8 - "db"
Cohesion: 0.11
Nodes (17): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+9 more)

### Community 9 - "accounts/actions.ts"
Cohesion: 0.16
Nodes (19): metadata, SignInPage(), NameState, saveName(), sendCode(), setBlock(), signIn(), SignInState (+11 more)

### Community 11 - "client"
Cohesion: 0.07
Nodes (48): main(), run(), TestSetNameRejectsBadNames(), cleanFileName(), cleanPhoto(), phonePhoto(), TestCleanFileName(), TestCleanPhotoRefusesBadFiles() (+40 more)

### Community 19 - "Service"
Cohesion: 0.24
Nodes (6): httpError(), Service, notFound(), toUUID(), toUUIDs(), Conversation

### Community 21 - "store"
Cohesion: 0.19
Nodes (4): store, toUsers(), toUser(), User

### Community 22 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "api/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, openapi-typescript@^7.13.0, name, private, scripts, generate, types, version (+1 more)

### Community 24 - "time.Time"
Cohesion: 0.07
Nodes (26): Facts, isLocked(), toDate(), Conversation, AcceptHoldParams, AddAuditParams, AuditLog, Block (+18 more)

### Community 25 - "New"
Cohesion: 0.08
Nodes (14): toUUIDs(), Service, toUUID(), toUUIDs(), isOver(), Offer, Clean(), toText() (+6 more)

### Community 27 - "Service"
Cohesion: 0.27
Nodes (13): main(), Service, NewService(), New(), NewService(), NewService(), NewService(), NewService() (+5 more)

### Community 31 - "app.go"
Cohesion: 0.09
Nodes (3): Load(), TestLoad(), Config

### Community 33 - "00002_create_sign_in.sql"
Cohesion: 0.07
Nodes (37): users, login_codes, login_codes_phone_idx, sessions, sessions_user_id_idx, identity_checks, identity_checks_user_id_idx, coverages (+29 more)

### Community 34 - "CodeSender"
Cohesion: 0.24
Nodes (5): CodeSender, sendWithin(), inbox, Fake, withBackup

### Community 35 - "context.Context"
Cohesion: 0.04
Nodes (23): Contact, Queries, AddMessageParams, AddNotificationParams, BlockUserParams, CheckContactParams, CheckContactRow, ClearNotificationParams (+15 more)

### Community 36 - "vi.ts"
Cohesion: 0.07
Nodes (50): inDays(), metadata, SellItemPage(), ListedPanel(), metadata, MyItemPage(), metadata, NewItemPage() (+42 more)

### Community 37 - "Result"
Cohesion: 0.23
Nodes (6): Person, Result, answer(), outage(), Fake, checker

### Community 39 - "Handoff (2026-12-22)"
Cohesion: 0.25
Nodes (8): Build order, Decisions, Handoff (2026-12-22), Idea, Legal points to confirm with a lawyer, Still open, Where we are, Working style

### Community 40 - "ItemFile"
Cohesion: 0.20
Nodes (4): GetFileParams, GetPaperParams, GetPhotoParams, ListFilesParams

### Community 41 - "Đồ Lành"
Cohesion: 0.29
Nodes (5): Checks, Run the API (PowerShell), Run the website, Tools needed, Đồ Lành

### Community 42 - "Memory"
Cohesion: 0.40
Nodes (5): Legal, to confirm with a lawyer, Memory, Product, Technical, Working style

### Community 43 - "listings/service.go"
Cohesion: 0.11
Nodes (5): publicItem(), TestPublicItemLeavesOutPrivateThings(), FieldError, PublicCoverage, PublicItem

### Community 44 - "Progress"
Cohesion: 0.50
Nodes (4): Blocked or waiting, Done, Next, Progress

### Community 45 - "0009-listings.md"
Cohesion: 0.24
Nodes (6): Data model, 0009: Listings, 0010: Holds and handovers, 0011: Notifications and locked records, Locked records, Notifications

### Community 46 - "next"
Cohesion: 0.13
Nodes (29): metadata, ReportPage(), BlocksPage(), metadata, SellPage(), ConversationPage(), metadata, ConversationsPage() (+21 more)

### Community 48 - "next-path.ts"
Cohesion: 0.05
Nodes (49): config, envFile, dependencies, @dolanh/api@0.0.0, @fontsource/be-vietnam-pro@^5.3.1, lucide-react@^1.95.0, next@^16.5.3, openapi-fetch@^0.17.0 (+41 more)

### Community 51 - "0012-messages-and-papers-during-a-hold.md"
Cohesion: 0.22
Nodes (7): 0012: Messages, and papers during a hold, Messages, Papers during a hold, 0013: Blocking and reporting, Blocking, Reporting, What an admin can do

### Community 52 - "lockUnlisted"
Cohesion: 0.13
Nodes (15): createCoverages(), lockUnlisted(), notFound(), readItems(), toDate(), toFile(), toItem(), toText() (+7 more)

### Community 53 - "apiClient"
Cohesion: 0.09
Nodes (42): GET(), GET(), GET(), metadata, NotificationsPage(), GET(), actions, decide() (+34 more)

### Community 54 - "github.com/jackc/pgx/v5/pgtype.UUID"
Cohesion: 0.04
Nodes (24): ConfirmHoldParams, CountReportsAboutRow, CreateFileParams, CreateHoldParams, CreateIdentityCheckParams, DeleteFileParams, DeleteItemParams, GetAcceptedListingParams (+16 more)

### Community 55 - "items/handler.go"
Cohesion: 0.10
Nodes (13): checkOutput, codeOutput, userOutput, healthOutput, FilePath, itemOutput, ItemPath, listOutput (+5 more)

### Community 56 - "format.ts"
Cohesion: 0.12
Nodes (39): metadata, MyItemsPage(), generateMetadata(), ListingPage(), CasePage(), metadata, metadata, ReviewPage() (+31 more)

### Community 57 - "Service"
Cohesion: 0.15
Nodes (14): CheckPrice(), clean(), cleanCoverage(), CleanText(), Item, Service, ParseDate(), TestCleanFillsInAndTrims() (+6 more)

### Community 58 - "User"
Cohesion: 0.05
Nodes (33): Session, API (Go), Files in a module, Tests, Which module owns what, SessionInput, httpError(), User (+25 more)

### Community 59 - "getUser"
Cohesion: 0.15
Nodes (25): Accepted(), HoldsPage(), metadata, Requested(), Trouble(), AccountPage(), metadata, acceptHold() (+17 more)

### Community 60 - "Service"
Cohesion: 0.15
Nodes (8): httpError(), operation(), OwnListing, Service, own(), Listing, ownOutput, Search

### Community 62 - "site-header.tsx"
Cohesion: 0.14
Nodes (17): Rules, Website (Next.js), metadata, RootLayout(), viewport, SiteFooter(), AccountNav(), SiteHeader() (+9 more)

### Community 68 - "photo_test.go"
Cohesion: 0.11
Nodes (7): exifOrientation(), orientation(), FuzzOrientation(), operation(), listOutput, listOutput, unreadOutput

### Community 75 - "store"
Cohesion: 0.28
Nodes (8): patterns(), plain(), TestPlainAndPatterns(), toListing(), toListings(), toText(), toUUIDs(), store

### Community 78 - "Conversation"
Cohesion: 0.22
Nodes (4): ContinueConversationParams, ListConversationsParams, ListConversationsRow, StartConversationParams

### Community 79 - "messages/handler.go"
Cohesion: 0.29
Nodes (4): operation(), conversationOutput, listOutput, startedOutput

### Community 80 - "architecture.md"
Cohesion: 0.33
Nodes (3): Architecture, 0004: Sign-in by phone, 0008: Photos and papers

## Knowledge Gaps
- **1 isolated node(s):** `github.com/HuyNguyen2305/DoLanh/apps/api`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 332 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Files` connect `Files` to `client`, `architecture.md`, `Service`, `Service`, `app.go`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **What connects `github.com/HuyNguyen2305/DoLanh/apps/api` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06585365853658537 - nodes in this community are weakly interconnected._
- **Why does `0008: Photos and papers` connect `architecture.md` to `Files`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `sql` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `Provider` connect `Service` to `index.md`, `Result`, `app.go`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `next` be split into smaller, more focused modules?**
  _Cohesion score 0.10676532769556026 - nodes in this community are weakly interconnected._