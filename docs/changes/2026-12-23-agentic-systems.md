# AI Agents and Agentic Systems and the Part 8 gallery

**2026-12-23** · [Open lesson 881](https://stiwarilbj.github.io/BitLearn/#lesson/881) · [See the course guide](../../README.md#ai-agents-and-agentic-systems)

## What changed

Part 9 adds eight units with seven lessons and an interview challenge per unit. Lessons 881–944 cover an agent loop, tool calls and MCP, planning, retrieval and context, human approval, retries, delegation and production evaluation. Each has an illustrated opening, a mixed explanation, a hands-on prediction, a worked trace, an optional experiment, a simulator challenge and an interview follow-up. That gives 192 information screens, 128 mixed screens and 128 exploration screens.

The agent interview room has eight briefs, changing requirements, a private scratchpad, example responses and self-review. It uses local models of real design problems and never contacts a model provider, initiates a transfer or books a room. The editor executes short MicroPython snippets in the existing isolated worker.

All upstream Claude work through `3fb522a` is integrated, including the earlier course simulators, keyboard controls, join exercises and first-visit styling. System Design Interviews keeps its studios, trace viewer and runnable Python examples. Its eight final incidents now work inside lessons and in the [simulator gallery](https://stiwarilbj.github.io/BitLearn/#labs/sim-incident). The shared registry uses explicit component extensions to separate the React views from similarly named modules on case-insensitive filesystems.

## Files and responsibilities

| Location | Responsibility |
| --- | --- |
| `src/agents/course.ts`, `model.ts` and `questions.ts` | Lesson IDs, course map, lesson fields and prediction activities |
| `src/agents/pages/` | Eight authored units, the page builder, glossary and 32 Python examples with expected results |
| `src/agents/engines.ts` and `missions.ts` | Eight deterministic environments and 96 distinct goals. The first 64 are graded and the remaining 32 are optional experiments. |
| `src/agents/Art.tsx`, `Bench.tsx` and `agents.css` | Diagrams, controls, live measures, baseline pinning and responsive styling |
| `src/agents/Studio.tsx` and `public/agents.webp` | Interview room and original course illustration |
| `src/courses.ts`, `src/Library.tsx`, `src/main.tsx` and `src/Labs.tsx` | Catalog, course route, practice, interviews and map |
| `src/read/`, `src/Player.tsx`, `src/play/openers.ts` and `src/progress.ts` | Page loading, exercise feedback, validation and progress restoration |
| `src/sims/` and `src/design/` | Gallery and embedded simulators, including the Part 8 incident adapter |
| `tests/agents.test.mjs`, `tests/agents-browser.mjs` and `tests/sync-browser.mjs` | Exhaustive control checks, the full offline walkthrough and a simulated Drive handoff at lesson 944 |
| `tests/sim-play.mjs`, `tests/moves.mjs`, `tests/solve.mjs` and `tests/sims-browser.mjs` | Common browser actions and recorded solutions for 252 embedded goals |

## How to verify

Run `npm test` and `npm run build`. With the production preview on port 4173, run `npm run test:agents`, `npm run test:design`, `npm run test:sims` and `npm run test:sync`. The browser test executes all 32 examples before and after an edit. The sync test uses simulated Google responses, two browser profiles and a backup restored in a third profile. The combined review links screenshots and teaching references.
