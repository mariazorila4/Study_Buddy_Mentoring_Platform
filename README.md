# Study Buddy

A mentoring platform for the undergraduate students of one faculty. Students in years I–III ask questions about subjects, exams, scholarships and student life, and study from materials such as past tests; mentors (students in later years and master's students) answer and upload materials. Vue 3 app, Express API, Cloud Firestore and Firebase Authentication.

Status: the API foundation (`api/`) and the Vue app foundation (`web/`) are done; Firestore comes next. The increments are listed in `docs/ROADMAP.md`.

## Features

| Feature | Interface | Since |
| --- | --- | --- |
| API health check | `GET /api/health` → 200 `{ "status": "ok" }` | api-foundation |
| JSON errors: 404 for unknown routes, 400 for malformed JSON, 500 without details | every `/api` route | api-foundation |
| Security headers (`helmet`), CORS only for `CORS_ORIGIN`, one log line per request | every response | api-foundation |
| Responsive app shell: app bar, navigation drawer with "Acasă" (open on wide screens, behind the menu button on phones) | `http://localhost:5173` | web-foundation |
| Home page shows whether the API answers: "API disponibil" or "API indisponibil", with "Reîncearcă" | `/` | web-foundation |

## Requirements

- Node.js 24 LTS (or 22.18 or newer), with npm: `web/` needs it (create-vue); the API alone runs on 22.9 or newer. With nvm: `nvm use 24` in every terminal
- Firebase CLI (`npm install -g firebase-tools`) and Java 11 or newer, for the emulators
- A Firebase project with Authentication (Google and Email/Password providers) and Firestore; Storage later, for uploads (it needs the Blaze plan)
- Git, and GitHub CLI (`gh`) for pull requests
- Claude Code, with `.claude/skills` linked to `.agents/skills` (`mkdir .claude && ln -s ../.agents/skills .claude/skills`)

## Configuration

| Variable | File | Meaning |
| --- | --- | --- |
| `PORT` | `api/.env` | port of the API; 3000 when empty |
| `CORS_ORIGIN` | `api/.env` | required; the app's address allowed by CORS, for example `http://localhost:5173` |

Copy `api/.env.example` to `api/.env` and fill in the values. Without `CORS_ORIGIN` the API exits with an error that names it.

## Run locally

The commands are in `AGENTS.md`: install, start the emulators, seed, then start the API and the app in two terminals. Until the emulators and the seed script exist:

```bash
npm ci --prefix api && npm ci --prefix web
npm --prefix api run dev          # terminal 1: API on http://localhost:3000
npm --prefix web run dev          # terminal 2: app on http://localhost:5173
npm --prefix api test && npm --prefix web run test:unit -- --run   # node:test and Vitest
npm --prefix api run lint && npm --prefix web run lint             # ESLint (and oxlint in web/)
npm --prefix web run build        # production build in web/dist/
```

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
```

## Manual app checks

With the API and the app running, open `http://localhost:5173`:

- At 1280 px the drawer is open beside the content, the icons show and the home page shows "API disponibil".
- At 360 px (devtools) the drawer is hidden, the menu button opens it, the scrim closes it and nothing scrolls horizontally.
- Stop the API and click "Reîncearcă": "API indisponibil". Start it and click again: "API disponibil".

## Development workflow

Every change is a task that goes through eight phases, each one a skill in `.agents/skills/`; the rules are in `AGENTS.md`. A task starts with `/task-scoping`, which takes the next roadmap item when it gets no request. The later phases (`/task-planning`, `/task-plan-critique`, `/task-development`, `/task-code-review`, `/task-testing`, `/task-gitops`, `/task-doc-updates`) find the task from the current branch. The files of a task are in `work/<slug>/` while it is open and in `work/done/<slug>/` after it is finished.

The skills come from the course template [agent-assisted-development-workflow](https://github.com/or-mihai-or-gheorghe/agent-assisted-development-workflow) and are kept outside the repository (`.agents/` is in `.gitignore`).
