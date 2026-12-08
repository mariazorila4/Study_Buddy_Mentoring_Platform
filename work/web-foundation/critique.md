---
task: web-foundation
artifact: critique
round: 1
plan_version: 1
verdict: changes-requested   # approved | changes-requested
---

# Plan critique: web-foundation, round 1

Checked against a scratch run of `npm create vue@3.24.0 -- --router --pinia --vitest --eslint --bare web` (Node 24.23) and the source of `vuetify` 4.3.6.

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | R1–R8 mapped to steps, T1–T5 and manual checks. |
| One logical increment; existing behavior keeps working | pass | `api/` untouched; API tests listed as existing. |
| Within the increment budget (files, lines, dependencies) | pass | Own estimate: ~110–130 hand-written lines in 9 files; `vuetify` + `@mdi/font` runtime, the second an exception chosen in the scope. |
| Testable: essential tests mapped to requirements, commands given | pass | 5 tests, no extras; R3–R5, R8 checked manually. |
| Concise: under about 200 lines, snippets only for critical parts | pass | 210 lines; snippets are short and needed. |
| Follows `docs/standards/` (rule IDs) | pass | `VUE-1`, `VUE-3`, `VUE-8`, `TEST-4`, `TEST-5`; `VUE-2`/`VUE-4` and `JS-6` deviations named and sent to task-doc-updates. |
| Consistent with `docs/ARCHITECTURE.md` | pass | D9 (Vuetify); Pinia kept installed for D8. No Firestore access (rule 1). |
| No over-engineering | pass | No components, stores, layout helpers or breakpoint code. |
| Placeholders recorded, with what removes them | pass | None needed; token and `fields` deferred to firebase-auth / first form, as in the scope. |
| Snippets correct and secure | pass | Client matches `api/src/app.js` (`{ error }`, `/api/health` → `{ status: "ok" }`). Drawer: in `VNavigationDrawer.js` (l. 168) `modelValue == null` opens only when not temporary; `mobileBreakpoint` default is `lg` (1280 px), so R4/R5 hold with no own code. |
| Risks identified | pass | Node version, scaffold drift, jsdom gaps. |

### The user's extra questions

| Question | Answer |
| --- | --- |
| Demo code left from create-vue? | In `src/`, no: `--bare` generates `counter.js`, `__tests__/App.spec.js` and a demo `App.vue`; the plan deletes or rewrites all three, and `web/README.md`. **Outside `src/`**, `index.html` keeps `<title>Vite App</title>` and `lang=""` (C1); `public/favicon.ico` is the Vue logo (suggestion). `vite-plugin-vue-devtools` (in `vite.config.js`) and `web/.vscode/extensions.json` are tooling, not demo; `web/.vscode/settings.json` is ignored by `web/.gitignore`. |
| Anything a student cannot explain or change in 5 minutes? | Almost everything is one-screen code with `ref`s and `async`/`await`. Two lines need a "why" comment: `server.deps.inline: ['vuetify']` in `vitest.config.js` and `ref(null)` for the drawer (already commented). See suggestions. |
| Responsive, side menu on phone? | Yes. Below 1280 px Vuetify makes the drawer temporary (overlay), hidden at load; the menu button opens it; the scrim and a route change close it (`VNavigationDrawer.js` l. 160–163, 284). Between 360 and 1279 px it behaves like a phone, which matches R4/R5. |

## Required changes

| ID | Plan section | Problem | Required change |
| --- | --- | --- | --- |
| C1 | Files, Step 1 | `index.html` is "kept as generated": the browser tab shows "Vite App" and `<html lang="">` is empty, demo leftovers visible to every user. | Add `web/index.html` (modify): `<title>Study Buddy</title>` and `lang="ro"` (UI text is Romanian). |

## Suggestions

- Comment the `vitest.config.js` line: Vuetify ships CSS imports that Node cannot load, so Vitest must bundle it.
- `client.js`: `await response.json().catch(() => null)` mixes two styles; a `try`/`catch` around `response.json()` reads more like the rest of the file (`JS-7`). Either is fine.
- Replace `public/favicon.ico` (Vue logo) or note it as a later design item.
- In the manual 360 px check, also click the scrim to see that the drawer closes.

## Decision

changes-requested: run task-planning again for C1.
