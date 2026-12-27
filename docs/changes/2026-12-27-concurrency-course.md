# Concurrency, a new course

**Date:** 2026-12-27

## Why

Nearly every program does several things at once by now, and the mistakes in it are the strangest ones there are: they show up once in a million runs and never while you’re looking. The plan was a course of 55 to 58 lessons that lets you see them, with simulators instead of quizzes, with programs that really run, and with interviews that sound like real ones.

## What changed for the reader

**Course 23 has 56 lessons in eight units, on 392 pages.** Ivo and Mara run a small puppet theater. Whatever goes wrong between two threads goes wrong between them first.

| Unit | What you can do in it |
| --- | --- |
| Two Hands, One Stage | Decide whose hand moves next, lose a visitor between two doors, and draw a map of every possible show |
| Only One Crown | Find out how long somebody may hold a lock, break four kinds of good manners, and spread 16 drawers over four keys |
| Tangled Strings | Walk into a deadlock on a map, kick out one of its four legs, find circles, and let five puppets eat soup |
| Wait for the Cue | Lose a call that came too early, wake up to an empty box, size a shelf between two rooms, and change the scenery in the dark |
| One Person, Many Puppets | Put lines into two waiting rooms until the letters spell a word, stop an old answer, and tie up loose ends |
| Letters, Not a Shared Table | Pass things on instead of sharing them, let a mailbox survive a crash, keep old versions, and design a ticket office |
| Under the Stage | See what a processor keeps on its notepad, tidy up lines that others depend on, and compare a laptop with a phone |
| Many Hands, Light Work | Share 30 costumes and one pair of scissors, take work from a neighbor, count threads, and hunt a bug through all possible nights |

- **The code editor speaks a tenth language: Python with threads.** It runs `threading`, `queue`, `asyncio` and `concurrent.futures` in the browser. It can also try every order in which the threads could take turns, count how each one ends, turn wrong endings red, show who did what, and report data races.
- **56 new simulators**, which makes 802 in the gallery under Labs. Each has a goal that a test proves can be reached.
- **56 short programs** to change and run: 45 in Python with threads, six in JavaScript, four in plain Python, and one in C.
- **The mix is the same as everywhere:** 168 pages with text and a graphic (42.9%), 112 mixed (28.6%) and 112 hands-on (28.6%). There are no quizzes.
- **New drawings:** the puppet theater, maps of all orders with walls in them, strings that show who has what and who wants what, and plans of who works when.

**The interview guide has eight cases:** a gift card that paid twice, a faster computer with a slower shop, a program that freezes every other Tuesday, a photo lab before Christmas, 9,000 prices before breakfast, an auction with two winners, a counter that stopped the traffic, and four million bills before six. Each one follows the 45 minutes of a real interview, with questions, math, a plan that grows next to a sketch, three surprises and a simulator.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/concurrency/pages/`, `src/concurrency/hands/` |
| Units and lessons | `src/concurrency/course.ts` |
| Interview cases | `src/concurrency/cases.ts` |
| Python with threads | `src/run/threads/`, and `src/run/Threads.tsx` for what it shows |
| Models of the simulators | `weave.ts`, `crowns.ts`, `tangle.ts`, `cues.ts`, `solo.ts`, `posts.ts`, `below.ts`, `litmus.ts` and `sewing.ts` in `src/sims/` |
| The simulators themselves | Eight `.tsx` files next to them, with `Cast.tsx` for shared parts and `cast.css` |
| Theater, maps, strings and plans | `src/read/Strings.tsx` and `strings.css` |
| Course picture | `public/concurrency.webp` |

The lessons have the numbers 1805–1860. No existing number, answer or storage key changed, so saved progress stays valid.

## How it was checked

- `npm test`: 45 files, three of them new. `tests/threads.test.mjs` compares the practice Python with what real Python printed, and its orders with formulas. `tests/concurrency-models.test.mjs` has 57 tests for the models, and many of them try every possible answer. `tests/concurrency.test.mjs` checks the units, the terms, and the interview math at both ends of every slider.
- **The last checks found two real mistakes** just before the release. If a thread was done while its notes were still on the way, the search could mix up two situations and miss an ending. And in seven lessons, some right endings were shown in red, because the check knew only one of them. Both are repaired, and a test watches each of them now.
- `npm run test:concurrency` reads all 56 lessons offline, uses five simulators without a mouse, and plays all eight interviews: every question, slider, step, surprise and simulator.
- `npm run test:sims` solves the task on all 1,091 pages with a simulator.
- All other browser suites: the 22 other courses, the code editor, and sync across three browsers.
- Pages, simulators and interviews were looked at in light on a wide screen and in dark on a phone.
- Rules and numbers were checked against the sources in the [design notes](../../DESIGN-AND-REFERENCES.md#concurrency-review), partly through search results.

## Limits

- The practice Python is small. It has no files, no network, and only a part of the library. Its time is invented: `sleep(2)` jumps ahead.
- “Every order” works for tiny programs. With more than 15,000 situations, it stops and says so.
- What a phone’s processor may do is simplified. The course shows the famous cases, and not the whole manual.
- Processes, graphics cards and locks across several computers aren’t part of it.
- Safari and physical phones haven’t been tested.
