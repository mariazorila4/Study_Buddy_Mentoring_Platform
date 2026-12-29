# Roadmap

Each item is one increment, developed as a task (see `AGENTS.md`). Status: planned or done. Items 1–14 are the required stages of the assignment, in order. Items 15–20 are the features from the proposal the professor approved (mentoring chat, moderation, rewards, AI assistant) and file upload for materials; 21–24 are extras. Items 15 and later start only when 1–14 are done.

| # | Slug | Increment | Stage | Status | Pull request |
| --- | --- | --- | --- | --- | --- |
| 1 | api-foundation | `api/`: Express 5 app built separately from the server, configuration from `api/.env`, request logging, `helmet`, CORS for the app's origin, `GET /api/health`, JSON responses for unknown routes and errors, ESLint and `node:test` setup | 1. Express project | done | [#1](https://github.com/mariazorila4/Study_Buddy_Mentoring_Platform/pull/1) |
| 2 | web-foundation | `web/`: project created with create-vue (Vue Router, Pinia, Vitest, ESLint), Vuetify, app shell (app bar, navigation drawer, main view), Vite proxy from `/api` to the API, a home view that shows the API health | 2. Vue project | done | [#3](https://github.com/mariazorila4/Study_Buddy_Mentoring_Platform/pull/3) |
| 3 | firestore-connection | `api/src/firestore.js`: Admin SDK initialized once, emulator selected by `FIRESTORE_EMULATOR_HOST`; `firebase.json` with the Auth and Firestore emulators (Storage moved to item 18); `firestore.rules` that deny every read and write from the browser | 3. Firestore connection | done | [#5](https://github.com/mariazorila4/Study_Buddy_Mentoring_Platform/pull/5) |
| 4 | subjects-read | `GET /api/subjects` (filter by year) and `GET /api/subjects/:id`; reusable list and card components; subjects view, responsive | 4. Reading data | done | [#7](https://github.com/mariazorila4/Study_Buddy_Mentoring_Platform/pull/7) |
| 5 | questions-read | `GET /api/questions` (filter by subject and status, newest first, at most 50; the category filter moved to questions-category-filter) and `GET /api/questions/:id` with its answers; questions list and question detail views | 4. Reading data | done | [#8](https://github.com/mariazorila4/Study_Buddy_Mentoring_Platform/pull/8) |
| 6 | materials-read | `GET /api/materials` (filter by subject and type) and `GET /api/materials/:id`; materials view, also shown on the subject's page | 4. Reading data | planned | |
| 7 | seed-data | `api/scripts/seed.js` with Faker: categories, subjects, users (students, mentors, one admin), questions with copied subject, category and author, answers, materials; writes to the emulator by default | 5. Test data | planned | |
| 8 | firebase-auth | Firebase Authentication with Google and with e-mail and password; registration sends the verification e-mail; API middleware `authenticate` (verifies the ID token, accepts only verified e-mails of the faculty domain: 403 for another domain or an unverified address) and `requireRole`; profile in `users/{uid}` with `role` and `year`, created on first sign-in by `POST /api/users/me`; sign-in view (Google button and e-mail form), registration and forgotten-password views, auth store in Pinia, navigation guards; may be split into an API task and an app task | 6. Authentication | planned | |
| 9 | subjects-write | `POST`, `PATCH`, `DELETE /api/subjects` for admins, with validation; a rename updates the copies in questions and materials in one batch; deleting a subject that has questions or materials returns 409 | 7. Write operations | planned | |
| 10 | questions-write | `POST /api/questions` (authenticated), `PATCH` and `DELETE` (author or admin); `POST /api/questions/:id/answers` (mentors), `DELETE` an answer (author or admin), accepting an answer (question author); one up-vote per user on an answer (`answers/{id}/votes/{uid}`); anonymous questions hide the author from other students; counters updated with `FieldValue.increment` | 7. Write operations | planned | |
| 11 | materials-write | `POST /api/materials` (mentors), `PATCH` and `DELETE` (author or admin), with validation; the file is a link placeholder until item 16 | 7. Write operations | planned | |
| 12 | crud-ui-questions | forms to create and edit questions and answers, delete with confirmation, questions store in Pinia | 8. CRUD in the app | planned | |
| 13 | crud-ui-subjects-materials | admin forms for subjects; mentor forms for materials; subjects and materials stores in Pinia | 8. CRUD in the app | planned | |
| 14 | validation-messages | validation rules on every form field, with messages; API errors (400 field errors, 401, 403, 404, 409) shown next to the field or as a notification | 9. Validation messages | planned | |
| 15 | mentorship-requests | `POST /api/mentorships` (a student asks a mentor), `PATCH` to accept or refuse (the mentor), `DELETE` to end it (either side); mentors list filtered by subject; mentor and student views of their requests | Agreed feature | planned | |
| 16 | mentor-chat | real-time chat for an accepted mentorship: messages sent with `POST /api/mentorships/:id/messages`, read live with a Firestore listener; `firestore.rules` allow that read only to the two participants | Agreed feature, Extra (+5) | planned | |
| 17 | moderation | `moderator` role; `POST /api/reports` on a question, answer, material or message; moderator queue to hide, restore or delete the content and close the report | Agreed feature | planned | |
| 18 | materials-upload | Storage emulator and `storage.rules`, `storage` back in the `emulators` command; file upload to Firebase Storage through the API (type and size checked), download link on the material | Extra (+5) | planned | |
| 19 | points-and-badges | points for accepted and up-voted answers, for materials and for good questions; daily answer streak ("foculeț"); badges; Buddy, the student's own creature, grows with the points: egg, hatchling, then larger stages, each with its own picture; the student picks the species (owl, fox or panda), one of five colors (applied with CSS) and a name when the egg hatches; 16 original drawings (one egg, five stages per species); all points and stages computed only by the API, with a notification on each new stage | Agreed feature | planned | |
| 20 | ai-assistant | "Bit": before a question is posted, the API asks an AI model which solved questions match it and shows their answers; the key stays on the server; rate limit | Agreed feature | planned | |
| 21 | ai-flashcards-quizzes | from a material's text, the API has the AI model draft flashcards and multiple-choice questions; the mentor reviews and publishes them; students practise and see their score | Extra (own idea) | planned | |
| 22 | multi-sort | sorting questions and materials by several criteria (for example votes, then date), with the needed Firestore indexes | Extra (+5) | planned | |
| 23 | deployment | app on Firebase Hosting, API on a hosted Node.js service, production Firestore and rules | Extra (+10) | planned | |
| 24 | questions-infinite-scroll | cursor pagination in `GET /api/questions` (`startAfter`), infinite scroll in the questions list | Extra (+5) | planned | |

## Follow-ups

Items found while working on other tasks, not yet scheduled.

| Slug | Description | Found in |
| --- | --- | --- |
| storage-emulator | Add the Storage emulator and `storage.rules`, restore `storage` in the `emulators` command of `AGENTS.md`; planned within item 18 | firestore-connection |
| format-firestore-files | Formatting of `api/src/firestore.js`, `firestore.rules` and `api/src/config.js:15` (review findings F1–F3, no behavior change): one `refactor(api)` commit in a later task | firestore-connection |
| questions-category-filter | `?category=` in `GET /api/questions` and a category select on `/intrebari`, with its index, once `categories` data and a route exist (seed-data or an admin task) | questions-read |
