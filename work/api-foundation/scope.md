---
task: api-foundation
artifact: scope
version: 1
status: confirmed            # draft | confirmed (only after the user confirms)
branch: api-foundation
roadmap_item: api-foundation
---

# Scope: API foundation

## Goal

A runnable, tested and linted Express 5 API in `api/` that later tasks extend: it starts from `api/.env`, answers `GET /api/health`, and gives JSON errors, security headers, CORS for the app and a log line per request.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | The Express app is built by a function separately from the server (`API-7`) | Given the tests, when they import the app builder and listen on port 0, then they get answers without `src/server.js` running. |
| R2 | Configuration is read from the environment: `CORS_ORIGIN` required, `PORT` defaults to 3000 (`SEC-6`) | Given no `CORS_ORIGIN`, when the API starts, then it exits with an error that names `CORS_ORIGIN`. |
| R3 | `GET /api/health` reports that the API is up | Given the API running, when `GET /api/health` is called, then it answers 200 with `{ "status": "ok" }`. |
| R4 | Unknown routes answer 404 in the error format (`API-4`, `API-6`) | Given the API, when `GET /api/nothing` is called, then it answers 404 with a JSON body `{ "error": "…" }`. |
| R5 | One error handler: invalid JSON gives 400, an unexpected error gives 500 without the stack trace (`API-6`) | Given a `POST` with a malformed JSON body, then it answers 400 `{ "error": "…" }`; given a route that throws, then it answers 500 `{ "error": "Internal server error" }`. |
| R6 | Security headers on every response with `helmet` (`SEC-7`) | Given any request, then the response has `X-Content-Type-Options: nosniff`. |
| R7 | CORS allows only `CORS_ORIGIN` (`SEC-7`) | Given `Origin` equal to `CORS_ORIGIN`, then the response has a matching `Access-Control-Allow-Origin`; given another origin, then it has none. |
| R8 | A hand-written middleware logs one line per request: method, path, status, duration; never headers or bodies (`SEC-10`) | Given `GET /api/health`, then exactly one line like `GET /api/health 200 3ms` is logged. |
| R9 | Scripts: `npm test` (`node --test`), `npm run lint` (ESLint with `eqeqeq`, `prefer-const`, `no-var`), `npm run dev` (`node --watch --env-file-if-exists=.env`), `npm start` | Given a fresh `npm ci` in `api/`, then `npm test` passes and `npm run lint` reports nothing. |
| R10 | `api/.env.example` lists every variable without values | Given the repository, then `api/.env.example` contains `PORT` and `CORS_ORIGIN`, and no `.env` is tracked. |

## Out of scope

- Firestore, the Admin SDK, Firebase emulators and `firebase.json` (item 3, `firestore-connection`).
- Authentication and `authenticate` / `requireRole` (item 8).
- Rate limiting (later, for AI and uploads); the Vue app and its `/api` proxy (item 2).
- Log files, log levels, structured logging libraries.

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| `express` 5, `helmet`, `cors` as runtime dependencies | the framework plus two tested middlewares required by roadmap and `SEC-7`; `cors` handles preflight correctly | 3 runtime dependencies, above the budget of 1 | chosen as a justified exception for the foundation task (user decision) |
| CORS written by hand | one dependency less | security code of our own to test and maintain | rejected |
| Logging with `morgan` | one line of code | one more runtime dependency | rejected |
| Logging with own middleware (`res.on("finish")`) | no dependency, ~8 lines, easy to explain | we write it | chosen |
| `dotenv` | familiar from tutorials | a dependency for what Node 22 does natively | rejected |
| `node --env-file-if-exists=.env` | built in (Node ≥ 22.9), no code | needs Node 22.9+ | chosen |
| `nodemon` for reload | familiar | extra dev dependency | rejected; `node --watch` is built in |

Sources:

- https://expressjs.com/2025/03/31/v5-1-latest-release
- https://expressjs.com/en/guide/migrating-5
- https://nodejs.org/download/release/v22.23.4/docs/api/environment_variables.html
- https://github.com/expressjs/morgan
- https://www.stefanjudis.com/blog/load-env-files-in-node-js-scripts

## Constraints and assumptions

- Node.js 22.12 locally (README: 22 or newer; `--env-file-if-exists` needs ≥ 22.9, so `engines` says `>=22.9`).
- Plain JavaScript, CommonJS (`JS-6`), no TypeScript.
- Dev dependencies only for ESLint (`eslint`, `@eslint/js`, possibly `globals`); they do not count against the budget.
- Health body is `{ "status": "ok" }`; no version or uptime.
- The API's routes are mounted under `/api`.

## Impact

- Code areas touched: new `api/` (`package.json`, `package-lock.json`, `eslint.config.js`, `.env.example`, `src/app.js`, `src/server.js`, `src/config.js`, a logging middleware, `test/*.test.js`).
- Blast radius: low; new folder, nothing existing changes.
- Increment budget: fits (about 100 lines of production code, under 10 files); runtime dependencies exceed the limit by two, accepted above.

## Split and placeholders

Not needed.

## Follow-ups

- None

## Open questions

- None
