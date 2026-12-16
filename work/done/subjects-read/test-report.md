---
task: subjects-read
artifact: test-report
round: 1
tested_commit: 7e51bf0
verdict: pass            # pass | fail
---

# Test report: subjects-read, round 1

## Environment

- Node.js 24.24.0, npm 11.21.3, macOS 26.6; Firebase CLI 15.39.0 emulators (Auth, Firestore; OpenJDK 21.0.13), project `demo-study-buddy`; Vite dev server with the `/api` proxy; headless Google Chrome driven over the DevTools protocol for the UI checks

## Automated tests

- Clean install (`npm ci` in both parts) and build: succeed
- Test command: api 20 passed, 0 failed, 0 skipped; web 10 passed, 0 failed, 0 skipped
- Lint: no problems; the working tree is unchanged afterwards

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 | yes | pass |
| T2 | yes | pass |
| T3 | yes | pass |
| T4 | yes | pass |
| T5 | yes | pass |
| T6 | yes | pass |
| T7 | yes | pass |
| T8 | yes | pass |
| T9 | yes | pass |
| T10 | yes | pass |
| existing | yes | pass (15 api, 5 web) |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | T1, E1 | pass |
| R2 | T2, T3, E2, E3 | pass |
| R3 | T4, E4 | pass |
| R4 | T5, E5 | pass |
| R5 | E7 | pass |
| R6 | T6, T7 | pass |
| R7 | T8, E8 | pass |
| R8 | T9, T10, E8, E9, E10 | pass |
| R9 | E11 | pass |

## Exploratory checks

Temporary data: six subjects `e2e-1`…`e2e-6` written to the emulator (years 1 and 2, mixed semesters, `e2e-6` without `stats`), deleted at the end.

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | `GET /api/subjects` | 200, all six, sorted by year, semester, name | 200; order `-3, -2, -1, -4, -6, -5`, which is correct | pass |
| E2 | `?year=1`, `?year=2`, `?year=3` | only that year; `[]` for year 3 | 3, 3 and 0 subjects, sorted | pass |
| E3 | `?year=5`, `abc`, (empty), `0`, `1.5`, `1&year=2` | 400 `{ error }` | 400 `{"error":"Year must be 1, 2 or 3"}` for each; `?year=%201` gives 200 (`Number(" 1")` is 1, harmless) | pass |
| E4 | `GET /api/subjects/e2e-2` | 200, the subject with `id` | 200, equal | pass |
| E5 | `GET /api/subjects/nope` | 404 `{ error }` | 404 `{"error":"Subject not found"}` | pass |
| E6 | `POST /api/subjects`, `DELETE /api/subjects/e2e-2`; IDs `%2E%2E`, `__x__`, `a%2Fb` | no write route; invalid IDs: the plan's accepted risk | POST and DELETE → 404; invalid IDs → 500 `{"error":"Internal server error"}`, no details leaked | pass |
| E7 | `grep -rn "db\." api/src` | only `api/src/storage/` | two lines, both in `storage/subjects.js` | pass |
| E8 | `/materii` at 1280 px; drawer | drawer link "Materii"; six cards, "Anul I · Semestrul 1", counts; three per row | as expected; `e2e-6` shows "0 întrebări 0 materiale" | pass |
| E9 | click Anul I, Anul II, Anul III, Toate | only that year's cards; "Nu există materii" for year III | 3, 3, empty text, 6 | pass |
| E10 | stop the API, load `/materii`; start it, click "Reîncearcă" | error alert with retry; the list after retry | alert "Bad Gateway" + "Reîncearcă"; six cards after the click | pass |
| E11 | `/materii` at 360 px, all four filters | one card per row, no horizontal scroll | one card per row; `scrollWidth` = 360 = viewport | pass |

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| `GET /api/subjects/:id` with an ID that Firestore rejects (`..`, `__x__`, an encoded `/`) returns 500, not 404 (accepted risk in the plan) | minor |
| Two fast year clicks can show the list of the earlier year if its answer arrives last (review F2) | minor |
| The card shows "1 întrebări" / "1 materiale"; Romanian singular is "1 întrebare" / "1 material" | trivial |
| The error alert shows the raw message, for example "Bad Gateway" when the API is down, not a Romanian text | trivial |
| `README.md` has no curl lines for `/api/subjects` (TEST-9); add them in task-doc-updates | trivial |

## Decision

pass: every test passes and every acceptance criterion is met. Continue with task-gitops.
