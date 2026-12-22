# Graph Report - DoLanh  (2026-12-22)

## Corpus Check
- 249 files · ~88,325 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: .css 8, (none) 3, .example 1)

## Summary
- 1508 nodes · 4544 edges · 79 communities (46 shown, 33 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 260 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5232e7dc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- index.md
- Đồ Lành
- sql
- .golangci.yml
- listings.ts
- bao-cao/[id]/page.tsx
- api
- db
- accounts/actions.ts
- .prettierrc.json
- client
- mobile/CLAUDE.md
- db/CLAUDE.md
- packages/api/CLAUDE.md
- User
- Service
- store
- compilerOptions
- api/package.json
- Hold
- New
- Service
- github.com/HuyNguyen2305/DoLanh/apps/api
- moderation/service.go
- 00002_create_sign_in.sql
- CodeSender
- context.Context
- signInPath
- Result
- Handoff (2026-12-22)
- ItemFile
- Đồ Lành
- Memory
- 0001-stack.md
- Progress
- 0009-listings.md
- next
- react
- next-path.ts
- DBTX
- 0012-messages-and-papers-during-a-hold.md
- lockUnlisted
- apiClient
- github.com/jackc/pgx/v5/pgtype.UUID
- ListMessagesUntilParams
- format.ts
- Service
- User
- getUser
- Service
- .Routes
- ListItemsParams
- seed.sql
- HTTPError
- Conversation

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
- `Website (Next.js)` --references--> `components`  [INFERRED]
  apps/web/CLAUDE.md → packages/api/src/generated/schema.d.ts
- `0008: Photos and papers` --references--> `Files`  [INFERRED]
  docs/decisions/0008-photos-and-papers.md → apps/api/internal/platform/storage/storage.go
- `Website (Next.js)` --references--> `signInPath()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/next-path.ts
- `Rules` --references--> `getViewer()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/session.ts

## Import Cycles
- None detected.

## Communities (79 total, 33 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.07
Nodes (39): devDependencies, eslint@^10.17.0, eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, globals@^17.15.1, @next/eslint-plugin-next@^16.5.3, prettier@^3.10.3 (+31 more)

### Community 1 - "index.md"
Cohesion: 0.16
Nodes (8): Architecture, 0002: Go libraries for the API foundation, 0004: Sign-in by phone, 0005: Seller verification, 0006: Public website, 0007: Item records, Đồ Lành notes, Rules to agree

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
Cohesion: 0.06
Nodes (63): Rules, Website (Next.js), metadata, SavedPage(), generateMetadata(), ListingPage(), metadata, RootLayout() (+55 more)

### Community 6 - "bao-cao/[id]/page.tsx"
Cohesion: 0.11
Nodes (34): metadata, ReportPage(), CasePage(), metadata, metadata, ReportsPage(), actions, decide() (+26 more)

### Community 7 - "api"
Cohesion: 0.08
Nodes (27): defaults, runs-on, steps, timeout-minutes, run, jobs, api, web (+19 more)

### Community 8 - "db"
Cohesion: 0.11
Nodes (17): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+9 more)

### Community 9 - "accounts/actions.ts"
Cohesion: 0.12
Nodes (23): metadata, SignInPage(), metadata, VerifyPage(), NameState, saveName(), sendCode(), setBlock() (+15 more)

### Community 11 - "client"
Cohesion: 0.07
Nodes (46): main(), run(), TestSetNameRejectsBadNames(), cleanFileName(), cleanPhoto(), phonePhoto(), TestCleanFileName(), TestCleanPhotoRefusesBadFiles() (+38 more)

### Community 18 - "User"
Cohesion: 0.18
Nodes (13): User, Clean(), TestClean(), operation(), audit(), name(), toText(), toUUID() (+5 more)

### Community 19 - "Service"
Cohesion: 0.24
Nodes (6): Service, notFound(), toUUID(), toUUIDs(), Conversation, Message

### Community 21 - "store"
Cohesion: 0.20
Nodes (3): Contact, store, toUser()

### Community 22 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "api/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, openapi-typescript@^7.13.0, name, private, scripts, generate, types, version (+1 more)

### Community 24 - "Hold"
Cohesion: 0.20
Nodes (3): CreateHoldParams, LockHoldParams, LockUnconfirmedParams

### Community 25 - "New"
Cohesion: 0.07
Nodes (14): blocksOutput, Person, toUUIDs(), operation(), Service, toUUID(), toUUIDs(), isOver() (+6 more)

### Community 27 - "Service"
Cohesion: 0.22
Nodes (15): main(), Service, NewService(), New(), NewService(), NewService(), NewService(), NewService() (+7 more)

### Community 31 - "moderation/service.go"
Cohesion: 0.05
Nodes (31): checkOutput, codeOutput, userOutput, exifOrientation(), orientation(), FuzzOrientation(), publicItem(), TestPublicItemLeavesOutPrivateThings() (+23 more)

