---
task: web-foundation
artifact: review
round: 1
plan_version: 2
reviewed_commit: 1b9d2b2    # HEAD when the review started
verdict: changes-requested   # approved | changes-requested
---

# Code review: web-foundation, round 1

## Reviewed

- `git diff main...1b9d2b2`: 26 files, +6668 / -0 lines (of which `web/package-lock.json` 5833, task files 445)
- build: ok; test: api 10 passed, web 5 passed, 0 failed; lint: no problems (Node 24.23; lint's `--fix` changed no file)
- Extra checks asked by the user: readability, and no unused demo code left

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `42b8f96` | 1. Generate the app | conforms: `counter.js`, sample spec and `web/README.md` gone; `index.html` `lang="ro"`, title; oxlint deviation justified; see F1, F2 |
| 2 | `878e78d` | 2. Vuetify | conforms: plugin file as planned, proxy target 3000 matches `readConfig` default |
| 3 | `9ade961` | 3. API client | conforms: code as planned; real `Response` in tests is a good choice |
| 4 | `3fbd43b` | 4. Router and home view | conforms: every state renders something (`VUE-8`); T4–T5 moved here, justified |
| 5 | `22ff948` | 5. App shell | conforms: `aria-label="Meniu"`, `drawer = ref(null)`, no own CSS |
| 6 | none | 6. Tests and checks | browser checks at 1280 / 360 px (R3–R5) deferred to task-testing, recorded in `dev-log.md` |

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| F1 | major | `web/eslint.config.js:24` | The generated config enables only `js.configs.recommended`, `flat/essential` and oxlint `correctness`; `eqeqeq`, `prefer-const` and `no-var` are off. Checked: a file with `var`, a never-reassigned `let` and `==` lints clean. Current code conforms, but the lint gate no longer enforces the rule for the next tasks; the plan records no deviation. `api/eslint.config.js` already sets these rules. | JS-10 | Add a config object after `js.configs.recommended` with `rules: { eqeqeq: 'error', 'prefer-const': 'error', 'no-var': 'error' }`; lint must still report nothing. |
| F2 | nit | `web/vitest.config.js:10`, `web/.gitignore:31-33` | Generated leftovers for E2E, which the scope excludes: `exclude: [..., 'e2e/**']` and the Cypress ignore lines refer to folders that do not exist. Harmless, but a reader looks for E2E tests. | R2 | Optional: remove the `e2e/**` entry (keep `configDefaults.exclude`) and the `# Cypress` lines. |

Readability: every hand-written file fits on one screen and reads top to bottom; names say what they do (`apiRequest`, `createApiError`, `checkApi`), comments explain why (`drawer = null`, Vuetify inlined, non-JSON body). No debug output, no unused imports, no `components/` or `stores/` folders. Pinia is registered with no store: required by R1 (`--pinia`), used by later tasks, not dead code. `vite-plugin-vue-devtools` is a generated dev tool in use, not demo code.

## Previous findings

None (round 1).

## Tech debt

- Every placeholder has a `TODO(<id>)` and a row in `tech-debt.md`: yes (no placeholders; no `TODO` in `web/src`)
- Accepted as debt in this review: none (F2 is optional)

## Decision

changes-requested: F1 goes back to task-development. F2 may be fixed in the same round or left as is.
