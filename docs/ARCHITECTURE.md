# Architecture

## Overview

A single-page app in Vue 3 (`web/`) talks to a REST API in Node.js 22 and Express 5 (`api/`) over JSON. The API is the only component that writes to Cloud Firestore, through the Firebase Admin SDK. Users sign in with Firebase Authentication in the browser; the app sends the Firebase ID token in the `Authorization` header and the API verifies it. The API foundation (`api-foundation`), the app foundation (`web-foundation`), the Firestore connection with the local emulators (`firestore-connection`), reading subjects (`subjects-read`) and reading questions (`questions-read`) exist; the other components appear with the increments in `docs/ROADMAP.md`.

## Components

| Component | Location | Responsibility |
| --- | --- | --- |
| Vue app | `web/src/` | views, reusable components, router with navigation guards, Pinia stores, API client |
| App shell | `web/src/App.vue` | app bar with menu button and title, navigation drawer (open beside the content on wide screens, hidden on phones), `RouterView` in `v-main` |
| Vuetify plugin | `web/src/plugins/vuetify.js` | loads Vuetify's styles and the `@mdi/font` icons, creates the Vuetify instance; components auto-imported by `vite-plugin-vuetify` |
| Home view | `web/src/views/HomeView.vue` | `/`: checks `GET /api/health` and shows whether the API answers, with a retry button |
| Subjects view | `web/src/views/SubjectsView.vue` | `/materii` (drawer "Materii"): year filter, loading, error with retry, empty text and the list; loads through the subjects store |
| Subjects store | `web/src/stores/subjects.js` | Pinia setup store: `subjects`, `loading`, `error`, `fetchSubjects(year)`; ignores a response that is not for the latest request (D33) |
| Subject list and card | `web/src/components/SubjectList.vue`, `SubjectCard.vue` | data only through props, no API call or store; grid of 1 / 2 / 3 cards per row; the empty text stays in the view |
| Questions view | `web/src/views/QuestionsView.vue` | `/intrebari` (drawer "Întrebări"): subject select (from the subjects store) and status filter, loading, error with retry, empty text and the list |
| Question detail view | `web/src/views/QuestionDetailView.vue` | `/intrebari/:id`: the question and its answers in the API's order, "Acceptat" mark, "Întrebarea nu există" for 404; reads the ID once |
| Questions store | `web/src/stores/questions.js` | Pinia setup store: `questions`, `question`, `loading`, `error`, `fetchQuestions(filters)`, `fetchQuestion(id)`; one request counter for both actions (D33) |
| Question list and card | `web/src/components/QuestionList.vue`, `QuestionCard.vue` | data only through props (D29); 1 / 2 cards per row; the card links to `/intrebari/:id` |
| Dev proxy | `web/vite.config.js` | the Vite dev server sends `/api/*` to `http://localhost:3000`, so the browser sees one origin |
| API client | `web/src/api/client.js` | `apiRequest(path, options)`: adds `/api`, returns the JSON body, rejects with an `Error` with `status` (0 without a response) and `message`; the ID token comes with firebase-auth |
| Express app | `api/src/app.js` | `createApp(config)`: request logger, `helmet`, CORS, JSON parser, routes, 404 and error handlers; built separately from the server |
| Configuration | `api/src/config.js` | `readConfig(env)`: `CORS_ORIGIN` and `FIREBASE_PROJECT_ID` required, and one of `FIRESTORE_EMULATOR_HOST`, `GOOGLE_APPLICATION_CREDENTIALS`; `PORT` default 3000 |
| Server | `api/src/server.js` | reads the configuration and listens on `PORT`; exits on an invalid configuration |
| Routes and controllers | `api/src/routes/`, `api/src/controllers/` | HTTP: parse and validate input, call services, choose the status code |
| Services | `api/src/services/` | business rules: who may do what, copies to update, counters |
| Storage | `api/src/storage/` | the only code that calls Firestore |
| Subjects API | `api/src/routes/subjects.js` → `controllers/subjects.js` → `storage/subjects.js` | `GET /api/subjects[?year=]` (year validated, 400) and `GET /api/subjects/:id` (404); the pattern for questions and materials |
| Questions API | `api/src/routes/questions.js` → `controllers/questions.js` → `storage/questions.js` | `GET /api/questions[?subject=&status=]` (validated, 400) and `GET /api/questions/:id` with its answers (404); storage names every field sent (D31) |
| Firestore module | `api/src/firestore.js` | `initializeApp({ projectId })` once, exports `db`; no credential or emulator code, the SDK reads `FIRESTORE_EMULATOR_HOST` or `GOOGLE_APPLICATION_CREDENTIALS` |
| Firebase emulators | `firebase.json`, `.firebaserc` | Auth 9099, Firestore 8080, Emulator UI 4000, demo project `demo-study-buddy`; used by `dev` and the API tests |
| Firestore indexes | `firestore.indexes.json` (referenced from `firebase.json`) | composite indexes on `questions`: `subject.id`, `status`, `subject.id` + `status`, each with `createdAt` descending (D30) |
| Auth middleware | `api/src/middleware/auth.js` | `authenticate` (verifies the ID token, loads the profile), `requireRole(...roles)` |
| Seed script | `api/scripts/seed.js` | fake data with Faker |
| Security rules | `firestore.rules`, `storage.rules` | deny browser access, except the reads named in the decisions; `firestore.rules` denies everything for now, `storage.rules` comes with materials-upload |

