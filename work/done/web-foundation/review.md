---
task: web-foundation
artifact: review
round: 2
plan_version: 2
reviewed_commit: e7d6c9c    # HEAD when the review started
verdict: approved   # approved | changes-requested
---

# Code review: web-foundation, round 2

## Reviewed

- `git diff main...e7d6c9c`: 27 files, +6741 / -0 lines (round 2 code: 2 files, +11 / -5)
- build: ok; test: api 10 passed, web 5 passed, 0 failed; lint: no problems (Node 24.23; working tree still clean after lint's `--fix`)

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1–6 | `42b8f96` … `22ff948` | 1–6 | reviewed in round 1; unchanged since |
| 7 | `cef76a5` | F1 | conforms: rules object after `js.configs.recommended`, comment cites JS-10; checked with `eslint --stdin`: `var`, a never-reassigned `let` and `==` report `no-var`, `prefer-const`, `eqeqeq` (oxlint block does not turn them off) |
| 8 | `8b0bf64` | F2 | conforms: `exclude: configDefaults.exclude`, Cypress lines gone; same 2 test files found |

## Findings

| ID | Severity | Location | Finding | Rule | Required change |
| --- | --- | --- | --- | --- | --- |
| None | | | | | |

## Previous findings

| ID | Status |
| --- | --- |
| F1 | fixed in `cef76a5` |
| F2 | fixed in `8b0bf64` |

## Tech debt

- Every placeholder has a `TODO(<id>)` and a row in `tech-debt.md`: yes (no placeholders; no `TODO` in `web/src`)
- Accepted as debt in this review: none

## Decision

approved: continue with task-testing. The browser checks R3–R5 at 1280 / 360 px are still open there (`dev-log.md`, Notes for testing).
