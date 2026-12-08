---
task: web-foundation
artifact: scope
version: 1
status: confirmed            # draft | confirmed (only after the user confirms)
branch: web-foundation
roadmap_item: web-foundation
---

# Scope: Vue app foundation

## Goal

A developer can start the Vue app in `web/`, see a responsive Vuetify shell and check on the home page whether the API answers at `/api/health`.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | `web/` is generated non-interactively with `create-vue --router --pinia --vitest --eslint --bare web` (JavaScript, no TypeScript, JSX or E2E) | Given a fresh checkout, when `install`, `build`, `test` and `lint` run, then each succeeds and lint reports nothing. |
| R2 | No demo code remains: the example store `counter.js` and its uses are removed | Given `web/src/`, when it is listed, then it holds only the files the shell, router, home view, API client, Vuetify plugin and tests use. |
| R3 | Vuetify is installed with `vite-plugin-vuetify` (auto-import) and `@mdi/font` icons, configured in `src/plugins/vuetify.js` | Given the app runs, when a Vuetify component is used in a template, then it renders without a manual import. |
| R4 | App shell: `v-app` with an app bar (title "Study Buddy", menu button), a navigation drawer with one link "Acasă" and the router view in `v-main` | Given the app at width ≥ 1280 px, when it loads, then the drawer is open beside the content. |
| R5 | On a phone the drawer is hidden and opens from the menu button | Given width 360 px, when the page loads, then the drawer is hidden, the menu button opens it, and nothing scrolls horizontally. |
| R6 | Minimal API client `src/api/client.js`: prefixes `/api`, returns the JSON body, throws `{ status, message }` on an error response or network failure | Given a mocked `fetch` returning 500, when the client is called, then it throws an error with `status` 500. |
| R7 | Home view calls `GET /api/health` on load and shows loading, "API disponibil" (success) or "API indisponibil" (error), with a "Reîncearcă" button | Given the client is mocked to succeed or fail, when the home view mounts, then it shows the matching message; the button calls the client again. |
| R8 | The Vite dev server proxies `/api` to `http://localhost:3000` | Given the API runs on port 3000 and the app with `npm --prefix web run dev`, when the home page loads, then it shows "API disponibil". |

## Out of scope

- Firebase Web SDK, `web/.env` and its `.env.example`, sign-in, route guards (firebase-auth).
- Adding the ID token in the API client (firebase-auth).
- Dark theme, other views and their menu links, E2E tests.

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| create-vue 3.24 with flags and `--bare` | no demo code, current versions | needs Node ^22.18 or ≥ 24.12 | chosen; developers update Node to 24 LTS |
| older create-vue matching Node 22.12 | no Node update | starts on outdated packages | rejected |
| Vuetify with `vite-plugin-vuetify` | auto-import, tree-shaking, documented way | one dev dependency | chosen |
| Vuetify with all components imported | no plugin | much larger bundle | rejected |
| `npm create vuetify` | ready scaffold | conflicts with create-vue | rejected |
| `@mdi/font` icons | one import, any icon by name | second runtime dependency: exception to the budget, like D15 | chosen |
| `@mdi/js` SVG icons / CDN font | smaller bundle / no dependency | import per icon / needs the Internet | rejected |
| Home view calls the client directly | one call, no extra code | deviation from VUE-2, recorded as a decision | chosen |
| `health` Pinia store | follows VUE-2 literally | extra code for one call | rejected |
| Proxy target fixed to `http://localhost:3000` | no configuration | another API port needs a code change | chosen |
| Proxy target from `web/.env` | configurable | one more variable for no current need | rejected |

Sources:

- https://github.com/vuejs/create-vue (flags, `--bare`, Node engines)
- https://vuetifyjs.com/en/getting-started/installation/
- https://www.npmjs.com/package/vite-plugin-vuetify
- https://vite.dev/config/server-options.html#server-proxy
- https://nodejs.org/en/about/previous-releases

## Constraints and assumptions

- Node 24 LTS (or ≥ 22.18) on the developer machine; the API keeps `node >= 22.9`.
- Versions at scoping: create-vue 3.24.0, Vue 3.5, Vue Router 5, Pinia 4, Vite 8, Vitest 4, ESLint 10 with oxlint, Vuetify 4.3, vite-plugin-vuetify 2.1, `@mdi/font` 7.4.
- The generated lint scripts (oxlint and ESLint with `--fix`) are kept as generated.
- The API's `GET /api/health` returns `{ status: "ok" }` (api-foundation).

## Impact

- Code areas touched: new `web/` (App.vue, main.js, router, `views/HomeView.vue`, `api/client.js`, `plugins/vuetify.js`, `vite.config.js`, tests); `README.md` later by task-doc-updates.
- Blast radius: low; `api/` is not changed.
- Increment budget: fits, about 150–200 hand-written lines in about 8 files; two runtime dependencies (`vuetify`, `@mdi/font`) beyond the create-vue baseline, the second an exception recorded as a decision.

## Split and placeholders

Not needed.

## Follow-ups

- None

## Open questions

- None
