---
task: firestore-connection
artifact: critique
round: 2
plan_version: 2
verdict: approved   # approved | changes-requested
---

# Plan critique: firestore-connection, round 2

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | R1–R2 by T5 and 3d, R3 by T3–T4 and 2d, R4 by 1b–1c, R5 by T1–T2, R6 by the `git ls-files` check and 2a |
| One logical increment; existing behavior keeps working | pass | no route uses `db`; both existing `readConfig` tests change only because R3 changes the input (`TEST-8`), and 2c says so |
| Within the increment budget (files, lines, dependencies) | pass | own estimate: about 50 production lines in 7 files; one runtime dependency (`firebase-admin`) |
| Testable: essential tests mapped to requirements, commands given | pass | T1–T5, one per behavior (`TEST-5`); commands from `AGENTS.md` with `--only auth,firestore` |
| Concise: under about 200 lines, snippets only for critical parts | pass | 159 lines; snippets only for `firebase.json` and the shape of 3c, plus one-line hints |
| Follows `docs/standards/` (rule IDs) | pass | `DATA-4`, `SEC-6`, `TEST-3`, `TEST-5`, `TEST-6`, `TEST-8`, `GIT-3`, `GIT-4` |
| Consistent with `docs/ARCHITECTURE.md` | pass | D2: `web/` untouched, deny-all rules, Admin SDK only in `api/` |
| No over-engineering | pass | `projectId` dropped from `readConfig`'s return; no own emulator switch |
| Placeholders recorded, with what removes them | pass | none needed |
| Snippets correct and secure | pass | `firebase.json` keys valid; 3c sets env before `require`; `node --test` runs each file in its own process; `fetch` is in `globals.node` for ESLint |
| Risks identified | pass | JDK, `--only auth,firestore`, emulators needed by `npm test`, require-time env read |

## Previous required changes

| ID | Resolved | Where |
| --- | --- | --- |
| C1 | yes | "Interfaces and data" table per mode, "emulator wins" rule; 2a comments; 2d |
| C2 | yes | JDK install and first emulator start in 1c, right after 1b, with the WSL hint |
| C3 | yes | Context matches `api/test/config.test.js`; 2c gives `validEnv`, keeps the `CORS_ORIGIN` check first |
| C4 | yes | hint with `collection().doc()`, `set`, `get().data()`, `delete`, `assert.deepEqual` |

## Required changes

None.

## Suggestions

- 1c: if the Firestore emulator refuses to start with an empty `firestore.rules`, write 1d's rules first, then start it; one line in the dev-log is enough.
- 1e: T1–T2 have no fail-fast `before()` like 3c; the `ECONNREFUSED` error is clear enough, but the same check could be copied if the student wants one message.
- 2d and the R3 manual check: `TEST-9` asks for repeatable manual checks; task-doc-updates can put the command in `README.md`.

## Decision

approved: development can start.
