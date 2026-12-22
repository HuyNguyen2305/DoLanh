# API types

TypeScript types generated from the Go API's OpenAPI description, shared by `apps/web` and `apps/mobile`.

- Generated files go in `src/generated`. Never edit them by hand.
- Change the Go type in `apps/api`, then run `npm run generate` in the project root and commit the result. The push checks fail if it is out of date.
