# 0013: Blocking and reporting

**Date:** 2026-12-22. **Status:** accepted.

**Decision:** anyone signed in can block a person and report a listing, a conversation or a hold. Admins decide on a page of reports. An admin can read a conversation only after someone in it reports it.

## Blocking

- It works both ways: neither can write to the other, ask for a hold, or accept one. A hold that is already accepted goes on.
- The blocked person is not told. If they try, they read that it is not possible, with the likely reasons.

## Reporting

- **Who:** a public listing by anyone but its seller. A conversation or hold only by the two people in it.
- **Limits:** one open report for each person and thing, and 10 in 24 hours.
- **Reports stay** when the seller takes the listing down or deletes the item.
- **Conversations:** admins see messages up to the last report, not later ones. The person is told before sending the report. Every time an admin opens one it is written to `audit_log`.

## What an admin can do

The admin home page, `/quan-tri`, shows how many reports wait, the newest listings and who is suspended. Only admins see a link to it. Guests are asked to sign in, and everyone else gets "not found". To take down a listing nobody reported, the admin reports it first, so there is always a record.

One decision closes every open report about the same thing. Admins see who sells, and both phone numbers, so they can call. The reason is written down, and read by the seller whose listing goes or by the suspended person.

- **Close** the report and change nothing.
- **Take the listing down.** Open requests and holds end. The seller can put the item up again at once, so suspend a scammer as well.
- **Settle a hold:** the item is the buyer's, or the hold ends and the listing is taken down. The first needs a confirmation from one of the two, so an admin alone cannot give an item away.
- **Suspend** one of the people. They can still sign in, see their items and finish a handover, but not sell, reserve or write. Their listings are taken down. Requests and holds that nobody confirmed end, and the other people are told. An admin can lift it. Admins cannot be suspended.

**Changed rule:** once one side has confirmed a handover, the other side can no longer cancel. They report it instead. Before, they could cancel and put the item back on sale. The side that confirmed can still cancel, which is the way out of a mistake.

**Left out for now:** telling the reporter the result, appeals, a page with old reports and the log, undoing a completed handover, and telling admins about reports by Zalo or SMS. They hear on the website, once for each item until they read it. An admin who is part of a case is not stopped from deciding it. A decision also closes reports about the same thing that arrived while the admin was reading.
