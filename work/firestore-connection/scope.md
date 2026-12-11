---
task: firestore-connection
artifact: scope
version: 1
status: confirmed        # draft | confirmed (only after the user confirms)
branch: firestore-connection
roadmap_item: firestore-connection
---

# Scope: Firestore connection

## Goal

The API has one Firestore connection through the Admin SDK. In local development and in tests it uses the Firestore emulator, never a real project. The browser cannot read or write Firestore.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | `api/src/firestore.js` initializes the Admin SDK once, with the project ID from `api/.env`, and exports `db` | Given the emulator is running, when a test writes a document through `db` and reads it back, then it gets the same data. |
| R2 | The emulator is selected only by `FIRESTORE_EMULATOR_HOST`; the real project only by `GOOGLE_APPLICATION_CREDENTIALS` | Given `FIRESTORE_EMULATOR_HOST` is set, when R1's test runs, then the document appears in the emulator (Emulator UI) and no real project is contacted. |
| R3 | The API refuses to start without a project ID, or with neither `FIRESTORE_EMULATOR_HOST` nor `GOOGLE_APPLICATION_CREDENTIALS` | Given `api/.env` lacks them, when `npm --prefix api run dev` starts, then it exits with an error that names the missing variable. |
| R4 | `firebase.json` configures the Auth and Firestore emulators, the Emulator UI and `firestore.rules`; `.firebaserc` sets the project `demo-study-buddy` | Given JDK 21+, when `firebase emulators:start --only auth,firestore` runs, then both emulators and the UI start. |
| R5 | `firestore.rules` deny every read and write from clients | Given the emulator is running, when a test sends an unauthenticated `fetch` to the emulator's REST API to read or write a document, then the response is 403. |
| R6 | `api/.env.example` lists the new variables without values; no key file or `.env` is committed | Given the branch, when `git ls-files` is checked, then it lists no `.env` and no service account key, and `.env.example` has every new name. |

## Out of scope

- Storage: emulator, `storage.rules`, uploads (`materials-upload`)
- Auth in the app, the `authenticate` middleware, `web/.env` (`firebase-auth`)
- A Firestore check in `GET /api/health`
- Data routes, storage modules, the seed script, `firestore.indexes.json`
- A real Firebase project or deployment

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Emulator selected only by `FIRESTORE_EMULATOR_HOST` (the SDK connects by itself) | no code of our own, follows `DATA-4` and the Firebase docs | the API falls back to a real project if the variable is missing, so R3 adds a startup check | chosen |
| Own flag `USE_EMULATOR` with manual connection code | explicit | repeats what the SDK already does | rejected |
| Choice by `NODE_ENV` | familiar | hidden logic; tests could reach a real project | rejected |
| Project ID `demo-study-buddy` | the `demo-` prefix keeps the emulators away from real resources; no account needed | a real project ID is needed later (`deployment`) | chosen |
| Rules checked with `fetch` to the emulator REST API | no dependency | builds the REST URL by hand | chosen |
| `@firebase/rules-unit-testing` | made for rules tests | one more dependency to learn | rejected |

Sources:

- https://firebase.google.com/docs/emulator-suite/connect_firestore
- https://firebase.google.com/docs/emulator-suite/install_and_configure
- https://firebase.google.com/support/release-notes/cli (emulators require Java 21+)
- https://firebase.google.com/docs/admin/setup
- npm: `firebase-admin` 14.6.0, engines `node >=22`

## Constraints and assumptions

- `firebase-admin` is the only new dependency (runtime, `api/`); no new dev dependency.
- Service account keys stay out of the repository; they live only in the file `GOOGLE_APPLICATION_CREDENTIALS` points to, set in `api/.env` (`.gitignore` already covers `.env`, `*.key.json`, `serviceAccountKey.json`) (`SEC-6`, `GIT-4`).
- Firebase CLI 15.38 is installed. JDK 21+ is not, and the user installs it; the README's "Java 11" becomes "Java 21".
- API tests that need Firestore assume the emulators are already running (`AGENTS.md`, `TEST-3`).
- The `emulators` command in `AGENTS.md` becomes `--only auth,firestore` until `materials-upload`.
- **Guided development:** the student writes all production code and tests. In task-development, the agent explains each plan step and what the code must do, then reads the student's code, runs lint and tests, and points out problems without writing the solution.

## Impact

- Code areas touched: `api/src/firestore.js` (new), `api/src/config.js`, `api/package.json`, `api/.env.example`, `api/test/`, `firebase.json`, `.firebaserc`, `firestore.rules` (new)
- Blast radius: low; the existing routes do not use Firestore yet
- Increment budget: fits (about 50 lines of production code, 7 files, 1 dependency)

## Split and placeholders

Not needed.

## Follow-ups

- materials-upload: add the Storage emulator and `storage.rules`, and restore `storage` in the `emulators` command

## Open questions

- None
