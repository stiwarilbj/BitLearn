# Cloud Computing, a new course

**Date:** 2026-12-26

## Why

Earlier courses explain how a request travels and how a service survives a crowd. They don’t say where all of that runs, who looks after it, and what it costs. The plan was a course of 75 to 78 lessons with simulators, programs and realistic interviews, without turning into a list of product names.

## What changed for the reader

**Course 19 has 76 lessons in ten units, on 532 pages.** A small company that prints photo books moves out of its closet, and the same company comes back in every unit.

| Unit | What you can do in it |
| --- | --- |
| Renting a Computer | Decide how many machines to buy and how many to rent, fit ten guests into three hosts, and move a shop while people are ordering |
| Where on Earth? | Choose a city on a map, turn off the light in a data center, and decide after how many minutes it’s time to leave |
| Bytes for Rent | Break disks without losing a photo, send a movie from a train, and sign a link that nobody can change |
| Boxes in Boxes | Put a recipe in the right order, stop containers and watch them come back, and repair five that don’t start |
| No Servers in Sight | Count helpers, turn up their memory, and get 3,000 orders past a database with 100 connections |
| Who Holds the Keys? | Write rules for six requests, change a lock while people walk through, and close seven ways in |
| Reading the Bill | Find the line that grew, promise machines for a year, and cut $6,000 in half |
| Built from a Recipe | Change a recipe and read the plan first, stop two people from overwriting each other, and rebuild everything in a day |
| Somebody Else Runs It | Survive an outage of the main database, read three columns instead of six terabytes, and name drawers well |
| Moving House | Find a way for each of five programs, race a truck against a line, and keep the shop open in December |

- **76 new simulators**, which makes 574 in the gallery under Labs. Each has a goal that a test proves can be reached.
- **76 programs** to change and run: 31 in Python, 28 in JavaScript, ten in SQL and seven in the shell.
- **The mix is the same as everywhere:** 228 pages with text and a graphic (42.9%), 152 mixed (28.6%) and 152 hands-on (28.6%). There are no quizzes.

**The interview guide has ten cases:** a theater with a rush four times a year, X-rays for three hospitals, 40 million newspaper pages, lists for 60 bakeries, an app that recognizes birds, a sleep lab with its key on the whiteboard, a game with a frightening bill, a vote that’s set up once a year, 8,000 rental bikes, and a program from 1994. Each one follows the 45 minutes of a real interview, with questions, math, a plan that grows next to a sketch, three surprises and a simulator.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/cloud/pages/`, `src/cloud/hands/` |
| Units and lessons | `src/cloud/course.ts` |
| Interview cases | `src/cloud/cases.ts` |
| Models of the simulators | `rent.ts`, `zones.ts`, `bytes.ts`, `boxes.ts`, `helpers.ts`, `badges.ts`, `bill.ts`, `recipe.ts`, `managed.ts` and `moving.ts` in `src/sims/` |
| The simulators themselves | The files with the same names and `.tsx`, with shared parts in `src/sims/Yard.tsx`, and `src/sims/cloud.css` |
| Course picture | `public/cloud.webp` |

The lessons have the numbers 1557–1632. The first six units have eight lessons, the others have seven. No existing number, answer or storage key changed, so saved progress stays valid.

## How it was checked

- `npm test`: 34 files, two of them new. `tests/cloud-models.test.mjs` has 76 tests. They compare the models with calculations by hand, or try every possible setting. `tests/cloud.test.mjs` checks the units, the terms, the drawings and the interview math.
- `npm run test:cloud` reads all 76 lessons offline, one of each unit at phone width, uses four simulators without a mouse, and plays all ten interviews: every question, slider, step, surprise and simulator.
- `npm run test:sims` solves the task on all 863 pages with a simulator.
- All other browser suites: the eighteen other courses, the code editor, and sync across three browsers.
- All pages and interviews were looked at twice: in light on a wide screen, and in dark at phone width.
- A script pressed every button and moved every slider of the 76 new simulators and measured contrast, cut-off text and labels that touch.
- Limits and rules of the providers were checked against the sources in the [design notes](../../DESIGN-AND-REFERENCES.md#cloud-computing-review), mostly through search results.

## Limits

- Prices, times and grams of CO₂ are round numbers for this course. Look up your provider’s price list before you decide anything.
- Providers change limits and services often. The ideas last longer than the numbers.
- The security lessons use made-up keys and accounts. They contain no tools that work against a real one.
- Safari and physical phones haven’t been tested.
