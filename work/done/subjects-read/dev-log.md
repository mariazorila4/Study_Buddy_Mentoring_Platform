---
task: subjects-read
artifact: dev-log
plan_version: 2
round: 1                 # +1 for each fix round after a review or a test report
status: done             # in-progress | done
---

# Development log: subjects-read

One entry per increment, in commit order: a plan step, or a fix in a fix round. The code review reads the increments one by one, so each entry says what the reviewer needs to know about its commit.

## Increment 1: plan step "1. API"

- Commit: `b0e8d7c` feat(api): add subjects read routes
- Changes:
  - `api/src/routes/subjects.js`: router with `GET /` → `listSubjects`, `GET /:id` → `getSubjectById`
  - `api/src/controllers/subjects.js`: `listSubjects` validates `year` (`=== undefined` → no filter, else `Number()` in `[1, 2, 3]` or 400); `getSubjectById` → 404 `{ error: "Subject not found" }` when storage returns `null`
  - `api/src/storage/subjects.js`: only file using `db`; `listSubjects(year)` adds `.where("year", "==", year)` when given and sorts by year, semester, name in JS; `getSubjectById(id)` returns `null` when `!doc.exists`
  - `api/src/app.js`: mounts the router at `/api/subjects` before `handleNotFound`
  - `api/test/subjects.test.js`: emulator check, batch insert of four `test-subjects-*` documents, server on port 0, batch delete and `db.terminate()` in `after()`
- Decisions: none beyond the plan
- Tests:
  - T1: the test subjects come back in order `-3, -2, -1, -4`
  - T2: with `?year=1`, every subject has year 1 and `-4` is absent
  - T3: `?year=4` and `?year=abc` → 400 with `error`
  - T4: `/test-subjects-2` → 200 and the whole object, `stats` included
  - T5: `/test-subjects-missing` → 404 with `error`
- Review focus:
  - `listSubjects` in storage filters with `if (year)`; the controller passes only `undefined` or 1–3, so `0` cannot reach it
  - invalid Firestore IDs in `/:id` give 500, an accepted risk in the plan
  - code style (quotes, spacing) is mixed; ESLint does not flag it
- Deviation from the plan:
  - storage and controller function `getSubject` is named `getSubjectById`, to name what it looks up; the behavior is the same
  - T3 uses `year=4` instead of `5`, and T5 uses `test-subjects-missing` instead of `missing-id`; both are equivalent

## Increment 2: plan step "2. Store and components"

- Commit: `6e446ef` feat(web): add subjects store, card and list
- Changes:
  - `web/src/stores/subjects.js`: setup store with `subjects`, `loading`, `error` and `fetchSubjects(year)`; a falsy `year` (0 for "Toate", `undefined`) sends no filter
  - `web/src/components/SubjectCard.vue`: prop `subject`; `computed` subtitle "Anul I · Semestrul 1" from `["I", "II", "III"][year - 1]`; counts with `stats?.questions ?? 0` and `stats?.materials ?? 0`
  - `web/src/components/SubjectList.vue`: prop `subjects`; `v-for` on `v-col cols="12" sm="6" md="4"`, one `SubjectCard` each; no empty-state text
  - `web/src/stores/__tests__/subjects.spec.js`, `web/src/components/__tests__/SubjectList.spec.js`: T6–T8
- Decisions: none beyond the plan
- Tests:
  - T6: resolved client → `subjects` filled, `loading` false, called with `/subjects?year=1`
  - T7: rejected client → `error` is the message, `loading` false
  - T8: two subjects → two `SubjectCard`s, text has "Anul I · Semestrul 1"; the second subject has no `stats`, so the `?? 0` fallback renders without error
- Review focus:
  - the store reads `err.message`; the client rejects with `{ status, message }`, the test uses an `Error`, both have `message`
  - indentation (2 vs 4 spaces) and spacing are mixed; ESLint does not flag it
- Deviation from the plan: none

## Increment 3: plan step "3. Subjects view"

- Commit: `feat(web): add subjects view with year filter` (this commit also adds `dev-log.md` and `tech-debt.md`, grouped commits in `AGENTS.md`)
- Changes:
  - `web/src/router/index.js`: route `{ path: '/materii', name: 'subjects', component: SubjectsView }`; `routes` split over several lines
  - `web/src/App.vue`: drawer item "Materii", `to="/materii"`, icon `mdi-book-open-variant`
  - `web/src/views/SubjectsView.vue`: `year = ref(0)`; `onMounted` loads all subjects; `watch(year)` reloads with the new year; `v-btn-toggle` `mandatory` with numeric values 0–3; four states in order: `v-progress-circular`, `v-alert` with "Reîncearcă" (`fetchSubjects(year)`), "Nu există materii", `SubjectList`
  - `web/src/views/__tests__/SubjectsView.spec.js`: T9, T10; real Pinia, mocked client, buttons found by text
- Decisions: the retry button sits in the alert's `#append` slot, so it stays next to the message
- Tests:
  - T9: first load calls `/subjects`; click "Anul II" → last call is `/subjects?year=2`
  - T10: rejected client → the error message is shown; "Reîncearcă" → client called a second time
- Review focus:
  - the toggle stays visible during loading, so a fast second click can start a second request; the last answer to arrive wins
  - the `v-if` / `v-else-if` / `v-else` chain must stay contiguous
- Deviation from the plan: none

## Commands

| Command | Result |
| --- | --- |
| test: `npm --prefix api test && npm --prefix web run test:unit -- --run` | api 20 passed, web 5 passed, 0 failed (after step 1) |
| lint: `npm --prefix api run lint && npm --prefix web run lint` | no problems |
| test (web, after step 2) | 8 passed, 0 failed; api not rerun, unchanged since step 1 |
| lint (web, after step 2) | no problems |
| build (after step 2) | succeeds |
| test (web, after step 3) | 10 passed, 0 failed; api not rerun, unchanged since step 1 |
| lint (web, after step 3) | no problems |
| build (after step 3) | succeeds |

## Notes for testing

- Emulators: `firebase emulators:start --only auth,firestore`; `npm --prefix api test` needs them running (T1–T5).
- R5: `grep -rn "db\." api/src` lists only `api/src/storage/`.
- R8: enter subjects in the Emulator UI (port 4000) with `year`, `semester` and `stats` fields as numbers / map; `/materii` lists them, each year button filters, an empty year shows "Nu există materii"; with the API stopped, the alert and "Reîncearcă" appear.
- R9: device toolbar at 360 px: one card per row, no horizontal scrollbar.
