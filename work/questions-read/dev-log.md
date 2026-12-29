---
task: questions-read
artifact: dev-log
plan_version: 1
round: 1                 # +1 for each fix round after a review or a test report
status: done             # in-progress | done
---

# Development log: questions-read

One entry per increment, in commit order: a plan step, or a fix in a fix round. The code review reads the increments one by one, so each entry says what the reviewer needs to know about its commit.

## Increment 1: plan step "1. Pay the subjects debt"

- Commit: `763f8c7` refactor(subjects): format files and fix the year filter test
- Changes:
  - `api/src/routes/subjects.js`, `api/src/storage/subjects.js`: format only (double quotes, `;`, 2 spaces, final newline)
  - `api/src/controllers/subjects.js`: format; F4: `getSubjectById` ends with `res.json(subject)` after the 404 `return`, no `else`
  - `api/test/subjects.test.js`: format; the `listen(0)` comment moved above its line (100-column limit); F1 in T2
  - `web/src/stores/subjects.js`, `web/src/components/SubjectCard.vue`, `SubjectList.vue`: format only (single quotes, no `;`, 2 spaces)
  - `web/src/stores/__tests__/subjects.spec.js`, `web/src/components/__tests__/SubjectList.spec.js`, `web/src/views/__tests__/SubjectsView.spec.js`: format only
- Decisions:
  - formatted with a one-off `npx prettier@3 --print-width 100` (100 from `web/.editorconfig`), `--single-quote --no-semi` in `web/`; prettier is not added to the project
  - in `SubjectCard.vue` the two counters are written by hand on one line each, instead of prettier's split `{{ … }}`
  - prettier adds trailing commas in multi-line objects and calls (`web/`); kept, ESLint accepts them
- Tests:
  - subjects T2: also requires `test-subjects-1…3` in the year-1 list (F1; `TEST-8`, its requirement changed)
- Review focus:
  - `git diff -w` shows the real changes: only F4 and F1 change behavior or assertions
  - F4: `res.json(subject)` instead of `res.status(200).json(subject)`; 200 is the default
- Deviation from the plan: `SubjectsView.spec.js` was also formatted (one long line wrapped); it is in row 3 of the plan's files (`Subject*.spec.js`)

## Increment 2: plan step "2. Questions API and indexes"

- Commit: `6a69a80` feat(api): add questions read routes
- Changes:
  - `api/src/storage/questions.js`: only file using `db` for questions; `toQuestionSummary` names every field, drops `author` when `anonymous`, `createdAt` as ISO; `listQuestions(subjectId, status)` with optional `where`s, `orderBy("createdAt", "desc")`, `limit(50)`; `getQuestionById` adds `body`, `acceptedAnswerId`, `null` when missing; `listAnswers` reads the subcollection, drops `hidden`, maps with `toAnswer`, sorts with `sortAnswers` (accepted, then votes desc)
  - `api/src/controllers/questions.js`: `subject` must be a non-empty string (an array from a repeated parameter → 400); `status` in `["open", "answered"]` or 400; detail → 404 `{ error: "Question not found" }` or the question with `answers`
  - `api/src/routes/questions.js`: `GET /`, `GET /:id`
  - `api/src/app.js`: `app.use("/api/questions", …)` after subjects
  - `firestore.indexes.json`: three composite indexes on `questions` (`subject.id`+`createdAt`, `status`+`createdAt`, `subject.id`+`status`+`createdAt`)
  - `firebase.json`: `"indexes": "firestore.indexes.json"`
  - `api/test/questions.test.js`: four `test-questions-*` (2100 dates, two subjects, one anonymous) and four answers of `test-questions-1` (one hidden, the accepted one with 0 votes); `after` deletes answers then questions
- Decisions:
  - answers map through a `toAnswer` function, named field by field like the summary, so `hidden` is never sent
  - the accepted test answer has the fewest votes, so T4 proves the accepted-first rule and not only the vote order
- Tests:
  - T1: test questions in order `-4, -3, -2, -1`; `createdAt` is a string; the list has no `body`
  - T2: `?subject=test-subject-a&status=open` returns exactly `[test-questions-1]` (also exercises the three-field query)
  - T3: `?status=closed` → 400 with `error`
  - T4: detail answers are `[accepted, five, one]`; the hidden one is absent; `body` present
  - T5: `/test-questions-missing` → 404 with `error`
  - T6: the anonymous question has no `author` key in the list (`?subject=test-subject-b&status=open`) nor in the detail
- Review focus:
  - privacy (`SEC-10`): `author` dropped by `data.anonymous ? undefined : …`; JSON omits `undefined`
  - `toDate()` throws on a `createdAt` that is not a timestamp → 500 (plan risk)
  - `listAnswers` runs after `getQuestionById`, not in parallel: it needs `acceptedAnswerId`
  - the emulator does not enforce indexes; M1 checks the file against the three filtered queries
- Deviation from the plan: none

## Increment 3: plan step "3. Questions store, card and list"

- Commit: `b28f02b` feat(web): add questions store, card and list
- Changes:
  - `web/src/stores/questions.js`: setup store with `questions`, `question`, `loading`, `error`; `lastRequestId` counter shared by both actions; `fetchQuestions(filters)` builds the query with `URLSearchParams`; `fetchQuestion(id)` clears `question` first and turns a 404 into "Întrebarea nu există"
  - `web/src/stores/subjects.js`: F2: the same `lastRequestId` guard in `fetchSubjects`
  - `web/src/components/QuestionCard.vue`: prop `question`; card links to `/intrebari/:id`; title, subject name, status chip "Rezolvată" / "Deschisă", author or "Anonim", `ro-RO` date, `stats?.answers ?? 0` răspunsuri
  - `web/src/components/QuestionList.vue`: prop `questions`; one `QuestionCard` per `v-col cols="12" md="6"`
  - `web/src/stores/__tests__/questions.spec.js`, `subjects.spec.js`, `web/src/components/__tests__/QuestionList.spec.js`: T7–T10
