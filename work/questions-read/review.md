---
task: questions-read
artifact: review
round: 1
plan_version: 1
reviewed_commit: 61e05bf    # HEAD when the review started
verdict: approved   # approved | changes-requested
---

# Code review: questions-read, round 1

## Reviewed

- `git diff main...61e05bf`: 33 files, +1478 / -211 lines (production code about 340 changed lines, step 1 formatting included, as the critique estimated)
- build: succeeds; test: api 26 passed, web 17 passed, 0 failed; lint: no problems
- Extra focus asked by the user: simplicity and readability

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `763f8c7` | 1. Pay the subjects debt | conforms: `git show -w` shows only F4 (`res.json(subject)`, no `else`) and F1 (T2 requires the year-1 subjects); `SubjectsView.vue` missed, see F1 |
| 2 | `6a69a80` | 2. Questions API and indexes | conforms: fields named one by one (`toQuestionSummary`, `toAnswer`), `author` dropped for anonymous (`SEC-10`), `hidden` answers dropped, 400 on array or empty `subject` and unknown `status` (`API-5`); the three indexes match the three filtered queries (`DATA-7`); only `storage/` uses `db` (M2) |
| 3 | `b28f02b` | 3. Questions store, card and list | conforms: the `lastRequestId` guard in all three branches of both stores (R7, F2); `encodeURIComponent` on the id; T10's own memory router is justified; see F3 |
| 4 | `61e05bf` | 4. Views, routes and drawer | conforms: loading, error with "Reîncearcă", empty states; filters in `v-col cols="12" sm="6"` (`VUE-8`); components get data only through props (`VUE-2`); see F3, F5 |

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| F1 | minor | `web/src/views/SubjectsView.vue:30`, `:40` | TD-subjects-read-F3 covers all new files of subjects-read, but the plan's file list left out `SubjectsView.vue`: `{{store.error}}` and `:subjects="store.subjects"/>` are still unformatted | `JS-10`, TD-subjects-read-F3 | accepted as debt: task-doc-updates closes F3 only for the files formatted here and keeps a row for `SubjectsView.vue` (or the next task touching it formats the two spots) |
| F2 | nit | `api/src/storage/questions.js:5` | the comment is 101 columns; the limit used in step 1 is 100 (`web/.editorconfig`) | `JS-10` | accepted as debt: shorten the comment when the file is next changed |
| F3 | nit | `web/src/views/QuestionDetailView.vue:13`, `:37-38` | readability: the card names the same ideas `isAnswered` and `date` (computed), the view repeats `store.question.status === 'answered'` twice and uses `formatDate`; one name per idea reads better | `JS-1` | accepted as debt: a `computed` `isAnswered` in the view, like the card |
| F4 | nit | `web/src/stores/__tests__/subjects.spec.js:40` | readability: the same stale-response test is written with `deferred()` in `questions.spec.js` and with inline `let resolveFirst` here | — | accepted as debt: use one style when either file is next changed |
| F5 | nit | `web/src/components/QuestionCard.vue:21`, `QuestionDetailView.vue:54` | "1 răspunsuri", "1 voturi": the Romanian plural is fixed (same as `SubjectCard.vue`) | — | accepted as debt: task-doc-updates records it in `KNOWN_ISSUES.md` |

Checked without a finding:

- Simplicity: the code copies the subjects pattern; no shared helper, no new dependency, no abstraction a student cannot explain; `sortAnswers` and the guards are short and commented with the why (`JS-5`).
- `listAnswers` runs after `getQuestionById` instead of `Promise.all` (`JS-7`): it needs `acceptedAnswerId`; the sequential form is the simpler one, justified in `dev-log.md`.
- `id` read once in `QuestionDetailView.vue:7`: no screen goes from one question straight to another, so the component is never reused with a new id; to record as a limitation in task-doc-updates.
- Tests check the requirements: T4 uses an accepted answer with 0 votes, so it proves accepted-first; T6 checks `"author" in body`, not only a value.

## Previous findings

None (round 1).

## Tech debt

- Every placeholder has a `TODO(<id>)` and a row in `tech-debt.md`: yes (no placeholders; `tech-debt.md` has no rows)
- Accepted as debt in this review: F1, F2, F3, F4, F5

## Decision

Approved: no blocker or major finding. Continue with task-testing. Outside this diff: `api/src/firestore.js` (task firestore-connection) has the same mixed style as F3.
