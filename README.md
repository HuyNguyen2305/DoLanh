# Đồ Lành

A marketplace for passing on nearly new furniture and appliances from rental homes in Vietnam.

**Status:** the API foundation runs, with a database and a health check. There are no features yet.

| Folder         | What goes there                            |
| -------------- | ------------------------------------------ |
| `apps/api`     | Go API and background worker               |
| `apps/web`     | Next.js website and admin pages            |
| `apps/mobile`  | Expo mobile app (second stage)             |
| `packages/api` | TypeScript types generated from the API    |
| `db`           | Database migrations and queries            |
| `docs`         | Project notes, opened as an Obsidian vault |

Start with [docs/index.md](docs/index.md). [CLAUDE.md](CLAUDE.md) explains how the parts connect.

## Tools needed

- Go 1.27 and golangci-lint 2
- Node.js 24 with npm
- Docker, for PostgreSQL in development and integration tests
- goose, for database migrations: `go install github.com/pressly/goose/v3/cmd/goose@v3.30.2`

## Run the API (PowerShell)

Start Docker Desktop, then run these from the project folder:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
docker compose up -d --wait
goose up
Get-Content .env | Where-Object { $_ -match '^\w+=.' } | ForEach-Object { $k, $v = $_ -split '=', 2; Set-Item "env:$k" $v }
go -C apps/api run ./cmd/server
```

Open http://localhost:8081/health to check it, or http://localhost:8081/docs for the API reference. `Ctrl+C` stops the API and `docker compose stop` stops the database. The data is kept.

Run the tests with `go -C apps/api test ./...`. Docker must be running.
