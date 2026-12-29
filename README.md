# Study Buddy

A mentoring platform for the undergraduate students of one faculty. Students in years I–III ask questions about subjects, exams, scholarships and student life, and study from materials such as past tests; mentors (students in later years and master's students) answer and upload materials. Vue 3 app, Express API, Cloud Firestore and Firebase Authentication.

Status: the API foundation (`api/`), the Vue app foundation (`web/`) and the Firestore connection (Admin SDK, local emulators), reading subjects (API and `/materii` page) and reading questions (API, `/intrebari` and `/intrebari/:id` pages) are done; reading materials comes next. The increments are listed in `docs/ROADMAP.md`.

## Features

| Feature | Interface | Since |
| --- | --- | --- |
| API health check | `GET /api/health` → 200 `{ "status": "ok" }` | api-foundation |
| JSON errors: 404 for unknown routes, 400 for malformed JSON, 500 without details | every `/api` route | api-foundation |
| Security headers (`helmet`), CORS only for `CORS_ORIGIN`, one log line per request | every response | api-foundation |
| Responsive app shell: app bar, navigation drawer with "Acasă", "Materii" and "Întrebări" (open on wide screens, behind the menu button on phones) | `http://localhost:5173` | web-foundation |
| Home page shows whether the API answers: "API disponibil" or "API indisponibil", with "Reîncearcă" | `/` | web-foundation |
| One Firestore connection through the Admin SDK (`db` in `api/src/firestore.js`), local emulator in development and tests | API code only (`api/src/storage/`) | firestore-connection |
| The browser cannot read or write Firestore: `firestore.rules` deny every client request | Firestore | firestore-connection |
| List subjects, sorted by year, semester, name, with an optional year filter (`year` other than 1, 2 or 3 → 400) | `GET /api/subjects[?year=1\|2\|3]` → 200 `[{ id, name, year, semester, stats }]` | subjects-read |
| One subject by ID, 404 when it does not exist | `GET /api/subjects/:id` → 200 `{ id, … }` or 404 `{ "error" }` | subjects-read |
| Subjects page: cards ("Anul I · Semestrul 1", question and material counts), year filter (Toate, Anul I–III), loading, empty ("Nu există materii") and error states with "Reîncearcă"; 1 / 2 / 3 cards per row | `/materii` | subjects-read |
| List questions, newest first, at most 50, with optional subject and status filters (another `status`, an empty or repeated `subject` → 400); the author of an anonymous question is not sent | `GET /api/questions[?subject=<id>][&status=open\|answered]` → 200 `[{ id, title, subject, category, author?, anonymous, status, stats, createdAt }]` | questions-read |
| One question with its answers: accepted first, then by votes; hidden answers are not sent; 404 when it does not exist | `GET /api/questions/:id` → 200 `{ …, body, acceptedAnswerId, answers: [{ id, body, author, votes, createdAt }] }` or 404 `{ "error" }` | questions-read |
| Composite indexes for the filtered questions queries (subject, status, subject + status, each with `createdAt` descending) | `firestore.indexes.json` | questions-read |
| Questions page: subject select and status filter (Toate, Deschise, Rezolvate), cards with subject, status, author or "Anonim", answer count and date; loading, empty ("Nu există întrebări") and error states with "Reîncearcă"; 1 / 2 cards per row | `/intrebari` | questions-read |
| Question page: title, body, subject, status, author or "Anonim", date, then the answers with author, role, votes and "Acceptat"; "Întrebarea nu există" for an unknown ID | `/intrebari/:id` | questions-read |
| The subjects and questions pages show only the answer to the latest request, so fast filter clicks cannot show an older list | `/materii`, `/intrebari` | questions-read |

## Requirements

- Node.js 24 LTS (or 22.18 or newer), with npm: `web/` needs it (create-vue); the API alone runs on 22.9 or newer. With nvm: `nvm use 24` in every terminal
- Firebase CLI (`npm install -g firebase-tools`) and Java 21 or newer (JDK), for the emulators; on WSL or Ubuntu: `sudo apt install openjdk-21-jdk`
- Locally no Firebase account is needed: the emulators use the demo project `demo-study-buddy` (`.firebaserc`). A real Firebase project with Authentication (Google and Email/Password providers) and Firestore comes with deployment; Storage later, for uploads (it needs the Blaze plan)
- Git, and GitHub CLI (`gh`) for pull requests
- Claude Code, with `.claude/skills` linked to `.agents/skills` (`mkdir .claude && ln -s ../.agents/skills .claude/skills`)

## Configuration

| Variable | File | Meaning |
| --- | --- | --- |
| `PORT` | `api/.env` | port of the API; 3000 when empty |
| `CORS_ORIGIN` | `api/.env` | required; the app's address allowed by CORS, for example `http://localhost:5173` |
| `FIREBASE_PROJECT_ID` | `api/.env` | required; `demo-study-buddy` locally, the real project ID otherwise |
| `FIRESTORE_EMULATOR_HOST` | `api/.env` | `127.0.0.1:8080` locally; empty for a real project. When it is set, the Admin SDK always uses the emulator |
| `GOOGLE_APPLICATION_CREDENTIALS` | `api/.env` | real project only: path to the service account key, outside the repository; empty locally |

Copy `api/.env.example` to `api/.env` and fill in the values. The API exits with an error that names the missing variable when `CORS_ORIGIN` or `FIREBASE_PROJECT_ID` is empty, or when both `FIRESTORE_EMULATOR_HOST` and `GOOGLE_APPLICATION_CREDENTIALS` are empty. Never commit `api/.env` or the key file.

## Run locally

The commands are in `AGENTS.md`: install, start the emulators, seed, then start the API and the app in two terminals. Until the seed script exists:

```bash
npm ci --prefix api && npm ci --prefix web
firebase emulators:start --only auth,firestore   # terminal 0: Auth 9099, Firestore 8080, Emulator UI http://127.0.0.1:4000
npm --prefix api run dev          # terminal 1: API on http://localhost:3000
npm --prefix web run dev          # terminal 2: app on http://localhost:5173
npm --prefix api test && npm --prefix web run test:unit -- --run   # node:test (needs the emulators running) and Vitest
npm --prefix api run lint && npm --prefix web run lint             # ESLint (and oxlint in web/)
npm --prefix web run build        # production build in web/dist/
```

The emulator runs queries without checking their indexes; on a real project, deploy `firestore.indexes.json` with `firebase deploy --only firestore:indexes`.

The API tests never read `api/.env`: they set the emulator variables themselves, so they cannot reach a real project. Without the emulators, the Firestore tests fail with the command to start them.

In development the app sends every `/api` request to `http://localhost:3000` through the Vite proxy, so the API must run on port 3000 and the browser needs no CORS. `web/` has no `.env` yet; it comes with firebase-auth.

## Manual API checks

With the API running and `CORS_ORIGIN=http://localhost:5173` (`TEST-9`):

```bash
curl -i localhost:3000/api/health                                    # 200 {"status":"ok"}, X-Content-Type-Options: nosniff
curl -i localhost:3000/api/nothing                                   # 404 {"error":"Route GET /api/nothing does not exist"}
curl -i -X POST -H 'Content-Type: application/json' -d '{bad' localhost:3000/api/health   # 400 {"error":"…"}
curl -i -H 'Origin: http://localhost:5173' localhost:3000/api/health # Access-Control-Allow-Origin: http://localhost:5173
curl -i -H 'Origin: http://evil.example' localhost:3000/api/health   # no Access-Control-Allow-Origin
curl -i 'localhost:3000/api/health?token=secret'                     # logged as "GET /api/health 200 1ms", no query string
curl -i localhost:3000/api/subjects                                  # 200, sorted by year, semester, name
curl -i 'localhost:3000/api/subjects?year=1'                         # 200, only year 1
curl -i 'localhost:3000/api/subjects?year=5'                         # 400 {"error":"Year must be 1, 2 or 3"}
curl -i localhost:3000/api/subjects/<id>                             # 200, the subject with its id
curl -i localhost:3000/api/subjects/nope                             # 404 {"error":"Subject not found"}
curl -i localhost:3000/api/questions                                 # 200, newest first, no author on anonymous questions
curl -i 'localhost:3000/api/questions?subject=<id>&status=open'      # 200, only open questions of that subject
curl -i 'localhost:3000/api/questions?status=closed'                 # 400 {"error":"Status must be open or answered"}
curl -i localhost:3000/api/questions/<id>                            # 200, answers accepted first, then by votes, no hidden answer
curl -i localhost:3000/api/questions/nope                            # 404 {"error":"Question not found"}
curl -i 'http://127.0.0.1:8080/v1/projects/demo-study-buddy/databases/(default)/documents/questions'   # emulator: 403, the rules deny clients
```

## Manual app checks

With the API and the app running, open `http://localhost:5173`:

- At 1280 px the drawer is open beside the content, the icons show and the home page shows "API disponibil".
- At 360 px (devtools) the drawer is hidden, the menu button opens it, the scrim closes it and nothing scrolls horizontally.
- Stop the API and click "Reîncearcă": "API indisponibil". Start it and click again: "API disponibil".
- Until the seed script exists, enter a few subjects in the Emulator UI (`http://127.0.0.1:4000`, collection `subjects`): `name` string, `year` and `semester` of type **number**, `stats` a **map** with `questions` and `materials` numbers. A string `year` is not matched by the year filter.
- "Materii" in the drawer opens `/materii`: one card per subject; each year button shows only that year, a year without subjects shows "Nu există materii"; with the API stopped an error alert with "Reîncearcă" appears. At 360 px: one card per row.
- Enter a few questions in the Emulator UI (collection `questions`): `title`, `body`, `createdAt` of type **timestamp**, `subject` a map `{ id, name, year }`, `category` a map `{ id, name }`, `author` a map `{ id, displayName }`, `anonymous` boolean, `status` `open` or `answered`, `acceptedAnswerId`, `stats` a map `{ answers, votes }`. Answers go in the subcollection `answers`: `body`, `author` `{ id, displayName, role }`, `votes` number, `hidden` boolean, `createdAt` timestamp. A `createdAt` that is not a timestamp gives 500.
- "Întrebări" in the drawer opens `/intrebari`: the subject select and the status buttons show only matching cards; an anonymous question shows "Anonim"; a card opens `/intrebari/<id>` with the accepted answer first, then by votes, and no hidden answer; `/intrebari/nope` shows "Întrebarea nu există". At 360 px neither page scrolls sideways.

## Development workflow

Every change is a task that goes through eight phases, each one a skill in `.agents/skills/`; the rules are in `AGENTS.md`. A task starts with `/task-scoping`, which takes the next roadmap item when it gets no request. The later phases (`/task-planning`, `/task-plan-critique`, `/task-development`, `/task-code-review`, `/task-testing`, `/task-gitops`, `/task-doc-updates`) find the task from the current branch. The files of a task are in `work/<slug>/` while it is open and in `work/done/<slug>/` after it is finished.

The skills come from the course template [agent-assisted-development-workflow](https://github.com/or-mihai-or-gheorghe/agent-assisted-development-workflow) and are kept outside the repository (`.agents/` is in `.gitignore`).
