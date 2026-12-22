# Database

- `migrations` - goose SQL files. Never edit one that has already run elsewhere; add a new one.
- `queries` - sqlc SQL files, one per API module, such as `listings.sql`.
- `seed.sql` - made-up sellers and items for development and tests. When `listings` or `items` change, change it too.
- `sqlc.yaml` - turns both into Go code in `apps/api/internal/platform/database/db`.

After changing a migration or query, run `sqlc generate -f db/sqlc.yaml` in the project root and commit the result.

The table list and listing states are in `docs/data-model.md`.
