# 0026. A new account can try a demo project, or skip it

Status: Accepted (2026-12-29, asked for by the owner). Builds on [0011](0011-practice-session.md), [0014](0014-the-platform-starts-from-the-developers-app.md) and [0015](0015-a-project-sets-itself-up-step-by-step.md).

## In short

- A signed-in person with no projects sees a welcome: **Open the demo project** or **Skip**.
- The demo is our small to-do app ([flisk-template-next-app](https://github.com/flisk-sh/flisk-template-next-app)), added in a practice session.
- Nothing about it is real, and nothing is written to the person's GitHub.
- Opening or skipping ends the welcome in that browser. **Practice** in the menu opens the demo again.

## Flow

```
 sign in
    │
    ▼
 any projects? ──yes──▶ Your projects
    │ no
    ▼
 welcomed before? ──yes──▶ "No projects yet" (as before)
    │ no
    ▼
 ┌──────────────────────────────┐
 │ New here? Try a demo project │
 │  [Open the demo]     [Skip] ─┼──▶ "No projects yet"
 └───────┬──────────────────────┘
         ▼
 practice starts ──▶ demo project ──▶ Deploy shows its steps
         │
         ▼
 Leave practice ──▶ "No projects yet", add your own
```

## Context

The owner saw that GitHub gives a new organization a demo repository as part of its onboarding, and asked for the same idea here, not a copy: something a person may use or skip. The platform had no onboarding. A new account saw an empty list with three ways to start, all of which need the person's own code, a command line or a deploy.

## Decision

1. **The demo is a practice session with one project in it.** Practice (0011) already keeps its data apart, deletes it by itself and starts nothing on Ship.
2. **The repository stays ours.** We read it like any public repository. The platform still has no right to write in the person's GitHub (0024).
3. **Skippable, one screen.** No tour that has to be clicked through.
4. **"Welcomed" is one key in the browser** (`platform_welcomed`). Somebody with a project never sees the welcome, so another computer is the only place it can come back.
5. **Not counted** as one of the six steps (0024): practice is never counted.

## Alternatives

- **A demo repository made in the person's GitHub**, as GitHub does. It needs the right to write there, and leaves a repository that they did not ask for.
- **A demo project among their real projects.** It would sit in their list and their downloaded data, and Deploy on it would be real.
- **A step by step tour over the screens.** More to build and to keep true, and people close it.

## Consequences

Good: a new person sees a real project page before they have anything of their own.

Bad: the demo counts as one of the 5 practice sessions a day. In practice nothing is deployed, so the demo never shows a live website.
