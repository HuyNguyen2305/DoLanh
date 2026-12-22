# Graph Report - DoLanh  (2026-12-22)

## Corpus Check
- 49 files · ~4,719 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 10, .example 1)

## Summary
- 217 nodes · 247 edges · 34 communities (10 shown, 24 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5d3e01da`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- index.md
- Đồ Lành
- sql
- .golangci.yml
- API (Go)
- httpserver_test.go
- api
- db
- Website (Next.js)
- .prettierrc.json
- api_test.go
- mobile/CLAUDE.md
- db/CLAUDE.md
- packages/api/CLAUDE.md
- github.com/HuyNguyen2305/DoLanh/apps/api
- Handoff (2026-12-22)
- 00001_create_users.sql

## God Nodes (most connected - your core abstractions)
1. `get()` - 8 edges
2. `Đồ Lành` - 8 edges
3. `Handoff (2026-12-22)` - 8 edges
4. `Open()` - 6 edges
5. `New()` - 6 edges
6. `db` - 6 edges
7. `api` - 5 edges
8. `with` - 5 edges
9. `run()` - 5 edges
10. `TestHealthFollowsDatabase()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `TestLoad()` --calls--> `Load()`  [INFERRED]
  apps/api/internal/platform/config/config_test.go → apps/api/internal/platform/config/config.go
- `get()` --calls--> `New()`  [INFERRED]
  apps/api/internal/platform/httpserver/httpserver_test.go → apps/api/internal/platform/httpserver/httpserver.go
- `run()` --calls--> `Load()`  [EXTRACTED]
  apps/api/cmd/server/main.go → apps/api/internal/platform/config/config.go
- `run()` --calls--> `Open()`  [EXTRACTED]
  apps/api/cmd/server/main.go → apps/api/internal/platform/database/database.go
- `run()` --calls--> `New()`  [EXTRACTED]
  apps/api/cmd/server/main.go → apps/api/internal/platform/httpserver/httpserver.go

## Import Cycles
- None detected.

## Communities (34 total, 24 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.10
Nodes (26): devDependencies, eslint@^10.17.0, eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, globals@^17.15.1, prettier@^3.10.3, typescript@~6.0.3, typescript-eslint@^8.77.0 (+18 more)

### Community 1 - "index.md"
Cohesion: 0.11
Nodes (15): Architecture, Data model, 0001: Go, PostgreSQL, Next.js and Expo, 0002: Go libraries for the API foundation, Đồ Lành notes, Legal, to confirm with a lawyer, Memory, Product (+7 more)

### Community 2 - "Đồ Lành"
Cohesion: 0.15
Nodes (11): Checks, Each session, graphify, How it links, Map, Rules, Skills, Đồ Lành (+3 more)

### Community 3 - "sql"
Cohesion: 0.18
Nodes (10): go, out, package, sql_package, sql, engine, gen, queries (+2 more)

### Community 4 - ".golangci.yml"
Cohesion: 0.29
Nodes (6): formatters, enable, linters, default, enable, version

### Community 5 - "API (Go)"
Cohesion: 0.40
Nodes (4): API (Go), Files in a module, Tests, Which module owns what

### Community 6 - "httpserver_test.go"
Cohesion: 0.14
Nodes (15): main(), run(), Load(), TestLoad(), Open(), New(), get(), TestHealthHidesDatabaseError() (+7 more)

### Community 7 - "api"
Cohesion: 0.10
Nodes (19): defaults, runs-on, steps, timeout-minutes, run, jobs, api, name (+11 more)

### Community 8 - "db"
Cohesion: 0.11
Nodes (17): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+9 more)

### Community 31 - "Handoff (2026-12-22)"
Cohesion: 0.25
Nodes (8): Build order, Decisions, Handoff (2026-12-22), Idea, Legal points to confirm with a lawyer, Still open, Where we are, Working style

## Knowledge Gaps
- **1 isolated node(s):** `github.com/HuyNguyen2305/DoLanh/apps/api`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 124 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Handoff (2026-12-22)` connect `Handoff (2026-12-22)` to `index.md`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **What connects `github.com/HuyNguyen2305/DoLanh/apps/api` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09788359788359788 - nodes in this community are weakly interconnected._
- **Should `index.md` be split into smaller, more focused modules?**
  _Cohesion score 0.10507246376811594 - nodes in this community are weakly interconnected._
- **Should `httpserver_test.go` be split into smaller, more focused modules?**
  _Cohesion score 0.14130434782608695 - nodes in this community are weakly interconnected._
- **Should `api` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Should `db` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._