# Testing standards

Scope: automated and manual tests, for the API and the app. Rule IDs (`TEST-<n>`) are cited in plans, critiques and reviews.

## TEST-1. API: node:test, assert and fetch

API tests use the built-in `node:test` and `node:assert/strict`, in `api/test/*.test.js`. `npm test` in `api/` runs `node --test`. No other test framework.

## TEST-2. HTTP tests start the app on a free port

```javascript
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");

let server;
let baseUrl;

before(async () => {
  server = createApp(/* test configuration */).listen(0); // port 0: the system picks a free port
  await once(server, "listening");
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => server.close());
```

## TEST-3. API tests run on the Firebase emulators

Firestore and Auth tests use the emulators (`FIRESTORE_EMULATOR_HOST`, `FIREBASE_AUTH_EMULATOR_HOST`), with a project ID used only by tests. A test user and its ID token are created on the Auth emulator. Tests never call real Firebase projects or other services on the Internet; an AI model is replaced by a fake in tests.

## TEST-4. App: Vitest and Vue Test Utils

App tests use Vitest, as set up by create-vue, next to the code they test or in `web/src/**/__tests__/`. They cover stores and components with logic (validation rules, guards); the API client is mocked.

## TEST-5. Essential tests only

For each requirement: the success path, and the error cases that protect security or data (400, 401, 403, 404, 409). No exhaustive input matrices; one test per behavior.

## TEST-6. Independent tests

Every test file clears or creates its own data and does not depend on the order of the tests.

## TEST-7. Test names describe behavior

`"DELETE /api/subjects/:id with questions returns 409"`, not `"test 3"`.

## TEST-8. Existing tests keep passing

A task never deletes or weakens an existing test to make the suite pass. A test changes only when its requirement changed, and the plan says so.

## TEST-9. Manual tests are repeatable

Manual requests are kept in the repository, as curl commands in `README.md` or in `api/requests.http`, so that anyone can run them again.
