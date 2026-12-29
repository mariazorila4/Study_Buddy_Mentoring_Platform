---
task: questions-read
artifact: plan
version: 1               # +1 for every revision
scope_version: 1
answers_critique_round: 0   # the critique round this version answers; 0 for the first version
---

# Plan: Reading questions

## Summary

Copy the subjects-read pattern (route → controller → storage, store → view → list → card) for questions, with two differences: Firestore sorts and limits (`orderBy` + `limit`, three composite indexes), and the API hides the author of anonymous questions and hidden answers. The subjects debt is paid first: one `refactor` commit (F3, F4, F1), and the stale-response fix (F2) goes with the new store. No new file beyond the scope's list, no shared helper, no new dependency. Guided development: the student writes the production code from these steps.

## Context

- `api/src/{routes,controllers,storage}/subjects.js`: the shape to copy, one file per layer (D27).
- `api/test/subjects.test.js`: the test setup to copy (emulator check, batch of known IDs, `after` deletes them).
- `web/src/stores/subjects.js`, `SubjectList.vue`, `SubjectCard.vue`, `SubjectsView.vue` and their tests: the shape to copy.
- `web/src/api/client.js`: errors carry `status` (404 is used by the detail view).
- Firestore timestamps serialize as `{ _seconds, _nanoseconds }`: the API sends ISO strings (`API-8`).
- KI-subjects-read-1 (an ID Firestore rejects gives 500) applies to `/api/questions/:id` too; left as is.

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `api/src/routes/subjects.js`, `controllers/subjects.js`, `storage/subjects.js` | modify | format only (F3); `else` after `return` removed (F4) |
| 2 | `web/src/stores/subjects.js`, `components/SubjectCard.vue`, `SubjectList.vue` | modify | format only (F3); the store also gets the F2 fix in step 3 |
| 3 | `api/test/subjects.test.js`, `web/src/**/__tests__/Subject*.spec.js`, `subjects.spec.js` | modify | format; T2 also checks the year-1 subjects are present (F1) |
| 4 | `api/src/storage/questions.js` | create | the only Firestore code: list, one question, its answers |
| 5 | `api/src/controllers/questions.js` | create | validate `subject` and `status`, choose 200 / 400 / 404 |
| 6 | `api/src/routes/questions.js` | create | `GET /` and `GET /:id` |
| 7 | `api/src/app.js` | modify | one line: `app.use("/api/questions", …)` |
| 8 | `firestore.indexes.json`, `firebase.json` | create, modify | the three composite indexes (`DATA-7`) |
| 9 | `web/src/stores/questions.js` | create | `questions`, `question`, `loading`, `error`, two actions |
| 10 | `web/src/components/QuestionCard.vue`, `QuestionList.vue` | create | props only (D29) |
| 11 | `web/src/views/QuestionsView.vue`, `QuestionDetailView.vue` | create | filters and states; detail with answers |
| 12 | `web/src/router/index.js`, `web/src/App.vue` | modify | routes `/intrebari`, `/intrebari/:id`; drawer item "Întrebări" |

## Steps

### Step 1. Pay the subjects debt (commit `refactor(subjects): format files and fix the year filter test`)

- Format every file in rows 1–3 by `web/.editorconfig`: 2 spaces, final newline, no trailing spaces, spaces around `=`, `!==`, `=>` and after `,` and `:`. Quotes and semicolons as the rest of each part: `api/` double quotes with `;` (like `app.js`), `web/` single quotes without `;` (like `SubjectsView.vue`). Optional, one-off, not a dependency: `npx prettier@3 --write <files>` (in `web/` add `--single-quote --no-semi`), then read the diff.
- F4: in `getSubjectById`, after the 404 `return`, write `res.json(subject);` without `else`.
- F1: in T2 add `assert.ok(["test-subjects-1", "test-subjects-2", "test-subjects-3"].every((id) => ids.includes(id)));`.
- Run `test` and `lint`: everything still passes, no behavior changed.

### Step 2. Questions API and indexes (commit `feat(api): add questions read routes`)

Storage, `api/src/storage/questions.js`. One small function turns a document into the JSON the list shows; the detail adds `body` and `acceptedAnswerId`. The fields are named one by one, so `body` stays out of the list and nothing new leaks by accident.

```javascript
const MAX_QUESTIONS = 50;

function toQuestionSummary(doc) {
  const data = doc.data();
  return {
    id: doc.id, title: data.title, subject: data.subject, category: data.category,
    // Kept in Firestore for questions-write, never sent for an anonymous question (SEC-10).
    author: data.anonymous ? undefined : data.author, // JSON drops undefined
    anonymous: data.anonymous, status: data.status, stats: data.stats,
    createdAt: data.createdAt.toDate().toISOString(), // API-8
  };
}

async function listQuestions(subjectId, status) {
  let query = db.collection("questions");
  if (subjectId) query = query.where("subject.id", "==", subjectId);
  if (status) query = query.where("status", "==", status);
  const snapshot = await query.orderBy("createdAt", "desc").limit(MAX_QUESTIONS).get();
  return snapshot.docs.map(toQuestionSummary);
}
```

