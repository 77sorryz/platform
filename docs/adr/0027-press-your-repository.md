---
status: accepted
---
# Press your repository instead of typing it, and what still takes hand work

## Context

The owner, 2026-12-29: people sign in with GitHub and are still asked to type `owner/repo`, cannot add GEL or Analytics with one
press, and open GitHub by hand. "It should be very seamless." They see it as the biggest lever on the bounce rate.

## Decision

1. Every box that takes a repository lists the person's repositories under it (`kit/RepoPicks.tsx`, portal-template ADR 0013). A
   press adds the project.
2. "Add GEL" opens GitHub with `.github/workflows/gel.yml` filled in. The person commits it. GEL only reports until they say more.

## The gaps, and what closes each

| Where a person works by hand | Now | What closes it |
| --- | --- | --- |
| Typing a repository (Platform, Ship) | one press | this record |
| Choosing something to deploy without a repository | Flisk templates listed in Ship | ship ADR 0059 |
| Adding GEL | a filled-in file, one commit | this record; no commit at all needs the write access below |
| Adding the Analytics tag | copy, open the file, paste, commit | write access below |
| Adding the Pages workflow | a filled-in file, one commit | write access below |
| Creating the repository itself | by hand or with `gh` | GitHub's "use this template" link, or write access |
| Picking a repository in Search, Citable, README Score and other portals | typed | each portal uses `RepoPicks` as it gets the kit |
| Private repositories are not listed | typed | Ship lists the ones picked for its GitHub App |
| Flisk Chat cannot change the project it is asked about | answers only | write access below |
| Connecting a provider for the first deploy | an account and a key to paste | sign-in at the provider where it offers one |
| Secrets for a deploy | typed one by one | paste a whole `.env` in Ship |

**Write access** is one decision that is not taken here: a GitHub App that may open pull requests in repositories the person picks
(flisk-sh/connectors ADR 0160 built one and it is switched off). With it, GEL, the Analytics tag and the Pages file arrive as one
pull request from one press, and Chat can make the change. It is a new right over other people's code, so the owner decides it.

## Alternatives

- **Ask for that right now, at sign-in.** More presses saved, and every visitor is asked to let Flisk write to their code.
- **A dropdown for repositories.** It hides the answer until the box is pressed.

## Consequences

- A signed-in person's browser calls GitHub. PRIVACY.md says so.
- Somebody with many repositories sees the six last pushed and types to find another.
