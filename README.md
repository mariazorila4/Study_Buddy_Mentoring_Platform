# Study Buddy

A mentoring platform for the undergraduate students of one faculty. Students in years I–III ask questions about subjects, exams, scholarships and student life, and study from materials such as past tests; mentors (students in later years and master's students) answer and upload materials. Vue 3 app, Express API, Cloud Firestore and Firebase Authentication.

Status: no code yet. The increments are listed in `docs/ROADMAP.md`.

## Features

| Feature | Interface | Since |
| --- | --- | --- |
| None yet | | |

## Requirements

- Node.js 22 or newer, with npm
- Firebase CLI (`npm install -g firebase-tools`) and Java 11 or newer, for the emulators
- A Firebase project with Authentication (Google and Email/Password providers) and Firestore; Storage later, for uploads (it needs the Blaze plan)
- Git, and GitHub CLI (`gh`) for pull requests
- Claude Code, with `.claude/skills` linked to `.agents/skills` (`mkdir .claude && ln -s ../.agents/skills .claude/skills`)

## Run locally

The commands are in `AGENTS.md`: install, start the emulators, seed, then start the API and the app in two terminals.

## Development workflow

Every change is a task that goes through eight phases, each one a skill in `.agents/skills/`; the rules are in `AGENTS.md`. A task starts with `/task-scoping`, which takes the next roadmap item when it gets no request. The later phases (`/task-planning`, `/task-plan-critique`, `/task-development`, `/task-code-review`, `/task-testing`, `/task-gitops`, `/task-doc-updates`) find the task from the current branch. The files of a task are in `work/<slug>/` while it is open and in `work/done/<slug>/` after it is finished.

The skills come from the course template [agent-assisted-development-workflow](https://github.com/or-mihai-or-gheorghe/agent-assisted-development-workflow) and are kept outside the repository (`.agents/` is in `.gitignore`).
