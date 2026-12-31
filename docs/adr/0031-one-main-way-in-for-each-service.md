# 0031. Each core service has one main way in for a program

Status: Accepted (2026-12-31, by Kate, on a card: "Accept and build"). It changes [A program can use it too](https://github.com/flisk-sh/.github/blob/main/docs/PRODUCT.md#a-program-can-use-it-too), and narrows [0022](0022-every-product-has-an-api.md) and [0025](0025-descriptions-first-then-one-sdk-on-npm.md) for new work.

## In short

- Flisk can offer what Salesforce calls Headless 360, and much of it is already built.
- Each core service gets **one main way in**, chosen by who uses it. A second way is added only when a person needs it. Three are not required.
- Nothing that works today is removed.
- Missing for headless: an MCP server for Flisk Business, a read-only call in Connectors, and Business and Pages inside Connectors.
- Missing as services: data that stays, errors of your own app, one place for keys, and for Business a record of people to write to.

## What Salesforce Headless 360 is

Announced on April 15, 2026: Salesforce says every part of its platform is now an API, an MCP tool or a CLI command, so an agent can work with no browser. It has four parts: more than 60 MCP tools and 30 coding skills; screens that show inside Slack, ChatGPT, Claude and others; control of agents (tests, traces, rules); and a marketplace.

What is worth learning from it:

1. **Few tools, not thousands.** Its [Headless 360 MCP server](https://developer.salesforce.com/blogs/2026/07/announcing-the-headless-360-mcp-server-beta) (beta, July 2026) has four: discover, describe, dispatch, and a read-only dispatch.
2. **The agent acts as the person.** The same permissions apply, and the log names the person.
3. **Reading is apart from changing**, so an app can allow one without the other.
4. **Every action is counted**, and later [billed](https://ashapurasoftech.com/blog/what-is-salesforce-headless-360-explained/).

What critics say: the APIs [are 20 years old](https://www.brighthelmpartners.com/blog/headless-360-nearly-headless-nick-or-something-more) and the news is mostly one standard shape; many tools fill an agent's memory before it works; the [price and service levels were not said](https://www.cio.com/article/4159536/salesforce-launches-headless-360-to-support-agent-first-enterprise-workflows.html); and a Salesforce manager is [not sure MCP will last](https://venturebeat.com/technology/salesforce-launches-headless-360-to-turn-its-entire-platform-into-infrastructure-for-ai-agents). So we keep plain HTTP APIs under every MCP tool.

## What Flisk has today

Checked on 2026-12-31 by asking each live address and reading the code.

- [connectors.flisk.si/mcp](https://connectors.flisk.si) already has the Salesforce shape: four tools (`list_connections`, `describe`, `call`, `request_status`). A change or a payment waits for the person's yes, and a person ticks what an agent may use.
- `@flisk-sh/sdk` 0.2.2 is on npm. Most services answer `/openapi.json`.
- Flisk Login, Teams and Usage are the start of identity, permissions and counting.

## The rule

| Who uses the service | Main way in |
| --- | --- |
| Code inside the user's own page | A script tag or SDK |
| Code on the user's server | An HTTP API |
| A person who asks their AI to do it | MCP |
| Only a person, by hand | None, with one line that says why |

## The core services

`main` is what we keep best. `has` exists and stays, with no new work unless a person asks for it.

| Service | SDK | API | MCP | What to do |
| --- | --- | --- | --- | --- |
| Analytics | **main**: the script tag | has | has | Nothing |
| Inference | OpenAI's or Anthropic's own | **main** | no | Nothing. A model does not need an MCP server |
| Search | has | **main** | has | Nothing |
| Fleet | has | **main** | has | Nothing |
| Ship | no | no | **main**: through Connectors, and `flisk ship` uses it | Add stop. Do not build the public reading API of 0022 until someone asks |
| Pages | no | no | **main** (`check_page` and publish) | Add it to Connectors |
| Flisk Business | no | no | **main, missing** | Build two tools: look at a site, make a customer plan |
| Connectors | no | has | **main** | Add a read-only call |
| Platform | no | has | no | Nothing. It is the screen for people |

Analytics is the example the question started from: it cannot work without a line on your page, so that line is the path we must never break. It needs no npm package of its own, because the tag works in every framework.

Translate, Maps and the checkers keep what they have. They are not core.

## What is missing for headless

1. **Flisk Business for agents.** `business.flisk.si/mcp` does not exist. An owner does not write code, so MCP is the only path worth building: their ChatGPT or Claude asks "look at my site" or "who do I write to". It asks Platform and Grow, as the site does ([Business ADR 0001](https://github.com/flisk-sh/business/blob/main/docs/adr/0001-four-answers-for-an-owner.md)), under Grow's daily limit. No SDK and no public API.
2. **A read-only call in Connectors.** `call` both reads and changes, so an app treats every read as a change and may ask the person each time. A second tool that refuses anything but reads fixes this.
3. **One sign-in that reaches every core service.** Connectors has no connector for Business or Pages.

## What is missing as services

These are bigger than headless, and each needs its own decision.

| Missing | Why it matters | Where |
| --- | --- | --- |
| Data that stays | Ship says data an app keeps itself is lost when it sleeps. Salesforce's whole value is that it keeps the records | Platform |
| Errors of your own app | Traces takes reports from Flisk's own apps only | Platform |
| One place for keys | Platform makes Inference keys. The others are made on each product's site | Platform |
| Flisk money (Wallet) | Accepted in [connectors ADR 0177](https://github.com/flisk-sh/connectors/blob/main/docs/adr/0177-usage-and-wallet.md), not built | Platform |
| People to write to, and what happened | Business keeps sites and ticks, not contacts or replies | Business |
| Visitor numbers | Business only says whether the Analytics tag is there | Business |
| A form that collects leads | One line on the owner's page. It would be Business's "SDK" | Business |

The three Business ones wait: ADR 0001 says three real owners use it for a week first, and what they do decides.

Not copied from Salesforce: screens inside Slack or ChatGPT, a language for agent rules, and a paid marketplace. Nobody has asked for them.

## Options

ICE is impact, confidence and ease, each from 1 to 10, multiplied. The scores are our judgement, and nobody has used these yet.

| Option | Impact | Confidence | Ease | ICE | Why |
| --- | --- | --- | --- | --- | --- |
| **A. One main way in for each service** | 7 | 6 | 8 | **336** | Little to keep working, and each service is good where people use it |
| B. API, SDK and MCP for every product (today's rule) | 6 | 5 | 3 | 90 | Three things to keep true per product, most with no user |
| C. Everything only through Connectors MCP | 5 | 4 | 5 | 100 | One door, but code cannot use it and Analytics cannot work through it |

## Order of work

| Step | Impact | Confidence | Ease | ICE |
| --- | --- | --- | --- | --- |
| **P0.** Read-only call in Connectors | 6 | 6 | 9 | 324 |
| **P0.** Business MCP with two tools, and its connector | 7 | 5 | 7 | 245 |
| **P1.** Pages connector, and stop in the Ship connector | 5 | 5 | 7 | 175 |
| **P1.** Decision on errors of your own app (open Traces) | 7 | 5 | 4 | 140 |
| **P2.** Decision on data that stays | 8 | 5 | 2 | 80 |

## Consequences

Good: a new product asks one question, "who uses it?", and builds one thing well.

Bad:

- GEL's `program-access` check accepts a description or a written reason. A product whose main way is MCP alone needs `"api": { "none": "MCP is its way in" }`, or the check must learn to see MCP.
- The rule in `.github` and the line GEL writes into every `AGENTS.md` must change, or people keep building all three.
- Someone who wants the second way has to ask.

## Read for this

1. [VentureBeat](https://venturebeat.com/technology/salesforce-launches-headless-360-to-turn-its-entire-platform-into-infrastructure-for-ai-agents)
2. [Salesforce Developers: the MCP server](https://developer.salesforce.com/blogs/2026/07/announcing-the-headless-360-mcp-server-beta)
3. [Stack Intelligence](https://stackintelligence.com/blogs/salesforce-headless-360-explained)
4. [Salesforce Ben](https://www.salesforceben.com/salesforce-headless-360-and-agentforce-vibes-2-0-revealed-at-tdx-2026/)
5. [Redress Compliance: licences](https://redresscompliance.com/salesforce-headless-360-licensing-pillar-2026)
6. [BrightHelm](https://www.brighthelmpartners.com/blog/headless-360-nearly-headless-nick-or-something-more)
7. [CIO](https://www.cio.com/article/4159536/salesforce-launches-headless-360-to-support-agent-first-enterprise-workflows.html)
8. [ChatForest](https://chatforest.com/reviews/salesforce-headless-360-agentforce-vibes-2-mcp-enterprise-ai-platform-review/)
9. [PPC Land](https://ppc.land/salesforce-headless-360-kills-the-browser-and-opens-everything-to-ai-agents/)
10. [Ashapura Softech](https://ashapurasoftech.com/blog/what-is-salesforce-headless-360-explained/)
11. [StackScout](https://stackscout.co/blog/salesforce-headless-360-explainer-2026/)
12. [Headless Systems](https://headless-systems.com/blog/salesforce-headless-360)
13. [Klient](https://klient.com/salesforce-headless-360/)

Most of these repeat Salesforce's own claims. We did not try the product.
