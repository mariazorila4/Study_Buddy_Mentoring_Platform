---
task: firestore-connection
artifact: pr
branch: firestore-connection
base: main
updated_commit: none     # HEAD after updating the branch from the base branch, if it was updated
pr: not created          # the pull request's address, once created
---

# feat(api): add firestore connection through the admin sdk

## Summary

The API gets one Firestore connection through the Admin SDK (`api/src/firestore.js`, exports `db`). Locally and in tests it uses the Firestore emulator (project `demo-study-buddy`), never a real project; the API refuses to start without the Firestore settings. `firestore.rules` deny every client read and write, so the browser cannot reach Firestore (decision D2).

## Changes

- Firebase emulators: `.firebaserc` (default project `demo-study-buddy`), `firebase.json` (Auth 9099, Firestore 8080, Emulator UI 4000, rules file, `singleProjectMode`)
- `firestore.rules`: one recursive match with `allow read, write: if false`
- `api/src/config.js`: `readConfig` throws when `FIREBASE_PROJECT_ID` is empty, or when both `FIRESTORE_EMULATOR_HOST` and `GOOGLE_APPLICATION_CREDENTIALS` are empty; the message names the variable(s)
- `api/.env.example`: the three new names, without values
- `api/src/firestore.js`: `initializeApp({ projectId })` once, `getFirestore(app)`, exports `{ db }`; no credential or emulator code, the SDK reads the environment variables itself
- `api/package.json`, `api/package-lock.json`: runtime dependency `firebase-admin` ^14.6.0
- Tests: `api/test/firestore-rules.test.js` (unauthenticated REST read and write get 403), `api/test/config.test.js` (the two startup checks; existing tests use a shared `validEnv`), `api/test/firestore.test.js` (write, read back, delete a document through `db` in the emulator)
- Outside the task: `AGENTS.md` (commit `8737064`) now commits task files in groups; a workflow change made on this branch, it reaches `main` with this pull request

## Who wrote what

This task used guided development: the student wrote the code to learn it, the agent explained each step, did the configuration, and reviewed the student's code without writing the solution.

| Written by | Files |
| --- | --- |
| Student (production code) | `firestore.rules`, `api/src/config.js` (startup checks), `api/src/firestore.js` |
| Student (tests) | `api/test/firestore-rules.test.js` (T1), `api/test/config.test.js` (`validEnv`, T3, T4, updated existing tests), `api/test/firestore.test.js` (environment setup, `before`, `after`) |
| Agent (configuration) | `.firebaserc`, `firebase.json`, `api/.env.example`, `firebase-admin` installed with `npm install` (`api/package.json`, `api/package-lock.json`) |
| Agent (tests, at the student's request) | T2 in `api/test/firestore-rules.test.js`, the T5 test body in `api/test/firestore.test.js` |
| Student (setup on the machine) | JDK 21 installed, emulators started, manual checks in the Emulator UI and with an incomplete `api/.env` |

## How to test

```bash
npm ci --prefix api && npm ci --prefix web
firebase emulators:start --only auth,firestore   # separate terminal, needs JDK 21+
npm --prefix api test && npm --prefix web run test:unit -- --run
npm --prefix api run lint && npm --prefix web run lint
```

Manual checks:

- Start the API without `FIREBASE_PROJECT_ID`, then with neither `FIRESTORE_EMULATOR_HOST` nor `GOOGLE_APPLICATION_CREDENTIALS`: it exits with a message that names the missing variable(s). With a valid `api/.env`, `GET /api/health` returns 200.
- Unauthenticated REST GET, LIST, POST, PATCH and DELETE on `http://127.0.0.1:8080/v1/projects/demo-study-buddy/databases/(default)/documents/questions` all return 403.
- Comment out `ref.delete()` in `api/test/firestore.test.js` and run it: the document appears in the Emulator UI (http://127.0.0.1:4000), so the data stays local.
- `git ls-files | grep -E '\.env$|key\.json|serviceAccount'` prints nothing.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 2 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass (api 15/15, web 5/5, 8 exploratory checks) |

## Tech debt

- None

## Follow-ups

- materials-upload: add the Storage emulator and `storage.rules`, and restore `storage` in the `emulators` command
- Formatting of `api/src/firestore.js`, `firestore.rules` and `api/src/config.js:15` (review findings F1–F3, no behavior change): one `refactor(api)` commit in a later task
- `npm ci --prefix api` warns that the postinstall scripts of `@firebase/util` and `protobufjs` did not run; the SDK works without them (known issue)
