---
task: questions-read
artifact: scope
version: 1
status: confirmed        # draft | confirmed (only after the user confirms)
branch: questions-read
roadmap_item: questions-read
---

# Scope: Reading questions

## Goal

Anyone can open the questions page, filter questions by subject and status, newest first, and open a question to read its answers, all read from Firestore through the API. The pattern of subjects-read is reused; its open debt (TD-subjects-read-F1 to F4) is paid first.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | `GET /api/questions` returns 200 with at most 50 questions `{ id, title, subject, category, author, anonymous, status, stats, createdAt }`, newest first (`orderBy('createdAt', 'desc')`, `limit(50)`) | Given three questions with different dates, when the route is called, then they come newest first. |
| R2 | `?subject=<id>` and `?status=open\|answered` filter with `where`, alone or together; another `status` returns 400 `{ error }` | Given questions of two subjects and both statuses, when both filters are sent, then only the matching ones return; `?status=x` returns 400. |
| R3 | `firestore.indexes.json` (referenced from `firebase.json`) declares the composite indexes for subject + createdAt, status + createdAt, subject + status + createdAt (`DATA-7`) | Given the file, when it is compared with the queries of R1 and R2, then each filtered query has an index. |
| R4 | `GET /api/questions/:id` returns 200 with the question and `answers`: accepted answer first, then by `votes` descending; 404 `{ error }` when missing | Given a question with three answers, one accepted, when it is requested, then the accepted one is first and the others are ordered by votes; an unknown ID returns 404. |
| R5 | Privacy: a question with `anonymous: true` is returned without `author` (list and detail); answers with `hidden: true` are not returned | Given an anonymous question and a hidden answer, when both routes are called, then no `author` and no hidden answer appear in the body. |
| R6 | Layers route → controller → storage (D27); only storage calls Firestore | Given the code, when `api/src/` is searched for `db.`, then it appears only in `storage/`. |
| R7 | Pinia store `questions`: `questions`, `question`, `loading`, `error`, `fetchQuestions(filters)`, `fetchQuestion(id)`; a response that is not for the latest request is ignored; the same fix in the subjects store (TD-subjects-read-F2) | Given two requests where the first answers last, when both finish, then the store holds the second one's result. |
| R8 | `QuestionCard` (title, subject name, status chip "Deschisă"/"Rezolvată", author or "Anonim", answer count, date) and `QuestionList`, data only through props (D29) | Given a list as props, when `QuestionList` mounts, then it renders one card per question, and an anonymous one shows "Anonim". |
| R9 | View `/intrebari` (drawer "Întrebări"): subject select (from the subjects store) and status filter (Toate, Deschise, Rezolvate), loading, empty ("Nu există întrebări"), error with "Reîncearcă"; a card opens `/intrebari/:id` | Given the API and emulator run, when a subject and a status are chosen, then only matching cards are shown. |
| R10 | View `/intrebari/:id`: title, body, subject, author or "Anonim", date, status, then the answers (author name and role, votes, an "Acceptat" mark); loading, error and "Întrebarea nu există" for 404 | Given a question with answers, when its page opens, then all its visible answers are shown in R4's order. |
| R11 | Responsive: at 360 px one card per row, no horizontal scroll on both views | Given width 360 px, when each view loads, then nothing scrolls sideways. |
| R12 | Debt paid: subjects files formatted and `else` after `return` removed (TD-F3, F4, one `refactor` commit first); subjects T2 also checks the year-1 subjects are present (TD-F1) | Given the subjects tests, when a filter returns nothing, then T2 fails. |

## Out of scope

- Materials (`materials-read`, the next task), the subject detail page
- Category filter: no `categories` data or route yet (follow-up)
- Authentication, writing, votes, accepting answers (`firebase-auth`, `questions-write`)
- Pagination beyond 50 (`questions-infinite-scroll`), search, multi-sort
- Seed script: test data is entered by hand in the Emulator UI

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Two tasks: questions-read, then materials-read | each near the budget; reviews stay readable | two rounds of the workflow | chosen |
| One task for both | what was first asked | about 20 files and 500 lines, twice the budget | rejected |
| API for both, then UI for both | API task fits | nothing visible in the first; UI task still about 13 files | rejected |
| `orderBy` + `limit` in Firestore with `firestore.indexes.json` | scales; `DATA-7` | 3 composite indexes; the emulator does not check them | chosen |
| Sort in JavaScript (as D28) | no index | reads the whole unbounded collection | rejected |
| API drops `author` of anonymous questions | no data leak without auth | `questions-write` must keep it for the author | chosen |
| Answers: accepted first, then votes | best answers on top | a sort in JavaScript (answers per question are few) | chosen |
| Answers by date | simplest | good answers can be at the bottom | rejected |

Sources:

- https://firebase.google.com/docs/firestore/query-data/index-overview
- https://firebase.google.com/docs/firestore/query-data/configure-indexes-json
- https://github.com/firebase/firebase-tools/issues/2027 (the emulator runs queries without their index)

## Constraints and assumptions

- No new dependency in `api/` or `web/`.
- Test questions and answers are entered in the Emulator UI with every field of the data model; `createdAt` is a Firestore timestamp.
- API tests write their own documents with known IDs and do not clear collections (`TEST-6`).
- "Rezolvată" means `status: "answered"`.
- **Guided development:** the student writes the production code and the first test of each kind; the agent explains, hints and reviews.

## Impact

- Code areas touched: `api/src/app.js`, new `api/src/routes/questions.js`, `controllers/questions.js`, `storage/questions.js`; `firebase.json`, new `firestore.indexes.json`; `web/src/App.vue`, `router/index.js`, `stores/subjects.js`, new `stores/questions.js`, `components/QuestionCard.vue`, `QuestionList.vue`, `views/QuestionsView.vue`, `QuestionDetailView.vue`; the subjects files reformatted (R12); tests in `api/test/` and `web/src/**/__tests__/`
- Blast radius: low; subjects behavior changes only for the stale-response fix
- Increment budget: about 270 lines and 11 production files without the configuration files and the formatting-only refactor; slightly over 10 files, accepted because answers are rendered in the detail view, not a separate component

## Split and placeholders

The request (questions-read and materials-read together) is split: this task is questions-read; materials-read follows as roadmap item 6. No placeholders needed.

## Follow-ups

- questions-category-filter: `?category=` and a category select, once categories exist (seed-data or an admin task)

## Open questions

- None
