---
task: firestore-connection
artifact: test-report
round: 1
tested_commit: 5a96fd7
verdict: pass            # pass | fail
---

# Test report: firestore-connection, round 1

## Environment

- Node 24.23.0, npm 11.21.3, OpenJDK 21.0.13, Firebase CLI 15.38.0; Ubuntu 22.04.5 on WSL2 (Linux 6.6.87.2)
- Firebase emulators already running (started by the user: `firebase emulators:start --only auth,firestore`): Auth 9099, Firestore 8080, UI 4000, project `demo-study-buddy`; no real Firebase project

## Automated tests

- Clean install (`npm ci` api and web), build, test: api 15 passed, 0 failed, 0 skipped; web 5 passed, 0 failed (web unchanged by this task); build ok; lint: no problems

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 | yes | pass |
| T2 | yes | pass |
| T3 | yes | pass |
| T4 | yes | pass |
| T5 | yes | pass |
| existing `config.test.js`, `app.test.js` | yes | pass |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | T5, E1 | pass |
| R2 | T5, E1, E2 | pass |
| R3 | T3, T4, E3, E4, E5 | pass |
| R4 | E8 | pass |
| R5 | T1, T2, E6 | pass |
| R6 | E7 | pass |

## Exploratory checks

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | Script requires `api/src/firestore.js` (emulator host + project only), writes `testingCheck/<random>`, reads it via emulator REST, deletes it | document found in the emulator, then gone | REST 200 with `from`, `at`; 404 after delete | pass |
| E2 | E1 with `GOOGLE_APPLICATION_CREDENTIALS=/nonexistent/key.json` added | emulator still used, no credential error | same as E1 | pass |
| E3 | `node api/src/server.js` without `FIREBASE_PROJECT_ID` | exits, message names it | exit 1, `FIREBASE_PROJECT_ID is required…` | pass |
| E4 | `node api/src/server.js` with neither connection variable | exits, message names both | exit 1, `One of FIRESTORE_EMULATOR_HOST and GOOGLE_APPLICATION_CREDENTIALS is required…` | pass |
| E5 | `node api/src/server.js` with valid env, `PORT=3999`; `GET /api/health` | starts, 200 | `{"status":"ok"}` 200 | pass |
| E6 | Unauthenticated REST GET, LIST, POST, PATCH, DELETE on `questions` | 403 for each | 403 for each (`PERMISSION_DENIED`) | pass |
| E7 | `git ls-files \| grep -E '\.env$\|key\.json\|serviceAccount'`; names in `api/.env.example` | nothing tracked; 3 names, no values | nothing; 3 names, empty | pass |
| E8 | Emulator hub `GET :4400/emulators`, `GET :4000` | auth, firestore, ui listed; UI 200 | listed; 200 | pass |

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| `npm ci --prefix api` warns that the postinstall scripts of `@firebase/util` and `protobufjs` did not run; the SDK works without them | minor |

## Decision

pass: continue with task-gitops. Review findings F1–F3 (formatting) are still open; fixing them before task-gitops changes code, so task-code-review and this check would need to run again.
