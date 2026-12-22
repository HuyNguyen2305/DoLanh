# Graph Report - DoLanh  (2026-12-22)

## Corpus Check
- 86 files · ~14,331 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .example 1, .css 1)

## Summary
- 500 nodes · 844 edges · 39 communities (17 shown, 22 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 52 edges (avg confidence: 0.84)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8cc2b7f3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- index.md
- Đồ Lành
- sql
- .golangci.yml
- API (Go)
- web/package.json
- api
- db
- actions.ts
- .prettierrc.json
- sign_in_test.go
- mobile/CLAUDE.md
- db/CLAUDE.md
- packages/api/CLAUDE.md
- compilerOptions
- api/package.json
- context.Context
- github.com/HuyNguyen2305/DoLanh/apps/api
- service.go
- 00002_create_sign_in.sql
- notify.go

## God Nodes (most connected - your core abstractions)
1. `Queries` - 16 edges
2. `compilerOptions` - 16 edges
3. `TestSignIn()` - 15 edges
4. `New()` - 11 edges
5. `vi` - 11 edges
6. `Service` - 10 edges
7. `client` - 10 edges
8. `with` - 9 edges
9. `store` - 9 edges
10. `New()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `Website (Next.js)` --references--> `components`  [INFERRED]
  apps/web/CLAUDE.md → packages/api/src/generated/schema.d.ts
- `Files in a module` --references--> `SessionInput`  [INFERRED]
  apps/api/CLAUDE.md → apps/api/internal/accounts/handler.go
- `Files in a module` --references--> `httpError()`  [INFERRED]
  apps/api/CLAUDE.md → apps/api/internal/accounts/handler.go
- `TestSignIn()` --calls--> `run()`  [INFERRED]
  apps/api/tests/integration/sign_in_test.go → apps/api/cmd/server/main.go
- `TestLoad()` --calls--> `Load()`  [INFERRED]
  apps/api/internal/platform/config/config_test.go → apps/api/internal/platform/config/config.go

## Import Cycles
- None detected.

## Communities (39 total, 22 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.07
Nodes (38): devDependencies, eslint@^10.17.0, eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, globals@^17.15.1, @next/eslint-plugin-next@^16.5.3, prettier@^3.10.3 (+30 more)

### Community 1 - "index.md"
Cohesion: 0.07
Nodes (25): Architecture, Data model, 0001: Go, PostgreSQL, Next.js and Expo, 0002: Go libraries for the API foundation, 0003: Libraries for the website foundation, 0004: Sign-in by phone, Build order, Decisions (+17 more)

### Community 2 - "Đồ Lành"
Cohesion: 0.13
Nodes (13): Checks, Each session, graphify, How it links, Map, Rules, Skills, Đồ Lành (+5 more)

### Community 3 - "sql"
Cohesion: 0.14
Nodes (13): go, out, overrides, package, sql_package, db_type, go_type, sql (+5 more)

### Community 4 - ".golangci.yml"
Cohesion: 0.29
Nodes (6): formatters, enable, linters, default, enable, version

### Community 5 - "API (Go)"
Cohesion: 0.50
Nodes (3): API (Go), Tests, Which module owns what

### Community 6 - "web/package.json"
Cohesion: 0.06
Nodes (32): config, envFile, dependencies, @dolanh/api@0.0.0, next@^16.5.3, openapi-fetch@^0.17.0, react-dom@^19.3.1, devDependencies (+24 more)

### Community 7 - "api"
Cohesion: 0.08
Nodes (27): defaults, runs-on, steps, timeout-minutes, run, jobs, api, web (+19 more)

### Community 8 - "db"
Cohesion: 0.11
Nodes (17): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+9 more)

### Community 9 - "actions.ts"
Cohesion: 0.09
Nodes (35): Rules, Website (Next.js), react@^19.3.1, metadata, SignInPage(), metadata, HomePage(), NameState (+27 more)

### Community 11 - "sign_in_test.go"
Cohesion: 0.08
Nodes (24): main(), NewService(), normalizePhone(), TestNormalizePhone(), TestSetNameRejectsBadNames(), New(), TestLoad(), Open() (+16 more)

### Community 22 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "api/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, openapi-typescript@^7.13.0, name, private, scripts, generate, types, version (+1 more)

### Community 24 - "context.Context"
Cohesion: 0.09
Nodes (15): Service, Session, SessionInput, store, User, Files in a module, httpError(), toUser() (+7 more)

### Community 31 - "service.go"
Cohesion: 0.06
Nodes (11): codeOutput, userOutput, main(), run(), Load(), Config, CountLoginCodesRow, CreateLoginCodeParams (+3 more)

### Community 33 - "00002_create_sign_in.sql"
Cohesion: 0.38
Nodes (5): users, login_codes, login_codes_phone_idx, sessions, sessions_user_id_idx

### Community 34 - "notify.go"
Cohesion: 0.19
Nodes (8): CodeSender, sendWithin(), TestWithBackup(), WithBackup(), inbox, Fake, stub, withBackup

## Knowledge Gaps
- **1 isolated node(s):** `github.com/HuyNguyen2305/DoLanh/apps/api`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 210 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Open()` connect `sign_in_test.go` to `context.Context`, `service.go`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **Are the 8 inferred relationships involving `TestSignIn()` (e.g. with `run()` and `newMigrations()`) actually correct?**
  _`TestSignIn()` has 8 INFERRED edges - model-reasoned connections that need verification._
- **What connects `github.com/HuyNguyen2305/DoLanh/apps/api` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06794871794871794 - nodes in this community are weakly interconnected._
- **Why does `next` connect `actions.ts` to `web/package.json`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **Should `index.md` be split into smaller, more focused modules?**
  _Cohesion score 0.06984126984126984 - nodes in this community are weakly interconnected._
- **Why does `TestSignIn()` connect `sign_in_test.go` to `notify.go`, `service.go`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._