- `getQuestionById(id)`: `null` when `!doc.exists`, else `{ ...toQuestionSummary(doc), body, acceptedAnswerId }`.
- `listAnswers(questionId, acceptedAnswerId)`: read `questions/{id}/answers`, keep `!answer.hidden` (a missing field counts as visible), map to `{ id, body, author, votes, createdAt }` (ISO), then sort. Answers per question are few, so JavaScript sorts them (scope):

```javascript
// Accepted answer first, then the most voted.
function sortAnswers(answers, acceptedAnswerId) {
  return [...answers].sort((a, b) => {
    if (a.id === acceptedAnswerId) return -1;
    if (b.id === acceptedAnswerId) return 1;
    return b.votes - a.votes;
  });
}
```

Controller, `api/src/controllers/questions.js` (same shape as subjects, `API-5`, `JS-3`):

```javascript
const VALID_STATUSES = ["open", "answered"];

const listQuestions = async (req, res) => {
  const { subject, status } = req.query;
  if (subject !== undefined && (typeof subject !== "string" || subject === "")) {
    return res.status(400).json({ error: "Subject must be a subject id" });
  }
  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Status must be open or answered" });
  }
  res.json(await storage.listQuestions(subject, status));
};
```

- `getQuestionById`: question `null` → 404 `{ error: "Question not found" }`; else `answers = await storage.listAnswers(id, question.acceptedAnswerId)` and `res.json({ ...question, answers })`.
- Route file and `app.js` line: copy `routes/subjects.js`.
- `firestore.indexes.json`: `{ "indexes": [ … ], "fieldOverrides": [] }` with three entries for `collectionGroup: "questions"`, `queryScope: "COLLECTION"`: `subject.id` ASC + `createdAt` DESC; `status` ASC + `createdAt` DESC; `subject.id` ASC + `status` ASC + `createdAt` DESC. In `firebase.json`: `"firestore": { "rules": "firestore.rules", "indexes": "firestore.indexes.json" }`.
- Tests T1–T5 (below).

### Step 3. Questions store, card and list (commit `feat(web): add questions store, card and list`)

Store, `web/src/stores/questions.js`, copied from the subjects store. Each action counts its request; only the latest request may change the state, because `loading` and `error` are shared (R7). The same three `if`s go into `fetchSubjects` (F2).

```javascript
let lastRequestId = 0

async function fetchQuestions(filters = {}) {
  const requestId = ++lastRequestId
  loading.value = true
  error.value = null
  const params = new URLSearchParams() // encodes the subject id
  if (filters.subject) params.set('subject', filters.subject)
  if (filters.status) params.set('status', filters.status)
  const query = params.toString()
  try {
    const result = await apiRequest(query ? `/questions?${query}` : '/questions')
    if (requestId === lastRequestId) questions.value = result
  } catch (err) {
    if (requestId === lastRequestId) error.value = err.message
  } finally {
    if (requestId === lastRequestId) loading.value = false
  }
}
```

- `fetchQuestion(id)`: same counter; sets `question.value = null` first (no old question on screen); on error `error.value = err.status === 404 ? 'Întrebarea nu există' : err.message`, so the view needs no extra state.
- `QuestionCard.vue` (prop `question`): `v-card :to="`/intrebari/${question.id}`"`; title; subtitle `subject.name`; a `v-chip` with `question.status === 'answered' ? 'Rezolvată' : 'Deschisă'`; `question.author?.displayName ?? 'Anonim'`; `stats?.answers ?? 0` răspunsuri; date `new Date(question.createdAt).toLocaleDateString('ro-RO')`.
- `QuestionList.vue` (prop `questions`): copy `SubjectList.vue`, `cols="12" md="6"`.
- Tests T6–T9.

### Step 4. Views, routes and drawer (commit `feat(web): add questions views with filters`)

- `QuestionsView.vue`, copied from `SubjectsView.vue`: `subject = ref(null)`, `status = ref('')`; `v-select` "Materie" with `items="subjectsStore.subjects"`, `item-title="name"`, `item-value="id"`, `clearable`; `v-btn-toggle` Toate `''` / Deschise `open` / Rezolvate `answered`. `load()` calls `store.fetchQuestions({ subject: subject.value, status: status.value })`; `onMounted`: `subjectsStore.fetchSubjects()` and `load()`; `watch([subject, status], load)`. States as in subjects: spinner, error with "Reîncearcă" → `load`, "Nu există întrebări", `QuestionList`. Filters in a `v-row` with `v-col cols="12" sm="6"` so they stack at 360 px.
- `QuestionDetailView.vue`: `const id = useRoute().params.id`; `onMounted(() => store.fetchQuestion(id))`. Spinner; error alert (shows "Întrebarea nu există" for 404) with "Reîncearcă"; then title, chips (subject, status), author or "Anonim", date, body (`white-space: pre-line`), heading "Răspunsuri (n)", and per answer a `v-card`: `author.displayName` · role, votes, a green `v-chip` "Acceptat" when `answer.id === question.acceptedAnswerId`; "Nu există răspunsuri" when the list is empty. Answers are shown in the API's order, not re-sorted.
- Router: `{ path: '/intrebari', name: 'questions', component: QuestionsView }`, `{ path: '/intrebari/:id', name: 'question', component: QuestionDetailView }`. Drawer: `prepend-icon="mdi-forum"`, title "Întrebări".
- Tests T10–T12; manual checks M1–M3.

