---
task: web-foundation
artifact: test-report
round: 1
tested_commit: d7a8f9e
verdict: pass            # pass | fail
---

# Test report: web-foundation, round 1

## Environment

- Node 24.23.0, npm 11.21.3, Linux 6.6 (WSL2 Ubuntu 22.04, NAT networking); no emulators or external services needed (the API has no Firebase calls yet)
- Browser: Chrome (Windows host) headless, driven over the DevTools Protocol by a throwaway script (Windows Node 24.21), viewport set with `Emulation.setDeviceMetricsOverride` (360 px with `mobile: true`, 1280 px)
- API started with `CORS_ORIGIN=http://localhost:5173 PORT=3000 node src/server.js`, app with `vite --port 5173`

## Automated tests

- Clean install (`npm ci` api and web): ok; 5 moderate `npm audit` findings, dev dependencies only (known, `dev-log.md`)
- Build: ok; lint: nothing reported, working tree unchanged after `--fix`
- Test command: api 10 passed, web 5 passed, 0 failed, 0 skipped

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 | yes | pass |
| T2 | yes | pass |
| T3 | yes | pass |
| T4 | yes | pass |
| T5 | yes | pass |
| existing `api/test/*.test.js` | yes | pass (10) |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | install, build, test, lint above; E1 | pass |
| R2 | E2 | pass |
| R3 | E3 | pass |
| R4 | E3 | pass |
| R5 | E4, E5, E6 | pass |
| R6 | T1–T3 | pass |
| R7 | T4, T5, E8, E9 | pass |
| R8 | E7, E9 | pass |

## Exploratory checks

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | `curl localhost:5173/` | `lang="ro"`, title "Study Buddy" | both present | pass |
| E2 | `ls -R web/src` | only shell, router, home view, client, Vuetify plugin, tests | `App.vue`, `main.js`, `api/`, `plugins/`, `router/`, `views/`, 2 specs; no `stores/`, no `counter.js` | pass |
| E3 | open `/` at 1280 px | drawer open beside content, icons visible, Vuetify tags resolved | drawer `--active` at x 0–256, `v-main` padding-left 256 px; MDI font loaded on `mdi-home`; 0 unresolved `V-*` elements; "API disponibil" | pass |
| E4 | open `/` at 360 px (mobile) | drawer hidden, no horizontal scroll | drawer `--temporary`, not active, at x −257…−1; `scrollWidth` = `clientWidth` = 360 | pass |
| E5 | 360 px: click menu button (`aria-label="Meniu"`) | drawer opens over content | drawer `--active` at x 0–256 with scrim; `scrollWidth` 360 | pass |
| E6 | 360 px: click the scrim | drawer closes | drawer not active, off screen | pass |
| E7 | `curl -i localhost:5173/api/health` with API running / stopped | 200 `{"status":"ok"}` / error | 200 `{"status":"ok"}` / 502 | pass |
| E8 | 360 px: page loaded with API up, stop API, click "Reîncearcă" | "API indisponibil" | "API disponibil" → "API indisponibil", no spinner left | pass |
| E9 | 360 px: page loaded with API stopped, start API, click "Reîncearcă" | "API indisponibil", then "API disponibil" | as expected | pass |
| E10 | 1280 px: click menu button | drawer closes, content takes full width | drawer not active, padding-left 0 | pass |
| E11 | README manual API checks (TEST-9): health, 404, malformed JSON, CORS allowed/other origin, query string in log | as listed in `README.md` | all as listed; log shows `GET /api/health 200 1ms` without the query | pass |

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| The theme follows the OS color scheme (Vuetify 4 default `defaultTheme: 'system'`): on a dark-mode OS the app is dark, although the scope left the dark theme out. Decide in a later task whether to fix it to `light`. | low |
| On a phone, clicking "Acasă" while already on `/` leaves the drawer open (no route change, so the temporary drawer does not close); the scrim or menu button closes it. | low |
| `npm audit`: 5 moderate findings in web dev dependencies (`@vue/test-utils` → `editorconfig` → `minimatch`); the fix downgrades `@vue/test-utils`. | low |

## Decision

pass: continue with task-gitops.
