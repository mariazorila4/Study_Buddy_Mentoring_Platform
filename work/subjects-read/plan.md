---
task: subjects-read
artifact: plan
version: 2               # +1 for every revision
scope_version: 1
answers_critique_round: 1   # the critique round this version answers; 0 for the first version
---

# Plan: Reading subjects

## Summary

Read-only subjects, end to end: `GET /api/subjects` (optional `?year=`) and `GET /api/subjects/:id` through route → controller → storage, then a Pinia store, `SubjectCard`, `SubjectList` and the `/materii` view. Guided development (scope): the student writes every sub-step, code and tests; the agent explains each sub-step, then reviews, runs lint and tests, and points out problems without writing the solution. Order: API first (route, Firestore read, filter, 404, tests), then the app (store, card, list, page). Every sub-step is small (~15–30 min), ends with something the student can run, names the concept it teaches and the trap to avoid. The files are the pattern that questions-read and materials-read copy (see "Pattern to copy").

## Context

- `api/src/app.js`: `createApp` mounts `/api/health`, then `handleNotFound` and `handleErrors`; a new router must be mounted **before** `handleNotFound`. Express 5 sends a rejected `async` handler to `handleErrors` by itself, so controllers need no `try`/`catch`.
- `api/src/firestore.js` reads `process.env` when it is first required. Once `app.js` requires the subjects router, every test that requires `app.js` loads it too; no Firestore call happens until a query, so `app.test.js` keeps working without the emulator.
- `api/test/app.test.js` shows the server start (`createApp({ corsOrigin })`, `listen(0)`, `once(server, "listening")`, `baseUrl`); `api/test/firestore.test.js` shows env before the require, the emulator check in `before()` and `db.terminate()` in `after()`. The new test file copies both.
- `web/src/api/client.js`: `apiRequest(path)` adds `/api` and rejects with `{ status, message }`; `HomeView.spec.js` shows `vi.mock`, `mockReset()` in `beforeEach` and mounting with Vuetify.
- No `routes/`, `controllers/`, `storage/`, `stores/` or `components/` folders exist yet: this task creates them.
- Express 5 parses `?year=1&year=2` into an array; `Number(["1","2"])` is `NaN`, so the 400 check covers it.

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `api/src/routes/subjects.js` | create | URL + method → controller function (R5) |
| 2 | `api/src/controllers/subjects.js` | create | read `req.query`/`req.params`, validate, choose status (R1–R4) |
| 3 | `api/src/storage/subjects.js` | create | the only Firestore code: list (filter, sort) and get by ID (R1–R3, R5) |
| 4 | `api/src/app.js` | modify | mount the router at `/api/subjects` |
| 5 | `api/test/subjects.test.js` | create | T1–T5 |
| 6 | `web/src/stores/subjects.js` | create | R6 |
| 7 | `web/src/components/SubjectCard.vue` | create | R7 |
| 8 | `web/src/components/SubjectList.vue` | create | R7 |
| 9 | `web/src/views/SubjectsView.vue` | create | R8, R9 |
| 10 | `web/src/router/index.js` | modify | route `/materii` |
| 11 | `web/src/App.vue` | modify | drawer link "Materii" |
| 12 | `web/src/stores/__tests__/subjects.spec.js`, `web/src/components/__tests__/SubjectList.spec.js`, `web/src/views/__tests__/SubjectsView.spec.js` | create | T6–T10 |

## Steps

### Step 1. API — commit `feat(api): add subjects read routes`

