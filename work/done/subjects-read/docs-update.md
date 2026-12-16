---
task: subjects-read
artifact: docs-update
pr: https://github.com/mariazorila4/Study_Buddy_Mentoring_Platform/pull/7
---

# Documentation update: subjects-read

| Document | Change | Source |
| --- | --- | --- |
| `README.md` | status; three features (two subjects routes, `/materii` page), "Materii" in the shell row; curl lines for `/api/subjects`; manual app checks for `/materii` and entering subjects in the Emulator UI | `scope.md`, `pr.md`, `test-report.md` |
| `docs/ARCHITECTURE.md` | overview status; components subjects API, subjects view, subjects store, subject list and card; decisions D27 (no service layer), D28 (JS sort, no index), D29 (props-only list components, empty text in the view) | `scope.md` (options), `plan.md` |
| `docs/ROADMAP.md` | item 4 done, PR #7; no follow-ups (none in `scope.md` or `plan.md`) | `scope.md`, `plan.md` |
| `docs/TECH_DEBT.md` | TD-subjects-read-F1 to F4, open: review findings accepted as debt; `tech-debt.md` has no items | `review.md`, `tech-debt.md` |
| `docs/KNOWN_ISSUES.md` | KI-subjects-read-1 to 4, open; KI-subjects-read-5 (README curl lines) resolved in this update | `test-report.md` |

## Proposed standards changes

- `TEST-5` could say that a filter test also checks that the expected items are present, not only that the others are absent (review F1).

The task files move to `work/done/subjects-read/` in the same commit.
