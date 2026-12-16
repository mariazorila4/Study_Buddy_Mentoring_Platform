---
task: subjects-read
artifact: review
round: 1
plan_version: 2
reviewed_commit: 7e51bf0    # HEAD when the review started
verdict: approved   # approved | changes-requested
---

# Code review: subjects-read, round 1

## Reviewed

- `git diff main...7e51bf0`: 19 files, +774 / -1 lines (production code: 10 files, +185 / -1)
- build: succeeds; test: api 20 passed, web 10 passed, 0 failed (emulators running); lint: no problems, and `--fix` changed no file

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `b0e8d7c` | 1. API | conforms; the `getSubject` → `getSubjectById` rename and the changed T3/T5 inputs are justified; `year` validation covers `?year=`, arrays and non-numbers; R5 holds (`db.` only in `storage/`); see F1, F4 |
| 2 | `6e446ef` | 2. Store and components | conforms; `err.message` works for both the client's `{ status, message }` and `Error`; `stats?.… ?? 0` covered by T8 |
| 3 | `7e51bf0` | 3. Subjects view | conforms; `v-if` chain contiguous, four states present, numeric toggle values; see F2 |

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| F1 | minor | `api/test/subjects.test.js:67-74` | T2 passes when the API returns `[]`: it checks that every item has year 1 and that `-4` is absent, but not that the year-1 test subjects are present. A filter that drops everything would pass. | TEST-5 | Also assert that `ids` includes `test-subjects-1`, `-2` and `-3`. |
| F2 | minor | `web/src/views/SubjectsView.vue:11` | Two quick year clicks start two requests; the last answer to arrive wins, so the list can show a year other than the selected one (noted in `dev-log.md`). Unlikely with ~30 subjects on a local API. | VUE-4 | Accepted as debt: record it in `docs/KNOWN_ISSUES.md`; fix in the store (ignore a response that is not for the latest request) when questions-read copies the pattern. |
| F3 | nit | `api/src/routes/subjects.js`, `api/src/storage/subjects.js`, `api/src/controllers/subjects.js`, `api/test/subjects.test.js`, `web/src/components/*.vue`, `web/src/stores/*` | Mixed style in the new files: single and double quotes, missing spaces around `=` and `{}`, 2- and 4-space indentation, no final newline. ESLint does not flag it, but it is the pattern the next tasks copy. | JS-10 | Match the style of the existing files (`app.js`, `HomeView.vue`): 2 spaces, the file's quote style, spaces around operators, final newline. |
| F4 | nit | `api/src/controllers/subjects.js:25` | `else` after `return`, and `res.status(200).json(...)` where `listSubjects` uses `res.json(...)`. | — | Drop the `else`; end with `res.json(subject)`. |

## Previous findings

None: first round.

## Tech debt

- Every placeholder has a `TODO(<id>)` and a row in `tech-debt.md`: yes (none planned, none found in the diff)
- Accepted as debt in this review: F1, F2, F3, F4 (minor and nits; F1 and F4 are one-line fixes worth making before the pattern is copied)

## Decision

approved: no blocker or major finding. Continue with task-testing.
