# Compiler Design, a new course

**Date:** 2026-12-27

## Why

Every program you write goes through a compiler or an interpreter, and most people only meet it when it complains. The plan was a course of 100 to 103 lessons that opens the box: with simulators instead of quizzes, with programs that really run, and with interviews that sound like real ones.

## What changed for the reader

**Course 22 has 102 lessons in 14 units, on 714 pages.** Nel looks after a lighthouse whose lamp is switched by an old computer. In the course, you build everything between a sentence and a flash of light.

| Unit | What you can do in it |
| --- | --- |
| From Text to Light | Speak the lamp’s twenty words, find out when translating pays off, and let a compiler translate itself |
| Letters into Words | Cut a line where the words end, repair a map that reads numbers, and merge circles that say the same |
| Words into Sentences | Grow a sentence from rules, leaf through all its trees, and decide which sign is stronger |
| Reading from the Top | Watch functions wait for each other, fill a table, and pull a sign into place |
| Reading from the Bottom | Build a tree by hand, move a dot through the rules, settle an argument between two moves, and read only what changed |
| The Tree and Its Names | Search drawers for a name, pack a backpack for a function, tune the hint “Did you mean”, and rename a variable everywhere |
| Do These Fit? | Let types climb up a tree, solve for the question mark, and write rules that keep bad programs out and good ones in |
| The Draft in the Middle | Turn brackets into jumps, lock one door and see who’s cut off, and place a φ where two values meet |
| What Do We Know Here? | Walk backward to see what’s still needed, ask around until nothing changes, and collect warnings on purpose |
| Less Work, Same Light | Calculate ahead, throw away, share and carry out, find the best order for five desks, and prove that an idea is wrong |
| Loops in a Hurry | Turn a table around, cut it into tiles, use four lanes, and make a program three times as fast |
| Into the Machine’s Words | Cover a tree with tiles, paint names so that no neighbors share a color, sort lines so that nobody waits, and beat the compiler |
| While It’s Running | Glue words together, follow strings from box to box, size a nursery, and place a bet that you can lose |
| Can You Trust It? | Let dice write programs, shrink a wrong program from twelve lines to five, rebuild only what changed, and sign or refuse five last ideas |

- **A real compiler runs in the browser.** Its language is called Minnow. The code editor speaks it as its ninth language, and shows every desk along the way: words, tree, draft, improvements, machine code, and what it all costs. It even makes WebAssembly that your browser runs directly.
- **102 new simulators**, which makes 746 in the gallery under Labs. Each has a goal that a test proves can be reached.
- **102 short programs** to change and run: 44 in Python, 37 in JavaScript, 11 in C, eight in Minnow, and one each in SQL and the shell.
- **The mix is the same as everywhere:** 306 pages with text and a graphic (42.9%), 204 mixed (28.6%) and 204 hands-on (28.6%). There are no quizzes.
- **New drawings:** trees, maps of circles and arrows, programs as blocks with roads between them, and the lamp as a strip of film.

**The interview guide has 14 cases:** price rules that a sales team writes, a search pattern that stopped a site, a search box for used cars, files from 8,000 strangers, an editor that turns red, a function that 60 teams should stop using, types for 800,000 lines of Python, a refund that’s right in one of three places, 400 warnings a day in a hospital, a report that takes twelve minutes, rain in five minutes, a meter with 0.6 KB to spare, a ticket sale that stands still, and a bank that’s off by one cent. Each one follows the 45 minutes of a real interview, with questions, math, a plan that grows next to a sketch, three surprises and a simulator.

## What else changed

- **JavaScript programs may build code from text** with `new Function` or `eval`. A compiler that translates itself needs that. Programs still run in a sealed frame without access to the site, to storage or to the network, and a new test makes sure of it.
- **C has `goto`,** and a comparison inside a sum, such as `x + (x < 0)`, works now. Before, a program with such a sum didn’t start.
- **C programs can have a hidden part** in front, as in the other languages.
- **Tables can highlight single cells.** Two cells in the cloud course were meant to be highlighted and showed exclamation marks instead. They’re fixed.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/compiler/pages/`, `src/compiler/hands/` |
| Units and lessons | `src/compiler/course.ts` |
| Interview cases | `src/compiler/cases.ts` |
| The compiler for Minnow | `src/run/minnow/` |
| Models of the simulators | `light.ts`, `spelling.ts`, `sentences.ts`, `top.ts`, `bottom.ts`, `meaning.ts`, `kinds.ts`, `drafts.ts`, `know.ts`, `less.ts`, `hurry.ts`, `cups.ts`, `heap.ts` and `proof.ts` in `src/sims/` |
| The simulators themselves | 14 `.tsx` files next to them, with `Reef.tsx` for shared parts and `reef.css` |
| Trees, circles and blocks | `src/read/plan.ts` and `src/read/Twigs.tsx` |
| Course picture | `public/compiler.webp` |

The lessons have the numbers 1703–1804. No existing number, answer or storage key changed, so saved progress stays valid.

## How it was checked

- `npm test`: 42 files, three of them new. `tests/minnow.test.mjs` invents 300 programs and runs each in 18 ways, which all have to agree. `tests/compiler-models.test.mjs` checks the models of the simulators with 70 tests, many of them against JavaScript’s own patterns and sums or against every possible answer. `tests/compiler.test.mjs` checks the units, the terms, and the interview math at both ends of every slider.
- `npm run test:compiler` reads all 102 lessons offline, uses five simulators without a mouse, and plays all 14 interviews: every question, slider, step, surprise and simulator.
- `npm run test:sims` solves the task on all 1,035 pages with a simulator.
- All other browser suites: the 21 other courses, the code editor, and sync across three browsers.
- All pages were looked at in light at phone width, and the interviews also in dark on a phone and in light on a wide screen.
- Rules and numbers were checked against the sources in the [design notes](../../DESIGN-AND-REFERENCES.md#compiler-design-review), mostly through search results. The size of a parser for C was measured with GNU Bison.

## Limits

- Minnow is small: whole numbers, truths, texts, lists of numbers and functions. It has no classes, no modules and no fractions.
- Lantern, the machine it’s made for, only exists here. Its times are chosen so that you can count along.
- The course explains how compilers think. It doesn’t teach how to use a kit such as LLVM.
- Safari and physical phones haven’t been tested.
