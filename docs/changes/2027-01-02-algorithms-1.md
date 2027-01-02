# Algorithms 1, a new course

**Date:** 2027-01-02

## Why

Most explanations of algorithms show a finished program and a table of big Os. You can learn both by heart and still not know why a binary search never misses a card, or what to do with a problem that nobody has put a name on. The request was a first course about algorithms with 111 lessons, in which you can take a trick apart, break it and repair it yourself, with programs that really run, simulators in place of quizzes, and interviews that sound like real ones.

## What changed for the reader

**Course 40 has 111 lessons in 14 units, on 777 pages.** It takes place backstage in the Lantern, a small magic theater. Vesna’s tricks work every time, and never with luck. Timo is new and wants to know why.

| Unit | What you can do in it |
| --- | --- |
| A Trick That Always Works | Find a card in three rounds, say what stays true, and break three tricks with a single deck |
| Count the Steps | Time the same program three times, buy a faster laptop, and look into a closed box by doubling |
| Think of a Card | Halve a million, chase a sign that’s off by one, and find a peak in the fog |
| Put Them in Order | Sort by hand in five ways, and keep equal things in their old order |
| The Mirror in the Mirror | Move a tower, watch the calls pile up, and ask each question only once |
| Saw It in Half | Merge, count who disagrees, multiply with three pieces in place of four, and find the closest stars |
| One Card Decides | Split a deck, make the worst one you can, and let dice decide |
| Without Comparing | Run into the wall at n log n, and then walk around it with counters, piles and boxes |
| Once It’s in Order | Find pairs with two fingers, give out rooms, slide a window, and put a rope around lamps |
| Room by Room | Explore a cellar in rings or along the wall, and get dressed in the right order |
| The Quickest Way Back | Settle one room after the other, follow your nose, and meet an arrow that gives time back |
| Take the Best One Now | Find the rule that always works, and the cases in which the others don’t |
| Try, and Take It Back | Put queens on a board, close doors early, and untie a tour |
| Write It Down Once | Fill in tables for coins, streets, trunks and words, and read the way back |

- **Python, step by step.** Press Run, and then walk through your own program in both directions. You see the next line, what each name stands for, how often every line ran, and the tree of calls if a function calls itself. `race` draws curves for two functions on larger and larger decks. It’s also in the playground under Labs, as the fifteenth practice environment.
- **111 new simulators**, which makes 1,299 in the gallery. Each has a goal that a test proves can be reached.
- **111 short programs** to change and run, in Python and JavaScript. Every lesson has one.
- **The mix is the same as everywhere:** 333 pages with text and a graphic (42.9%), 222 mixed (28.6%) and 222 hands-on (28.6%). There are no quizzes.
- **The interview guide has fourteen cases**, one for each unit: a bronze medal for the wrong skier, name tags for a trade fair, a picture that turned green after one of 900 changes, a scoreboard for 500 players, a tool that ran all night, friends and their music, slow ferry tickets, two billion phone numbers, plugs for eighty buses, a burst pipe, a city with drawbridges, a telescope with forty wishes, a plan for a music school, and holes between words. Each follows the 45 minutes of a real interview, with questions, math that moves with its sliders, a plan that grows in four steps next to a sketch, surprises, and a simulator at the end.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/algorithms/pages/`, `src/algorithms/hands/` |
| Units and lessons | `src/algorithms/course.ts` |
| Interview cases | `src/algorithms/talks/`, collected in `cases.ts` |
| The simulators | `src/algorithms/sims/`, with `kit.ts` for films and cards |
| Python, step by step | `src/run/steps/` and `src/run/Replay.tsx` |
| Course picture | `public/algorithms.svg` |

The lessons have the numbers 2983–3093. No existing number, answer or storage key changed, so saved progress stays valid.

## What changed elsewhere

- **The catalog** had a future course called Algorithms. Algorithms 1 takes its place, and more can follow.
- **Dark mode in Data Structures** is easier to read. Boxes that are finished, empty or switched off had text that was nearly as dark as the box. The drawings are shared by both courses.
- **Names below a chart** move to a second row if there are too many for one.
- **The playground** has a new example, “Two ways to sort, step by step”.

## How it was checked

- `npm test`: 75 files, three of them new. `tests/algorithms.test.mjs` plays every simulator, looks for boxes that cover each other, and calculates the interviews at both ends of every slider. `tests/steps.test.mjs` runs each step-by-step program in CPython and in the browser’s Python, before and after the repair, and compares what they print and draw and how often every line ran. `tests/algorithms-models.test.mjs` has 28 tests that find the answers of the simulators in a second way, mostly by trying everything.
- `npm run test:algorithms` reads all 111 lessons offline, runs the programs, walks through a replay, uses seven simulators without a mouse, and plays all fourteen interviews.
- `npm run test:sims` solves the task on all 2,296 pages with a simulator.
- All other browser suites: the 39 other courses, the code editor, and sync across three browsers.
- All 555 explanation pages were looked at or measured at phone width in the dark, and all simulators and interviews in both themes.
- **These checks found mistakes.** A step counter that broke on `cards[2:4] = …` left out the whole replay without a word. In the rubber band simulator, one lamp lay exactly on the rope and was still called “inside.” A search for “Algorithms 1” on the courses page found nothing. And while a very short bar grew, its name had a negative width for a moment. All four are repaired, and each has a test that would notice it.
- Names and years were checked against Wikipedia and the original papers. The [design notes](../../DESIGN-AND-REFERENCES.md#algorithms-1--2027-01-02) list the sources.

## Limits

- One line counts as one step, even if there’s a whole sort hidden in it. The lessons say where that matters.
- “Python, step by step” stops after 400,000 steps and says so. Real recursion can also go too deep, and that’s part of a lesson.
- Matching text, flows in networks, number theory, and problems that are hard for everybody are left for later courses.
- Safari and physical phones haven’t been tested.
