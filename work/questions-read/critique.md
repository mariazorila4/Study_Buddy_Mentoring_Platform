---
task: questions-read
artifact: critique
round: 1
plan_version: 1
verdict: approved   # approved | changes-requested
---

# Plan critique: questions-read, round 1

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | R1–R12 each have a step and a test or a manual check (R3: M1, R6: M2, R11: M3) |
| One logical increment; existing behavior keeps working | pass | subjects change only by the stale-response fix (T9) and the stronger T2 (`TEST-8`, stated) |
| Within the increment budget (files, lines, dependencies) | pass, at the limit | 12 production files (+2 config), over 10 as the confirmed scope accepts; my estimate is 300–350 lines, not 280 (S1); no new dependency |
| Testable: essential tests mapped to requirements, commands given | pass | 12 tests, each a success path or a security/data error (`TEST-5`); `test`, `lint`, M1–M3 |
| Concise: under about 200 lines, snippets only for critical parts | pass | 208 lines; snippets only for privacy, sorting, validation and the stale-response guard |
| Follows `docs/standards/` (rule IDs) | pass | `API-5`/`SEC-8` allow-list for `status`, type check for `subject`; `API-8` ISO dates; `DATA-3`, `DATA-7`; `SEC-10` explicit fields; `TEST-6` |
| Consistent with `docs/ARCHITECTURE.md` | pass | D27 three layers, D29 props-only components, D8 one store per resource, D28's note that questions use `orderBy` + index; D2/`SEC-5`/`VUE-5`: only `GET` routes, `web/` has no Firebase SDK, `firestore.rules` stay deny-all |
| No over-engineering | pass | no service layer, no shared helper, no pagination; `URLSearchParams` justified by encoding |
| Placeholders recorded, with what removes them | pass | none needed; KI-subjects-read-1 named as inherited |
| Snippets correct and secure | pass | checked against Express 5 (`req.query` arrays → 400), Firestore (equality + `orderBy` on another field needs a composite index; three entries match the three filtered queries); author dropped before the response; hidden answers filtered before mapping |
| Risks identified | pass | missing indexes on a real project, `createdAt` type, reformat noise |

Verified in the code: `api/src/{routes,controllers,storage}/subjects.js`, `api/test/subjects.test.js` (T2 lacks the presence check, F1), `controllers/subjects.js:25` (F4), `web/src/stores/subjects.js` (no request guard, F2), `web/src/api/client.js` (`error.status`), `firebase.json` (no `indexes` yet), `web/package.json` (no `firebase`).

## Required changes

| ID | Plan section | Problem | Required change |
| --- | --- | --- | --- |
| — | | | None |

## Suggestions

- S1 (Size): the two views and the store are Vuetify-verbose; count the real lines in `dev-log.md` after step 4. If over about 300, trim the detail view first (for example the chips row), not the tests.
- S2 (Steps): step 2 says "Tests T1–T5" and step 3 "T6–T9", but T6 (anonymous author, `SEC-10`) is an API test in `api/test/questions.test.js`. Write T1–T6 in step 2 and T7–T9 in step 3.
- S3 (Tests, T4): give the accepted answer fewer votes than the others (for example 0), so T4 proves "accepted first" and not only "by votes".
- S4 (Tests, `TEST-6`): deleting a question does not delete its `answers` subcollection; `after` deletes each test answer by its path, and the test writes `createdAt` as a `Date`, not a string (else `toDate()` fails).
- S5 (T12): `QuestionDetailView` uses `useRoute()`, so the test mounts it with a router at `/intrebari/<id>` and awaits `router.isReady()`, as T10 does with the app router.
- S6 (`sortAnswers`): `(b.votes ?? 0) - (a.votes ?? 0)` keeps the order stable for an answer entered by hand without `votes` (`JS-9`).
- S7 (Detail view): `useRoute().params.id` is read once; fine while no link goes from one question to another; say so in a comment.

## Decision

Approved: development can start. The plan copies the subjects-read pattern file by file; the only new ideas to explain are the request counter, the composite indexes, the explicit field list that hides `author`, and the answer comparator.
