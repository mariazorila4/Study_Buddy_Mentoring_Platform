---
task: firestore-connection
artifact: dev-log
plan_version: 2
round: 1                 # +1 for each fix round after a review or a test report
status: done             # in-progress | done
---

# Development log: firestore-connection

One entry per increment, in commit order: a plan step, or a fix in a fix round. The code review reads the increments one by one, so each entry says what the reviewer needs to know about its commit.

## Increment 1: plan step "1. Emulators and deny-all rules"

- Commit: `69211b5` chore: add firebase emulators and deny-all firestore rules
- Changes: `.firebaserc`: default project `demo-study-buddy`; `firebase.json`: rules file, auth 9099, firestore 8080, UI 4000, `singleProjectMode`; `firestore.rules`: one recursive `match /{document=**}` with `allow read, write: if false`; `api/test/firestore-rules.test.js`: T1, T2
- Decisions: test documents `anything/doc1` and collection `anything` do not exist; rules are checked before the lookup
- Tests: T1 unauthenticated REST GET of a document returns 403; T2 unauthenticated REST POST to a collection returns 403
- Review focus: `firestore.rules` must allow nothing for any client (a first draft had `request.auth != null`, corrected to `if false`)
- Deviation from the plan: T2 written by the agent, not the student, per the user's rule for this task (student writes the first test of a step, agent the rest); impact none

## Increment 2: plan step "2. Startup check for the Firestore variables"

- Commit: `a946947` feat(api): require firestore settings at startup
- Changes: `api/.env.example`: `FIREBASE_PROJECT_ID`, `FIRESTORE_EMULATOR_HOST`, `GOOGLE_APPLICATION_CREDENTIALS`, no values, one comment each; `api/src/config.js`: two checks after `CORS_ORIGIN`, return value unchanged; `api/test/config.test.js`: `validEnv`, existing inputs spread it, T3, T4
- Decisions: one message names both connection variables; T4 matches them in order with one regex
- Tests: T3 empty `FIREBASE_PROJECT_ID` throws naming it; T4 neither connection variable throws naming both; the two existing tests now spread `validEnv` (`TEST-8`, input changed by R3)
- Review focus: `config.js` line after the last check has trailing spaces (lint passes, cosmetic)
- Deviation from the plan: none

## Increment 3: plan step "3. The Firestore module"

- Commit: `feat(api): add firestore connection through the admin sdk` (this commit also adds `dev-log.md` and `tech-debt.md`, grouped commits in `AGENTS.md`)
- Changes: `api/package.json`, `api/package-lock.json`: `firebase-admin` ^14.6.0; `api/src/firestore.js`: one `initializeApp({ projectId })` from `FIREBASE_PROJECT_ID`, `getFirestore(app)`, exports `{ db }`; `api/test/firestore.test.js`: T5
- Decisions: no credentials or emulator code in `firestore.js`, the SDK reads `FIRESTORE_EMULATOR_HOST` / `GOOGLE_APPLICATION_CREDENTIALS` (R2); the T5 document is deleted before the assertion, so a failed comparison leaves no data behind
- Tests: T5 writes a document with a random ID in `connectionTest`, reads it back, deletes it, compares with `deepEqual`; `before` fails fast with the start command if the emulator does not answer; `after` calls `db.terminate()`
- Review focus: `firestore.js` written by the student; single quotes, no spaces around `=` and 4-space indent differ from the other API files (lint passes); `npm install` warned that the postinstall scripts of `@firebase/util` and `protobufjs` did not run, the SDK loads and T5 passes without them
- Deviation from the plan: T5 written by the agent at the user's request (the student wrote the env setup, `before` and `after`); impact none

## Commands

| Command | Result |
| --- | --- |
| test: `npm --prefix api test` (emulators running) | 15 pass, 0 fail |
| lint: `npm --prefix api run lint` | no problems |

## Notes for testing

- Emulators: `firebase emulators:start --only auth,firestore` (needs JDK 21+); `npm --prefix api test` needs them running (T1, T2, T5).
- R6: `git ls-files | grep -E '\.env$|key\.json'` prints nothing.
- R2: comment out `ref.delete()` in T5 to see the document in the Emulator UI (port 4000).
