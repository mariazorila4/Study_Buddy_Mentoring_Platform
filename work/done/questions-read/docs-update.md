---
task: questions-read
artifact: docs-update
pr: https://github.com/mariazorila4/Study_Buddy_Mentoring_Platform/pull/8
---

# Documentation update: questions-read

| Document | Change | Source |
| --- | --- | --- |
| `README.md` | status; drawer "Întrebări"; six feature rows (two routes, indexes, two pages, stale-response fix); index deploy note; curl lines for `/api/questions`; manual checks with the question and answer fields for the Emulator UI | `scope.md`, `pr.md`, `dev-log.md` |
| `docs/ARCHITECTURE.md` | overview; components: questions view, detail view, store, list and card, questions API, Firestore indexes; subjects store guard; decisions D30–D33 (`orderBy` + `limit` + indexes, privacy in the API, answer order, request counter); data model unchanged | `plan.md`, `dev-log.md` |
| `docs/ROADMAP.md` | item 5 done with #8, category filter moved out; follow-up questions-category-filter (materials-read and questions-infinite-scroll are already items 6 and 24) | `scope.md`, `pr.md` |
| `docs/TECH_DEBT.md` | TD-subjects-read-F1, F2, F4 resolved, F3 resolved except `SubjectsView.vue`; added TD-questions-read-F1 to F4 | `review.md`, `tech-debt.md` (no rows) |
| `docs/KNOWN_ISSUES.md` | KI-subjects-read-2 resolved; added KI-questions-read-1 (500 on a rejected ID), -2 (plural, review F5), -3 (ID read once, review) | `test-report.md`, `review.md` |

## Proposed standards changes

- None

The task files move to `work/done/questions-read/` in the same commit.
