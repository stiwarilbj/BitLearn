# AI Agents and Agentic Systems, rebuilt

**Date:** 2026-12-24

## Why

The course had 64 lessons that were built from one pattern: the same kinds of pages in the same order, with eight large models that came back again and again. It also skipped topics that people ask about in interviews today, such as prompt injection, coding agents and the cost of a run. The interview guide was mostly text.

## What changed for the reader

**The course has 96 lessons in twelve units, and all 673 pages are new.** Each lesson starts with something you know, such as a taxi meter, an intern with a company card or a valet key, and then goes one step deeper than you’d expect.

| Unit | What you can do in it |
| --- | --- |
| Inside the agent loop | Choose an agent’s tools, step through its messages and hide one to see what it forgets |
| Tools, schemas and MCP | Tighten a form until bad calls bounce off, and send messages to a small MCP server |
| **Reasoning patterns** (new) | Let an agent look for 24 in four numbers, with one idea at a time or several |
| Planning and scheduling | Remove needless arrows from a trip plan and hand its jobs to workers |
| Context, retrieval and memory | Fill a context window until something falls out, and compare search by words with search by meaning |
| Authority and human review | Decide what an agent may do alone, and watch what too many questions do to the person who answers |
| **Prompt injection and sandboxes** (new) | Attack an assistant a hundred times and take its abilities away until nothing gets through |
| Retries and durable execution | Pull the plug in the middle of a booking and see who pays twice |
| Multi-agent coordination | Send out one agent or a team, and watch the minutes and the tokens |
| **Agents that code and browse** (new) | Give a coding agent better tests, and let another one click through a page with a pop-up |
| Evaluation and rollout | Find out how many tests it takes before a better version is really better |
| **Cost, speed and tracing** (new) | Read the trace of a run and bring its time and price down |

- **174 programs to change and run**, in Python, JavaScript, SQL, HTML and shell. Each one shows a single idea and names the line to change.
- **16 new simulators.** Together with the eight large models of the old course, that makes 24 for agents, and 77 in the gallery under Labs.
- **New kinds of pictures:** whole systems with numbered arrows, conversations between a person, a model and its tools, column charts, three overlapping circles, and cards with short rules to look things up.
- **The mix is the same as everywhere:** 289 pages with text and a graphic (42.9%), 192 mixed (28.5%) and 192 hands-on (28.5%). There are no quizzes.

**The interview guide has twelve cases.** Each follows the 45 minutes of a real interview. You ask questions and get answers, move sliders to do the math, add parts to a design and read why each one is there. Then something goes wrong: a power cut, a hidden instruction, a provider that’s down. For each of these 36 changes, you see an answer that sounds easy next to one that holds up. A sheet to keep and a simulator are at the end.

The old lessons keep their numbers, 881–944. The new ones are 1025–1056, so progress that was saved before is still valid.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/agents/pages/`, `src/agents/hands/` |
| Units, lessons and the goals of their models | `src/agents/course.ts`, `src/agents/missions.ts` |
| Interview cases and their page | `src/agents/cases.ts`, `src/agents/Studio.tsx` |
| Models of the new simulators | `src/sims/agent.ts`, `tools.ts`, `guard.ts`, `team.ts` |
| The simulators themselves | `src/sims/Agent.tsx`, `Tools.tsx`, `Guard.tsx`, `Team.tsx` |
| Pictures of systems | `src/read/Wire.tsx` |

`allLessons` in `src/courses.ts` is now sorted by number, since a course can have numbers from two ranges.

## How it was checked

- `npm test`: 15 files. A new one, `tests/agent-models.test.mjs`, compares the simulators with results worked out by other means, and `tests/run.test.mjs` runs every program before and after its change.
- `npm run test:agents` reads all 96 lessons offline, one in eight of them at phone width, and plays all twelve interviews: every question, slider, step, change and simulator.
- `npm run test:sims` solves the task on all 303 pages with a simulator.
- All other browser suites, since shared code changed: the nine other courses, the code editor, and sync across three browsers.
- A script opened every page of the course at 900 pixels in light and at 390 pixels in dark mode and looked for labels that overlap, leave their picture or don’t fit. It found about 15 pages, and they’re fixed.
- Statements about MCP, A2A and published studies were checked against the sources listed in the [design notes](../../DESIGN-AND-REFERENCES.md#ai-agents-and-agentic-systems-review).

## Limits

- The agents in the simulators follow simple rules and don’t call a language model. Their success rates and prices are made up and say so.
- MCP is still changing. The course describes the version of July 28, 2026.
- Safari and physical phones haven’t been tested.