### Community 33 - "00002_create_sign_in.sql"
Cohesion: 0.07
Nodes (37): users, login_codes, login_codes_phone_idx, sessions, sessions_user_id_idx, identity_checks, identity_checks_user_id_idx, coverages (+29 more)

### Community 34 - "CodeSender"
Cohesion: 0.24
Nodes (5): CodeSender, sendWithin(), inbox, Fake, withBackup

### Community 35 - "context.Context"
Cohesion: 0.03
Nodes (30): httpError(), Queries, AddMessageParams, AddNotificationParams, BlockUserParams, CheckContactParams, CheckContactRow, ClearNotificationParams (+22 more)

### Community 36 - "signInPath"
Cohesion: 0.12
Nodes (24): metadata, NewItemPage(), Field(), Props, deleteFile(), deleteItem(), ItemState, saveItem() (+16 more)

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

### Community 44 - "Progress"
Cohesion: 0.50
Nodes (4): Blocked or waiting, Done, Next, Progress

### Community 45 - "0009-listings.md"
Cohesion: 0.24
Nodes (6): Data model, 0009: Listings, 0010: Holds and handovers, 0011: Notifications and locked records, Locked records, Notifications

### Community 46 - "next"
Cohesion: 0.17
Nodes (17): BlocksPage(), metadata, SellPage(), ConversationPage(), metadata, ConversationsPage(), metadata, AskSellerPage() (+9 more)

### Community 47 - "react"
Cohesion: 0.27
Nodes (12): addFile(), DeleteFile(), fileHref(), FileKind, ItemFile, maxFileBytes, paperKinds, PaperSection() (+4 more)

### Community 48 - "next-path.ts"
Cohesion: 0.05
Nodes (48): config, envFile, dependencies, @dolanh/api@0.0.0, @fontsource/be-vietnam-pro@^5.3.1, lucide-react@^1.95.0, next@^16.5.3, openapi-fetch@^0.17.0 (+40 more)

### Community 51 - "0012-messages-and-papers-during-a-hold.md"
Cohesion: 0.22
Nodes (7): 0012: Messages, and papers during a hold, Messages, Papers during a hold, 0013: Blocking and reporting, Blocking, Reporting, What an admin can do

### Community 52 - "lockUnlisted"
Cohesion: 0.10
Nodes (19): NewContent(), createCoverages(), isLocked(), lockUnlisted(), notFound(), readItems(), toCoverage(), toDate() (+11 more)

### Community 53 - "apiClient"
Cohesion: 0.12
Nodes (29): GET(), GET(), GET(), metadata, NotificationsPage(), GET(), newsReadEvent, explain() (+21 more)

### Community 54 - "github.com/jackc/pgx/v5/pgtype.UUID"
Cohesion: 0.05
Nodes (39): Facts, Conversation, Report, User, AcceptHoldParams, AddAuditParams, AuditLog, Block (+31 more)

### Community 56 - "format.ts"
Cohesion: 0.13
Nodes (36): inDays(), metadata, SellItemPage(), ListedPanel(), metadata, MyItemPage(), metadata, MyItemsPage() (+28 more)

### Community 57 - "Service"
Cohesion: 0.10
Nodes (22): checkPickup(), TestCheckPickup(), clean(), cleanCoverage(), CleanText(), Item, Service, ParseDate() (+14 more)

### Community 58 - "User"
Cohesion: 0.11
Nodes (11): Session, API (Go), Files in a module, Tests, Which module owns what, SessionInput, httpError(), normalizePhone() (+3 more)

### Community 59 - "getUser"
Cohesion: 0.15
Nodes (25): Accepted(), HoldsPage(), metadata, Requested(), Trouble(), AccountPage(), metadata, acceptHold() (+17 more)

### Community 60 - "Service"
Cohesion: 0.11
Nodes (14): CheckPrice(), operation(), clean(), OwnListing, Service, own(), TestCleanNamesTheWrongField(), Said (+6 more)

### Community 61 - ".Routes"
Cohesion: 0.28
Nodes (3): operation(), toUUID(), Notification

### Community 75 - "HTTPError"
Cohesion: 0.27
Nodes (6): Service, HTTPError(), operation(), httpError(), httpError(), httpError()

### Community 78 - "Conversation"
Cohesion: 0.22
Nodes (4): ContinueConversationParams, ListConversationsParams, ListConversationsRow, StartConversationParams

## Knowledge Gaps
- **1 isolated node(s):** `github.com/HuyNguyen2305/DoLanh/apps/api`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 330 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Files` connect `Service` to `client`, `Service`, `context.Context`, `moderation/service.go`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **What connects `github.com/HuyNguyen2305/DoLanh/apps/api` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06585365853658537 - nodes in this community are weakly interconnected._
- **Why does `0008: Photos and papers` connect `Service` to `index.md`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `sql` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `Provider` connect `Service` to `index.md`, `Result`, `moderation/service.go`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Should `listings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0565088080530771 - nodes in this community are weakly interconnected._