# AGENTS.md

Instructions for the coding agent working in this repository, Claude Code. Its skills directory `.claude/skills` is a symbolic link to `.agents/skills`.

## Project

Study Buddy: a mentoring platform for undergraduate students of one faculty. Students in years I–III ask questions and study from materials; mentors (students in later years and master's students) answer and upload materials. A single-page app in Vue 3 (`web/`), a REST API in Node.js and Express 5 (`api/`) and Cloud Firestore, with Firebase Authentication. Read `README.md` and `docs/ARCHITECTURE.md` first.

In the app, a question is a student's question; in the workflow below, a task is a change to this repository.

All code, comments, documents and commit messages are in English.

## Repository layout

| Path | Content |
| --- | --- |
| `api/` | Express API: `src/` (app, routes, controllers, services, storage), `test/`, `scripts/seed.js` |
| `web/` | Vue 3 app created with create-vue: Vue Router, Pinia, Vitest, ESLint, Vuetify |
| `firebase.json`, `firestore.rules`, `storage.rules` | Firebase configuration and security rules |
| `docs/` | project documents and coding standards |
| `work/` | task files: `work/<slug>/` while open, `work/done/<slug>/` when finished |

## Commands

The workflow skills use these commands by name. Run install first in a new checkout and whenever the dependencies change. Roadmap item 1 creates `api/package.json` and item 2 creates `web/package.json`; until then, the commands for the missing part are skipped.

| Name | Command | Notes |
| --- | --- | --- |
| install | `npm ci --prefix api && npm ci --prefix web` | installs the versions in each `package-lock.json` |
| build | `npm --prefix web run build` | builds the Vue app; the API has no build step |
| test | `npm --prefix api test && npm --prefix web run test:unit -- --run` | `node:test` for the API, Vitest for the app; both exit when done |
| lint | `npm --prefix api run lint && npm --prefix web run lint` | ESLint; must report nothing |
| emulators | `firebase emulators:start --only auth,firestore` | local Auth and Firestore (needs Java 21+), used by `dev` and by the API tests; materials-upload adds `storage` |
| seed | `npm --prefix api run seed` | fills the emulator (or the configured project) with fake data |
| start | `npm --prefix api run dev` and `npm --prefix web run dev` | two terminals, with the emulators running; the app proxies `/api` to the API |

Configuration comes from environment variables: `api/.env` (port, Firebase project, `GOOGLE_APPLICATION_CREDENTIALS`, emulator hosts) and `web/.env` (the public Firebase web config, `VITE_*`). Each folder has a `.env.example` with every name and no values. Never commit `.env`, the service account key, `node_modules` or emulator data.

## Git

- Base branch: `main`. The skills call it `<base>`.
- Code commits follow `docs/standards/`. Task files are committed as `docs(<slug>): …`.
- `.agents/` is ignored by git on purpose; `AGENTS.md`, `docs/` and `work/` are committed.

## The user commits and pushes

This rule overrides every skill. The agent never runs `git commit`, `git push`, `git rebase`, `git merge`, `git reset`, `gh pr create` or `gh pr merge`. It may create and switch branches (`git switch`, `git switch -c`), stage nothing, and run read-only commands (`git status`, `git diff`, `git log`, `git show`, `git rev-parse`, `git fetch`).

Wherever a skill says to commit, push, rebase, merge or open a pull request, the agent stops and shows the user, in one code block, the exact commands to run, for example:

```
git add work/<slug>/scope.md
git commit -m "docs(<slug>): scope"
```

The message follows `docs/standards/git.md` and has no `Co-Authored-By` or other trailer. Then the agent waits until the user says it is done, checks with `git log -1 --oneline` and `git status` that the commit exists and the tree is clean, and goes on. A commit hash that a skill records (in `dev-log.md`, `review.md`, `test-report.md`) is read with `git rev-parse --short HEAD` after the user's commit.

In task-gitops, the agent writes `pr.md` and gives the user the commands to bring the branch up to date, push it and open the pull request (`gh pr create … --body-file`, or the GitHub page). In task-doc-updates, it gives the commands for the last commit and push. The user merges the pull request.

### Grouped commits

This rule also overrides every skill. To keep the number of commits low, task files are committed in groups, not one per phase:

| Group | Committed at the end of | Files | Message |
| --- | --- | --- | --- |
| 1 | task-plan-critique, verdict `approved` | `scope.md`, `plan.md`, `critique.md` | `docs(<slug>): scope, plan and critique` |
| 2 | task-development, last plan step | the step's code with `dev-log.md` and `tech-debt.md` | the step's message |
| 3 | task-gitops, before the push | `review.md`, `test-report.md`, `pr.md` | `docs(<slug>): review, test report and pull request description` |
| 4 | task-doc-updates | project documents, `docs-update.md`, the move to `work/done/` | as in the skill |

- Phases that end without a commit leave their file uncommitted for the next phase; the agent says so instead of giving commit commands.
- task-development still commits once per plan step, because the code review reads the steps one by one; the plan keeps the steps few (two or three for a small task).
- A precondition "clean working tree" ignores uncommitted files of the current task in `work/<slug>/`.
- When a review asks for changes or a test fails, the agent gives the commands to commit `review.md` or `test-report.md` before task-development starts again, so each round stays in the history.

## Project documents

| Document | Content | Written by |
| --- | --- | --- |
| `README.md` | what the software does, how to install, run and test it | task-doc-updates |
| `docs/ARCHITECTURE.md` | components, data model, decisions | task-doc-updates |
| `docs/ROADMAP.md` | planned and finished increments | task-doc-updates |
| `docs/TECH_DEBT.md` | open shortcuts and placeholders | task-doc-updates |
| `docs/KNOWN_ISSUES.md` | known bugs and limitations | task-doc-updates |
| `docs/standards/*.md` | coding standards, with rule IDs | humans only |

## Workflow

Every change is a task. task-scoping chooses its slug (kebab-case, for example `questions-read`) and creates a branch with the same name and the directory `work/<slug>/`. When the task is finished, task-doc-updates moves the directory to `work/done/<slug>/`.

A task goes through eight phases. Each phase is a skill in `.agents/skills/` (seen by Claude Code through `.claude/skills`) and runs in a new agent session: start each phase with `/clear` or a new conversation.

| # | Skill | Reads | Writes | Continue when |
| --- | --- | --- | --- | --- |
| 1 | task-scoping | the user, project documents, the web | `scope.md` | the user confirms the scope |
| 2 | task-planning | `scope.md`, `critique.md`, documents, code | `plan.md` | always |
| 3 | task-plan-critique | `plan.md`, `scope.md`, documents, code | `critique.md` | verdict `approved` |
| 4 | task-development | approved `plan.md`, findings | code, tests, `dev-log.md`, `tech-debt.md` | tests pass |
| 5 | task-code-review | diff, `plan.md`, `dev-log.md`, `tech-debt.md` | `review.md` | verdict `approved` |
| 6 | task-testing | `scope.md`, `plan.md`, the running software | `test-report.md` | verdict `pass` |
| 7 | task-gitops | all task files, git | `pr.md`, pushed branch, pull request | branch pushed |
| 8 | task-doc-updates | all task files, project documents | project documents, `docs-update.md`; moves the task to `work/done/` | the user merges |

Loops: critique `changes-requested` goes back to task-planning; review `changes-requested` or test `fail` goes back to task-development, then to task-code-review again.

## Rules for every phase

1. One phase per session. Read this file, then the skill, then only the inputs the skill lists.
2. After task-scoping, every phase works on the task of the current branch: the slug is the branch name and the task files are in `work/<slug>/`. On `<base>`, or when that directory does not exist, stop and ask the user to switch to the task's branch. If only `work/done/<slug>/` exists, the task is closed: to change it, move the directory back (`git mv work/done/<slug> work/<slug>`), commit, and run the phase the change needs, usually task-development.
3. Write task files from the skill's template, in `assets/`. Keep the frontmatter; never edit a file that belongs to another phase.
4. Check the preconditions first. If one fails, stop and say what is missing.
5. When information is missing, ask the user; do not invent requirements.
6. Your phase's output is committed on the task branch by the user, adding each file explicitly (`git add <file>`), in the groups of "Grouped commits": when your phase closes a group, give the commands and wait ("The user commits and pushes"); otherwise leave the file uncommitted and say so. Pushes happen only in task-gitops and task-doc-updates, also by the user.
7. Keep task files short and precise: tables instead of prose, no text copied from other files (except in `pr.md`, which must stand alone). `scope.md` fits on about one page; `plan.md` stays under about 200 lines.
8. Check in proportion to the change: do not rerun a passing check without a change in between; no mutation testing and no prototypes of the planned code.
9. End with the next step, in the form `Next: <skill>`.

## Project rules that every plan and review checks

1. The browser never writes to Firestore. Every create, update and delete goes through the API, which uses the Admin SDK (`docs/ARCHITECTURE.md`, D2). The service account key never reaches `web/`.
2. Data is modeled for the app's reads, not in SQL style: related data the screen shows is copied into the document (`DATA-1`).
3. Every route that changes data requires authentication; the API validates every field even when the app already did (`API-5`, `SEC-9`).
4. The student must be able to explain every line: prefer plain, readable code over clever abstractions, and no dependency that the task does not need.

## Increment budget

A task is one logical increment: testable on its own, and every existing test still passes.

- At most about 300 changed lines of production code and 10 files; tests, documents and generated files such as lock files do not count.
- At most one new runtime dependency per part (`api/` or `web/`); development tools, such as a linter, do not count.
- Tests are essential, not exhaustive: one test for the success path of each requirement, plus one for each error case that protects security or data. A requirement usually needs one to three tests.

Larger work is split. A part that is not implemented yet is replaced by an explicit placeholder (a stub, a fake adapter, seeded dummy data, a monkey patch in tests), marked in code with `TODO(TD-<slug>-<n>)` and recorded in `work/<slug>/tech-debt.md`.
