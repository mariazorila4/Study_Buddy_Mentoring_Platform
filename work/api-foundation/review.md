---
task: api-foundation
artifact: review
round: 1
plan_version: 1
reviewed_commit: 8f63c3d    # HEAD when the review started
verdict: changes-requested   # approved | changes-requested
---

# Code review: api-foundation, round 1

## Reviewed

- `git diff main...8f63c3d`: 14 files, +2595 / -0 lines (production code ~111 lines in 7 files; the rest is the lock file, tests and task files)
- build: none (`web/` does not exist yet); test: 10 passed, 0 failed; lint: no problems
- Installed versions match the plan: express 5.3.0, helmet 8.3.0, cors 2.8.6, eslint 9.39.5, @eslint/js 9.39.5, globals 17.15.0. No `.env` tracked.
- Extra focus asked by the user: readability (clear names, no dead code, no needless abstractions, every function easy to explain).

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `192c6aa` | 1. Package and dependencies | conforms; name and license deviations from `npm init` defaults are justified |
| 2 | `904cb00` | 2. ESLint config | conforms |
| 3 | `b14adb3` | 3. `api/.env.example` | conforms; no values (R10) |
| 4 | `b70c468` | 4. `api/src/config.js` | conforms; pure (`JS-8`); unvalidated `PORT=abc` fails loudly in `listen`, out of scope |
| 5 | `13e7ce1` | 5. `api/src/app.js` | conforms; see F2 |
| 6 | `1b217c8` | 6. `api/src/server.js` | see F1 |
| 7 | `b544cd6` | 7. Tests | conforms; T1–T10 present and check their requirements; T3 also proves `handleErrors` is mounted in `createApp` (JSON body, not Express's HTML) |

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| F1 | major | `api/src/server.js:8` | Express 5 `app.listen` passes a startup error (for example `EADDRINUSE`) to the callback. The callback ignores it, so with the port taken the API prints `API listening on http://localhost:<port>` and exits with code 0. Reproduced: busy port, stdout `API listening on …`, stderr empty, exit code 0. A student running `npm run dev` twice sees success while nothing listens. | `JS-7`, `API-6` (errors are not swallowed) | Take the error parameter and rethrow it before logging: `app.listen(config.port, (error) => { if (error) throw error; console.log(…); });`. This gives the same behaviour as a missing `CORS_ORIGIN` (error printed, exit code 1). Update the "no try/catch" comment so it also covers this case. Check by hand on a busy port. |
| F2 | nit | `api/src/app.js:18-22` | Readability: the reason for the unused `_next` parameter is given only in `eslint.config.js`, so a reader of `app.js` cannot explain it. The comment about the 500 details is between `console.error` and the response, which makes it read like a comment on the line above. | `JS-5` | Put one comment above `handleErrors`: Express treats a middleware as an error handler only when it has four parameters, so `_next` stays; details of a 500 go only to the server log. |

Readability check (user request): names describe their purpose (`logRequests`, `handleNotFound`, `handleErrors`, `createApp`, `readConfig`, `APP_ORIGIN`, `boomServer`); there is no dead code, debug output or unused file; there are no needless abstractions (four plain functions, no folders, classes or factories); each function fits in a few lines and can be explained in one sentence. The comments explain why, not what (`JS-5`). Apart from F2, nothing to change.

## Previous findings

None: first round.

## Tech debt

- Every placeholder has a `TODO(<id>)` and a row in `tech-debt.md`: yes (no placeholders; `tech-debt.md` lists none)
- Accepted as debt in this review: none (F2 is small enough to fix with F1)

## Decision

changes-requested: F1 (major) and, with it, F2 go back to task-development.