| Sub | Time | File | What it must do | Concept learned | Trap / hint |
| --- | --- | --- | --- | --- | --- |
| 1a | ~20 min | `routes/subjects.js`, `controllers/subjects.js`, `app.js` | Controller exports `listSubjects(req, res)` answering `res.json([])`. Route file: `express.Router()`, `router.get("/", listSubjects)`, `module.exports = router`. `app.js`: `app.use("/api/subjects", subjectsRouter)` before `handleNotFound`. Check: `curl localhost:3000/api/subjects` → `[]`. | What an Express **Router** is (a mini-app mounted under a prefix); route maps URLs, controller handles the request; middleware order. | Start the emulators and `npm --prefix api run dev` (with `api/.env`) first, or curl says "connection refused". Mounted after `handleNotFound` → always 404. |
| 1b | ~30 min | `storage/subjects.js`, controller | Storage `listSubjects()`: `await db.collection("subjects").get()`, map each doc to `{ id: doc.id, ...doc.data() }`, sort by year, semester, name. Controller becomes `async`, sends `await storage.listSubjects()`. Enter 2–3 subjects in the Emulator UI (localhost:4000) and curl again. | Firestore **query and snapshot** (`snapshot.docs`, `doc.id`, `doc.data()`); `async`/`await`; a **sort comparator** (`a.year - b.year \|\| a.semester - b.semester \|\| a.name.localeCompare(b.name)`); only storage imports `db` (`DATA-3`). | In the Emulator UI a field is a *string* by default: choose type **number** for `year`, `semester`, `stats.questions`, `stats.materials` and **map** for `stats`. `year: "1"` silently breaks 1c's filter. |
| 1c | ~20 min | storage, controller | Storage takes `year`: when given, the query adds `.where("year", "==", year)`. Controller: `req.query.year === undefined` → no filter; otherwise `Number(req.query.year)` must be 1, 2 or 3, else `res.status(400).json({ error: "year must be 1, 2 or 3" })` and `return`. | `req.query` values are always **strings**; explicit conversion and server-side validation (`API-5`, `JS-3`); one equality filter needs no composite index (`DATA-7`). | Use `=== undefined`, not `!req.query.year`: then `?year=` (empty) gets 400 instead of slipping through. Pass the **number** to storage, not the string. Forgetting `return` after 400 → "headers already sent". |
| 1d | ~20 min | storage, controller, route | Storage `getSubject(id)`: `db.collection("subjects").doc(id).get()`; `null` if `!snapshot.exists`, else `{ id: snapshot.id, ...snapshot.data() }`. Controller `getSubject`: `req.params.id`; `null` → `404 { error: "Subject not found" }`; else 200. Route `router.get("/:id", getSubject)`. Check with curl for an existing and a missing ID. | **Route parameters** (`req.params`); storage signals "not found" with `null`, the controller turns it into **404** (`API-3`, `API-4`): each layer has one job. | `exists` is a property, not a function, in the Admin SDK (`snapshot.exists`, no `()`). |
| 1e | ~30 min | `api/test/subjects.test.js` | Setup + T1. Top of the file: snippet below. `before()`: emulator check copied from `firestore.test.js`; one `db.batch()` with `batch.set(db.collection("subjects").doc("test-subjects-1"), {...})` for the four test subjects, then `await batch.commit()`; start the server as in `app.test.js` with `createApp({ corsOrigin: "http://localhost:5173" })`. `after()`: delete the four (another batch), `server.close()`, `db.terminate()`. T1. | **Arrange / act / assert**; `before`/`after` hooks; **test data with known IDs** that the test removes itself, so manual data survives (`TEST-6`). | The env lines must come **before** any `require` that loads `firestore.js`. Lists include hand-entered data: assert on `body.filter((s) => s.id.startsWith("test-subjects-"))`. |
| 1f | ~20 min | same | T2–T5: each is one `fetch` plus two `assert`s. | Testing error cases: why `?year=abc` is its own test (input security). | `assert.equal(response.status, 400)` before reading the body; `await response.json()` only once per response. |

Test data for 1e (inserted in this order, so sorting is really tested): `-1` (year 1, sem 2, "Algebra"), `-2` (1, 1, "Programare"), `-3` (1, 1, "Analiza"), `-4` (2, 1, "Baze de date"); each with `stats: { questions: 0, materials: 0 }`. Expected order: `-3`, `-2`, `-1`, `-4`.

Top of the test file (the student writes the rest):

```javascript
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"; // before any require that loads firestore.js
process.env.FIREBASE_PROJECT_ID = "demo-study-buddy";
const { createApp } = require("../src/app");
const { db } = require("../src/firestore"); // tests may use db; production code only in storage/
```

### Step 2. Store and components — commit `feat(web): add subjects store, card and list`

