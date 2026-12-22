# Graph Report - DoLanh  (2026-12-22)

## Corpus Check
- 227 files · ~72,520 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: .css 7, (none) 3, .example 1)

## Summary
- 1333 nodes · 3798 edges · 85 communities (53 shown, 32 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 220 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2c6dbad1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- index.md
- Đồ Lành
- sql
- .golangci.yml
- listings.ts
- web/package.json
- api
- db
- dang-nhap/page.tsx
- .prettierrc.json
- client
- mobile/CLAUDE.md
- db/CLAUDE.md
- packages/api/CLAUDE.md
- app.go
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
- ItemFile
- site-header.tsx
- Result
- Handoff (2026-12-22)
- listings/service.go
- Đồ Lành
- Memory
- 0001-stack.md
- Progress
- 0009-listings.md
- next
- vi.ts
- next-path.ts
- handovers/actions.ts
- Service
- lockUnlisted
- apiClient
- github.com/jackc/pgx/v5/pgtype.UUID
- CodeSender
- getUser
- store
- User
- getUser
- Service
- .Routes
- Queries
- Service
- 0002-api-libraries.md
- database.mjs
- seed.sql
- HTTPError
- 0006-public-website.md
- Conversation
- architecture.md
- listings/handler.go
- .Add

## God Nodes (most connected - your core abstractions)
1. `vi` - 64 edges
2. `New()` - 54 edges
3. `signInPath()` - 53 edges
4. `apiClient()` - 53 edges
5. `getSessionToken()` - 41 edges
6. `next` - 40 edges
7. `getUser` - 33 edges
8. `client` - 32 edges
9. `react` - 24 edges
10. `TestSignIn()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `0005: Seller verification` --references--> `Provider`  [INFERRED]
  docs/decisions/0005-seller-verification.md → apps/api/internal/platform/identity/identity.go
- `0008: Photos and papers` --references--> `Files`  [INFERRED]
  docs/decisions/0008-photos-and-papers.md → apps/api/internal/platform/storage/storage.go
- `Website (Next.js)` --references--> `components`  [INFERRED]
  apps/web/CLAUDE.md → packages/api/src/generated/schema.d.ts
- `Files in a module` --references--> `SessionInput`  [INFERRED]
  apps/api/CLAUDE.md → apps/api/internal/accounts/handler.go
- `Rules` --references--> `getViewer()`  [INFERRED]
  apps/web/CLAUDE.md → apps/web/src/lib/session.ts

## Import Cycles
- None detected.

## Communities (85 total, 32 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.07
Nodes (39): devDependencies, eslint@^10.17.0, eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, globals@^17.15.1, @next/eslint-plugin-next@^16.5.3, prettier@^3.10.3 (+31 more)

### Community 1 - "index.md"
Cohesion: 0.26
Nodes (5): 0005: Seller verification, 0007: Item records, 0008: Photos and papers, Đồ Lành notes, Rules to agree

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
Cohesion: 0.05
Nodes (88): metadata, SavedPage(), ListedPanel(), metadata, MyItemPage(), metadata, MyItemsPage(), generateMetadata() (+80 more)

### Community 6 - "web/package.json"
Cohesion: 0.08
Nodes (31): dependencies, @dolanh/api@0.0.0, @fontsource/be-vietnam-pro@^5.3.1, lucide-react@^1.95.0, next@^16.5.3, openapi-fetch@^0.17.0, react@^19.3.1, react-dom@^19.3.1 (+23 more)

### Community 7 - "api"
Cohesion: 0.08
Nodes (27): defaults, runs-on, steps, timeout-minutes, run, jobs, api, web (+19 more)

### Community 8 - "db"
Cohesion: 0.11
Nodes (17): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+9 more)

### Community 9 - "dang-nhap/page.tsx"
Cohesion: 0.36
Nodes (8): metadata, SignInPage(), saveName(), signIn(), text(), NameForm(), SignInForm(), safeNextPath()

### Community 11 - "client"
Cohesion: 0.07
Nodes (45): main(), run(), TestSetNameRejectsBadNames(), cleanFileName(), cleanPhoto(), phonePhoto(), TestCleanFileName(), TestCleanPhotoRefusesBadFiles() (+37 more)

### Community 16 - "app.go"
Cohesion: 0.08
Nodes (16): checkOutput, codeOutput, userOutput, SessionInput, listOutput, healthOutput, FilePath, itemOutput (+8 more)

### Community 19 - "New"
Cohesion: 0.10
Nodes (11): Contact, store, toUser(), toFile(), Service, notFound(), toUUIDs(), New() (+3 more)

### Community 22 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "api/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, openapi-typescript@^7.13.0, name, private, scripts, generate, types, version (+1 more)

### Community 24 - "context.Context"
Cohesion: 0.04
Nodes (18): Queries, AddMessageParams, AddNotificationParams, ClearNotificationParams, CountFilesRow, CountIdentityChecksRow, CountLoginCodesRow, CreateLoginCodeParams (+10 more)

### Community 25 - "Service"
Cohesion: 0.20
Nodes (6): operation(), toUUID(), Offer, Hold, Paper, Service

### Community 27 - "Service"
Cohesion: 0.26
Nodes (13): main(), Service, NewService(), New(), NewService(), NewService(), NewService(), NewService() (+5 more)

### Community 28 - "Queries"
Cohesion: 0.16
Nodes (4): Queries, ReviewListingRow, SearchListingsRow, WithdrawListingParams

### Community 31 - "app.go"
Cohesion: 0.07
Nodes (5): clean(), TestClean(), Load(), TestLoad(), Config

### Community 33 - "00002_create_sign_in.sql"
Cohesion: 0.08
Nodes (31): users, login_codes, login_codes_phone_idx, sessions, sessions_user_id_idx, identity_checks, identity_checks_user_id_idx, coverages (+23 more)

### Community 34 - "listings/service.go"
Cohesion: 0.19
Nodes (13): checkPickup(), TestCheckPickup(), CheckPrice(), clean(), cleanCoverage(), CleanText(), ParseDate(), TestCleanFillsInAndTrims() (+5 more)

### Community 35 - "ItemFile"
Cohesion: 0.20
Nodes (4): GetFileParams, GetPaperParams, GetPhotoParams, ListFilesParams

### Community 36 - "site-header.tsx"
Cohesion: 0.19
Nodes (13): Rules, Website (Next.js), metadata, RootLayout(), viewport, SiteFooter(), AccountNav(), SiteHeader() (+5 more)

### Community 37 - "Result"
Cohesion: 0.23
Nodes (6): Person, Result, answer(), outage(), Fake, checker

### Community 39 - "Handoff (2026-12-22)"
Cohesion: 0.25
Nodes (8): Build order, Decisions, Handoff (2026-12-22), Idea, Legal points to confirm with a lawyer, Still open, Where we are, Working style

### Community 40 - "listings/service.go"
Cohesion: 0.11
Nodes (9): exifOrientation(), orientation(), FuzzOrientation(), publicItem(), TestCleanNamesTheWrongField(), TestPublicItemLeavesOutPrivateThings(), Draft, PublicCoverage (+1 more)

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

### Community 46 - "next"
Cohesion: 0.14
Nodes (19): metadata, NotificationsPage(), ConversationPage(), metadata, AskSellerPage(), metadata, NavLink, newsReadEvent (+11 more)

### Community 47 - "vi.ts"
Cohesion: 0.12
Nodes (25): metadata, NewItemPage(), addFile(), deleteFile(), deleteItem(), ItemState, saveItem(), signal() (+17 more)

### Community 48 - "next-path.ts"
Cohesion: 0.21
Nodes (10): apiLog, env, codeFor(), newPhone(), png, sellerWithItem(), signIn(), pdf (+2 more)

### Community 49 - "handovers/actions.ts"
Cohesion: 0.22
Nodes (14): Field(), Props, acceptHold(), change(), requestHold(), signal(), takeStep(), text() (+6 more)

### Community 51 - "Service"
Cohesion: 0.33
Nodes (3): Item, Service, Details

### Community 52 - "lockUnlisted"
Cohesion: 0.11
Nodes (15): createCoverages(), isLocked(), lockUnlisted(), notFound(), readItems(), toCoverage(), toDate(), toItem() (+7 more)

### Community 53 - "apiClient"
Cohesion: 0.14
Nodes (25): GET(), GET(), GET(), GET(), NameState, sendCode(), SignInState, signOut() (+17 more)

### Community 54 - "github.com/jackc/pgx/v5/pgtype.UUID"
Cohesion: 0.10
Nodes (31): Conversation, Hold, AcceptHoldParams, Coverage, CreateCoverageParams, CreateFileParams, CreateHoldParams, CreateIdentityCheckParams (+23 more)

### Community 55 - "CodeSender"
Cohesion: 0.24
Nodes (5): CodeSender, sendWithin(), inbox, Fake, withBackup

### Community 56 - "getUser"
Cohesion: 0.18
Nodes (16): SellPage(), inDays(), metadata, SellItemPage(), metadata, VerifyPage(), VerifyForm(), conditions (+8 more)

### Community 57 - "store"
Cohesion: 0.26
Nodes (9): patterns(), plain(), TestPlainAndPatterns(), toDate(), toListing(), toListings(), toText(), toUUIDs() (+1 more)

### Community 58 - "User"
Cohesion: 0.13
Nodes (8): Session, API (Go), Files in a module, Tests, Which module owns what, httpError(), normalizePhone(), TestNormalizePhone()

### Community 59 - "getUser"
Cohesion: 0.22
Nodes (17): Accepted(), HoldsPage(), metadata, Requested(), AccountPage(), metadata, ConversationsPage(), metadata (+9 more)

### Community 60 - "Service"
Cohesion: 0.18
Nodes (8): User, httpError(), operation(), own(), Listing, OwnListing, Search, Service

### Community 61 - ".Routes"
Cohesion: 0.28
Nodes (3): operation(), toUUID(), Notification

### Community 64 - "Queries"
Cohesion: 0.14
Nodes (5): Queries, ConfirmHoldParams, EndHoldParams, GetAcceptedListingParams, LockHoldParams

### Community 65 - "Service"
Cohesion: 0.26
Nodes (5): operation(), toUUID(), Conversation, Message, Service

### Community 68 - "database.mjs"
Cohesion: 0.21
Nodes (7): config, envFile, database, inContainer(), prepare(), root, sql()

### Community 75 - "HTTPError"
Cohesion: 0.24
Nodes (6): httpError(), HTTPError(), NewContent(), operation(), httpError(), ContentOutput

### Community 78 - "Conversation"
Cohesion: 0.25
Nodes (4): ContinueConversationParams, ListConversationsParams, ListConversationsRow, StartConversationParams

### Community 79 - "architecture.md"
Cohesion: 0.25
Nodes (5): Architecture, 0004: Sign-in by phone, 0012: Messages, and papers during a hold, Messages, Papers during a hold

### Community 80 - "listings/handler.go"
Cohesion: 0.33
Nodes (4): ownOutput, page, photoOutput, waitingOutput

## Knowledge Gaps
- **1 isolated node(s):** `github.com/HuyNguyen2305/DoLanh/apps/api`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 313 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Files` connect `Service` to `index.md`, `client`, `Service`, `context.Context`, `app.go`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **What connects `github.com/HuyNguyen2305/DoLanh/apps/api` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06585365853658537 - nodes in this community are weakly interconnected._
- **Why does `0008: Photos and papers` connect `index.md` to `Service`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `sql` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `Provider` connect `Service` to `index.md`, `Result`, `app.go`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `listings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.052189876737477055 - nodes in this community are weakly interconnected._