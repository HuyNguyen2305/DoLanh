# 0004: Sign-in by phone

**Date:** 2026-12-22. **Status:** accepted.

**Decision:** people sign in with a phone number and a 6-digit code. The code goes through Zalo, and through SMS if Zalo fails or takes more than 5 seconds. There are no passwords.

**Limits**

- A code lasts 5 minutes, works once and allows 5 tries.
- A phone can ask for 1 code a minute, 5 an hour and 10 a day.
- A visitor, meaning one network address, can ask for 20 codes an hour and 50 a day. This is higher because mobile networks put many customers behind one address. An IPv6 visitor is a whole /64 network.
- Đồ Lành sends at most 500 codes a day. After that nobody gets a code until older ones are a day old, and the API logs an error.
- Only Vietnamese mobile numbers are accepted.
- A session lasts 30 days. Signing out ends it at once.

**Safety**

- Asking for a code also returns a random challenge, and signing in needs both. The database keeps only hashes of the challenge, the code and the session token, so a leaked copy cannot be used to sign in.
- The website keeps the session token in a cookie that page scripts cannot read.
- The API sends the code itself. A job for the worker would keep the readable code in the database.
- The website passes the visitor's address to the API in `X-Forwarded-For`. The API believes it only from its own machine or a private network, and uses the last address in it. The address is stored with the code and deleted after about a day, with the next request.
- The fake sender writes codes to the API's log. The API refuses to start unless `NOTIFY_PROVIDER` says which sender to use.

**Before a real sender is connected**

- Put a reverse proxy in front of the website that adds the visitor's address to `X-Forwarded-For`. Without one, Next.js keeps an address the visitor made up, and only the daily total still holds.
- Let the website reach the API over a private address, not through the public one.
- Compare 500 codes a day with the price of a message, and change `maxTotalCodesPerDay` if needed.
- Check what Zalo requires for code messages, such as a verified business account and an approved template.
