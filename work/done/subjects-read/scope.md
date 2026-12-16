---
task: subjects-read
artifact: scope
version: 1
status: confirmed        # draft | confirmed (only after the user confirms)
branch: subjects-read
roadmap_item: subjects-read
---

# Scope: Reading subjects

## Goal

Anyone can open the subjects page and see the faculty's subjects as cards, filtered by year, read from Firestore through the API. This task sets the pattern (storage, controller, route, store, list and card components, view) that questions-read and materials-read follow.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | `GET /api/subjects` returns 200 with an array of subjects `{ id, name, year, semester, stats }`, sorted by year, semester, name | Given three subjects in the emulator, when the route is called, then it returns all three, in that order. |
| R2 | `GET /api/subjects?year=<1-3>` returns only that year's subjects; any other `year` returns 400 `{ error }` | Given subjects of years 1 and 2, when `?year=1` is called, then only year 1 is returned; `?year=5` and `?year=abc` return 400. |
| R3 | `GET /api/subjects/:id` returns 200 with one subject | Given a subject in the emulator, when it is requested by ID, then the body equals it, with `id`. |
| R4 | `GET /api/subjects/:id` for a missing subject returns 404 `{ error }` (`API-3`, `API-4`) | Given no document with that ID, when it is requested, then the status is 404 and the body has `error`. |
| R5 | Layers: `routes/subjects.js` → `controllers/subjects.js` → `storage/subjects.js`; only storage calls Firestore, through `firestore.js` (`DATA-3`, `DATA-4`); no service, since there are no business rules | Given the code, when `api/src/` is searched for `db.`, then it appears only in `storage/`. |
| R6 | Pinia store `subjects`: `subjects`, `loading`, `error`, action `fetchSubjects(year)` through the API client (`VUE-3`, `VUE-4`, D8) | Given the client is mocked to succeed or fail, when the action runs, then the store holds the list or the error, and `loading` is false. |
| R7 | `SubjectCard` (prop `subject`) shows name, "Anul I · Semestrul 1", the number of questions and materials; `SubjectList` (prop `subjects`) lays out cards with `v-col cols="12" sm="6" md="4"`; neither calls the API (`VUE-2`) | Given a list of subjects as props, when `SubjectList` mounts, then it renders one card per subject. |
| R8 | View `/materii` with a year filter (Toate, Anul I, II, III), loading, empty ("Nu există materii") and error states with a "Reîncearcă" button; drawer link "Materii" (`VUE-8`) | Given the API and the emulator run, when a year is chosen, then only that year's cards are shown. |
| R9 | Responsive: on a phone one card per row, no horizontal scroll | Given width 360 px, when the page loads, then the cards are stacked and nothing scrolls sideways. |

## Out of scope

- Authentication and any write route (`firebase-auth`, `subjects-write`)
- A subject detail page in the app: it comes with `materials-read`, which shows the subject's materials on it; `GET /api/subjects/:id` is tested by API tests and curl
- The seed script (`seed-data`); test data is entered by hand in the Emulator UI
- Pagination, search by name, `firestore.indexes.json`

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Route → controller → storage, no service | each layer has one job; a service is added when rules appear (`subjects-write`) | one layer less than `ARCHITECTURE.md` lists | chosen |
| Route → controller → service → storage | matches all layers | a service that only forwards calls | rejected |
| Everything in the route handler | fewest files | breaks `DATA-3`; a bad model for questions | rejected |
| Year filter now (`?year=`) | in the roadmap; the filter pattern questions-read needs | about 15 more lines and one 400 case | chosen |
| No filter | simplest | the roadmap item stays incomplete | rejected |
| Sort in the API in JavaScript | no composite index; the list is small and bounded (about 30 subjects) | does not scale to large collections | chosen |
| `where("year") + orderBy("name")` in Firestore | sorting in the database | needs a composite index (`DATA-7`) and `firestore.indexes.json` | rejected for now |
| Pinia store `subjects` | `VUE-4`, D8; the model for questions and materials | one more file than a direct call | chosen |
| View calls the API client directly (like D21) | less code | a second exception to `VUE-2`; a bad model | rejected |
| Detail page now | uses `GET /:id` in the app | 11 files (over budget); the page is empty until materials-read | rejected |

Sources:

- https://firebase.google.com/docs/firestore/query-data/queries
- https://firebase.google.com/docs/firestore/query-data/index-overview (equality filter with `orderBy` on another field needs a composite index)
- https://vuetifyjs.com/en/components/grids/
- https://pinia.vuejs.org/core-concepts/actions.html

## Constraints and assumptions

- No new dependency in `api/` or `web/`.
- The user enters test subjects in the Emulator UI with every field of the data model (`name`, `year`, `semester`, `stats: { questions, materials }`).
- API tests write their own subjects with known IDs and never delete the collection, so the manually entered data survives (`TEST-6`).
- **Guided development:** the student writes all production code and tests. In task-development, the agent explains each plan step and what the code must do, then reads the student's code, runs lint and tests, and points out problems without writing the solution.

## Impact

- Code areas touched: `api/src/app.js`, new `api/src/routes/subjects.js`, `controllers/subjects.js`, `storage/subjects.js`; `web/src/App.vue`, `router/index.js`, new `stores/subjects.js`, `components/SubjectCard.vue`, `components/SubjectList.vue`, `views/SubjectsView.vue`; tests in `api/test/` and `web/src/**/__tests__/`
- Blast radius: low; existing routes and views do not change behavior
- Increment budget: fits (about 200 lines of production code, 10 files, no dependency)

## Split and placeholders

Not needed.

## Follow-ups

- None

## Open questions

- None
