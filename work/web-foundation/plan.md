---
task: web-foundation
artifact: plan
version: 2               # +1 for every revision
scope_version: 1
answers_critique_round: 1   # the critique round this version answers; 0 for the first version
---

# Plan: Vue app foundation

## Summary

Generate `web/` with create-vue (`--bare`), add Vuetify, and write four small source files by hand: the Vuetify plugin, the app shell (`App.vue`), the home view and the API client. No `components/`, no stores and no layout helpers until a task needs them. Every file fits on one screen, uses plain `ref`s and `async`/`await`, and can be changed live in minutes. The drawer's responsive behavior comes from Vuetify itself (`v-model` starting at `null`), so there is no breakpoint code of our own.

## Context

- `work/web-foundation/scope.md`: R1–R8; the home view calls the client directly (deviation from `VUE-2`, `VUE-4`, chosen in the scope).
- `docs/standards/vue.md`: `VUE-1` `<script setup>`, `VUE-3` one client, `VUE-8` 360 px and loading/error states.
- `docs/standards/testing.md`: `TEST-4` Vitest with the client mocked, `TEST-5`, `TEST-7`.
- `docs/standards/javascript.md`: `JS-6` asks for CommonJS; Vite and create-vue use ES modules in `web/`, so `web/` uses `import`/`export` (to be recorded as a decision by task-doc-updates).
- `api/src/app.js`: `GET /api/health` returns `{ status: "ok" }`; errors return `{ error: "<message>" }`, so the client reads `body.error`.
- create-vue 3.24.0 needs Node `^22.18.0 || >=24.12.0` (`npm view create-vue engines`); the nvm default is now Node 24.23.
- Root `.gitignore` already ignores `node_modules/`, `dist/`, `coverage/`.

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `web/` scaffold (`package.json`, `package-lock.json`, `index.html`, `jsconfig.json`, `eslint.config.js`, `.gitignore`, `.editorconfig` …) | create (generated) | The project create-vue generates; kept as generated except the files below. |
| 2 | `web/index.html` | modify | Tab title "Study Buddy" instead of "Vite App", `lang="ro"` (the UI is in Romanian). |
| 3 | `web/package.json` | modify | Adds `vuetify`, `@mdi/font` (runtime) and `vite-plugin-vuetify` (dev) through `npm install`. |
| 4 | `web/vite.config.js` | modify | Adds the Vuetify plugin and sends every `/api` request from the dev server to `http://localhost:3000`. |
| 5 | `web/vitest.config.js` | modify | Lets Vitest process Vuetify's files (they import CSS) so components render in tests. |
| 6 | `web/src/plugins/vuetify.js` | create | Loads Vuetify's styles and the icon font and creates the Vuetify instance. |
| 7 | `web/src/main.js` | modify | Starts the app with the router, Pinia and Vuetify. |
| 8 | `web/src/App.vue` | modify | The shell: app bar with menu button and title, drawer with the "Acasă" link, and the current page in `v-main`. |
| 9 | `web/src/router/index.js` | modify | Maps `/` to the home view. |
| 10 | `web/src/views/HomeView.vue` | create | Asks the API for `/health` on load and shows loading, "API disponibil" or "API indisponibil" with a "Reîncearcă" button. |
| 11 | `web/src/api/client.js` | create | The one `fetch` wrapper: adds `/api`, returns the JSON body, throws an error with `status` and `message`. |
| 12 | `web/src/stores/counter.js` | delete | Demo store (R2); `src/stores/` stays empty until a task adds a store. |
| 13 | `web/src/api/__tests__/client.spec.js` | create | Tests the client with a mocked `fetch`. |
| 14 | `web/src/views/__tests__/HomeView.spec.js` | create | Tests the home view with the client mocked. |

Any other demo or sample test file that `--bare` still generates (for example `src/__tests__/App.spec.js`, `web/README.md`) is deleted: the root `README.md` is the only README.

