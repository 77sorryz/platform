# 0024. Count the steps, and start with one press

Status: Accepted (2026-12-27, by the owner, on a card: "Do the top five"). Builds on [0012](0012-a-project-is-deployed-where-it-fits.md), [0014](0014-the-platform-starts-from-the-developers-app.md) and [0015](0015-a-project-sets-itself-up-step-by-step.md).

## In short

- The North Star is now "apps that people outside Flisk put online or updated in a week". Ship counts it, and GEL publishes it every Monday.
- Flisk Analytics counts six steps on the way there, by name only, so we see where people stop.
- A person with nothing to deploy puts a page of ours online with one press, without a provider account.
- Before Deploy, the platform says that a server app loses its own data when it sleeps.
- For a repository that a visitor cannot read, it no longer says "make it public". Ship reads private ones that the person picks.

## Context

The owner, 2026-12-27: the platform is "really not usable", and we built it without measuring anything. That was true. The North Star in `docs/gel.json` had no result since launch, and no event was sent.

Trying it as a new person showed where it is hard. The first deploy asks for an account at a provider and an API key before anything is online. The warning about lost data came only in Ship, after the deploy.

## Decision

1. **The steps** are `checked`, `signed-in`, `saved`, `deploy-pressed`, `provider-asked` and `online` (`src/steps.ts`). An event is a name and the page. It never carries a repository, a website or a person. Practice is not counted.
2. **The starter page** is `starters/page` in this repository. It is plain HTML, so Ship keeps the files itself ([ship ADR 0047](https://github.com/flisk-sh/ship/blob/main/docs/adr/0047-pages-need-no-machine.md)). The browser cannot name another repository or folder on that route.
3. **The press survives the sign-in** for 15 minutes, in the same tab, once. A link from another site cannot start it, because only our own button writes it down.
4. **From our page to theirs** in three links: make a repository, add the file (GitHub's form is filled in), add it here as a project. We ask for no right to write in their GitHub.
5. **The copy is not in Flisk Search and not in the North Star.** It is our page. Their own one counts.
6. **Pages without a build** need no computer on Ship, and the platform now says so where it lets the person choose.

## Alternatives

- **A repository of its own for the starter page.** Cleaner addresses, and one more repository to keep. It can still move: the address is one line in `worker/starter.js`.
- **Make the repository for the person.** One press for everything, but it needs the right to write in their GitHub, which the platform never had.
- **Bounce rate as the goal.** A person who reads one page and leaves with the answer counts as a bounce, so it stays a hint.

## Consequences

- The address of a starter page has the name of our repository in it, such as `platform-flisk-sh-1a2b3c.app.flisk.si`. The person's own page gets their own name.
- Steps are presses, not people, and Analytics misses those who block it.
- `online` is counted only while the person has the project open. The North Star has no such gap.
