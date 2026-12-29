---
task: questions-read
artifact: test-report
round: 1
tested_commit: 61e05bf
verdict: pass            # pass | fail
---

# Test report: questions-read, round 1

## Environment

- Node.js 24.23.0, npm 11.21.3, Ubuntu 22.04.5 (WSL2), firebase-tools 15.38.0, OpenJDK 21.0.13
- Firestore and Auth emulators (project `demo-study-buddy`, already running); API started on ports 3100 and 3000, Vite on 5199, both against the emulator
- No browser tool in the session: UI checked through component tests and the Vite proxy; M3 (R9–R11) checked by the user in a browser

## Automated tests

- Clean install (`npm ci` in both parts), build: succeeds
- test: api 26 passed, web 17 passed; 0 failed, 0 skipped
- lint: no problems; `git status` unchanged after `eslint --fix`

| Plan test | Exists | Result |
| --- | --- | --- |
| T1–T6 (`api/test/questions.test.js`) | yes | pass |
| T7, T8 (`questions.spec.js`) | yes | pass |
| T9 (`subjects.spec.js`) | yes | pass |
| T10 (`QuestionList.spec.js`) | yes | pass |
| T11 (`QuestionsView.spec.js`) | yes | pass |
| T12 (`QuestionDetailView.spec.js`, 2 cases) | yes | pass |
| subjects T2 strengthened (F1) | yes | pass |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | T1, E1 | pass |
| R2 | T2, T3, E2–E5, E10 | pass |
| R3 | E15, E16 | pass |
| R4 | T4, T5, E6, E8 | pass |
| R5 | T4, T6, E1, E6, E7 | pass |
| R6 | E17 | pass |
| R7 | T7, T8, T9 | pass |
| R8 | T10 | pass |
| R9 | T11, E2, E3, E13, M3 | pass |
| R10 | T12, E6, E14, M3 | pass |
| R11 | M3 | pass |
| R12 | subjects T2, `git show -w 763f8c7` (review) | pass |

## Exploratory checks

Temporary data: subjects `e2e-qr-subj-a`, `-b`; questions `e2e-qr-1…3` dated 2101 (one anonymous, one long title); four answers of `e2e-qr-1` (accepted with 0 votes, 5 votes, hidden with 9, 2 votes without `hidden`). Deleted after the checks.

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | `GET /api/questions` | newest first, ISO dates, no `body`, anonymous without `author` | `-3, -2, -1`; ISO; no `body`; `-2` without `author` | pass |
| E2 | `?subject=e2e-qr-subj-a` | only `-2`, `-1` | `-2`, `-1` | pass |
| E3 | `?subject=e2e-qr-subj-a&status=answered` | only `-2` | `-2` | pass |
| E4 | `?status=open` | 200 | 200 | pass |
| E5 | `?status=x`, `?status=OPEN`, `?subject=`, repeated `subject`, repeated `status` | 400 `{ error }` | 400 `{ error }` for all five | pass |
| E6 | `GET /api/questions/e2e-qr-1` | `body` with newline, answers accepted, 5, 2; hidden one absent; answer without `hidden` shown | as expected | pass |
| E7 | detail of the anonymous `-2`, no answers | no `author`, `answers: []` | as expected | pass |
| E8 | `GET /api/questions/nu-exista` | 404 `{ error }` | 404 `{"error":"Question not found"}` | pass |
| E9 | `GET /api/questions/a%2Fb`, `/__x__` | 404 or 400 | 500 `Internal server error` (no details) | known (KI-subjects-read-1) |
| E10 | `?subject=nimic` | 200 `[]` | 200 `[]` | pass |
| E11 | `POST /api/questions` | no write route | 404 | pass |
| E12 | request with `Origin: http://evil.example` | no `Access-Control-Allow-Origin` | none sent | pass |
| E13 | `GET http://localhost:5199/api/questions?status=open` (Vite proxy) | the API's JSON | the API's JSON | pass |
| E14 | `GET /intrebari/e2e-qr-1` on Vite; router and drawer | SPA page; routes `/intrebari`, `/intrebari/:id`; drawer "Întrebări" | as expected | pass |
| E15 | `firestore.indexes.json` vs `listQuestions` (M1) | 3 indexes for subject, status, subject + status, each + `createdAt` DESC | as expected | pass |
| E16 | separate emulator (port 8181) from the current `firebase.json` (M1) | starts without error | starts and exits with code 0 | pass |
| E17 | `grep -rn "db\." api/src \| grep -v "src/storage/"` (M2) | nothing | nothing | pass |
| M3 | by the user in a browser, same temporary data: `/intrebari` with subject and status filters, empty state, error with "Reîncearcă"; `/intrebari/e2e-qr-1`; `/intrebari/nu-exista`; both views at 360 px | only matching cards; answers accepted, 5, 2, no hidden one; "Întrebarea nu există"; no horizontal scroll | as expected | pass |

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| An ID Firestore rejects (`a%2Fb`, `__x__`) gives 500 on `/api/questions/:id` too (KI-subjects-read-1, E9) | minor |

## Decision

Pass: every test passes and every acceptance criterion is met (R9–R11 through the user's check M3). Continue with task-gitops.