## Steps

### Step 0. Node

Node 24 LTS is the nvm default (24.23). In each terminal, `node --version` must show `v24.x`; a terminal opened before the switch needs `nvm use 24`. The API still runs on it (`node >= 22.9`).

### Step 1. Generate the app (R1, R2)

From the repository root: `npm create vue@3.24.0 -- --router --pinia --vitest --eslint --bare web`. Then `npm --prefix web install`. Delete `src/stores/counter.js` and every file that imports it or is a sample. In `index.html` set `<html lang="ro">` and `<title>Study Buddy</title>`; `public/favicon.ico` stays as generated. Run `build`, `test`, `lint` once to see the clean baseline.

### Step 2. Vuetify (R3)

`npm --prefix web install vuetify @mdi/font` and `npm --prefix web install -D vite-plugin-vuetify`.

`src/plugins/vuetify.js`, the whole file:

```javascript
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'

export default createVuetify()
```

`main.js`: `import vuetify from './plugins/vuetify'` and `app.use(vuetify)` beside the router and Pinia.

`vite.config.js`: add `vuetify()` from `vite-plugin-vuetify` to `plugins` (auto-import is its default), and:

```javascript
server: {
  proxy: { '/api': 'http://localhost:3000' }, // R8: the browser sees one origin, so no CORS in dev
},
```

`vitest.config.js`, inside `test`:

```javascript
// Vuetify's files import CSS, which Node cannot load: Vitest bundles Vuetify itself instead.
server: { deps: { inline: ['vuetify'] } },
```

### Step 3. API client (R6)

`src/api/client.js`, the whole file:

```javascript
// Every request to the API goes through here (VUE-3).
// Errors always have the same shape: error.status (0 = no response) and error.message.
function createApiError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

export async function apiRequest(path, options = {}) {
  let response
  try {
    response = await fetch(`/api${path}`, options)
  } catch {
    throw createApiError(0, 'Serverul nu răspunde')
  }
  let body = null
  try {
    body = await response.json()
  } catch {
    // an error page may not be JSON: body stays null (JS-7)
  }
  if (!response.ok) {
    throw createApiError(response.status, body?.error ?? response.statusText)
  }
  return body
}
```

The ID token and `fields` come with firebase-auth and the first form; nothing is added for them now.

### Step 4. Router and home view (R7)

`router/index.js`: `routes: [{ path: '/', name: 'home', component: HomeView }]` with a normal import.

`views/HomeView.vue`:

```vue
<script setup>
import { ref, onMounted } from 'vue'
import { apiRequest } from '@/api/client'

const status = ref('loading') // 'loading' | 'ok' | 'error'

async function checkApi() {
  status.value = 'loading'
  try {
    await apiRequest('/health')
    status.value = 'ok'
  } catch {
    status.value = 'error'
  }
}

onMounted(checkApi)
</script>
```

Template: a `v-container` with a `v-progress-circular indeterminate` while `status === 'loading'`, otherwise a `v-alert` (`type="success"`, text "API disponibil" or `type="error"`, text "API indisponibil") and a `v-btn` "Reîncearcă" with `@click="checkApi"`.

### Step 5. App shell (R4, R5)

`App.vue`:

```vue
<script setup>
import { ref } from 'vue'

// null: Vuetify decides, open beside the content on wide screens, hidden on phones.
const drawer = ref(null)
</script>
```

Template: `v-app` > `v-app-bar` (`v-app-bar-nav-icon` with `aria-label="Meniu"` and `@click="drawer = !drawer"`, `v-app-bar-title` "Study Buddy") + `v-navigation-drawer v-model="drawer"` with a `v-list nav` and one `v-list-item to="/" prepend-icon="mdi-home" title="Acasă"` + `v-main` with `<RouterView />`. No CSS of our own.

### Step 6. Tests and checks

Write T1–T5, then run the commands and manual checks in Tests.

## Interfaces and data

