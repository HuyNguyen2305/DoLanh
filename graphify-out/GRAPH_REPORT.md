# Graph Report - DoLanh  (2026-12-22)

## Corpus Check
- 38 files · ~2,928 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 11, .example 1)

## Summary
- 125 nodes · 113 edges · 33 communities (10 shown, 23 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- package.json
- index.md
- Đồ Lành
- sql
- .golangci.yml
- API (Go)
- Memory
- Progress
- scripts
- Website (Next.js)
- .prettierrc.json
- mobile/CLAUDE.md
- db/CLAUDE.md
- packages/api/CLAUDE.md
- github.com/HuyNguyen2305/DoLanh/apps/api
- Handoff (2026-12-22)

## God Nodes (most connected - your core abstractions)
1. `Đồ Lành` - 8 edges
2. `Handoff (2026-12-22)` - 8 edges
3. `sql` - 5 edges
4. `Memory` - 5 edges
5. `Progress` - 4 edges
6. `go` - 4 edges
7. `API (Go)` - 4 edges
8. `scripts` - 4 edges
9. `eslint-config-prettier` - 3 edges
10. `@eslint/js` - 3 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (33 total, 23 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.12
Nodes (22): devDependencies, eslint@^10.17.0, eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, globals@^17.15.1, prettier@^3.10.3, typescript@~6.0.3, typescript-eslint@^8.77.0 (+14 more)

### Community 1 - "index.md"
Cohesion: 0.23
Nodes (5): Architecture, Data model, 0001: Go, PostgreSQL, Next.js and Expo, Đồ Lành notes, Rules to agree

### Community 2 - "Đồ Lành"
Cohesion: 0.17
Nodes (10): Checks, Each session, graphify, How it links, Map, Rules, Skills, Đồ Lành (+2 more)

### Community 3 - "sql"
Cohesion: 0.18
Nodes (10): go, out, package, sql_package, sql, engine, gen, queries (+2 more)

### Community 4 - ".golangci.yml"
Cohesion: 0.29
Nodes (6): formatters, enable, linters, default, enable, version

### Community 5 - "API (Go)"
Cohesion: 0.40
Nodes (4): API (Go), Files in a module, Tests, Which module owns what

### Community 6 - "Memory"
Cohesion: 0.40
Nodes (5): Legal, to confirm with a lawyer, Memory, Product, Technical, Working style

### Community 7 - "Progress"
Cohesion: 0.50
Nodes (4): Blocked or waiting, Done, Next, Progress

### Community 8 - "scripts"
Cohesion: 0.50
Nodes (4): scripts, format, format:check, lint

### Community 31 - "Handoff (2026-12-22)"
Cohesion: 0.25
Nodes (8): Build order, Decisions, Handoff (2026-12-22), Idea, Legal points to confirm with a lawyer, Still open, Where we are, Working style

## Knowledge Gaps
- **1 isolated node(s):** `github.com/HuyNguyen2305/DoLanh/apps/api`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 81 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Handoff (2026-12-22)` connect `Handoff (2026-12-22)` to `index.md`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **What connects `github.com/HuyNguyen2305/DoLanh/apps/api` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11956521739130435 - nodes in this community are weakly interconnected._
- **Why does `Memory` connect `Memory` to `index.md`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._