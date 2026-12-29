---
task: questions-read
artifact: pr
branch: questions-read
base: main
updated_commit: none     # HEAD after updating the branch from the base branch, if it was updated
pr: https://github.com/mariazorila4/Study_Buddy_Mentoring_Platform/pull/8
---

# feat(questions): read questions and answers

## Summary

Anyone can open the questions page (`/intrebari`), filter questions by subject and status, newest first, and open a question (`/intrebari/:id`) to read its answers, accepted first, then by votes. Everything is read from Firestore through the API, which hides the author of anonymous questions and never sends hidden answers. The open debt of subjects-read (TD-subjects-read-F1 to F4) is paid first.

## Changes

- Subjects debt (`763f8c7`, `refactor`): subjects files formatted (F3), `else` after `return` removed in `getSubjectById` (F4), subjects T2 also requires the year-1 subjects to be present (F1).
- Questions API (`6a69a80`): `GET /api/questions` with optional `subject` and `status` (`open`, `answered`) filters, `orderBy("createdAt", "desc")`, `limit(50)`; 400 for an unknown `status` or a non-string `subject`. `GET /api/questions/:id` with its `answers`; 404 when missing. Route → controller → storage (`api/src/{routes,controllers,storage}/questions.js`); fields are named one by one, `author` dropped when `anonymous`, `hidden` answers dropped.
- Indexes: `firestore.indexes.json` with three composite indexes (subject, status, subject + status, each + `createdAt` desc), referenced from `firebase.json`.
- Store and components (`b28f02b`): Pinia store `questions` (`fetchQuestions`, `fetchQuestion`) that ignores a response that is not for the latest request; the same fix in the subjects store (F2). `QuestionCard` and `QuestionList`, data only through props.
- Views (`61e05bf`): `QuestionsView` with a subject select and a status toggle (Toate, Deschise, Rezolvate), `QuestionDetailView` with the answers; loading, empty, error with "Reîncearcă" and "Întrebarea nu există"; routes `/intrebari`, `/intrebari/:id`; drawer item "Întrebări".
- Size: about 340 changed lines of production code in 12 files plus the two Firebase config files, as the scope accepted; no new dependency.

## How to test

```bash
npm ci --prefix api && npm ci --prefix web
firebase emulators:start --only auth,firestore   # in another terminal; the API tests need it
npm --prefix api test && npm --prefix web run test:unit -- --run
```

Result on `61e05bf`: api 26 passed, web 17 passed, 0 failed; lint reports nothing; build succeeds.

Manual checks (test report, round 1):

- With the emulators, the API (`npm --prefix api run dev`) and the app (`npm --prefix web run dev`) running, enter subjects and questions in the Emulator UI (port 4000): `createdAt` as a timestamp, `subject: { id, name, year }`, `status` `open` or `answered`, `anonymous` boolean, answers in the `answers` subcollection (`votes`, `hidden`, `author: { id, displayName, role }`).
- `/intrebari`: the subject and status filters show only matching cards; an anonymous question shows "Anonim".
- `/intrebari/<id>`: the accepted answer first, then by votes, no hidden answer; an unknown id shows "Întrebarea nu există".
- At 360 px neither view scrolls sideways.
- `?status=x`, an empty or repeated `subject` → 400 `{ error }`; `POST /api/questions` → 404 (no write route).

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- No placeholders (`tech-debt.md` has no rows).
- Accepted in the code review, to be recorded by task-doc-updates:
  - F1: `web/src/views/SubjectsView.vue` still has two unformatted spots (rest of TD-subjects-read-F3).
  - F2: a comment in `api/src/storage/questions.js` is 101 columns.
  - F3: `QuestionDetailView.vue` repeats `status === 'answered'` instead of an `isAnswered` computed, like the card.
  - F4: two styles of the stale-response test (`deferred()` and inline resolvers).
  - F5: fixed Romanian plural ("1 răspunsuri", "1 voturi"), a known issue.

## Follow-ups

- materials-read: the next roadmap task.
- Category filter: needs `categories` data and a route.
- questions-infinite-scroll: pagination beyond 50 questions.
- KI-subjects-read-1: an id Firestore rejects (`a%2Fb`, `__x__`) gives 500 on `/api/questions/:id` too.
- `QuestionDetailView` reads the id once; a link from one question to another would need a `watch` on the route.
