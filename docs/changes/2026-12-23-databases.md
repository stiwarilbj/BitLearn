# Databases & Management

**2026-12-23** · [Open the course](https://stiwarilbj.github.io/BitLearn/#databases-and-management) · [See the unit guide](../../README.md#databases--management) · [Review the diagrams](../../DESIGN-AND-REFERENCES.md#databases--management-review)

## What changed

Part 10 adds lessons 945–1024 without renumbering the existing courses. Ten units move from keys and query semantics through storage, indexes, planning, concurrency, recovery and replica operations. Every lesson has a reference graphic, guided explanation, prediction, worked trace, editable SQL example, model challenge and interview follow-up. The 560 screens include 240 information screens, 160 mixed screens and 160 hands-on tasks.

The [interview room](https://stiwarilbj.github.io/BitLearn/#labs/db-0) pairs ten scenarios with adjustable models, baseline comparisons, step-by-step traces, SQL examples, follow-up questions, worked answers and self-review. The gallery exposes all 80 challenges plus ten extra experiments. The three relational query simulators also generate SQL for the selected controls. A learner can edit a snapshot before explicitly replacing it with a new selection.

SQLite runs locally in a disposable browser worker. The editor supports schema inspection through table previews, editable scripts, syntax highlighting, multiple result sets, keyboard execution, cancellation, error reporting and reset. Scripts use synthetic records. Only graded choices, progress and bookmarks participate in the existing sync system. No database host, API key or billing setup is required.

## Files and responsibilities

| Location | Responsibility |
| --- | --- |
| `src/db/course.ts`, `model.ts`, `cards.ts` and `questions.ts` | Lesson IDs, unit links, lesson content fields, experiment prompts and predictions |
| `src/db/pages/` | Ten authored sets of eight lessons each, the glossary and lesson sequence |
| `src/play/cases.ts` and `src/agents/questions.ts` | Shared prediction activities for Parts 9 and 10 |
| `src/db/engines.ts`, `missions.ts` and `presets.ts` | Ten teaching models, settings, goal checks, starting states and verified solutions |
| `src/db/Art.tsx`, `Bench.tsx`, `Studio.tsx` and `db.css` | Diagrams, pinning, trace playback, interview room and responsive layouts |
| `src/db/Sql.tsx`, `worker.ts`, `query.ts`, `matching.ts` and `data.ts` | Editor, SQLite worker, result limits, queries generated from controls and fresh data |
| `src/catalog.ts`, `src/courses.ts`, `src/main.tsx`, `src/Library.tsx`, `src/Labs.tsx` and `index.html` | Course, interview routes, catalog and practice |
| `src/Player.tsx`, `src/play/openers.ts`, `src/read/`, `src/sims/` and `src/progress.ts` | Lesson rendering, embedded models, gallery, feedback, answer validation and saved work |
| `public/database.webp`, `screenshots/DB-*.png` and `public/third-party-notices.txt` | Course artwork, review images and software credits |
| `package.json` and `package-lock.json` | Pinned sql.js runtime, type declarations and database browser command |
| `tests/db.test.mjs`, `tests/db-browser.mjs` and `tests/moves.mjs` | SQLite comparisons, exhaustive model checks, all lessons offline, edited queries and extra experiment solutions |
| `tests/progress.test.mjs`, `tests/systems.test.mjs` and `tests/sync-browser.mjs` | Updated lesson boundary and cross-profile restoration of lesson 1024 |

## How to verify

Run `npm test` and `npm run build`. Start `npm run preview -- --host 127.0.0.1` and run `npm run test:db`, `npm run test:sims` and `npm run test:sync`. The database tests compare every filter, join and report configuration with SQLite across 312 combinations. They also check constraints, rollback, query limits and fresh runs. The browser walkthrough runs and edits all 80 examples offline and checks every interview, the concept map, progress, retries, keyboard execution, cancellation and timeout.

The simulator suite solves the 262 embedded goals across BitLearn. The sync suite uses simulated Google Identity and Drive responses. A second browser profile resumes the regional outage scenario, and a third restores the exported backup. Testing covered Chrome desktop and narrow browser viewports. Safari and physical phones remain unverified.
