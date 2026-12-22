# Đồ Lành

A marketplace for passing on nearly new furniture and appliances from rental homes in Vietnam.

**Status:** the foundation runs: API, database and a placeholder website. People can sign in by phone, with a fake code sender. Payment happens in person, not on the website.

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
npm run seed
Get-Content .env | Where-Object { $_ -match '^\w+=.' } | ForEach-Object { $k, $v = $_ -split '=', 2; Set-Item "env:$k" $v }
go -C apps/api run ./cmd/server
```

Open http://localhost:8081/health to check it, or http://localhost:8081/docs for the API reference. `Ctrl+C` stops the API and `docker compose stop` stops the database. The data is kept.

## Run the website

Keep the API running and open a second terminal in the project folder:

```powershell
npm install
npm run dev
```

Open http://localhost:2305 and sign in with any Vietnamese mobile number. Nothing is really sent: the code appears in the API's terminal, after `code=`.

Seller verification is also a fake: it approves everyone except phone numbers ending in `0000`, so you can see both results.

`npm run seed` fills the shop with eight made-up items. Run it again to start them afresh. Your own items stay.

A new listing appears only after an admin approves it. To make yourself an admin, sign in once and then run this with your own number:

```powershell
docker compose exec db psql -U dolanh dolanh -c "UPDATE users SET role = 'admin' WHERE phone = '+84901234567'"
```

Then open http://localhost:2305/quan-tri.

Reports are decided at `/quan-tri/bao-cao`, which only admins can open.

To try reserving you need two accounts, because the made-up sellers cannot sign in. Use a private window for the second one, with any other mobile number.

If your `.env` is older than `.env.example`, copy any missing lines across.

## Checks

| Command                     | What it checks                                                                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `go -C apps/api test ./...` | API unit and integration tests. Docker must be running.                                                                               |
| `npm test`                  | Website unit tests                                                                                                                    |
| `npm run test:e2e`          | The built website in Chrome, with the real API and database. Run `docker compose up -d --wait`, `goose up` and `npm run build` first. |
| `npm run lint`              | TypeScript code quality                                                                                                               |
| `npm run format:check`      | Formatting                                                                                                                            |

After changing the API's requests or responses, run `npm run generate` to update the website's types.