| Sub | Time | File | What it must do | Concept learned | Trap / hint |
| --- | --- | --- | --- | --- | --- |
| 2a | ~30 min | `stores/subjects.js` | Setup store `defineStore("subjects", () => { … })` with refs `subjects` (`[]`), `loading` (`false`), `error` (`null`) and `async fetchSubjects(year)`: `loading = true`, `error = null`; `apiRequest(year ? "/subjects?year=" + year : "/subjects")`; success fills `subjects`, failure sets `error` to the message; `finally` sets `loading = false`. Return all four. | What a **Pinia store** is (shared state outside components, `VUE-4`, D8); setup store = `ref` for state + functions for actions; `try`/`catch`/`finally`; falsy values. | Inside the store write `loading.value = true`; outside (in components) `store.loading` without `.value`. `0` and `undefined` are falsy, so "Toate" (0) sends no filter. |
| 2b | ~20 min | `stores/__tests__/subjects.spec.js` | `vi.mock("@/api/client")`; `beforeEach`: `setActivePinia(createPinia())` and `vi.mocked(apiRequest).mockReset()`. T6, T7. | Testing a store without a component; **mocking** the API client (`TEST-4`). | Without a fresh Pinia per test, state leaks from T6 into T7. |
| 2c | ~25 min | `components/SubjectCard.vue` | `defineProps({ subject: { type: Object, required: true } })`. `v-card` with the name as title, a `computed` subtitle "Anul I · Semestrul 1" (roman numerals from `["I", "II", "III"]`), the two counts with icons (`mdi-help-circle-outline`, `mdi-file-document-outline`). No API call, no store. | **Props**: data flows parent → child and the child never changes it; `computed` for derived text. | Array index is `year - 1`. Use `subject.stats?.questions ?? 0` (`JS-9`), so a document without `stats` does not break the card. |
| 2d | ~20 min | `components/SubjectList.vue` | `defineProps({ subjects: { type: Array, required: true } })`; `v-row` with one `v-col cols="12" sm="6" md="4"` per subject (`v-for`, `:key="subject.id"`), each holding `<SubjectCard :subject="subject" />`. No empty-state text: it stays in the view, so the list can be reused elsewhere with other texts. | **`v-for` with `:key`**; composing components; Vuetify grid **breakpoints** (12 columns: 1 per row on a phone, 2 on a tablet, 3 on a desktop, `VUE-8`). | `v-for` goes on `v-col`, not on `v-row`. |
| 2e | ~15 min | `components/__tests__/SubjectList.spec.js` | Mount with `plugins: [createVuetify()]` and two subjects as props. T8. | Testing a component through its props only: no mocks when it calls nothing. | `mount(SubjectList, { props: { subjects }, global: { plugins: [createVuetify()] } })`. |

### Step 3. Subjects view — commit `feat(web): add subjects view with year filter`

| Sub | Time | File | What it must do | Concept learned | Trap / hint |
| --- | --- | --- | --- | --- | --- |
| 3a | ~15 min | `router/index.js`, `App.vue` | Route `{ path: "/materii", name: "subjects", component: SubjectsView }`; drawer item `to="/materii"`, icon `mdi-book-open-variant`, title "Materii". Start with a view that shows only a title. | How **Vue Router** maps a path to a view; `RouterView` and `to` links. | Copy the existing "Acasă" drawer item, change three values. |
| 3b | ~25 min | `views/SubjectsView.vue` | `const store = useSubjectsStore()`; `const year = ref(0)`; `onMounted(() => store.fetchSubjects())`; `watch(year, (value) => store.fetchSubjects(value))`. A `v-btn-toggle` with `v-model="year"` and `mandatory`, buttons Toate (`:value="0"`), Anul I (1), II (2), III (3). | A **view** loads data through the store, components only display (`VUE-2`); `v-model`; `onMounted`; `watch`. | In `<script>` the year is `year.value`, in the template just `year`; `watch` gets the new value as its argument. Write `:value="1"` (number), not `value="1"` (string). |
| 3c | ~25 min | `views/SubjectsView.vue` | Four states, in order: `store.loading` → `v-progress-circular`; `store.error` → `v-alert` type error + "Reîncearcă" that refetches `year.value`; empty list → "Nu există materii"; else `<SubjectList :subjects="store.subjects" />`. Check at 360 px in the browser's device toolbar (R9). | `v-if` / `v-else-if` / `v-else` for **UI states**, never a blank page (`VUE-8`); reading store state in the template. | `v-else-if` must be on the element right after the `v-if` one, with no other element between. |
| 3d | ~30 min | `views/__tests__/SubjectsView.spec.js` | Mount with `plugins: [createVuetify(), createPinia()]`; `vi.mock("@/api/client")`, `mockReset()` in `beforeEach` like `HomeView.spec.js`. T9, T10. | Testing a view with a real store and a mocked client; `trigger("click")` and `flushPromises`. | Do not copy `wrapper.get("button")`: it clicks "Toate", the first button. Find by text: `wrapper.findAll("button").find((b) => b.text() === "Anul II")`. |

## Interfaces and data

- `GET /api/subjects[?year=1|2|3]` → 200 `[{ id, name, year, semester, stats: { questions, materials } }]`, sorted by year, semester, name; bad `year` (including empty) → 400 `{ error }`.
- `GET /api/subjects/:id` → 200 `{ id, … }` or 404 `{ error }`.
- Storage: `listSubjects(year?)` → array; `getSubject(id)` → object or `null`. Controller: `listSubjects`, `getSubject`.
- Store `useSubjectsStore()`: `subjects`, `loading`, `error` (string or `null`), `fetchSubjects(year?)`.
- Props: `SubjectCard { subject: Object }`, `SubjectList { subjects: Array }`.
- No data model change; no new dependency; no index (one equality filter, sorting in JavaScript, scope).

