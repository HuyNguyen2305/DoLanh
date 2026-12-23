# Đồ Lành

A marketplace where people in Vietnam sell nearly new furniture and appliances to each other.

**Status:** a portfolio project that runs on your own computer. Browsing, selling, reserving, messages, handovers and the admin pages all work. Sign-in codes and identity checks are fakes, so nothing is really sent. Payment happens in person, not on the website.

![The shop, with photos, prices and the warranty left on each item](docs/screenshots/shop.jpg)

|                                                                                                  |                                                                              |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| ![The home page](docs/screenshots/home.jpg)                                                      | ![An item with its purchase and warranty history](docs/screenshots/item.jpg) |
| ![The chat window, open on the home page, with all conversations](docs/screenshots/messages.jpg) | ![The admin page with reports and new listings](docs/screenshots/admin.jpg)  |
| ![The shop on a phone](docs/screenshots/phone-shop.jpg)                                          | ![An item on a phone](docs/screenshots/phone-item.jpg)                       |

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

`npm run seed` fills the shop with eight made-up items and their photos. Run it again to start them afresh. Your own items stay.

A new listing appears at once. Admins decide on reports. To make yourself an admin, sign in once and then run this with your own number:

```powershell
docker compose exec db psql -U dolanh dolanh -c "UPDATE users SET role = 'admin' WHERE phone = '+84901234567'"
```

Then open http://localhost:2305/quan-tri, which only admins can open.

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

## Photos

The photos of the made-up items, in `db/seed-files`, are all CC0: free to use, without having to name anyone. Thank you to the people who made them:

- Sofa: [Justin Schüler](<https://commons.wikimedia.org/wiki/File:Budapest_Apartment_(Unsplash).jpg>)
- Fridge: [Tomwsulcer](https://commons.wikimedia.org/wiki/File:Kitchen_renovation_project_floors_finished_microwave_in_walls_painted_blinds_in.JPG)
- Bed: [digitalpritam](https://wordpress.org/photos/photo/1276a00258/)
- Washing machine: [Tokyo538](https://commons.wikimedia.org/wiki/File:Hitachi_Washer-dryer_BD-SV120KL.jpg)
- Dining table: [jubybivin](https://wordpress.org/photos/photo/3646b01489/)
- Lamp: [aleenak19](https://wordpress.org/photos/photo/60768db8ea/)
- Office chair: [14GTR](https://commons.wikimedia.org/wiki/File:Prototype_ergonomic_office_chair,_V%26A_London.jpg)
- Leather sofa: [Pixel.la](<https://commons.wikimedia.org/wiki/File:Couch-furniture-living-room-sofa_(24300293356).jpg>)