## Data model

Modeled for the app's reads: a document holds what one screen shows, related data is copied as `{ id, name }`, and relations are kept by ID (`DATA-1`).

| Collection | Fields | Read by |
| --- | --- | --- |
| `users/{uid}` | `displayName`, `email`, `role: "student" \| "mentor" \| "moderator" \| "admin"`, `program: "bachelor" \| "master"`, `year: number`, `mentorSubjects: [{ id, name }]`, `points: number`, `streak: { days, lastAnswerDate }`, `badges: [{ id, name, earnedAt }]`, `buddy: { species: "owl" \| "fox" \| "panda", color, name, stage }`, `createdAt` | profile, auth middleware |
| `categories/{id}` | `name`, `icon` | question filters |
| `subjects/{id}` | `name`, `year: 1-3`, `semester: 1-2`, `stats: { questions, materials }` | subjects view |
| `questions/{id}` | `title`, `body`, `subject: { id, name, year }`, `category: { id, name }`, `author: { id, displayName }`, `anonymous: boolean`, `status: "open" \| "answered"`, `acceptedAnswerId`, `stats: { answers, votes }`, `createdAt`, `updatedAt` | questions list (one query), question page |
| `questions/{id}/answers/{id}` | `body`, `author: { id, displayName, role }`, `votes: number`, `hidden: boolean`, `createdAt` | question page |
| `questions/{id}/answers/{id}/votes/{uid}` | `createdAt` (the document ID is the voter, so one vote per user) | vote check |
| `materials/{id}` | `title`, `description`, `type: "exam" \| "test" \| "summary" \| "notes"`, `academicYear`, `subject: { id, name, year }`, `author: { id, displayName }`, `fileUrl`, `text` (extracted, for the AI), `hidden: boolean`, `createdAt` | materials list, subject page |
| `mentorships/{id}` | `student: { id, displayName, year }`, `mentor: { id, displayName }`, `participantIds: [uid, uid]`, `subject: { id, name }`, `status: "pending" \| "active" \| "refused" \| "ended"`, `lastMessage: { text, at }`, `createdAt` | "my mentorships" lists, chat header |
| `mentorships/{id}/messages/{id}` | `senderId`, `text`, `createdAt` | chat, read live |
| `reports/{id}` | `target: { type, id, path, excerpt }`, `reason`, `reportedBy: { id, displayName }`, `status: "open" \| "resolved"`, `decision`, `moderatorId` | moderator queue |
| `studySets/{id}` | `material: { id, title }`, `subject: { id, name }`, `author: { id, displayName }`, `flashcards: [{ front, back }]`, `questions: [{ text, options: [4], correctIndex, explanation }]`, `status: "draft" \| "published"` | practice view (bounded lists, so arrays) |
| `users/{uid}/attempts/{id}` | `studySet: { id, title }`, `score`, `total`, `createdAt` | the student's progress |

## Main flow

Creating a question: the form in `web/` validates the fields and calls the questions store; the store calls `POST /api/questions` through the API client, with the ID token. `authenticate` verifies the token and loads `users/{uid}`; the controller validates the body (400 with field errors); the service reads the subject and category, copies `{ id, name }` into the new question and increments `subjects/{id}.stats.questions` in the same batch; the API returns 201 with the question; the store adds it to its list and the view shows it.

