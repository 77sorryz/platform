# 0023. MCP is inside the platform, not a row of links out of it

Status: Accepted (2026-12-27).

## Context

The screen of [0021](0021-your-agents-in-the-platform.md) showed a person's agents and then three cards that led to mcps.flisk.si. The list of
servers, what a person keeps and the block for their app were all on another site. The owner said on 27 December that MCP still does not feel
like a part of the platform.

## Options

ICE is impact, confidence and ease, each from 1 to 10, multiplied. Nobody has used them yet, so no confidence is above 6.

| Option | Impact | Confidence | Ease | ICE | Why |
| --- | --- | --- | --- | --- | --- |
| **A. The platform draws the servers itself, from data that mcps.flisk.si publishes** | 8 | 6 | 7 | **336** | One menu and one look, and the rules for the commands stay in one place |
| B. The cabinet of mcps.flisk.si in a window, as Chat is | 5 | 5 | 6 | 150 | A second menu and another look inside the screen |
| C. A copy of the list and of the command rules in the platform | 8 | 4 | 4 | 128 | Two copies of rules that decide what a person pastes into a terminal |

## Decision

- **Option A.** `/agents` has two tabs. **Servers**: what you keep, one block that adds them to your app, and every server with Keep.
  **Agents**: what 0021 decided.
- The browser reads `https://mcps.flisk.si/kits.json`. It has each server with the line or entry for each app, made by the same code as
  that site's cabinet. The platform only joins them. It costs no request to this Worker.
- What you keep is in your browser, under your GitHub id. It is not the cabinet of mcps.flisk.si, which is on another address.
- Home and the project's "Connections" line lead to the screen.

## Consequences

- When mcps.flisk.si does not answer, the Servers tab says so and offers to try again. The Agents tab does not need it.
- The platform shows what that site publishes. Whoever can change that site can change the commands a person copies here, as there.
- What you keep does not follow you to another browser. Keeping it in the platform's storage is the next step if that is missed.
