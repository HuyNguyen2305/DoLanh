# Đồ Lành

A marketplace for passing on nearly new furniture and appliances from rental homes in Vietnam.

**Status:** starter structure only. There are no features yet and nothing is installed.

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