## Interfaces and data

| Method and path | Responses |
| --- | --- |
| `GET /api/questions[?subject=<id>][&status=open\|answered]` | 200 `[{ id, title, subject, category, author?, anonymous, status, stats, createdAt }]`, newest first, at most 50; 400 `{ error }` for an empty or repeated `subject` or another `status` |
| `GET /api/questions/:id` | 200 `{ …summary, body, acceptedAnswerId, answers: [{ id, body, author: { id, displayName, role }, votes, createdAt }] }`; 404 `{ error }` |

- `author` is absent when `anonymous` is true; answers with `hidden: true` are absent; dates are ISO strings.
- Data model unchanged. New configuration: `firestore.indexes.json`. Routes `/intrebari`, `/intrebari/:id`. No new dependency.

## Tests

API tests write questions `test-questions-1…4` with `createdAt` in 2100 (newer than any hand-entered question, so `limit(50)` keeps them) and answers of `test-questions-1`; `after` deletes them (`TEST-6`).

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `api/test/questions.test.js` | list: the test questions come newest first; `createdAt` is a string | R1 | new |
| T2 | same | `?subject=…&status=open` returns only the matching test question | R2 | new |
| T3 | same | `?status=closed` returns 400 with `error` | R2 | new |
| T4 | same | detail: answers are [accepted, 5 votes, 1 vote]; the hidden answer is missing | R4, R5 | new |
| T5 | same | detail of a missing ID returns 404 with `error` | R4 | new |
| T6 | same | the anonymous question has no `author` in list and detail | R5 | new |
| T7 | `web/src/stores/__tests__/questions.spec.js` | `fetchQuestions({ subject: 's1', status: 'open' })` calls `/questions?subject=s1&status=open` and fills `questions` | R7 | new |
| T8 | same | two calls, the first answers last: `questions` holds the second's result | R7 | new |
| T9 | `web/src/stores/__tests__/subjects.spec.js` | the same stale-response case for `fetchSubjects` | R7 (F2) | new |
| T10 | `web/src/components/__tests__/QuestionList.spec.js` | one `QuestionCard` per question; the anonymous one shows "Anonim" (mounted with Vuetify and the app router, because the card links) | R8 | new |
| T11 | `web/src/views/__tests__/QuestionsView.spec.js` | clicking "Rezolvate" calls `/questions?status=answered` | R9 | new |
| T12 | `web/src/views/__tests__/QuestionDetailView.spec.js` | answers render in the API's order with "Acceptat"; a 404 shows "Întrebarea nu există" | R10 | new |
| — | `api/test/subjects.test.js` | T2 also requires the year-1 test subjects | R12 (F1) | existing, strengthened (`TEST-8`: its requirement changed) |

Stale-response test: `mockReturnValueOnce` two promises whose `resolve` the test calls in reverse order.

Commands: `test` and `lint` from `AGENTS.md` (emulators running). Checks without a test:

- M1 (R3): `node -e "console.log(require('./firestore.indexes.json').indexes.length)"` prints 3; each filtered query of `listQuestions` has its index; the emulators start without error.
- M2 (R6): `grep -rn "db\." api/src | grep -v "src/storage/"` prints nothing.
- M3 (R9–R11): with emulators, API and app running and questions entered in the Emulator UI, choose a subject and a status, open a card; at 360 px in DevTools neither view scrolls sideways.

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| None | | |

## Size

- Production code: about 280 changed lines in 12 files (step 1 is format-only and not counted: about 10 lines of real change); new runtime dependencies: none.
- Increment budget: lines fit; files 12, over 10, as the scope accepted (answers stay in the detail view, no extra component).

## Risks

- The emulator ignores missing indexes: a wrong `firestore.indexes.json` shows only on a real project. Mitigation: M1 compares each query with the file.
- A question entered by hand without `createdAt` as a timestamp breaks `toDate()` (500). Mitigation: the scope requires every field; the README note for testing names the type.
- Reformatting in step 1 hides real changes in the diff. Mitigation: step 1 is its own commit, with only F1 and F4 as real changes.

## Changes since the previous version

None (version 1).
