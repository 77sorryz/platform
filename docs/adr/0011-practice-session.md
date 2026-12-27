# 0011. A practice session, with data of its own, that ends by itself

Status: Accepted (2026-12-24). Builds lane B2 of flisk-sh/connectors ADR 0151, which the owner accepted on 2026-12-24 with its recommendations. Uses the practice token of connectors ADR 0129 (PR connectors#421).

## In short

- A signed-in person presses **Practice** and gets a session with projects of its own. Nothing in it is real: no key, no deploy, no public address, no cost.
- Its data lives in a Durable Object named `practice:<practice id>`, never in the person's `github:<id>` object. The practice id is `practice-` and 12 random hex characters.
- It ends by itself: an alarm deletes it after 7 days without use (30 days at most). **Reset practice** empties it now, **Leave practice** deletes it now.
- Learn, with no person, may start a 24-hour session through a signed call, and act inside it with practice tokens.

## Decision

1. **One class for the data, one for the count.** `Practice` is the `Account` class plus an end time, a call count and a person. `PracticeDesk` is one object for the platform: sessions started each day, tokens already used, and which sessions a person started (so deleting their data finds them).
2. **Limits.** A person starts 5 sessions a day, Learn 100 a day for everything it starts. A session answers 429 after 600 calls and holds the 50 projects of any account. These are constants in `worker/practice.js`. Looking at the status costs no call.
3. **A person's session is named by a cookie that only points.** The cookie holds the session id and the GitHub id, signed with the site's secret. The session itself checks that the same person asks, and that it has not ended. An id nobody started is refused, and a probe makes nothing: no table is written for it.
4. **One dispatcher, and "no" is the default.** In practice every signed-in route is decided by the table in `worker/practice-routes.js`: `same` (the same handler, on the session's data), `own` (start, status, reset, leave) or `refused`. A route that is not in the table is refused. `test/practice.test.js` fails when `index.ts` names a path that is not in the table, and calls every row in a real session to see that none reaches Ship or a person's object.
5. **Ship, once its practice target is live (lane B3, flisk-sh/ship ADR 0035).** The four `/api/ship` routes go to Ship with a practice token for the session (no GitHub id, no name), count as calls of the session, need a live session and ask for no fresh sign-in. Ship shows the steps and starts nothing. Before Ship is live they would be refused by Ship. `refused` stays for "Delete my data": it deletes the real account, and it is not offered in practice.
6. **Learn is a caller, for practice only.** `learn` is on the caller list with `practice_start` (an ordinary token, the login `flisk-learn`, no GitHub id, once per token) and, inside a session, `practice_end`, `project_list` and `project_add` with practice tokens only. An ordinary token of Learn for those three is refused, so Learn can never reach a person's own projects. Ship and Analytics have no `practice` list, so their tokens are refused for a practice id.
7. **Delete my data** (0009) also ends the sessions the person started, and the page's own "Delete my data" does too. **Download** never has practice data: nothing in it is theirs.
8. **The page.** "Practice" in the menu: start, reset, leave, and the line "Nothing in practice is real. It ends on <date>." A banner with the same words shows on the project pages while practising.

## Not decided here

- The cleanup in the other services (Ship, Fleet): the owner decided Platform's end alarm plus a sweep in each service. This page is Platform's part.
- A practice token for the person's own agent (the `practice` scope of ADR 0128).
- Deploy in practice: lane B3.

## Rollout

`worker/service-jwt.js` here is a copy of the connectors branch of #421 until it merges; the sync check is red until then. Platform needs a new Durable Object migration (`v3`).

## Changed on 2026-12-27: the count reads only the rows it needs

All Durable Objects of the account share 5,000,000 rows read a day, and on December 26 another service used them all, which stopped every object until midnight UTC. `PracticeDesk` had the same kind of question as that service, at a size that did no harm yet: each call walked through every session of the last 30 days to find the expired ones. At Learn's limit of 100 sessions a day that is up to 3,000 rows for each call, and up to four calls for each session: about 1,200,000 rows a day. That is a calculation. Measured on December 26, until that stop at about 18:30 UTC: no Worker but that service read more than 575 rows (flisk-sh/gel#729).

- The clean-up and the search by person use an index.
- Learn's sessions are no longer written into the list. It exists to delete a person's data, and Learn's belong to nobody. The count of the day still includes them.
- `test/practice-reads.test.js` asks SQLite how it answers each question and fails when one walks through a table.
