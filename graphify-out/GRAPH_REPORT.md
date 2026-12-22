# Graph Report - DoLanh  (2026-12-22)

## Corpus Check
- 227 files · ~72,657 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: .css 7, (none) 3, .example 1)

## Summary
- 1333 nodes · 3801 edges · 80 communities (48 shown, 32 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 220 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7995e02d`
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
- accounts/actions.ts
- .prettierrc.json
- client
- mobile/CLAUDE.md
- db/CLAUDE.md
- packages/api/CLAUDE.md
- app.go
- New
- compilerOptions
- api/package.json
- github.com/jackc/pgx/v5/pgtype.UUID
- Service
- Service
- Queries
- github.com/HuyNguyen2305/DoLanh/apps/api
- app.go
- 00002_create_sign_in.sql
- listings/service.go
- context.Context
- signInPath
- Result
- Handoff (2026-12-22)
- listings/service.go
- Đồ Lành
- Memory
- 0001-stack.md
- Progress
- 0009-listings.md
- next
- react
- next-path.ts
- DBTX
- Service
- lockUnlisted
- apiClient
- github.com/jackc/pgx/v5/pgtype.UUID
- API (Go)
- ban/page.tsx
- New
- User
- getUser
- Service
- .Routes
- 0002-api-libraries.md
- seed.sql
- HTTPError
- 0006-public-website.md
- Conversation
- listings/handler.go

## God Nodes (most connected - your core abstractions)
1. `vi` - 64 edges
2. `New()` - 54 edges
3. `apiClient()` - 53 edges
4. `signInPath()` - 53 edges
5. `getSessionToken()` - 41 edges
6. `next` - 40 edges
7. `getUser` - 33 edges
8. `client` - 32 edges
9. `react` - 24 edges
10. `Service` - 21 edges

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

## Communities (80 total, 32 thin omitted)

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
Cohesion: 0.05
Nodes (88): metadata, SavedPage(), ListedPanel(), metadata, MyItemPage(), metadata, MyItemsPage(), generateMetadata() (+80 more)

### Community 6 - "web/package.json"
Cohesion: 0.05
Nodes (46): Rules, Website (Next.js), dependencies, @dolanh/api@0.0.0, @fontsource/be-vietnam-pro@^5.3.1, lucide-react@^1.95.0, next@^16.5.3, openapi-fetch@^0.17.0 (+38 more)

### Community 7 - "api"
Cohesion: 0.08
Nodes (27): defaults, runs-on, steps, timeout-minutes, run, jobs, api, web (+19 more)

### Community 8 - "db"
Cohesion: 0.11
Nodes (17): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+9 more)

### Community 9 - "accounts/actions.ts"
Cohesion: 0.14
Nodes (21): metadata, SignInPage(), metadata, VerifyPage(), NameState, saveName(), sendCode(), signIn() (+13 more)

### Community 11 - "client"
Cohesion: 0.06
Nodes (50): main(), run(), TestSetNameRejectsBadNames(), cleanFileName(), cleanPhoto(), phonePhoto(), TestCleanFileName(), TestCleanPhotoRefusesBadFiles() (+42 more)

### Community 16 - "app.go"
Cohesion: 0.08
Nodes (16): checkOutput, codeOutput, userOutput, SessionInput, listOutput, healthOutput, FilePath, itemOutput (+8 more)

### Community 19 - "New"
Cohesion: 0.11
Nodes (10): toFile(), Service, notFound(), toUUID(), toUUIDs(), File, fileOutput, Service (+2 more)

### Community 22 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "api/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, openapi-typescript@^7.13.0, name, private, scripts, generate, types, version (+1 more)

### Community 24 - "github.com/jackc/pgx/v5/pgtype.UUID"
Cohesion: 0.04
Nodes (27): Queries, AddMessageParams, AddNotificationParams, ClearNotificationParams, ConfirmHoldParams, CountFilesRow, CreateFileParams, CreateHoldParams (+19 more)

### Community 25 - "Service"
Cohesion: 0.18
Nodes (7): operation(), toUUID(), Offer, Hold, Hold, Paper, Service

### Community 27 - "Service"
Cohesion: 0.26
Nodes (14): main(), Service, NewService(), New(), NewService(), NewService(), NewService(), NewService() (+6 more)

### Community 28 - "Queries"
Cohesion: 0.16
Nodes (5): Queries, HoldListingParams, SearchListingsParams, SearchListingsRow, SetHeldUntilParams

### Community 31 - "app.go"
Cohesion: 0.07
Nodes (5): clean(), TestClean(), Load(), TestLoad(), Config

### Community 33 - "00002_create_sign_in.sql"
Cohesion: 0.08
Nodes (31): users, login_codes, login_codes_phone_idx, sessions, sessions_user_id_idx, identity_checks, identity_checks_user_id_idx, coverages (+23 more)

### Community 34 - "listings/service.go"
Cohesion: 0.19
Nodes (13): checkPickup(), TestCheckPickup(), CheckPrice(), clean(), cleanCoverage(), CleanText(), ParseDate(), TestCleanFillsInAndTrims() (+5 more)

### Community 35 - "context.Context"
Cohesion: 0.07
Nodes (10): Queries, CountIdentityChecksRow, CountLoginCodesRow, CreateLoginCodeParams, GetFileParams, GetPaperParams, GetPhotoParams, ListFilesParams (+2 more)

### Community 36 - "signInPath"
Cohesion: 0.26
Nodes (12): metadata, NewItemPage(), deleteFile(), deleteItem(), ItemState, saveItem(), signal(), CoverageFields() (+4 more)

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
Cohesion: 0.18
Nodes (9): Data model, 0009: Listings, 0010: Holds and handovers, 0011: Notifications and locked records, Locked records, Notifications, 0012: Messages, and papers during a hold, Messages (+1 more)

### Community 46 - "next"
Cohesion: 0.19
Nodes (15): SellPage(), ConversationPage(), metadata, ConversationsPage(), metadata, AskSellerPage(), metadata, newsReadEvent (+7 more)

### Community 47 - "react"
Cohesion: 0.26
Nodes (13): addFile(), DeleteFile(), fileHref(), FileKind, ItemFile, maxFileBytes, paperKinds, PaperSection() (+5 more)

### Community 48 - "next-path.ts"
Cohesion: 0.12
Nodes (18): config, envFile, apiLog, env, vi, database, inContainer(), prepare() (+10 more)

### Community 51 - "Service"
Cohesion: 0.33
Nodes (3): Item, Service, Details

### Community 52 - "lockUnlisted"
Cohesion: 0.15
Nodes (14): createCoverages(), isLocked(), lockUnlisted(), notFound(), readItems(), toCoverage(), toDate(), toItem() (+6 more)

### Community 53 - "apiClient"
Cohesion: 0.13
Nodes (27): GET(), GET(), GET(), metadata, NotificationsPage(), GET(), explain(), markConversationRead() (+19 more)

### Community 54 - "github.com/jackc/pgx/v5/pgtype.UUID"
Cohesion: 0.13
Nodes (20): toDate(), Conversation, AcceptHoldParams, Coverage, CreateCoverageParams, CreateItemParams, CreateListingParams, FinishIdentityCheckParams (+12 more)

### Community 55 - "API (Go)"
Cohesion: 0.40
Nodes (4): API (Go), Files in a module, Tests, Which module owns what

### Community 56 - "ban/page.tsx"
Cohesion: 0.31
Nodes (7): inDays(), metadata, SellItemPage(), Field(), Props, conditions, SellForm()

### Community 57 - "New"
Cohesion: 0.12
Nodes (13): Contact, store, toUser(), patterns(), plain(), TestPlainAndPatterns(), toListing(), toListings() (+5 more)

### Community 58 - "User"
Cohesion: 0.21
Nodes (4): Session, httpError(), normalizePhone(), TestNormalizePhone()

### Community 59 - "getUser"
Cohesion: 0.15
Nodes (26): Accepted(), HoldsPage(), metadata, Requested(), AccountPage(), metadata, acceptHold(), change() (+18 more)

### Community 60 - "Service"
Cohesion: 0.17
Nodes (8): User, httpError(), operation(), own(), Listing, OwnListing, Search, Service

### Community 61 - ".Routes"
Cohesion: 0.28
Nodes (3): operation(), toUUID(), Notification

### Community 75 - "HTTPError"
Cohesion: 0.15
Nodes (7): httpError(), HTTPError(), NewContent(), operation(), httpError(), operation(), ContentOutput

### Community 78 - "Conversation"
Cohesion: 0.25
Nodes (4): ContinueConversationParams, ListConversationsParams, ListConversationsRow, StartConversationParams

### Community 80 - "listings/handler.go"
Cohesion: 0.33
Nodes (4): ownOutput, page, photoOutput, waitingOutput

## Knowledge Gaps
- **1 isolated node(s):** `github.com/HuyNguyen2305/DoLanh/apps/api`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 313 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Files` connect `Service` to `index.md`, `context.Context`, `client`, `Service`, `app.go`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **What connects `github.com/HuyNguyen2305/DoLanh/apps/api` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06585365853658537 - nodes in this community are weakly interconnected._
- **Why does `0008: Photos and papers` connect `index.md` to `Service`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `sql` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `Provider` connect `Service` to `index.md`, `Result`, `app.go`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `listings.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.052189876737477055 - nodes in this community are weakly interconnected._