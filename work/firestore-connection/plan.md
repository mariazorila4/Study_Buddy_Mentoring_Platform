---
task: firestore-connection
artifact: plan
version: 2               # +1 for every revision
scope_version: 1
answers_critique_round: 1   # the critique round this version answers; 0 for the first version
---

# Plan: Firestore connection

## Summary

Add the Firebase emulators (Auth, Firestore, UI) with deny-all `firestore.rules`, a startup check for the Firestore variables in `readConfig`, and `api/src/firestore.js`, which initializes the Admin SDK once and exports `db`. Guided development (scope): the student writes every sub-step marked **[student]**; the agent does only the sub-steps marked **[agent]** (configuration files, `npm install`). Three plan steps, one commit each (`GIT-3`, grouped commits in `AGENTS.md`); each step is split into small sub-steps with the concept it teaches.

## Context

- `api/src/config.js`: `readConfig(env)` takes the env object as a parameter and throws an error that names the missing variable; R3 extends it the same way.
- `api/src/server.js`: calls `readConfig(process.env)` before anything else, so a throw there stops the API (R3).
- `api/test/config.test.js`: one test calls `readConfig({})` and expects `/CORS_ORIGIN/`; the other calls `readConfig` twice with `CORS_ORIGIN` (and `PORT`) only. The second would throw once R3 adds required variables, so both inputs change (`TEST-8`).
- `api/package.json`: `npm test` is `node --test`, which does **not** load `api/.env`; tests set their own variables, so they can never pick up a real project from `.env`.
- `.gitignore` already covers `.env`, `*.key.json`, `serviceAccountKey.json`, emulator logs and data.
- No `firebase.json`, `.firebaserc` or `firestore.rules` yet. Java is not installed: JDK 21+ is needed before the emulators start (sub-step 1c).
- `AGENTS.md` still says `--only auth,firestore,storage`; until task-doc-updates changes it, use `--only auth,firestore` (no storage emulator is configured).

## Files

| # | File | Action | Purpose | Who |
| --- | --- | --- | --- | --- |
| 1 | `.firebaserc` | create | default project `demo-study-buddy` | agent |
| 2 | `firebase.json` | create | emulators (auth 9099, firestore 8080, UI 4000) and the rules file | agent |
| 3 | `firestore.rules` | create | deny every client read and write (D2) | student |
| 4 | `api/test/firestore-rules.test.js` | create | R5 | student |
| 5 | `api/.env.example` | modify | `FIREBASE_PROJECT_ID`, `FIRESTORE_EMULATOR_HOST`, `GOOGLE_APPLICATION_CREDENTIALS`, without values | agent |
| 6 | `api/src/config.js` | modify | R3 startup check | student |
| 7 | `api/test/config.test.js` | modify | R3 tests; existing inputs get the new variables | student |
| 8 | `api/package.json`, `package-lock.json` | modify | `firebase-admin` dependency (via `npm install`) | agent |
| 9 | `api/src/firestore.js` | create | R1, R2: Admin SDK once, export `db` (`DATA-4`) | student |
| 10 | `api/test/firestore.test.js` | create | R1, R2 | student |

## Steps

### Step 1. Emulators and deny-all rules — commit `chore: add firebase emulators and deny-all firestore rules`

| Sub | Who | File | What it must do | Concept learned |
| --- | --- | --- | --- | --- |
| 1a | agent | `.firebaserc` | Sets `demo-study-buddy` as the default project. | What a Firebase project ID is; why the `demo-` prefix keeps the emulators from ever touching real resources. |
| 1b | agent | `firebase.json` | Points `firestore.rules` and declares the auth, firestore and UI emulators with fixed ports and `singleProjectMode`. | What the Emulator Suite is: local copies of Firebase services, started by the CLI, that need Java. |
| 1c | student | — | Install JDK 21 (WSL: `sudo apt install openjdk-21-jdk`, then `java -version` shows 21+), create an empty `firestore.rules` (`firebase.json` points to it; 1d fills it), run `firebase emulators:start --only auth,firestore`, open `http://127.0.0.1:4000`. Leave it running for 1e. | Reading the Emulator UI: Firestore tab, Rules requests tab. The Auth emulator starts now but nothing uses it until `firebase-auth`. |
| 1d | student | `firestore.rules` | One `match /{document=**}` that allows nothing (`if false`). The running emulator reloads the file on save. | Security rules guard only browser/client SDK access; the Admin SDK bypasses them, so "deny all" + API-only writes is decision D2. |
| 1e | student | `api/test/firestore-rules.test.js` | Without an `Authorization` header, `fetch` a GET and a POST to the emulator's REST URL of a document; both answer 403. No document needs to exist: rules are checked before the lookup. | How a client reaches Firestore over REST, and that rules are tested from the client side, not from the Admin SDK. |

