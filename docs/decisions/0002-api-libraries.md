# 0002: Go libraries for the API foundation

**Date:** 2026-12-22. **Status:** accepted.

| Library             | Why we need it                                                                               |
| ------------------- | -------------------------------------------------------------------------------------------- |
| `huma`              | Checks requests and writes the OpenAPI file that the website and mobile types come from.     |
| `chi`               | Small router that Huma plugs into, with ready-made middleware.                               |
| `pgx`               | PostgreSQL driver and connection pool. sqlc generates code for it.                           |
| `goose`             | Runs the SQL migrations. The API uses it only in tests; the command-line tool does the rest. |
| `testcontainers-go` | Starts a real, empty PostgreSQL for each integration test. Used only in tests.               |

River and sqlc wait until there is a job or a query to write.

**Database version:** PostgreSQL 18, in development and tests. It creates time-ordered IDs (`uuidv7()`) by itself.

**Ports:** the database uses 5433 and the API 8081, so they do not clash with a PostgreSQL or web server already on the computer.
