# Data Structures, a new course

**Date:** 2027-01-02

## Why

Most explanations of data structures show a finished picture and a table with O(n) and O(log n). You can learn both by heart and still not know why a hash table gets slow, or what happens if you swap two lines in a linked list. The request was a course of 122 lessons in which you can build, break and repair these structures yourself, with programs that really run, simulators in place of quizzes, and interviews that sound like real ones.

## What changed for the reader

**Course 39 has 122 lessons in 15 units, on 854 pages.** It takes place in the lost-and-found office of a city’s tram company. Odile knows where everything is, Bram writes small programs, and each new structure is there because the last one got into trouble.

| Unit | What you can do in it |
| --- | --- |
| Where Did I Put It? | Count steps, pack four values into 12 bytes, and read the same numbers in 8 trips or in 64 |
| One Long Shelf | Make room in the middle, let a full shelf grow, and find out why doubling pays for itself |
| Follow the String | Tie and cut a chain without losing anything, and find out if it goes around in circles |
| At the Counter | Build undo and redo, and a line that runs around a table |
| A Locker With a Formula | Turn names into places, deal with crowds, and write your own dictionary |
| Lockers at Work | Keep the order, move house a little every day, and throw out what nobody uses |
| A Question at Every Fork | Plant a search tree, walk through it in four orders, and take its root out |
| Trees That Straighten Up | Turn nodes with a tap, paint by rules, split drawers, and let dice decide |
| Most Urgent First | Let somebody climb or sink, change your mind, and find the ten best of a million |
| Letter by Letter | Complete words, squeeze long hallways, and write in the middle of a long letter |
| Any Stretch of the Shelf | Answer questions about any range, and see who has to hear about a change |
| The Tram Map | Draw a network, find the quickest way, and put a morning’s tasks in order |
| What Belongs Together | Join groups, take a hint back, switch single bits, and count islands |
| Nearly Right Is Enough | Be surely right about “no”, count a crowd with 64 numbers, and catch the loudest caller |
| Cellars, Copies, and Choices | Save trips to the disk, keep every version, and decide which structure wins |

- **Python that draws.** After `show(...)`, the editor draws the lists, chains, trees and tables that your program has in memory. You can step back and forth through the pictures. Nodes that got lost stay visible, dashed and on their own. It’s also in the playground under Labs.
- **108 new simulators**, which makes 1,188 in the gallery. Each has a goal that a test proves can be reached.
- **136 short programs** to change and run, in Python, JavaScript, SQL and C. Every lesson has at least one.
- **The mix is the same as everywhere:** 366 pages with text and a graphic (42.9%), 244 mixed (28.6%) and 244 hands-on (28.6%). There are no quizzes.
- **The interview guide has fifteen cases**, one for each unit: a screen with 40,000 fish, a race car that loses its data, 500,000 silent phones, a crackle in the ear, a slow tool rental, maps in a backpack, two bands at one door, place 18,204 in a marathon, 500 diaries, a dictionary on a watch, corrected electricity meters, broken elevators, a guest with nineteen spellings, a list of dangerous pages, and refrigerated trucks. Each follows the 45 minutes of a real interview, with questions, math that moves with its sliders, a plan that grows in four steps next to a sketch, surprises, and a simulator at the end.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/structures/pages/`, `src/structures/hands/` |
| Units and lessons | `src/structures/course.ts` |
| Interview cases | `src/structures/talks/`, collected in `cases.ts` |
| The simulators | `src/structures/sims/`, shown by `Workbench.tsx` |
| Every drawing of the course | `scene.ts`, `Shapes.tsx` and `draw.ts` in `src/structures/` |
| Python that draws | `src/run/shapes/shapes.py` and `src/run/Shelves.tsx` |
| Course picture | `public/structures.svg` |

The lessons have the numbers 2861–2982. No existing number, answer or storage key changed, so saved progress stays valid. No page of another course changed either.

## How it was checked

- `npm test`: 72 files, two of them new. `tests/structures.test.mjs` has 14 tests. They play every simulator, compare the pictures of the programs with CPython, look for boxes that cover each other, and calculate the interviews at both ends of every slider. `tests/structures-models.test.mjs` has 36 tests that get the same answer in a second way, for example by comparing the trees with a sorted list.
- `npm run test:structures` reads all 122 lessons offline, runs the programs, uses seven simulators without a mouse, and plays all fifteen interviews.
- `npm run test:sims` solves the task on all 2,185 pages with a simulator.
- All other browser suites: the 38 other courses, the code editor, and sync across three browsers.
- All 610 explanation pages were measured at phone width in dark and at desktop width in light. All 338 drawings and the output of all 80 drawing programs were also looked at.
- **That last look found mistakes that no test had seen.** In ten programs, a caption such as “after” was drawn as a shelf with five letters. Arcs at the top of some chains were cut off. Both are repaired, and the first one has a test now.
- Names and years were checked against Wikipedia, and the rules of Python by measuring them. The [design notes](../../DESIGN-AND-REFERENCES.md#data-structures--2027-01-02) list the sources.

## Limits

- Steps and trips are counted in a model. A real computer also guesses what comes next, and has several caches.
- “Python that draws” shows at most 80 pictures per run. It knows nodes by the names of their fields, such as `next`, `left` or `kids`. If yours are called something else, it can’t draw the strings.
- Suffix trees aren’t part of it, and neither are structures that several threads change without a lock. For threads, there’s the Concurrency course.
- Safari and physical phones haven’t been tested.
