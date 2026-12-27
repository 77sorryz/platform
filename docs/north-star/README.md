# North Star: platform

Serves the org North Star: [docs/NORTH_STAR.md](https://github.com/flisk-sh/.github/blob/main/docs/NORTH_STAR.md).

- **Metric:** apps that people outside Flisk put online or updated in a week
- **Who counts:** Ship, from its own deploys ([ship ADR 0058](https://github.com/flisk-sh/ship/blob/main/docs/adr/0058-ship-counts-the-apps-that-went-online.md)). `GET https://ship.flisk.si/api/north-star` answers for the last finished week
- **When:** every Monday, `.github/workflows/north-star.yml` runs `scripts/north-star.mjs` and publishes the number to the branch `north-star`
- **Baseline:** 1 app a week. It is chosen and not measured, because nothing was counted before 2026-12-27
- **Target:** 3 apps in one week

An app counts once a week, when its owner or their push put it online. A visit that wakes a sleeping app does not count. Neither do practice, our own accounts, and apps from a flisk-sh repository, such as the starter page.

A week with 0 apps is not published, because GEL compares with a ratio and refuses 0. The run of that Monday is green and says "0 apps". So a gap in the history means 0, or that Ship did not count yet.

The metric before this one was "share of visitors who save a project". It was never measured.

## Where people stop

Flisk Analytics counts six steps under Events for platform.flisk.si: `checked`, `signed-in`, `saved`, `deploy-pressed`, `provider-asked`, `online`. They are counted presses, not people: one person can press Deploy three times. A page on Flisk Pages is not in them, and `online` is seen only while the person has the project open.
