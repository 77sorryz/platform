# 0029. One press opens a pull request with the Analytics tag or GEL

Status: Accepted (2026-12-30, by the owner: "Yes, do it"). Follows [0027](0027-press-your-repository.md) and flisk-sh/connectors ADR 0177.

## In short

- On a project page, **Add GEL** and, in the Analytics steps, **Open a pull request** put the change in the person's repository. They merge it on GitHub.
- Platform names the repository and the website. Connectors writes the content with the person's GitHub connection.

## Decision

- `POST /api/pulls` asks Connectors. It needs a sign-in from the last 24 hours, like every change in another service, and it is refused in practice.
- A person who has not connected GitHub, or not chosen the repository, gets the button that does it.
- The filled-in "new file" link for GEL and the tag to copy stay, for a person who does not want to connect.
- This corrects 0027: the GitHub App could not write workflow files until the owner gave it the Workflows right on 2026-12-30.

## Consequences

- Platform gains two changes in Connectors, listed in flisk-sh/connectors ADR 0177. A break-in at Platform can open pull requests with our tag or our GEL file, and nothing else.
- Adding the website in Flisk Analytics is still its own press.
