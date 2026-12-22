# Graph Report - DoLanh  (2026-12-22)

## Corpus Check
- 64 files · ~6,512 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 6, .example 1, .css 1)

## Summary
- 331 nodes · 402 edges · 33 communities (14 shown, 19 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `738319a8`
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
- layout.tsx
- .prettierrc.json
- api_test.go
- mobile/CLAUDE.md
- db/CLAUDE.md
- packages/api/CLAUDE.md
- compilerOptions
- api/package.json
- scripts
- github.com/HuyNguyen2305/DoLanh/apps/api
- 00001_create_users.sql

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 16 edges
2. `scripts` - 9 edges
3. `get()` - 8 edges
4. `Đồ Lành` - 8 edges
5. `Handoff (2026-12-22)` - 8 edges
6. `with` - 8 edges
7. `New()` - 7 edges
8. `Open()` - 6 edges
9. `scripts` - 6 edges
10. `db` - 6 edges

## Surprising Connections (you probably didn't know these)
- `Website (Next.js)` --references--> `components`  [INFERRED]
  apps/web/CLAUDE.md → packages/api/src/generated/schema.d.ts
- `main()` --calls--> `New()`  [EXTRACTED]
  apps/api/cmd/openapi/main.go → apps/api/internal/platform/httpserver/httpserver.go
- `TestLoad()` --calls--> `Load()`  [INFERRED]
  apps/api/internal/platform/config/config_test.go → apps/api/internal/platform/config/config.go
- `get()` --calls--> `New()`  [INFERRED]
  apps/api/internal/platform/httpserver/httpserver_test.go → apps/api/internal/platform/httpserver/httpserver.go
- `run()` --calls--> `Load()`  [EXTRACTED]
  apps/api/cmd/server/main.go → apps/api/internal/platform/config/config.go

## Import Cycles
- None detected.

## Communities (33 total, 19 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.09
Nodes (29): devDependencies, eslint@^10.17.0, eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, globals@^17.15.1, @next/eslint-plugin-next@^16.5.3, prettier@^3.10.3 (+21 more)

### Community 1 - "index.md"
Cohesion: 0.07
Nodes (24): Architecture, Data model, 0001: Go, PostgreSQL, Next.js and Expo, 0002: Go libraries for the API foundation, 0003: Libraries for the website foundation, Build order, Decisions, Handoff (2026-12-22) (+16 more)

### Community 2 - "Đồ Lành"
Cohesion: 0.13
Nodes (13): Checks, Each session, graphify, How it links, Map, Rules, Skills, Đồ Lành (+5 more)

### Community 3 - "sql"
Cohesion: 0.18
Nodes (10): go, out, package, sql_package, sql, engine, gen, queries (+2 more)

### Community 4 - ".golangci.yml"
Cohesion: 0.29
Nodes (6): formatters, enable, linters, default, enable, version

### Community 5 - "API (Go)"
Cohesion: 0.40
Nodes (4): API (Go), Files in a module, Tests, Which module owns what

### Community 6 - "web/package.json"
Cohesion: 0.06
Nodes (35): config, envFile, dependencies, @dolanh/api@0.0.0, next@^16.5.3, openapi-fetch@^0.17.0, react@^19.3.1, react-dom@^19.3.1 (+27 more)

### Community 7 - "api"
Cohesion: 0.08
Nodes (26): defaults, runs-on, steps, timeout-minutes, run, jobs, api, web (+18 more)

### Community 8 - "db"
Cohesion: 0.11
Nodes (17): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+9 more)

### Community 9 - "layout.tsx"
Cohesion: 0.13
Nodes (11): Rules, Website (Next.js), metadata, HomePage(), isApiHealthy(), vi, components, $defs (+3 more)

### Community 11 - "api_test.go"
Cohesion: 0.07
Nodes (17): main(), main(), run(), Load(), TestLoad(), Open(), New(), get() (+9 more)

### Community 22 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 23 - "api/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, openapi-typescript@^7.13.0, name, private, scripts, generate, types, version (+1 more)

### Community 24 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, format, format:check, generate, lint, test (+1 more)

## Knowledge Gaps
- **1 isolated node(s):** `github.com/HuyNguyen2305/DoLanh/apps/api`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 176 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `web/package.json` to `layout.tsx`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **What connects `github.com/HuyNguyen2305/DoLanh/apps/api` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09462365591397849 - nodes in this community are weakly interconnected._
- **Why does `openapi-fetch` connect `web/package.json` to `layout.tsx`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._
- **Should `index.md` be split into smaller, more focused modules?**
  _Cohesion score 0.07130124777183601 - nodes in this community are weakly interconnected._
- **Should `Đồ Lành` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06219512195121951 - nodes in this community are weakly interconnected._