Config snippets for the agent (1a, 1b):

```json
{
  "firestore": { "rules": "firestore.rules" },
  "emulators": {
    "auth": { "port": 9099 },
    "firestore": { "port": 8080 },
    "ui": { "enabled": true, "port": 4000 },
    "singleProjectMode": true
  }
}
```

Hints for the student (1d, 1e), not the full code: rules start with `rules_version = '2';` and `service cloud.firestore { match /databases/{database}/documents { … } }`. The REST URL is `http://127.0.0.1:8080/v1/projects/demo-study-buddy/databases/(default)/documents/<collection>/<id>`; a write is `POST …/documents/<collection>` with body `{ "fields": { "a": { "stringValue": "x" } } }`. Use `127.0.0.1`, not `localhost` (Node may try `::1` first).

### Step 2. Startup check for the Firestore variables — commit `feat(api): require firestore settings at startup`

| Sub | Who | File | What it must do | Concept learned |
| --- | --- | --- | --- | --- |
| 2a | agent | `api/.env.example` | Adds the three names, no values, each with a one-line comment: project ID (`demo-study-buddy` locally); emulator host (when set, the SDK always uses the emulator — empty it for a real project); path to the service account key outside the repository (real project only). | `.env` vs `.env.example`: names are shared, values (and the key file) are never committed (`SEC-6`, `GIT-4`). |
| 2b | student | `api/src/config.js` | `readConfig` throws if `FIREBASE_PROJECT_ID` is empty, and if both `FIRESTORE_EMULATOR_HOST` and `GOOGLE_APPLICATION_CREDENTIALS` are empty; each message names the variable(s) and `api/.env`. Keep the `CORS_ORIGIN` check first. The return value does not change: `firestore.js` reads `process.env` itself, as the SDK does. | Fail fast: a missing setting stops the server at startup instead of failing later or, worse, silently reaching a real project. |
| 2c | student | `api/test/config.test.js` | Hint: at the top, one `validEnv` object with every required variable (`CORS_ORIGIN`, `FIREBASE_PROJECT_ID`, `FIRESTORE_EMULATOR_HOST`). Each test spreads it and empties one variable, e.g. `readConfig({ ...validEnv, FIREBASE_PROJECT_ID: "" })`, so it checks exactly one cause. Existing tests: `readConfig({})` becomes `{ ...validEnv, CORS_ORIGIN: "" }`; the port test spreads `validEnv` (and adds `PORT: "4000"`), since it would throw otherwise. New: T3 (empty project ID), T4 (both connection variables empty). | Why changing an existing test is allowed only when its requirement changed (`TEST-8`). |
| 2d | student | — | Empty one variable in `api/.env`, run `npm --prefix api run dev`, read the error; then fill `api/.env` with the "Local / tests" values (see Interfaces and data). | Manual check of R3. |

### Step 3. The Firestore module — commit `feat(api): add firestore connection through the admin sdk`

| Sub | Who | File | What it must do | Concept learned |
| --- | --- | --- | --- | --- |
| 3a | agent | `api/package.json` | `npm install firebase-admin --prefix api` (14.x, Node ≥ 22). | What the Admin SDK is: a server library with full access that ignores security rules — so it must never run in the browser, and its key never reaches `web/`. |
| 3b | student | `api/src/firestore.js` | Calls `initializeApp({ projectId })` with `process.env.FIREBASE_PROJECT_ID`, gets `getFirestore(app)`, exports `{ db }`. No credentials and no emulator code: the SDK reads `FIRESTORE_EMULATOR_HOST` / `GOOGLE_APPLICATION_CREDENTIALS` itself (R2). | Node's module cache: `require` runs the file once, so every importer shares the same `db` ("initialized once"); Application Default Credentials. |
| 3c | student | `api/test/firestore.test.js` | Sets `FIRESTORE_EMULATOR_HOST` and `FIREBASE_PROJECT_ID` in `process.env` **before** `require("../src/firestore")`; `before()` fails with a clear message if the emulator does not answer; the test writes a document with a random ID, reads it back, compares, deletes it; `after()` calls `db.terminate()`. | Why the env must be set before the require (3b runs at require time); independent tests (`TEST-6`); open connections keep a test process alive. |
| 3d | student | — | Run the test with the emulators on; while it runs, or with the delete commented out, see the document in the Emulator UI. | Manual check of R2: the data is local. |

Hint for 3c, the Firestore calls: `const ref = db.collection("connectionTest").doc()` (random ID), `await ref.set(data)`, `(await ref.get()).data()`, `await ref.delete()`; compare with `assert.deepEqual`.

