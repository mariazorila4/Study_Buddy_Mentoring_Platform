---
task: api-foundation
artifact: dev-log
plan_version: 1
round: 2                 # +1 for each fix round after a review or a test report
status: done             # in-progress | done
---

# Development log: api-foundation

One entry per increment, in commit order: a plan step, or a fix in a fix round. The code review reads the increments one by one, so each entry says what the reviewer needs to know about its commit.

## Increment 1: plan step "1. Package and dependencies"

- Commit: `192c6aa` chore(api): add package with express, helmet and cors
- Changes: `api/package.json`: name `study-buddy-api`, `private`, `commonjs`, `engines.node >=22.9`, MIT license, scripts `start`, `dev`, `test`, `lint`, no `main`; `api/package-lock.json`: generated.
- Decisions: package name `study-buddy-api` and license `MIT` (the repository's `LICENSE`) instead of the `npm init` defaults `api` and `ISC`; `keywords` and `author` removed as unused.
- Tests: none in this step; `npm test` runs and finds 0 tests.
- Review focus: installed versions match the plan (express 5.3.0, helmet 8.3.0, cors 2.8.6, eslint 9.39.5, @eslint/js 9.39.5, globals 17.15.0).
- Deviation from the plan: none. `npm run lint` works only from step 2, which adds the ESLint config.

## Increment 2: plan step "2. ESLint config"

- Commit: `904cb00` chore(api): add eslint config
- Changes: `api/eslint.config.js`: flat config with `js.configs.recommended`, CommonJS and Node globals, rules `eqeqeq`, `prefer-const`, `no-var` and `no-unused-vars` with `argsIgnorePattern: "^_"`.
- Decisions: no `ignores` entry; ESLint 9 skips `node_modules/` by default.
- Tests: none; checked by hand that a throwaway file with `var`, `==` and a never-reassigned `let` gets `no-var`, `eqeqeq` and `prefer-const` errors (file deleted).
- Review focus: `argsIgnorePattern` covers only arguments starting with `_`, so unused variables are still errors.
- Deviation from the plan: none.

## Increment 3: plan step "3. api/.env.example"

- Commit: `b14adb3` chore(api): add env example
- Changes: `api/.env.example`: `PORT=` and `CORS_ORIGIN=` without values, one comment above each.
- Decisions: the `CORS_ORIGIN` comment gives `http://localhost:5173` (the Vite dev server) as an example.
- Tests: none; checked that git tracks `api/.env.example` (root `.gitignore` rule `!.env.example`) and ignores `api/.env`.
- Review focus: no values in the file (R10).
- Deviation from the plan: none.

## Increment 4: plan step "4. api/src/config.js"

- Commit: `b70c468` feat(api): read port and cors origin from the environment
- Changes: `api/src/config.js`: pure `readConfig(env)` returning `{ port, corsOrigin }`; throws an error naming `CORS_ORIGIN` when it is missing or empty; `PORT` defaults to 3000 when missing or empty.
- Decisions: two short comments: why `env` is a parameter (`JS-8`) and why an empty value counts as missing.
- Tests: T9 and T10 come in step 7, as the plan orders; checked by hand with `node -e` (default 3000, `PORT: "4000"` gives 4000, empty `PORT` gives 3000, empty `CORS_ORIGIN` throws).
- Review focus: `Number(env.PORT)` is not validated (for example `PORT=abc` gives `NaN`); the scope does not ask for it.
- Deviation from the plan: none.

## Increment 5: plan step "5. api/src/app.js"

- Commit: `13e7ce1` feat(api): add express app with health route and error handling
- Changes: `api/src/app.js`: `logRequests`, `handleNotFound`, `handleErrors` and `createApp(config)`; exports `createApp` and `handleErrors`.
- Decisions: one comment in `handleErrors` saying that the details of a 500 stay in the server log; otherwise the plan's snippet and the `API-6` handlers as they are.
- Tests: T1–T8 come in step 7; checked by hand on port 0 with `fetch`: health 200, unknown route 404, `{bad` 400 with the parser message, `nosniff` header, allowed origin echoed, `http://evil.example` gets no `access-control-allow-origin`, `GET /api/health?token=x` logged as `GET /api/health 200 3ms`.
- Review focus: `cors` origin as an array (a string would allow every caller); `logRequests` uses `req.path`, so the query string never reaches the log; 4xx messages come from `error.message` (for now only the JSON parser's, which is safe to show).
- Deviation from the plan: none.

## Increment 6: plan step "6. api/src/server.js"

- Commit: `1b217c8` feat(api): start the server from the configuration
- Changes: `api/src/server.js`: `readConfig(process.env)`, `createApp(config)`, `listen(config.port)` and the log line `API listening on http://localhost:<port>`.
- Decisions: one comment saying why there is no try/catch.
- Tests: none automated (the plan tests `readConfig` and `createApp`, not the entry point). By hand: without `CORS_ORIGIN`, `node src/server.js` exits with code 1 and the error names `CORS_ORIGIN` (R2); with a temporary `api/.env` (`CORS_ORIGIN`, `PORT=3456`), `npm start` loads it, logs `API listening on http://localhost:3456`, and `curl` on `/api/health` gets 200 and one log line per request (R9). The temporary `.env` was deleted.
- Review focus: the failure path of R2 relies on the uncaught exception, so the stack trace is printed on the console; acceptable for a startup error.
- Deviation from the plan: none.

## Increment 7: plan step "7. Tests"

- Commit: `b544cd6` test(api): cover health, errors, headers, cors, logging and config
- Changes: `api/test/config.test.js`: T9, T10; `api/test/app.test.js`: T1–T8, app started with `listen(0)` in `before` (`TEST-2`).
- Decisions: T4 starts its own small server on port 0 and closes it with `t.after`; `APP_ORIGIN` constant shared by `before` and T6.
- Tests: T1 health 200 `{ status: "ok" }`; T2 unknown route 404 with a string `error`; T3 `{bad` gives 400 with a string `error`; T4 throwing route gives 500 `{ error: "Internal server error" }` and the body has no `secret detail`; T5 `nosniff`; T6 allowed origin echoed; T7 other origin gets no `access-control-allow-origin`; T8 exactly one log line matching `/^GET \/api\/health 200 \d+ms$/`; T9 `readConfig({})` throws naming `CORS_ORIGIN`; T10 default port 3000, `PORT: "4000"` gives 4000.
- Review focus: T8 counts `console.log` calls only during its own request (mock set inside the test); ran the suite 5 times, T8 never flaky, so the plan's `setTimeout` fallback was not needed.
- Deviation from the plan: none.

## Increment 8: round 2: F1

- Commit: `88877ed` fix(api): fail on server startup errors
- Changes: `api/src/server.js`: the `listen` callback takes `error` and rethrows it before logging; the comment now covers startup errors too.
- Decisions: rethrow instead of `console.error` plus `process.exit(1)`, so a startup error behaves like a missing `CORS_ORIGIN` (error printed, exit code 1).
- Tests: no automated test (the entry point is checked by hand, as in increment 6). By hand: port 3457 held by another server → before the fix exit 0 and `API listening …`; after the fix exit 1, stdout empty, stderr `Error: listen EADDRINUSE: address already in use :::3457`. Without `CORS_ORIGIN` still exit 1; on a free port still `API listening on http://localhost:3458`.
- Review focus: the `if (error) throw error;` line comes before the log line.
- Deviation from the plan: none.

## Increment 9: round 2: F2

- Commit: `3593eca` refactor(api): explain the error handler parameters
- Changes: `api/src/app.js`: one comment above `handleErrors` explains the four parameters (`_next`) and that 500 details stay in the server log; the comment between `console.error` and the response is removed.
- Decisions: none.
- Tests: no behaviour change; the suite still passes (T3, T4 cover `handleErrors`).
- Review focus: comment only.
- Deviation from the plan: none.

## Commands

| Command | Result |
| --- | --- |
| install: `npm ci --prefix api` | ok, 0 vulnerabilities |
| test: `npm --prefix api test` | 10 passed, 0 failed (round 2) |
| lint: `npm --prefix api run lint` | no problems (round 2) |

## Notes for testing

- `web/` does not exist yet, so only the API half of the `AGENTS.md` commands runs.
- Start: copy `api/.env.example` to `api/.env`, set `CORS_ORIGIN=http://localhost:5173`, then `npm --prefix api run dev`; `curl -i localhost:3000/api/health`.
- R2: `cd api && node src/server.js` with no `CORS_ORIGIN` in the shell exits with code 1 and names `CORS_ORIGIN`.
- The tests print the request log lines (one per request); this is expected.
- `PORT` is not validated: `PORT=abc` is out of scope.