## Pattern to copy

| Layer | subjects-read | questions-read / materials-read: same | What changes |
| --- | --- | --- | --- |
| Route | `routes/subjects.js` | `Router`, `/` and `/:id`, mounted before `handleNotFound` | — |
| Controller | `controllers/subjects.js` | `async`, no `try`/`catch`, 400 / 404 / 200 | each filter validated by its own type: a subject ID is a non-empty string, not a number |
| Storage | `storage/subjects.js` | only file with `db`; `{ id, ...data() }`; `null` for "not found" | **do not copy** reading the whole collection and sorting in JS: questions is unbounded, so `orderBy` in Firestore plus `firestore.indexes.json` (`DATA-7`) |
| Test | `test/subjects.test.js` | setup, fixed test IDs, prefix filter, cleanup in `after()` | — |
| Store | `stores/subjects.js` | refs `items`, `loading`, `error`; `try`/`catch`/`finally` | `fetchX(filters)` with a `filters` object built by `URLSearchParams`; plus `current` and `fetchX(id)` when a detail page uses `GET /:id` (`VUE-4`) |
| Card / list | `SubjectCard`, `SubjectList` | data only through props; grid columns | card actions (vote, open) reported through **events** (`emit`), never API calls (`VUE-2`) |
| View | `SubjectsView` | filter, four states, list; empty text in the view | — |

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `api/test/subjects.test.js` | `GET /api/subjects` → 200, the test subjects in order `-3, -2, -1, -4` | R1, R5 | new |
| T2 | same | `?year=1` → only year 1 (`-4` absent, every item `year === 1`) | R2 | new |
| T3 | same | `?year=5` and `?year=abc` → 400 with `error` | R2 | new |
| T4 | same | `GET /api/subjects/test-subjects-2` → 200, body equals the subject with `id` | R3 | new |
| T5 | same | `GET /api/subjects/missing-id` → 404 with `error` | R4 | new |
| T6 | `web/src/stores/__tests__/subjects.spec.js` | client resolves → `subjects` filled, `loading` false, called with `/subjects?year=1` | R6 | new |
| T7 | same | client rejects → `error` holds the message, `loading` false | R6 | new |
| T8 | `web/src/components/__tests__/SubjectList.spec.js` | two subjects → two `SubjectCard`s; text has "Anul I · Semestrul 1" | R7 | new |
| T9 | `web/src/views/__tests__/SubjectsView.spec.js` | click "Anul II" → client called with `/subjects?year=2` | R8 | new |
| T10 | same | client rejects → error alert; "Reîncearcă" calls the client again | R8 | new |
| — | `api/test/*.test.js`, `web/src/**/__tests__/*` | existing tests unchanged | — | existing |

Commands (from `AGENTS.md`, emulators running): `test`, `lint`, `build`. Checks without a test:

- R5: `grep -rn "db\." api/src` lists only `api/src/storage/`.
- R8: with API and emulators running, `/materii` shows the hand-entered subjects; each year button filters; with no subjects the empty text appears.
- R9: device toolbar at 360 px: one card per row, no horizontal scrollbar.

## Placeholders and tech debt

None.

## Size

- Production code: about 200 changed lines in 10 files (`routes`, `controllers`, `storage`, `app.js`, store, two components, view, router, `App.vue`); no new runtime dependency
- Increment budget: fits

## Risks

- An invalid Firestore document ID in `/:id` (for example `..`) makes the SDK throw → 500 instead of 404. Accepted: no data exposed; noted for task-code-review, not handled now.
- `app.test.js` now loads `firestore.js` without `FIREBASE_PROJECT_ID`; it makes no query, so it stays green. If it fails, set the env at its top like `subjects.test.js`.
- `v-btn-toggle` with `null` values selects by index; the values are `0–3` for that reason (2a, 3b).
- Sorting in JavaScript reads the whole collection; fine for about 30 subjects (scope), not a model for questions ("Pattern to copy").

## Changes since the previous version

- C1: old 1e split into 1e (setup copied from `app.test.js` and `firestore.test.js`, batch insert, T1) and 1f (T2–T5).
- C2: "Trap / hint" column added; (a) Emulator UI field types in 1b, (b) `=== undefined` and `?year=` → 400 in 1c, (c) `.value` in script vs template and `watch` in 3b, (d) find buttons by text, plugins and `mockReset()` in 3d.
- C3: "Pattern to copy" has a "What changes" column: `orderBy` + index instead of JS sort, filters validated by type, `filters` with `URLSearchParams`, `current` + `fetchX(id)`, events from cards.
- Suggestions taken: `stats?.questions ?? 0` (2c), empty state stays in the view (2d), running API and emulators before curl (1a), time estimate per sub-step.