- Decisions:
  - `fetchQuestion` encodes the id with `encodeURIComponent`, so an id from the URL cannot change the API path
  - one counter for both actions: opening a question cancels the effect of a pending list request, since they share `loading` and `error`
  - the card title has `text-wrap`, so long titles wrap at 360 px instead of being cut
- Tests:
  - T7: `fetchQuestions({ subject: 's1', status: 'open' })` calls `/questions?subject=s1&status=open`, fills `questions`, `loading` false
  - T8: two calls, the second answers first: `questions` keeps the second's result, `loading` false
  - T9: the same stale-response case for `fetchSubjects(1)` then `fetchSubjects(2)`
  - T10: two questions → two `QuestionCard`s; the first shows the author and "Rezolvată", the anonymous one "Anonim" and "0 răspunsuri"
- Review focus:
  - the three `if (requestId === lastRequestId)` guards: `finally` must not reset `loading` for an outdated request
  - `question.author?.displayName ?? 'Anonim'` relies on the API omitting `author` for anonymous questions
- Deviation from the plan: T10 uses a small memory router with only `/intrebari/:id` instead of the app router, because that route is added in step 4; same check, no warning

## Increment 4: plan step "4. Views, routes and drawer"

- Commit: `feat(web): add questions views with filters` (this commit also adds `dev-log.md` and `tech-debt.md`, grouped commits in `AGENTS.md`)
- Changes:
  - `web/src/views/QuestionsView.vue`: `subject = ref(null)`, `status = ref('')`; `v-select` "Materie" (`clearable`, items from the subjects store) and `v-btn-toggle` `mandatory` Toate / Deschise / Rezolvate, each in a `v-col cols="12" sm="6"`; `load()` on mount and on `watch([subject, status])`; states: spinner, alert with "Reîncearcă" → `load`, "Nu există întrebări", `QuestionList`
  - `web/src/views/QuestionDetailView.vue`: `id` from `useRoute().params.id`; `fetchQuestion(id)` on mount; spinner, alert with "Reîncearcă"; title, subject and status chips, author or "Anonim", date, body; "Răspunsuri (n)", one `v-card` per answer (author · role · votes, "Acceptat" chip), "Nu există răspunsuri"; `.question-body { white-space: pre-line }`
  - `web/src/router/index.js`: routes `/intrebari` (`questions`) and `/intrebari/:id` (`question`)
  - `web/src/App.vue`: drawer item "Întrebări", `mdi-forum`
  - `web/src/views/__tests__/QuestionsView.spec.js`, `QuestionDetailView.spec.js`: T11, T12
- Decisions:
  - the role is shown as stored (`mentor`); a Romanian label waits for the roles of the auth task
  - the detail view uses a plain `<template v-else-if="store.question">`, so nothing renders before the first answer
- Tests:
  - T11: first load calls `/questions`; click "Rezolvate" → last call `/questions?status=answered`
  - T12: an anonymous question shows "Anonim"; two answer cards in the API's order, only the first has "Acceptat"; a 404 shows "Întrebarea nu există"
- Review focus:
  - `id` is read once in setup: going from one question straight to another would need a `watch` on the route; no screen links questions to each other yet
  - `v-btn value=""` with `mandatory`: clicking "Toate" after "Rezolvate" returns to `/questions` (checked with a throwaway test, not kept)
  - the questions view loads subjects only for the filter; a subjects error does not block the list (the select stays empty)
- Deviation from the plan: none

## Commands

| Command | Result |
| --- | --- |
| test: `npm --prefix api test && npm --prefix web run test:unit -- --run` | api 20 passed, web 10 passed, 0 failed (after step 1) |
| lint: `npm --prefix api run lint && npm --prefix web run lint` | no problems (after step 1) |
| test (api, after step 2) | 26 passed, 0 failed; web not rerun, unchanged since step 1 |
| lint (api, after step 2) | no problems |
| M1: `node -e "…indexes.length"` | 3 |
| test (web, after step 3) | 14 passed, 0 failed; api not rerun, unchanged since step 2 |
| lint (web, after step 3) | no problems |
| build (after step 3) | succeeds |
| test (web, after step 4) | 17 passed, 0 failed; api not rerun, unchanged since step 2 |
| lint (web, after step 4) | no problems |
| build (after step 4) | succeeds |
| M2: `grep -rn "db\." api/src \| grep -v "src/storage/"` | nothing |

## Notes for testing

- Emulators: `firebase emulators:start --only auth,firestore`; `npm --prefix api test` needs them running (T1–T6).
- Production code: about 340 changed lines (`git diff -w --numstat main`, step 1 formatting included, about 30 of them), in 12 files plus `firestore.indexes.json` and `firebase.json`; the critique estimated 300–350.
- M1 (R3): with the new `firebase.json`, restart the emulators and check they start without error.
- M3 (R9–R11): in the Emulator UI (port 4000) enter questions with `createdAt` of type timestamp, `subject: { id, name, year }`, `status` `open` or `answered`, `anonymous` boolean, and answers in the `answers` subcollection (`votes` number, `hidden` boolean, `author: { id, displayName, role }`); `/intrebari` filters by subject and status; a card opens `/intrebari/:id`; an unknown id shows "Întrebarea nu există"; at 360 px neither view scrolls sideways.
