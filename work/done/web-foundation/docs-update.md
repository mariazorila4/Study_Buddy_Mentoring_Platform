---
task: web-foundation
artifact: docs-update
pr: https://github.com/mariazorila4/Study_Buddy_Mentoring_Platform/pull/3
---

# Documentation update: web-foundation

| Document | Change | Source |
| --- | --- | --- |
| `README.md` | status; two app features; Node 24 LTS requirement; run, test, lint and build commands for `api/` and `web/`; dev proxy note; manual app checks | `scope.md`, `pr.md`, `dev-log.md`, `test-report.md` |
| `docs/ARCHITECTURE.md` | overview status; components app shell, Vuetify plugin, home view, dev proxy; API client row made concrete; decisions D18–D22 | `scope.md` (options), `plan.md` (risks) |
| `docs/ROADMAP.md` | item 2 done, PR #3; no follow-ups | `scope.md`, `plan.md` |
| `docs/TECH_DEBT.md` | no change: no placeholders, no debt accepted | `tech-debt.md`, `review.md` |
| `docs/KNOWN_ISSUES.md` | KI-web-foundation-1 (theme follows the OS dark mode), -2 (drawer stays open on "Acasă" on a phone), -3 (`npm audit` in dev dependencies), all open | `test-report.md` |

## Proposed standards changes

- `JS-6` (CommonJS) could name its scope: `api/` only, since `web/` uses ES modules (D19).

The task files move to `work/done/web-foundation/` in the same commit. PR #3 was merged before this phase, so these documents go to `main` through a second pull request.
