---
task: firestore-connection
artifact: docs-update
pr: https://github.com/mariazorila4/Study_Buddy_Mentoring_Platform/pull/5
---

# Documentation update: firestore-connection

| Document | Change | Source |
| --- | --- | --- |
| `README.md` | status; two features (Firestore connection, deny-all rules); Java 21 and the demo project instead of Java 11 and a real project; the three Firestore variables and the startup checks; emulators command; tests need the emulators; REST check of the rules | `scope.md`, `plan.md`, `pr.md` |
| `docs/ARCHITECTURE.md` | overview status; configuration and Firestore module rows made concrete; Firebase emulators component; rules row; decisions D23–D26 | `scope.md` (options, constraints), `plan.md` |
| `docs/ROADMAP.md` | item 3 done, PR #5; Storage emulator moved to item 18; follow-ups `storage-emulator` and `format-firestore-files` | `scope.md`, `review.md` (F1–F3), `pr.md` |
| `docs/TECH_DEBT.md` | no change: no placeholders, no debt accepted | `tech-debt.md`, `review.md` |
| `docs/KNOWN_ISSUES.md` | KI-firestore-connection-1 (postinstall warning of `npm ci`), open | `test-report.md` |
| `AGENTS.md` | `emulators` command: `--only auth,firestore`, Java 21+ | `scope.md` (constraints) |

## Proposed standards changes

- None

The task files move to `work/done/firestore-connection/` in the same commit. PR #5 was merged before this phase, so these documents go to `main` through a second pull request.
