# 0004: Sign-in by phone

**Date:** 2026-12-22. **Status:** accepted.

**Decision:** people sign in with a phone number and a 6-digit code. The code goes through Zalo, and through SMS if Zalo fails or takes more than 5 seconds. There are no passwords.

**Limits**

- A code lasts 5 minutes, works once and allows 5 tries.
- A phone can ask for 1 code a minute, 5 an hour and 10 a day.
- Only Vietnamese mobile numbers are accepted.
- A session lasts 30 days. Signing out ends it at once.

**Safety**

- Asking for a code also returns a random challenge, and signing in needs both. The database keeps only hashes of the challenge, the code and the session token, so a leaked copy cannot be used to sign in.
- The website keeps the session token in a cookie that page scripts cannot read.
- The API sends the code itself. A job for the worker would keep the readable code in the database.
- The fake sender writes codes to the API's log. The API refuses to start unless `NOTIFY_PROVIDER` says which sender to use.

**Before a real sender is connected**

- Add a limit per visitor and a daily total, or someone could run up the bill by asking for codes for many numbers. The API sees only the website's address today, so the website must pass on the visitor's.
- Check what Zalo requires for code messages, such as a verified business account and an approved template.