Critical part, shape of 3c (the student writes it):

```javascript
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"; // before the require: firestore.js reads it at load
process.env.FIREBASE_PROJECT_ID = "demo-study-buddy";
const { db } = require("../src/firestore");

before(async () => {
  // without the emulator the SDK retries for a long time; fail fast with the fix instead
  await fetch("http://127.0.0.1:8080/").catch(() => {
    throw new Error("Start the emulators: firebase emulators:start --only auth,firestore");
  });
});
after(() => db.terminate());
```

## Interfaces and data

- New module: `api/src/firestore.js` exports `{ db }` (a `Firestore` instance). Nothing uses it yet; storage modules come with later tasks (`DATA-3`).
- `readConfig(env)` still returns `{ port, corsOrigin }`; it now also throws on R3's missing variables.
- Configuration: `FIREBASE_PROJECT_ID` (required), `FIRESTORE_EMULATOR_HOST` or `GOOGLE_APPLICATION_CREDENTIALS` (at least one). Values in `api/.env` per mode:

| Variable | Local / tests | Real project |
| --- | --- | --- |
| `FIREBASE_PROJECT_ID` | `demo-study-buddy` | the real project ID |
| `FIRESTORE_EMULATOR_HOST` | `127.0.0.1:8080` | empty |
| `GOOGLE_APPLICATION_CREDENTIALS` | empty | path to the key file, outside the repository |

  When `FIRESTORE_EMULATOR_HOST` is set, the SDK uses the emulator whatever else is set; switching to a real project means emptying it (R2, `DATA-4`). Tests never read `api/.env` (Context), so they always use the emulator.
- New runtime dependency: `firebase-admin` ^14 (`api/`). No data model change; the test collection `connectionTest` exists only in the emulator, emptied by the test.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `api/test/firestore-rules.test.js` | unauthenticated REST read of a document returns 403 | R5 | new |
| T2 | `api/test/firestore-rules.test.js` | unauthenticated REST write returns 403 | R5 | new |
| T3 | `api/test/config.test.js` | without `FIREBASE_PROJECT_ID` throws naming it | R3 | new |
| T4 | `api/test/config.test.js` | with neither connection variable throws naming both | R3 | new |
| T5 | `api/test/firestore.test.js` | a document written through `db` reads back equal, in the emulator | R1, R2 | new |
| — | `api/test/config.test.js`, `api/test/app.test.js` | existing tests; the two `readConfig` tests spread `validEnv` (2c) | R3 changed their input | existing |

Commands: `npm --prefix api test` and `npm --prefix api run lint` (emulators running, from `AGENTS.md`); the app is unchanged, its tests need not run again. Checks without a test:

- R4: `firebase emulators:start --only auth,firestore` starts both emulators and the UI on port 4000.
- R3: `npm --prefix api run dev` with a variable missing exits with a message naming it.
- R2: the T5 document is visible in the Emulator UI, not in any real project.
- R6: `git ls-files | grep -E '\.env$|key\.json'` prints nothing; `api/.env.example` has the three names.

## Placeholders and tech debt

None.

## Size

- Production code: about 50 changed lines in 7 files (`.firebaserc`, `firebase.json`, `firestore.rules`, `.env.example`, `config.js`, `firestore.js`, `package.json`); new runtime dependencies: `firebase-admin`
- Increment budget: fits

## Risks

- JDK 21 missing: the emulators do not start, so T1, T2, T5 cannot run. Mitigation: install it in 1c, before writing the rules and any test.
- `AGENTS.md` emulators command includes `storage`, which is not configured: use `--only auth,firestore` in task-development and task-testing.
- `npm test` now needs the emulators running; without them T1, T2 and T5 fail with the message from 3c. Recorded in `README.md` by task-doc-updates, together with "Java 21" and the `--only auth,firestore` command in `AGENTS.md` (scope).
- `firestore.js` reads `process.env` at require time: a module that requires it before `readConfig` runs would still start; today only tests require it, and `server.js` checks first.

## Changes since the previous version

- C1: table of `api/.env` values per mode and the "emulator wins" rule in Interfaces and data; 2a's comments say the same; 2d points to the table.
- C2: JDK install and first emulator start moved to 1c, right after 1b, with the WSL install hint; rules became 1d and the rules test 1e.
- C3: Context corrected; 2c gives the `validEnv` hint and says which existing inputs change and why; the `CORS_ORIGIN` check stays first.
- C4: hint with the Firestore calls for 3c.
- Suggestions: `projectId` dropped from `readConfig`'s return; 1e says no document needs to exist; Context and Risks note `--only auth,firestore`; 1c notes why the Auth emulator starts.
