# Tech debt

Open shortcuts and placeholders. Each item comes from the `tech-debt.md` of a task or from a finding its code review accepted as debt; placeholders carry the same ID in a `TODO(<id>)` comment.

| ID | Location | Description | Removed by | Status |
| --- | --- | --- | --- | --- |
| TD-subjects-read-F1 | `api/test/subjects.test.js` (T2) | T2 checks that every returned subject has year 1, but not that the year-1 test subjects are present; a filter that drops everything would pass | questions-read, before the test is copied | open |
| TD-subjects-read-F2 | `web/src/views/SubjectsView.vue`, `web/src/stores/subjects.js` | two fast year clicks start two requests and the last answer wins (KI-subjects-read-2); the store should ignore a response that is not for the latest request | questions-read, when the store pattern is copied | open |
| TD-subjects-read-F3 | new `api/` and `web/` files of subjects-read | mixed style: quotes, spacing, 2- and 4-space indentation, missing final newline (`JS-10`); ESLint does not flag it | a `refactor` commit before questions-read copies the files | open |
| TD-subjects-read-F4 | `api/src/controllers/subjects.js:25` | `else` after `return`, and `res.status(200).json(...)` where `listSubjects` uses `res.json(...)` | the same `refactor` commit as F3 | open |
