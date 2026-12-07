---
task: api-foundation
artifact: pr
branch: api-foundation
base: main
updated_commit: none     # HEAD after updating the branch from the base branch, if it was updated
pr: not created          # the pull request's address, once created
---

# feat(api): add express api foundation

## Summary

Adds a runnable, tested and linted Express 5 API in `api/` that later tasks extend. It reads its configuration from `api/.env`, answers `GET /api/health`, and gives JSON errors, security headers, CORS for the app and one log line per request.

## Changes

- `api/package.json`, `api/package-lock.json`: package `study-buddy-api` (CommonJS, Node >= 22.9), runtime dependencies `express` 5, `helmet` and `cors`, ESLint as a dev dependency; scripts `start`, `dev` (`node --watch --env-file-if-exists=.env`), `test` (`node --test`) and `lint`.
- `api/eslint.config.js`: flat config with the recommended rules plus `eqeqeq`, `prefer-const` and `no-var`.
- `api/.env.example`: `PORT` and `CORS_ORIGIN`, without values.
- `api/src/config.js`: `readConfig(env)`. `CORS_ORIGIN` is required, and the error names it; `PORT` defaults to 3000.
- `api/src/app.js`: `createApp(config)` with `helmet`, CORS for `CORS_ORIGIN` only, the JSON body parser, a request logger (method, path without the query string, status, duration), `GET /api/health`, a JSON 404 for unknown routes, and one error handler (400 for invalid JSON; 500 `Internal server error`, with the stack trace written only to the server log).
- `api/src/server.js`: reads the configuration, starts the app on `PORT`, and exits with an error when the configuration is invalid or the port is in use.
- `api/test/app.test.js`, `api/test/config.test.js`: 10 tests covering health, 404, 400, 500, headers, the allowed and rejected CORS origins, logging and the configuration.

## How to test

```bash
npm ci --prefix api
npm --prefix api test
npm --prefix api run lint
```

Manual checks: copy `api/.env.example` to `api/.env`, set `CORS_ORIGIN=http://localhost:5173`, run `npm --prefix api run dev`, then:

- `curl -i localhost:3000/api/health` returns 200 `{"status":"ok"}` with `X-Content-Type-Options: nosniff` and no `X-Powered-By`.
- `curl -i localhost:3000/api/nothing` returns 404 `{"error":"Route GET /api/nothing does not exist"}`.
- `curl -i -X POST -H 'Content-Type: application/json' -d '{bad' localhost:3000/api/health` returns 400 `{"error":"…"}`.
- `-H 'Origin: http://localhost:5173'` gets `Access-Control-Allow-Origin`; `-H 'Origin: http://evil.example'` gets none.
- Each request prints one line, for example `GET /api/health 200 1ms`. The query string is never logged.
- Without `CORS_ORIGIN`, `node api/src/server.js` exits with code 1, and the error names `CORS_ORIGIN`.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 2 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- None

## Follow-ups

- None. Two low-severity known issues (`PORT` is not validated; the manual curl requests are not yet kept in the repository) go to `docs/KNOWN_ISSUES.md` in task-doc-updates.
