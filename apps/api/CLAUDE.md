# API (Go)

One Go module with two programs. Planned libraries: chi, Huma, pgx, sqlc, goose and River.

`cmd/openapi` is a small tool, not a third program: it prints the API description for `npm run generate`. After changing a request or response type, run that command.

## Files in a module

Each `internal/<module>` starts with only `doc.go`. Add these as they are needed:

- `handler.go` - HTTP input and output. No business rules.
- `service.go` - business rules, and the functions other modules may call.
- `store.go` - database access through sqlc code.
- `jobs.go` - background jobs the worker runs.
- `*_test.go` - unit tests beside the code they test.

A request goes handler -> service -> store. Never skip a step or go backwards.

`internal/app` joins the modules. Add each new module's `Routes` there.

An endpoint for signed-in users embeds `accounts.SessionInput` and calls `accounts.Service.Authenticate`. Return known problems as status codes and hide everything else, as `httpError` in accounts does, because Huma shows the text of plain errors.

## Which module owns what

| Module | Tables | Uses |
| --- | --- | --- |
| accounts | users, login_codes, sessions, identity_checks, blocks | platform/identity, platform/notify |
| items | items, coverages, item_files | accounts, platform/storage |
| listings | listings | accounts, items, notifications |
| notifications | notifications | accounts, items (only its error helper) |
| messages | conversations, messages | accounts, items (only its errors), listings, notifications |
| handovers | holds | accounts, items, listings, notifications |
| moderation | reports, audit_log | accounts, items (only its errors), listings, messages, handovers, notifications |

Go does not allow import circles. Nothing may use moderation, because it uses the others. If a new link would create a circle, define a small interface in the module that needs it.

## Tests

- Unit tests use fakes for identity, notify and storage.
- `tests/integration` uses a real PostgreSQL through testcontainers-go. Docker must be running.
- Test these first: two buyers holding one item, unverified sellers publishing, access to private files, and incomplete handovers.
