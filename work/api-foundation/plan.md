---
task: api-foundation
artifact: plan
version: 1               # +1 for every revision
scope_version: 1
answers_critique_round: 0   # the critique round this version answers; 0 for the first version
---

# Plan: API foundation

## Summary

Create `api/` with three short source files: `config.js` reads the environment, `app.js` builds the Express app, `server.js` starts it. Everything the app needs today (logger, health route, 404 and error handlers) lives in `app.js` as small named functions; no `routes/`, `controllers/` or `middleware/` folders until a task needs them. The student must be able to change any of it live in minutes: plain functions, no classes, no factories, no options that nothing uses yet.

## Context

- `docs/ARCHITECTURE.md`: `api/src/app.js` holds middleware, routes, 404 and error handlers, built separately from the server.
- `docs/standards/api.md`: `API-4` error shape, `API-6` handler code (copied almost as is), `API-7` app vs server.
- `docs/standards/testing.md`: `TEST-1`, `TEST-2` (port 0 pattern used as is).
- `docs/standards/javascript.md`: `JS-6` CommonJS, `JS-8` pure `readConfig`, `JS-10` lint rules.
- Root `.gitignore` already ignores `.env` and `node_modules/`; nothing to change there.
- Local Node is 22.12. ESLint 10 needs Node ≥ 22.13, so the plan uses ESLint 9.

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `api/package.json` | create | Lists the dependencies and the `test`, `lint`, `dev` and `start` scripts. |
| 2 | `api/package-lock.json` | create (generated) | Locks the exact versions that `npm ci` installs. |
| 3 | `api/eslint.config.js` | create | Turns on ESLint's recommended rules plus `eqeqeq`, `prefer-const` and `no-var` for Node code. |
| 4 | `api/.env.example` | create | Shows which environment variables the API needs, without values. |
| 5 | `api/src/config.js` | create | Reads `PORT` and `CORS_ORIGIN` from an env object and fails when `CORS_ORIGIN` is missing. |
| 6 | `api/src/app.js` | create | Builds the Express app: logger, helmet, CORS, JSON body, health route, 404 and error handler. |
| 7 | `api/src/server.js` | create | Reads the config and starts the app on the configured port. |
| 8 | `api/test/config.test.js` | create | Tests `readConfig`. |
| 9 | `api/test/app.test.js` | create | Starts the app on a free port and tests every HTTP requirement with `fetch`. |

## Steps

### Step 1. Package and dependencies

In `api/`: `npm init -y`, then edit `package.json`: `"private": true`, `"type": "commonjs"`, `"engines": { "node": ">=22.9" }`, remove `main`, and set the scripts:

```json
"scripts": {
  "start": "node --env-file-if-exists=.env src/server.js",
  "dev": "node --watch --env-file-if-exists=.env src/server.js",
  "test": "node --test",
  "lint": "eslint ."
}
```

Install: `npm install express@5 helmet@8 cors@2` and `npm install -D eslint@9 @eslint/js@9 globals`. Expected versions today: express 5.3.0, helmet 8.3.0, cors 2.8.6, eslint 9.39.5, @eslint/js 9.39.5, globals 17.15.0.

### Step 2. ESLint config

`api/eslint.config.js`: an array with `js.configs.recommended`, then one object with `languageOptions: { sourceType: "commonjs", globals: globals.node }` and the rules `eqeqeq`, `prefer-const`, `no-var` set to `"error"`, plus `"no-unused-vars": ["error", { argsIgnorePattern: "^_" }]`. The last one is needed because Express recognizes an error handler only by its four parameters, so `_next` is declared but unused.

### Step 3. `api/.env.example`

Two lines, no values: `PORT=` and `CORS_ORIGIN=`. Above them, one comment each: `PORT` defaults to 3000; `CORS_ORIGIN` is the app's address, for example the Vite dev server.

### Step 4. `api/src/config.js`

One pure function that takes the env object as a parameter (`JS-8`), so the test passes a plain object instead of changing `process.env`. An empty value counts as missing, because a copied `.env.example` has empty values (`Number("")` would be port 0).

```javascript
function readConfig(env) {
  if (!env.CORS_ORIGIN) {
    throw new Error("CORS_ORIGIN is required: set it in api/.env (see api/.env.example)");
  }
  return {
    port: env.PORT ? Number(env.PORT) : 3000,
    corsOrigin: env.CORS_ORIGIN,
  };
}

module.exports = { readConfig };
```

### Step 5. `api/src/app.js`

Four functions, in reading order: `logRequests`, `handleNotFound`, `handleErrors`, `createApp`. Export `createApp` and `handleErrors` (the test uses the latter, see T4).

- `handleNotFound` and `handleErrors`: the two snippets of `API-6`, as named functions; the error handler's last parameter is `_next`.
- `logRequests` (`SEC-10`): saves `Date.now()` and `req.path` at the start, then logs on `res.on("finish", …)`. `req.path` is used because it has no query string, where a token could appear.

```javascript
function logRequests(req, res, next) {
  const start = Date.now();
  const path = req.path; // no query string: it could contain a token (SEC-10)
  res.on("finish", () => {
    console.log(`${req.method} ${path} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
}

