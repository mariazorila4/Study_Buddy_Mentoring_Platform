---
task: subjects-read
artifact: pr
branch: subjects-read
base: main
updated_commit: none     # HEAD after updating the branch from the base branch, if it was updated
pr: not created          # the pull request's address, once created
---

# feat(subjects): read subjects in the API and the app

## Summary

Anyone can open the subjects page (`/materii`) and see the faculty's subjects as cards, filtered by year, read from Firestore through the API. This task sets the pattern (storage, controller, route, store, list and card components, view) that questions-read and materials-read follow.

## Changes

- API: `GET /api/subjects` (optional `?year=1|2|3`, anything else → 400) returns subjects sorted by year, semester, name; `GET /api/subjects/:id` returns one subject or 404. Layers: `api/src/routes/subjects.js` → `controllers/subjects.js` → `storage/subjects.js`, the only file that uses Firestore; mounted in `api/src/app.js` before the 404 handler.
- App: Pinia store `web/src/stores/subjects.js` (`subjects`, `loading`, `error`, `fetchSubjects(year)`); components `SubjectCard.vue` ("Anul I · Semestrul 1", question and material counts) and `SubjectList.vue` (responsive grid: 1 / 2 / 3 per row).
- App: view `web/src/views/SubjectsView.vue` at `/materii` with a year filter (Toate, Anul I–III) and loading, error with "Reîncearcă", and empty ("Nu există materii") states; drawer link "Materii" in `App.vue`; route in `router/index.js`.
- Tests: `api/test/subjects.test.js` (T1–T5, against the Firestore emulator, with their own `test-subjects-*` documents); `subjects.spec.js`, `SubjectList.spec.js`, `SubjectsView.spec.js` (T6–T10).
- No new dependency, no data model change, no Firestore index.

## How to test

```bash
npm ci --prefix api && npm ci --prefix web
firebase emulators:start --only auth,firestore   # in another terminal
npm --prefix api test && npm --prefix web run test:unit -- --run
```

Manual checks (with the emulators, `npm --prefix api run dev` and `npm --prefix web run dev`):

- Enter a few subjects in the Emulator UI (port 4000) with `year`, `semester` as numbers and `stats` as a map of numbers.
- `curl localhost:3000/api/subjects`, `?year=1`, `?year=5` (400), `/api/subjects/<id>`, `/api/subjects/nope` (404).
- Open `/materii` from the drawer: the cards appear; each year button filters; a year with no subjects shows "Nu există materii".
- Stop the API and reload: an error alert with "Reîncearcă"; start the API and click it: the list returns.
- At 360 px width: one card per row, no horizontal scroll.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 2 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- None in code. Accepted review findings, to be recorded as known issues: T2 does not assert that the year-1 subjects are present (F1); two fast year clicks can show the earlier year's list (F2); mixed code style in the new files (F3); `else` after `return` in the controller (F4).
- Known limitations from testing: an ID that Firestore rejects (`..`, `__x__`) returns 500 instead of 404; "1 întrebări" / "1 materiale" plural; the error alert shows the raw message ("Bad Gateway").

## Follow-ups

- None
