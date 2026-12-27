# 0020. A service call gets an answer when the storage fails

Status: Accepted (2026-12-27).

## Context

Ship, Analytics, Learn and the account page call Platform on four paths of their own: `/service/projects`, `/service/practice`, `/person-data` and
`/fs1/check`. The kit catches a failure on every other path, but these came before it. On 2026-12-26 the free storage rows of our Cloudflare
account ran out, and a call to `/service/projects` crashed the Worker. The caller got Cloudflare's error page instead of an answer.

## Decision

- A failure on these paths is one line in the log and the answer 503, with words the caller can show: "Flisk Platform cannot reach its storage right now. Try again later."
- It never says that something was saved or deleted.
- The rule for all our apps is [Gel ADR 0080](https://github.com/flisk-sh/gel/blob/main/docs/adr/0080-when-a-free-limit-runs-out-apps-stay-open.md).

## How it is checked

`test/service-projects.test.js`, "when the storage fails": it calls the deployed entry with storage that throws, for a list and an add.
A new path for services goes into `SERVICE_PATHS` in `worker/index.ts`, which is the one list that is caught.