## Decisions

| ID | Decision | Reason | Alternatives | Task |
| --- | --- | --- | --- | --- |
| D1 | One repository with `web/` and `api/` | one history and one pull request per task, as the course workflow expects | two repositories: changes that touch both would need two pull requests | before the first task |
| D2 | Only the API writes to Firestore, with the Admin SDK; `firestore.rules` deny all writes from the browser | business rules (who may delete, copies, counters, points) run where the user cannot change them | writes from the browser guarded only by security rules: rules cannot express the batch updates and would allow cheating on points | before the first task |
| D3 | Firebase Authentication with two providers: Google (the institutional Google accounts) and e-mail with password; the API verifies the ID token with `verifyIdToken` and accepts only verified e-mails of the faculty domain, so an e-mail account must first confirm its address through the verification e-mail | Google is one click and already verified; e-mail and password works for anyone whose institutional address is not a Google account; Firebase stores the passwords, the API never sees them | Google only: simpler, but excludes accounts that are not on Google; own JWT and bcrypt in the API: passwords stored by our code, more risk | before the first task |
| D4 | The role is stored in `users/{uid}` and read by `authenticate` on every request | a role change applies on the next request and is easy to show and explain | custom claims in the token: no extra read, but a change applies only after the token refreshes | before the first task |
| D5 | Denormalized model: questions and materials copy `subject`, `category` and `author` as `{ id, name }`; answers are a subcollection | the questions list and a question page need one query each; answers can grow without limit, so they do not go in an array | normalized collections joined in the API: one extra read per related document, the SQL style the course penalizes | before the first task |
| D6 | Renaming a subject or category updates its copies in one batch (`where("subject.id", "==", id)`); deleting one that is still used returns 409 | copies stay consistent; no data disappears by accident | cascade delete: simpler for the admin, but deletes students' questions and materials | before the first task |
| D7 | Validation in the app for quick feedback and in the API as the authority (`API-5`) | the API must never accept invalid data, whatever the client | validation only in the app: any HTTP client could bypass it | before the first task |
| D8 | Pinia: one store per resource (`auth`, `subjects`, `questions`, `materials`) holding lists, the current item, loading and error state | views stay thin and share data without refetching | state in each component: duplicated requests and state that goes out of sync | before the first task |
| D9 | Vuetify for components and the responsive grid | a consistent, responsive layout with little CSS, as the assignment recommends | hand-written CSS: more effort; Tailwind: utility classes, no ready components | before the first task |
| D10 | API tests with `node:test` against the Firebase emulators; app tests with Vitest | no real project touched by tests (`TEST-5`); the frameworks the course names | Jest or Mocha: an extra framework with no benefit here | before the first task |
| D11 | Only students take part: roles `student`, `mentor`, `moderator`, `admin`; no role for teaching staff | the professor allowed it; fewer roles to secure and test | a "series mentor" role for teaching staff, kept as a future direction | before the first task |
| D12 | Chat messages are written by the API and read live by the app through a Firestore listener; `firestore.rules` allow reading `mentorships/{id}/messages` only when `request.auth.uid in get(/databases/$(database)/documents/mentorships/$(id)).data.participantIds` | real time without letting the browser write; only the two participants can read | polling the API every few seconds: simpler rules, but delays and wasted requests; WebSockets in Express: a second real-time system to build | before the first task |
| D13 | AI calls (Bit, flashcards, quizzes) only from the API, with the key in `api/.env`, a rate limit, and the mentor's review before anything is published | the key never reaches the browser; generated content can be wrong | calling the AI from the browser: exposes the key | before the first task |
| D14 | Buddy's stage follows fixed point thresholds kept in one API module (`egg` 0, `hatchling` 50, `young` 200, `grown` 500, `wise` 1000, `legend` 2500); the API stores the stage on the user when points change and sends a notification when it rises | the thresholds are easy to show and change in one place, and the client cannot raise its own stage | thresholds in a Firestore `config` document: changeable without a deploy, but one more read and more to secure | before the first task |
| D15 | `helmet` and `cors` as runtime dependencies beside `express`, an exception to the budget of one | tested middleware for headers and preflight instead of security code of our own (`SEC-7`) | CORS written by hand | api-foundation |
| D16 | Request log from an own middleware (`res.on("finish")`): method, path without query string, status, duration | no dependency, a few lines; never logs tokens, headers or bodies (`SEC-10`) | `morgan`: one more dependency | api-foundation |
| D17 | `.env` loaded by `node --env-file-if-exists=.env`; `node --watch` for reload; so Node ≥ 22.9 | built into Node, no code or dependency | `dotenv`, `nodemon` | api-foundation |
| D18 | `web/` generated with create-vue 3.24 (`--router --pinia --vitest --eslint --bare`, JavaScript); `web/` needs Node `^22.18` or `>= 24.12` (Node 24 LTS used) | current versions and no demo code to remove | older create-vue for Node 22.12: outdated packages; `npm create vuetify`: conflicts with create-vue | web-foundation |
| D19 | `web/` uses ES modules (`import`/`export`), unlike `JS-6` (CommonJS) | Vite and create-vue generate ES modules; the API keeps CommonJS | CommonJS in `web/`: not supported by Vite's config and sources | web-foundation |
| D20 | Vuetify through `vite-plugin-vuetify` (auto-import) with `@mdi/font` icons; `@mdi/font` is a second runtime dependency, an exception to the budget like D15 | tree-shaken components without manual imports; any icon by name with one import | all components imported: larger bundle; `@mdi/js`: one import per icon; icon font from a CDN: needs the Internet | web-foundation |
| D21 | The home view calls the API client directly, without a Pinia store, a deviation from `VUE-2`/`VUE-4` | one call with local state; a store would be extra code for no shared data | a `health` store: follows the rules literally | web-foundation |
| D22 | The dev proxy target is fixed to `http://localhost:3000`, the API's default port | no configuration needed; no CORS in development | target from `web/.env`: one more variable with no current need | web-foundation |
| D23 | The emulator is selected only by `FIRESTORE_EMULATOR_HOST`, which the Admin SDK reads itself; the API refuses to start without it or `GOOGLE_APPLICATION_CREDENTIALS` | no connection code of our own (`DATA-4`); the startup check stops a silent fallback to a real project | own `USE_EMULATOR` flag; choice by `NODE_ENV` | firestore-connection |
| D24 | Local project ID `demo-study-buddy` | the `demo-` prefix keeps the emulators away from real resources; no account needed | a real project from the start | firestore-connection |
| D25 | Rules tested with `fetch` to the emulator's REST API, without authentication | no dependency | `@firebase/rules-unit-testing`: one more dependency to learn | firestore-connection |
| D26 | Java 21 (JDK) is required for the emulators; the `emulators` command starts only Auth and Firestore until materials-upload adds Storage | current Firebase CLI needs Java 21+; Storage is not configured yet | — | firestore-connection |
| D27 | Read routes without a service layer: route → controller → storage, while a resource has no business rules | a service that only forwards calls adds a file and nothing to explain; it comes with the first rule (subjects-write) | all four layers now | subjects-read |
| D28 | Subjects are read whole and sorted in JavaScript (year, semester, name); only an equality filter on `year` in Firestore | about 30 subjects, so no composite index (`DATA-7`); not a model for unbounded collections such as questions, which use `orderBy` and an index | `where` + `orderBy` with `firestore.indexes.json` | subjects-read |
| D29 | List and card components take data only through props and show no empty text; the view loads through the store and owns the states | the components can be reused on other pages with other texts (`VUE-2`) | the list shows its own empty text | subjects-read |
| D30 | Questions are sorted and limited in Firestore (`orderBy("createdAt", "desc")`, `limit(50)`), with one composite index per filter combination in `firestore.indexes.json` | the collection is unbounded; the API never reads it whole (`DATA-7`); the emulator does not check indexes, so the file is compared with the queries by hand | sort in JavaScript as D28: reads every question | questions-read |
| D31 | The API drops `author` of an anonymous question and every answer with `hidden: true`; storage names each field it sends | no data leak before authentication exists; a new field never leaks by accident (`SEC-10`) | hide them in the app: the data would still reach the browser | questions-read |
| D32 | Answers are sorted in JavaScript: the accepted one first, then by `votes` descending | few answers per question; the order needs `acceptedAnswerId`, which Firestore cannot sort by | by date: good answers can end at the bottom | questions-read |
| D33 | Each store counts its requests and applies only the result of the latest one | fast filter clicks cannot show an older list; a few lines, no dependency | cancel requests with `AbortController`: more code in the API client | questions-read |
