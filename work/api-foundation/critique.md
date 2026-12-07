---
task: api-foundation
artifact: critique
round: 1
plan_version: 1
verdict: approved   # approved | changes-requested
---

# Plan critique: api-foundation, round 1

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | R1–R10 map to T1–T10 and the manual checks (R2 exit, R9 scripts, R10 `.env.example`). |
| One logical increment; existing behavior keeps working | pass | New `api/` folder; nothing existing changes; root `.gitignore` already covers `.env` and `node_modules/`. |
| Within the increment budget (files, lines, dependencies) | pass | Own estimate: 7 production files, about 90–100 lines. 3 runtime dependencies is the exception accepted in the scope. |
| Testable: essential tests mapped to requirements, commands given | pass | One test per behavior; T6/T7 are the security pair for R7 (`TEST-5`). Commands match `AGENTS.md`. |
| Concise: under about 200 lines, snippets only for critical parts | pass | About 190 lines; snippets only for `readConfig`, the logger and `createApp`. |
| Follows `docs/standards/` (rule IDs) | pass | `API-4`, `API-6`, `API-7`, `JS-6`, `JS-8`, `JS-10`, `SEC-6`, `SEC-7`, `SEC-10`, `TEST-1`, `TEST-2`. |
| Consistent with `docs/ARCHITECTURE.md` | pass | `app.js` built apart from `server.js`. `routes/` and `controllers/` are deferred until a resource needs them, as the architecture allows. |
| No over-engineering | pass | No classes, factories, folders or options without a use. Every file and dependency is used by a requirement (see Student check). |
| Placeholders recorded, with what removes them | pass | None needed. |
| Snippets correct and secure | pass | `cors` with an array checks the origin (a string would be echoed to every caller). `req.path` keeps query-string tokens out of the log. `argsIgnorePattern: "^_"` is needed for the four-parameter error handler. An empty `PORT=` falls back to 3000. |
| Risks identified | pass | The CORS string trap, T8 timing, ESLint 10 vs Node 22.12, log noise in tests. |
| Student check: explainable and changeable in 5 minutes; no unneeded dependency or file | pass | Each file is under about 40 lines of plain functions. The only Express quirk (an error handler is recognized by its 4 parameters) is explained in the plan. `cors` is not needed while development uses the Vite proxy; the user chose to keep it as scoped. |

## Required changes

None.

## Suggestions

- In Step 6, consider catching the `readConfig` error in `server.js` and printing only `error.message` before `process.exit(1)`. The output stays one clear line instead of a stack trace, which is easier to show at the presentation. Optional: R2 is met either way.
- Delete `"type": "commonjs"` from `package.json`: it is already Node's default. Keep it only if you want it written down explicitly.
- `Number("abc")` gives `NaN`, and `listen` then throws `ERR_SOCKET_BAD_PORT`. That is acceptable now; validating `PORT` can wait until there are more variables.

## Decision

Approved: development can start. The user decided to keep `cors` and `CORS_ORIGIN` as scoped (R2, R7), although the Vite proxy makes CORS unnecessary until deployment (item 23).
