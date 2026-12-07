---
task: api-foundation
artifact: test-report
round: 1
tested_commit: 73fb25c
verdict: pass            # pass | fail
---

# Test report: api-foundation, round 1

## Environment

- Node.js 22.12.0, npm 10.9.0, Ubuntu 22.04.5 LTS on WSL2 (Linux 6.6.87.2); no external services (no Firestore or emulators in this task); `web/` does not exist yet, so only the API half of the `AGENTS.md` commands ran.
- Code unchanged since the reviewed commit `de135e5` (`git diff de135e5 HEAD -- . ':!work'` is empty).

## Automated tests

- Clean install and test command: `npm ci --prefix api` (0 vulnerabilities), `npm --prefix api test`: 10 passed, 0 failed, 0 skipped; `npm --prefix api run lint`: no problems.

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

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | T1 (app on port 0, no `server.js`) | pass |
| R2 | T9, T10, checks E1, E2, E14 | pass |
| R3 | T1, check E3 | pass |
| R4 | T2, checks E4, E5 | pass |
| R5 | T3, T4, checks E6, E7 | pass |
| R6 | T5, check E3 | pass |
| R7 | T6, T7, checks E8–E11 | pass |
| R8 | T8, checks E12, E13 | pass |
| R9 | clean install, test and lint above; `npm run dev` in E3 | pass |
| R10 | check E15 | pass |

## Exploratory checks

Server started with `npm --prefix api run dev` and a temporary `api/.env` (`PORT=` empty, `CORS_ORIGIN=http://localhost:5173`), requests with `curl`.

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | `node src/server.js` without `CORS_ORIGIN` | exit 1, error names `CORS_ORIGIN` | exit 1, `Error: CORS_ORIGIN is required: set it in api/.env …` | pass |
| E2 | `CORS_ORIGIN= node src/server.js` (empty value) | same as E1 | same as E1 | pass |
| E3 | `npm run dev`, `curl -i localhost:3000/api/health` | `API listening on http://localhost:3000`; 200 `{"status":"ok"}`, helmet headers | as expected; `X-Content-Type-Options: nosniff`, no `X-Powered-By` | pass |
| E4 | `GET /api/nothing` | 404 `{ "error": … }` | 404 `{"error":"Route GET /api/nothing does not exist"}` | pass |
| E5 | `DELETE /api/questions/1` | 404 JSON | 404 `{"error":"Route DELETE /api/questions/1 does not exist"}` | pass |
| E6 | `POST /api/health`, JSON content type, body `{bad` | 400 `{ "error": … }` | 400 `{"error":"Expected property name or '}' in JSON at position 1 …"}` | pass |
| E7 | `POST /api/health` with valid JSON | 404 JSON (only GET exists) | 404 `{"error":"Route POST /api/health does not exist"}` | pass |
| E8 | `GET /api/health`, `Origin: http://localhost:5173` | `Access-Control-Allow-Origin: http://localhost:5173` | as expected | pass |
| E9 | `GET /api/health`, `Origin: http://evil.example` | no `Access-Control-Allow-Origin` | none | pass |
| E10 | `OPTIONS` preflight from `http://localhost:5173` | 204 with allow-origin | 204, allow-origin and allow-methods | pass |
| E11 | `OPTIONS` preflight from `http://evil.example` | no allow-origin | 204 without allow-origin | pass |
| E12 | every request above | one log line each: method, path, status, duration | one line each, e.g. `DELETE /api/questions/1 404 0ms` | pass |
| E13 | `GET /api/health?token=secret123` | logged without the query string | `GET /api/health 200 1ms` | pass |
| E14 | second server on busy port 3000; then `PORT=4001` | exit 1 with `EADDRINUSE`; then listens on 4001 | exit 1 `listen EADDRINUSE … :::3000`; `API listening on http://localhost:4001`, health 200 | pass |
| E15 | `git ls-files api \| grep -E '(^\|/)\.env$'`; read `api/.env.example` | nothing tracked; `PORT=` and `CORS_ORIGIN=` without values | as expected | pass |

The 500 path (R5) has no route that throws in the real app, so it is covered only by T4.

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| The manual requests are not kept in the repository yet (`TEST-9`: curl commands in `README.md` or `api/requests.http`); task-doc-updates can add E3–E13 to `README.md`. | low |
| `PORT` is not validated: `PORT=abc` gives `NaN` (dev log, out of scope). | low |

## Decision

pass: continue with task-gitops.
