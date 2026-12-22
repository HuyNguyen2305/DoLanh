# 0003: Libraries for the website foundation

**Date:** 2026-12-22. **Status:** accepted.

| Library                                                 | Why we need it                                                                                        |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `next`, `react`                                         | The website, as decided in [0001](0001-stack.md).                                                     |
| `openapi-typescript`                                    | Turns the API description into TypeScript types, so the website and API cannot drift apart unnoticed. |
| `openapi-fetch`                                         | Tiny API client that checks every path and response against those types.                              |
| `vitest`                                                | Unit tests.                                                                                           |
| `@playwright/test`                                      | Tests the built website in a real browser, on desktop and phone sizes. It uses the installed Chrome.  |
| `@next/eslint-plugin-next`, `eslint-plugin-react-hooks` | Find common React and Next.js mistakes.                                                               |

`openapi-typescript` officially supports TypeScript 5 only, so `package.json` has an override that lets it use our 6.0. Remove the override when it supports 6.

We do not use the ready-made `eslint-config-next`: it brings in a React plugin that does not support ESLint 10.
