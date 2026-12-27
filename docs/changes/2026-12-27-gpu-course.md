# GPU Architecture and Parallel Computing, a new course

**Date:** 2026-12-27

## Why

A graphics card does a thousand things at once, and most explanations of it start with a wall of new words. The plan was a course of 70 to 73 lessons that starts with a wall of stones instead, with simulators in place of quizzes, with real kernels that run in the browser, and with interviews that sound like real ones.

## What changed for the reader

**Course 24 has 72 lessons in nine units, on 504 pages.** The workshop Small Stones has to cover the wall of a train station with eight million stones. Lio would like to work faster. Tove hires a crew.

| Unit | What you can do in it |
| --- | --- |
| One Quick Hand or a Thousand Slow Ones | Hire enough people for one day, race sports cars against buses, and find out when the trip to the GPU pays off |
| One Recipe, Many Hands | Write the line that everybody runs, cut 200 stones into crews of 64, carry data back and forth, and soften a picture |
| Thirty-Two at the Same Word | Call for eight people with one voice, see who waits at an `if`, cover a fractal with crews, and sort the work first |
| The Long Way to the Warehouse | Choose between pocket, shelf and yard, fill trolleys, turn a picture in tiles, and overload a small cache |
| Nobody May Shove | Lose numbers in a bowl, put up more bowls, whisper within a crew, and see why a lock ends badly |
| Patterns for Many Hands | Add up in pairs, close the gaps in a list, heat a metal plate, sort with a net, and let it snow |
| Where Does the Time Go? | Walk along the roof of a chart, stop the clock at the right moment, turn down the power, and find the brake |
| Matrices, Everywhere | Turn a fish with four numbers, watch numbers march through a chip, fit a model into memory, and answer a hall full of chats |
| More Than One Workshop | Open three lines at the ramp, pass sums around a ring, share a card with a loud neighbor, and plan a training run |

- **The code editor speaks an eleventh language: CUDA C.** It runs kernels on a practice GPU in the browser, with warps, shared memory, atomics, streams and four cards. It draws what a kernel has painted, and it can show line by line who waits, which trolleys drove, what ran at the same time, and which threads got in each other’s way.
- **72 new simulators**, which makes 874 in the gallery under Labs. Each has a goal that a test proves can be reached.
- **72 short programs** to change and run: 67 kernels, four in Python, and one in C.
- **The mix is the same as everywhere:** 216 pages with text and a graphic (42.9%), 144 mixed (28.6%) and 144 hands-on (28.6%). There are no quizzes.
- **New drawings:** walls of stones, crews under one voice, trolleys with their trays, a chip seen from above, roofs, and tables with glowing rows.

**The interview guide has nine cases:** three programs that all want a GPU, softer skin for 2,000 wedding photos, 4,000 microphones in a forest, tomorrow’s weather that comes too late, 900 million votes, two million vans on a map, 40 cards that are busy and still slow, a helper for 6,000 nurses, and a thousand cards that have to agree on a sum. Each one follows the 45 minutes of a real interview, with questions, math, a plan that grows next to a sketch, three surprises and a simulator.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/gpu/pages/`, `src/gpu/hands/` |
| Units and lessons | `src/gpu/course.ts` |
| Interview cases | `src/gpu/cases.ts` |
| The practice GPU | `src/run/gpu/` |
| Models of the simulators | `office.ts`, `slips.ts`, `caller.ts`, `haul.ts`, `bowl.ts`, `patterns.ts`, `clock.ts`, `tables.ts` and `streets.ts` in `src/sims/` |
| The simulators themselves | Nine `.tsx` files next to them, with `mosaic.css` |
| Walls, crews, trolleys, roofs and tables | `src/read/Stones.tsx`, `stones.ts` and `stones.css` |
| Course picture | `public/gpu.webp` |

The lessons have the numbers 1861–1932. No existing number, answer or storage key changed, so saved progress stays valid.

## How it was checked

- `npm test`: 48 files, three of them new. `tests/gpu.test.mjs` compares the practice GPU with the same programs compiled by a real C++ compiler, with one real thread for each thread of the GPU. `tests/gpu-models.test.mjs` has 64 tests for the models, and many of them try every possible answer. `tests/gpu-course.test.mjs` checks the units, the terms, and the interview math at both ends of every slider.
- **The last checks found five small mistakes** just before the release. A program could take more memory than one practice GPU has if it asked in two steps. The plate of metal never said that heat leans to one side if you work with a single list. A label in the chart with the roof hid behind its dot. One surprise in an interview promised 477 times instead of 476. And on a phone, a large number in the interviews broke in the middle, which could have happened in every other course as well. All five are repaired.
- `npm run test:gpu` reads all 72 lessons offline, uses five simulators without a mouse, and plays all nine interviews: every question, slider, step, surprise and simulator.
- `npm run test:sims` solves the task on all 1,163 pages with a simulator.
- All other browser suites: the 23 other courses, the code editor, and sync across three browsers.
- Pages, simulators and interviews were looked at in light on a wide screen and in dark on a phone.
- Rules and numbers were checked against the sources in the [design notes](../../DESIGN-AND-REFERENCES.md#gpu-architecture-review), mostly through search results.

## Limits

- The practice GPU runs on the processor of your computer. It’s far too slow for real work, and its times are worked out with simple rules. They show what’s quicker, and not what a real card would measure.
- It knows a part of CUDA C: no templates, no textures, no libraries.
- No program was run on a real graphics card.
- Shaders for games, chips by other makers in detail, and quantum computers aren’t part of it.
- Safari and physical phones haven’t been tested.