function createApp(config) {
  const app = express();
  app.use(logRequests); // first, so the duration covers everything
  app.use(helmet());
  // An array, not a string: with a string, cors sends that origin to every caller.
  app.use(cors({ origin: [config.corsOrigin] }));
  app.use(express.json()); // malformed JSON becomes an error with status 400
  app.get("/api/health", (req, res) => res.json({ status: "ok" }));
  app.use(handleNotFound);
  app.use(handleErrors);
  return app;
}
```

The health handler stays inline: it is one line. When the first resource arrives, its task adds `routes/`.

### Step 6. `api/src/server.js`

Four statements: `readConfig(process.env)`, `createApp(config)`, `.listen(config.port, …)`, and a log line `API listening on http://localhost:<port>`. No try/catch: when `readConfig` throws, Node prints the message naming `CORS_ORIGIN` and exits with code 1, which is what R2 asks.

### Step 7. Tests

Write the tests below, then run `npm test` and `npm run lint` in `api/`.

- `app.test.js` follows `TEST-2`: `createApp({ corsOrigin: "http://localhost:5173" }).listen(0)` in `before`, `server.close()` in `after`.
- T4 does not add a test-only route to the real app. It builds a tiny Express app in the test: `app.get("/boom", () => { throw new Error("secret detail"); })` then `app.use(handleErrors)`, and mocks `console.error` with `t.mock.method(console, "error", () => {})` to keep the output clean.
- T8 mocks `console.log` with `t.mock.method`, awaits the response body (so `finish` has fired), and checks that `console.log.mock.calls` has exactly one call whose text matches `/^GET \/api\/health 200 \d+ms$/`.

## Interfaces and data

| Method | Path | Request | Responses |
| --- | --- | --- | --- |
| GET | `/api/health` | none | 200 `{ "status": "ok" }` |
| any | unknown path | any | 404 `{ "error": "Route <METHOD> <path> does not exist" }` |
| any | any | malformed JSON body | 400 `{ "error": "<parser message>" }` |
| any | any | handler throws | 500 `{ "error": "Internal server error" }`, stack only in the server log |

- Configuration: `PORT` (optional, default 3000), `CORS_ORIGIN` (required).
- Runtime dependencies: `express` ^5.3.0, `helmet` ^8.3.0, `cors` ^2.8.6 (the exception accepted in the scope). Dev: `eslint` ^9.39.5, `@eslint/js` ^9.39.5, `globals` ^17.15.0.
- No data model changes.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `api/test/app.test.js` | `GET /api/health` on the app started with `listen(0)` returns 200 `{ status: "ok" }` | R1, R3 | new |
| T2 | `api/test/app.test.js` | `GET /api/nothing` returns 404 with a string `error` | R4 | new |
| T3 | `api/test/app.test.js` | `POST /api/health` with `Content-Type: application/json` and body `{bad` returns 400 with a string `error` | R5 | new |
| T4 | `api/test/app.test.js` | a throwing route behind `handleErrors` returns 500 `{ error: "Internal server error" }` and the body does not contain `secret detail` | R5 | new |
| T5 | `api/test/app.test.js` | `GET /api/health` has `x-content-type-options: nosniff` | R6 | new |
| T6 | `api/test/app.test.js` | `Origin: http://localhost:5173` gets the same `access-control-allow-origin` | R7 | new |
| T7 | `api/test/app.test.js` | `Origin: http://evil.example` gets no `access-control-allow-origin` | R7 | new |
| T8 | `api/test/app.test.js` | one request logs exactly one line `GET /api/health 200 <n>ms` | R8 | new |
| T9 | `api/test/config.test.js` | `readConfig({})` throws an error whose message contains `CORS_ORIGIN` | R2 | new |
| T10 | `api/test/config.test.js` | `readConfig({ CORS_ORIGIN: "http://x" })` returns port 3000; with `PORT: "4000"` returns 4000 | R2 | new |

Commands (from `AGENTS.md`; `web/` does not exist yet, so only the API half runs):

- `npm ci --prefix api`, then `npm --prefix api test` (10 tests pass) and `npm --prefix api run lint` (no output).
- R2 by hand: `cd api && node src/server.js` with no `CORS_ORIGIN` in the shell → exits with code 1 and a message naming `CORS_ORIGIN`.
- R9 by hand: with `api/.env` holding `CORS_ORIGIN=http://localhost:5173`, `npm --prefix api run dev`, then `curl -i localhost:3000/api/health` → 200 and one log line.
- R10: `git ls-files api | grep -E '(^|/)\.env$'` prints nothing; `api/.env.example` contains `PORT` and `CORS_ORIGIN`.

## Placeholders and tech debt

None. Nothing in the scope is deferred.

## Size

- Production code: about 90 changed lines in 7 files (`package.json` ~25, `eslint.config.js` ~15, `.env.example` ~4, `config.js` ~12, `app.js` ~40, `server.js` ~8); the lock file and tests do not count.
- New runtime dependencies: `express`, `helmet`, `cors` (two over the budget, accepted in the scope).
- Increment budget: fits, with that exception.

## Risks

- `cors` with a string origin sends it to every caller, so R7 would fail silently: the plan passes an array; T7 catches a regression.
- T8 could check the log before `finish` fires: the test reads the whole body first; if it is still flaky, add `await new Promise((resolve) => setTimeout(resolve, 10))` before the assert.
- ESLint 10 refuses Node 22.12: the plan pins ESLint 9.
- The logger prints a line for every test request: accepted; it shows what the tests did.

## Changes since the previous version

None: first version.
