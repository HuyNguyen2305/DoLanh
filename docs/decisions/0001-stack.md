# 0001: Go, PostgreSQL, Next.js and Expo

**Date:** 2026-12-22. **Status:** accepted.

**Decision:** a Go API on PostgreSQL, a Next.js website first, and an Expo app second.

**Why:** Go uses little memory and is cheap to host. PostgreSQL suits closely linked records and also handles search and the job queue. Next.js gives listing pages that search engines can read. Expo shares types with the website.

**Alternatives:** NestJS was the runner-up because it would keep everything in TypeScript. Supabase was faster to start, but its nearest hosted region is Singapore.

**Cost:** two languages to maintain, and more to build ourselves, including sign-in and admin pages.
