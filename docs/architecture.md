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
- **Files:** uploads pass through the API, which removes hidden details such as the location from photos. Receipts and policies are private. See [photos and papers](decisions/0008-photos-and-papers.md).
- **Chat:** a message is saved first. An open conversation asks for new ones every 5 seconds. Server-Sent Events can replace that later, see [0012](decisions/0012-messages-and-papers-during-a-hold.md).
- **Sign-in codes:** sent by the API itself, not the worker, so a readable code is never stored. See [sign-in](decisions/0004-sign-in.md).
- **Outside services:** identity and notifications sit behind interfaces, so development and tests use fakes.
