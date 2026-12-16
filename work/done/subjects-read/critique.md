---
task: subjects-read
artifact: critique
round: 2
plan_version: 2
verdict: approved   # approved | changes-requested
---

# Plan critique: subjects-read, round 2

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | R1–R4 by T1–T5, R5 by the `grep` check, R6 by T6–T7, R7 by T8, R8 by T9–T10 and the manual check, R9 by the 360 px check |
| One logical increment; existing behavior keeps working | pass | `app.js` mounts the router before `handleNotFound`; `firestore.js` makes no call at load, so `app.test.js` stays green without the emulator (risk listed) |
| Within the increment budget (files, lines, dependencies) | pass | 10 production files, about 200 lines, no dependency (Pinia is already in `main.js`) |
| Testable: essential tests mapped to requirements, commands given | pass | one test per behavior (`TEST-5`); fixed test IDs, prefix filter and cleanup keep hand-entered data (`TEST-6`) |
| Concise: under about 200 lines, snippets only for critical parts | pass | 149 lines; one snippet (env before `require`) |
| Follows `docs/standards/` (rule IDs) | pass | every cited ID exists: `API-3`–`5`, `DATA-3`, `4`, `7`, `VUE-2`–`4`, `8`, `TEST-2`, `4`–`6`, `JS-3`, `JS-9` |
| Consistent with `docs/ARCHITECTURE.md` | pass | D2 (read only, Admin SDK); D8 store per resource; no new exception like D21 |
| No over-engineering | pass | no service layer, no index, no detail page, no extra props or options |
| Placeholders recorded, with what removes them | pass | none needed |
| Snippets correct and secure | pass | env before `require` matches `firestore.test.js`; emulator on 8080, UI on 4000 (`firebase.json`); comparator gives `-3, -2, -1, -4`; `Number("")` and `Number([..])` fail the 1–3 check |
| Risks identified | pass | invalid ID → 500, `app.test.js`, `v-btn-toggle` values, JS sort |
| Each sub-step fits 20–30 min for a beginner, with hints (user) | pass | 15 sub-steps of 15–30 min, each with a runnable check, concept and trap; 1e is now setup + T1 only, copied from two named files (C1, C2 of round 1 resolved) |
| The structure is easy to copy for questions and materials (user) | pass | "Pattern to copy" names per layer what stays and what changes: `orderBy` + index instead of JS sort, filters validated by type, `URLSearchParams`, `current` + `fetchX(id)`, events from cards (C3 resolved) |
| `SubjectList` and `SubjectCard` are reusable, data through props (user) | pass | both take data only through required props, call no API and use no store (`VUE-2`); the empty text stays in the view; T8 mounts with props and no mocks |

## Required changes

None. Round 1: C1 resolved (1e split into 1e and 1f, setup sources named), C2 resolved (hints a–d in 1b, 1c, 3b, 3d), C3 resolved ("What changes" column).

## Suggestions

- 3d: after `mockReset()` the client returns `undefined`, so `onMounted` stores `subjects = undefined` and the template's empty check (`store.subjects.length`) throws in T9. Add the hint: `vi.mocked(apiRequest).mockResolvedValue([])` before mounting in T9.
- "Pattern to copy", store row: "refs `items`" contradicts this store's `subjects`; say "a ref named after the resource (`questions`, `materials`)".
- 1d: storage and controller both export `getSubject`; a hint to import storage as a module (`const storage = require("../storage/subjects")`, as in 1b) avoids a name clash.

## Decision

approved: development can start.
