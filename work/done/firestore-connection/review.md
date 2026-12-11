---
task: firestore-connection
artifact: review
round: 1
plan_version: 2
reviewed_commit: 5a96fd7    # HEAD when the review started
verdict: approved   # approved | changes-requested
---

# Code review: firestore-connection, round 1

## Reviewed

- `git diff main...5a96fd7`: 17 files, +1918 / -10 lines (production code: about 50 lines in 8 files, plus `package-lock.json` and task files)
- build: none (API only); test: 15 passed, 0 failed (emulators running); lint: no problems
- R6: `git ls-files | grep -E '\.env$|key\.json'` prints nothing; `api/.env.example` has the three names without values

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `69211b5` | 1. Emulators and deny-all rules | conforms; rules deny every client read and write (`SEC-5`); see F2 |
| 2 | `a946947` | 2. Startup check for the Firestore variables | conforms; `validEnv` per hint 2c, existing tests changed only because R3 changed their input (`TEST-8`); see F3 |
| 3 | `5a96fd7` | 3. The Firestore module | conforms to R1, R2, `DATA-4`: no credential or emulator code, the SDK picks them up; T5 deletes before asserting, `after` terminates `db`; see F1, F4 |
| — | `8737064` | not in the plan | `docs: commit task files in groups` changes `AGENTS.md` on the task branch; workflow change by the user, not task code; see F5 |

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| F1 | minor | `api/src/firestore.js:1-10` | Style differs from every other API file: single quotes, no spaces around `=` and inside `{ }`, 4-space indent, no `;` after `initializeApp({...})` (line 6, works only through automatic semicolon insertion), no newline at end of file. ESLint passes only because the config has no style rules. Matters: the student must be able to read and explain every line, and mixed styles in a 10-line file make diffs and reviews noisier. | `JS-10`, `AGENTS.md` project rule 4 | Rewrite in the style of `config.js`: double quotes, 2 spaces, `const app = initializeApp({ projectId: ... });`, final newline. |
| F2 | nit | `firestore.rules:1-8` | Same spacing issues: `rules_version='2';`, `{` glued to the name, no newline at end of file. Logic is correct. | — | `rules_version = '2';`, a space before each `{`, final newline. |
| F3 | nit | `api/src/config.js:15` | Line with trailing spaces after the last check (noted in the dev-log). | — | Remove the spaces. |
| F4 | nit | `work/firestore-connection/dev-log.md`, increment 3 | "Commit:" has the message but no hash (the dev-log is part of that commit, so the hash was unknown when it was written). | — | Fill in `5a96fd7` in the next dev-log change, if any. |
| F5 | nit | `AGENTS.md` (`8737064`) | A workflow change outside the scope sits on the task branch, so it will reach `main` with this pull request. | `GIT-1` | Mention it in `pr.md` (task-gitops). |

## Previous findings

None (round 1).

## Tech debt

- Every placeholder has a `TODO(<id>)` and a row in `tech-debt.md`: yes (none needed)
- Accepted as debt in this review: none; F1–F3 are formatting only (no behavior change) and can be fixed in one `refactor(api): format firestore module and rules` commit before task-gitops, with a line in `dev-log.md`; F4–F5 are for the later phases.

## Decision

approved: no blocker or major finding; continue with task-testing.
