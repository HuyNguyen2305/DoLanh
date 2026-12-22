# Architecture

One Go API serves the website and the mobile app. A second Go program, the worker, runs slow or scheduled jobs. Both use the same modules.

```mermaid
flowchart TD
  web[Website: Next.js] --> api[Go API]
  mobile[Mobile: Expo, second stage] --> api
  api --> pg[(PostgreSQL)]
  api --> files[(File storage)]
  pg <--> worker[Worker: River]
  worker --> files
  worker --> notify[Zalo or SMS, email, push]
  api --> identity[Identity service]
```

- **Modules:** each one owns its tables. Others use its public functions.
- **Files:** the browser uploads straight to storage with a short-lived link. Item photos are public; receipts and policies are private.
- **Chat:** a message is saved first, then sent over Server-Sent Events.
- **Sign-in codes:** sent by the API itself, not the worker, so a readable code is never stored. See [sign-in](decisions/0004-sign-in.md).
- **Outside services:** identity and notifications sit behind interfaces, so development and tests use fakes.
