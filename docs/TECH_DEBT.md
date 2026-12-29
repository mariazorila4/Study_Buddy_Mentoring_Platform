# Tech debt

Open shortcuts and placeholders. Each item comes from the `tech-debt.md` of a task or from a finding its code review accepted as debt; placeholders carry the same ID in a `TODO(<id>)` comment.

| ID | Location | Description | Removed by | Status |
| --- | --- | --- | --- | --- |
| TD-subjects-read-F1 | `api/test/subjects.test.js` (T2) | T2 checks that every returned subject has year 1, but not that the year-1 test subjects are present; a filter that drops everything would pass | questions-read, before the test is copied | resolved in questions-read (`763f8c7`) |
| TD-subjects-read-F2 | `web/src/views/SubjectsView.vue`, `web/src/stores/subjects.js` | two fast year clicks start two requests and the last answer wins (KI-subjects-read-2); the store should ignore a response that is not for the latest request | questions-read, when the store pattern is copied | resolved in questions-read (`b28f02b`) |
| TD-subjects-read-F3 | new `api/` and `web/` files of subjects-read | mixed style: quotes, spacing, 2- and 4-space indentation, missing final newline (`JS-10`); ESLint does not flag it | a `refactor` commit before questions-read copies the files | resolved in questions-read (`763f8c7`), except `SubjectsView.vue` (TD-questions-read-F1) |
| TD-subjects-read-F4 | `api/src/controllers/subjects.js:25` | `else` after `return`, and `res.status(200).json(...)` where `listSubjects` uses `res.json(...)` | the same `refactor` commit as F3 | resolved in questions-read (`763f8c7`) |
| TD-questions-read-F1 | `web/src/views/SubjectsView.vue:30`, `:40` | two spots left unformatted by the subjects refactor: `{{store.error}}` and `:subjects="store.subjects"/>` (`JS-10`) | the next task that changes `SubjectsView.vue` | open |
| TD-questions-read-F2 | `api/src/storage/questions.js:5` | a comment is 101 columns; the limit is 100 (`JS-10`) | the next change to the file | open |
| TD-questions-read-F3 | `web/src/views/QuestionDetailView.vue:13`, `:37-38` | repeats `store.question.status === 'answered'` and uses `formatDate`, where the card has the computed `isAnswered` and `date` (`JS-1`) | the next change to the view | open |
| TD-questions-read-F4 | `web/src/stores/__tests__/subjects.spec.js:40` | the stale-response test uses inline resolvers, `questions.spec.js` uses `deferred()`; one style for both | the next change to either test file | open |
