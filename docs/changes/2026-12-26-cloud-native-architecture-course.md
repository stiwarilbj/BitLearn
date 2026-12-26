# Cloud-Native Architecture, a new course

**Date:** 2026-12-26

## Why

After Cloud Computing and Docker and Kubernetes, you can run a program somewhere else, in many copies. What was missing is the question before that: into which parts should it be cut, who owns the data, and is it worth it at all? The plan was a course of 50 to 53 lessons on this, with simulators instead of quizzes and with realistic interviews.

## What changed for the reader

**Course 21 has 52 lessons in seven units, on 364 pages.** Posy’s shop for bouquets grows from one program into 40 services, up to a Mother’s Day with 50,000 orders.

| Unit | What you can do in it |
| --- | --- |
| Where to Cut | Send three teams off with one release, pull nine jobs apart along the thinnest lines, tidy up rooms inside one program, and let a vine grow around an old one |
| How the Parts Talk | Change a message without breaking its readers, read an order byte by byte, find out why one copy does all the work, ask about health without switching off the shop, and let a deadline travel along |
| News Instead of Orders | Pack an envelope, read a diary twice, sort letters into lanes, let the fourth of five steps fail, and pull the plug while a card is being charged |
| Whose Data Is It? | Take one table away from five readers, decide between asking and copying, correct a typo in the past, copy a table while it changes, and delete one address in eleven places |
| Breathe In, Breathe Out | Empty the pockets of a program, count the line instead of the sweat, keep chairs warm, clear a jam that stays, and deal copies like cards |
| A Paved Road | Repair things by looking at them again and again, turn five answers into nine files, write rules that explain themselves, and plan a quarter for three people |
| Watch It, Change It, Pay for It | Follow one order through eleven services, keep the strange traces, rehearse in the dark, ask a table if you may go, and cut a bill |

- **52 new simulators**, which makes 644 in the gallery under Labs. Each has a goal that a test proves can be reached.
- **52 short programs** to change and run: 29 in JavaScript, 17 in Python and six in SQL.
- **The mix is the same as everywhere:** 156 pages with text and a graphic (42.9%), 104 mixed (28.6%) and 104 hands-on (28.6%). There are no quizzes.
- **One lesson argues against the rest.** “Do you need any of this?” looks at three companies and shows when one program is the better answer.

**The interview guide has seven cases:** software for 1,200 schools with four releases a year, a board in a control room that goes gray, two million parcels a day, one patient in fourteen places, exam results at eight sharp, two banks with 23 clusters, and a podcast company with 90 services and twelve people. Each one follows the 45 minutes of a real interview, with questions, math, a plan that grows next to a sketch, three surprises and a simulator.

**In all interview guides,** wide sketches such as tables, timelines and code now have a row of their own on large screens. Next to the plan, they were cut off or broke in the middle of a word.

**In CS Concepts,** the program “Don’t block the counter” now allows its bell to be 100 ms late instead of 40. On a busy or slow device, it could say “far too late” although the breaks were turned on.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/native/pages/`, `src/native/hands/` |
| Units and lessons | `src/native/course.ts` |
| Interview cases | `src/native/cases.ts` |
| Models of the simulators | `cutting.ts`, `talking.ts`, `news.ts`, `whose.ts`, `breath.ts`, `road.ts` and `seeing.ts` in `src/sims/` |
| The simulators themselves | The `.tsx` files with the same names next to them, with `Garden.tsx` for shared parts and `native.css` |
| Course picture | `public/native.webp` |

The lessons have the numbers 1651–1702. No existing number, answer or storage key changed, so saved progress stays valid.

## How it was checked

- `npm test`: 39 files, two of them new. `tests/native-models.test.mjs` checks the models of all 52 simulators. For example, it tries every possible way to cut nine jobs, and pulls the plug after every step. `tests/native.test.mjs` checks the units, the terms, the simulators and the interview math at both ends of every slider.
- `npm run test:native` reads all 52 lessons offline, uses five simulators without a mouse, and plays all seven interviews: every question, slider, step, surprise and simulator.
- `npm run test:sims` solves the task on all 933 pages with a simulator.
- All other browser suites: the twenty other courses, the code editor, and sync across three browsers.
- All pages were looked at in dark at phone width (390 pixels) and in light at 640 pixels, and the interviews also in light on a wide screen.
- After publishing, a script opened the live site: the first lesson of each unit and the last one, one program, all seven interviews with their simulators, and the links to all 52 simulators. There were no errors.
- Rules and numbers were checked against the sources in the [design notes](../../DESIGN-AND-REFERENCES.md#cloud-native-architecture-review), mostly through search results.

## Limits

- The simulators are small models. No real queue, cluster or service runs behind them, and most times and prices were chosen so that a lesson takes minutes.
- The course explains ideas that many products share. It doesn’t teach how to install one of them.
- Circuit breakers, canary releases, error budgets and GitOps are in other courses. This one points to them.
- Safari and physical phones haven’t been tested.