- Screen `/` (home): states loading, "API disponibil", "API indisponibil"; action "Reîncearcă" repeats the check.
- Shell: app bar (menu button toggles the drawer), drawer with the link "Acasă".
- Library: `apiRequest(path, options?) → Promise<body>`; rejects with `Error` having `status` (HTTP code, or 0 without a response) and `message` (the API's `error` field, else the status text).
- Dev proxy: `/api/*` → `http://localhost:3000/api/*`.
- New dependencies in `web/`: `vuetify` ^4.3, `@mdi/font` ^7.4 (runtime); `vite-plugin-vuetify` ^2.1 (dev). No data model change.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `client.spec.js` | `apiRequest('/health')` calls `fetch('/api/health')` and returns the JSON body | R6 | new |
| T2 | `client.spec.js` | a 500 response with `{ error }` rejects with `status` 500 and that message | R6 | new |
| T3 | `client.spec.js` | a rejected `fetch` rejects with `status` 0 | R6 | new |
| T4 | `HomeView.spec.js` | client resolves → shows "API disponibil" | R7 | new |
| T5 | `HomeView.spec.js` | client rejects → shows "API indisponibil"; clicking "Reîncearcă" calls the client a second time | R7 | new |
| — | `api/test/*.test.js` | unchanged API tests still pass | all | existing |

`fetch` is replaced with `vi.stubGlobal('fetch', vi.fn(...))`; the client in T4–T5 with `vi.mock('@/api/client')`. The view is mounted with `global: { plugins: [createVuetify()] }` and checked after `flushPromises()`.

Commands: `install`, `test`, `lint` (nothing reported), `build` from `AGENTS.md`. Manual checks, with `npm --prefix api run dev` and `npm --prefix web run dev`:

| Check | Expected |
| --- | --- |
| `ls -R web/src` | only `App.vue`, `main.js`, `api/`, `plugins/`, `router/`, `views/`, `stores/` (empty or absent) and the tests (R2) |
| browser at 1280 px | drawer open beside the content, icons visible (R3, R4) |
| browser at 360 px (devtools) | drawer hidden, menu button opens it, no horizontal scroll (R5) |
| home page with the API running | "API disponibil" (R8) |
| stop the API, click "Reîncearcă" | "API indisponibil" (R7) |

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| None | | |

## Size

- Production code: about 115 hand-written lines in 10 files (`index.html` 2 lines, `vuetify.js` 5, `client.js` 25, `HomeView.vue` 35, `App.vue` 25, router, `main.js`, two configs, one delete); the scaffold and lock file are generated. New runtime dependencies: `vuetify`, `@mdi/font` (the second an exception chosen in the scope).
- Increment budget: fits.

## Risks

- A terminal or editor process still on Node 22.12 fails create-vue's engines check: Step 0 checks `node --version` first.
- create-vue output changes between versions: the version is pinned (`@3.24.0`); Step 1 lists what to delete, not exact file names.
- jsdom lacks APIs some Vuetify components use (for example `ResizeObserver`): the tests mount only `HomeView`, not `v-app`; if one is still missing, stub it in the spec with `vi.stubGlobal`.
- Decisions for task-doc-updates to record: the home view calls the client directly (`VUE-2`/`VUE-4` deviation), ES modules in `web/` (`JS-6`), `@mdi/font` as a second runtime dependency.

## Changes since the previous version

| Item | Change |
| --- | --- |
| C1 | `web/index.html` added to Files (row 2) and Step 1: `lang="ro"`, `<title>Study Buddy</title>`. |
| Suggestion: `vitest.config.js` | Step 2 gives the line with a comment explaining why Vuetify is inlined. |
| Suggestion: `client.js` | `response.json()` is read in a `try`/`catch` (`JS-7`) instead of `.catch(() => null)`. |
| Suggestion: favicon | Not applied: the user keeps the generated `favicon.ico` (Step 1). |
