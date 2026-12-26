# Web Applications, a new course

**Date:** 2026-12-26

## Why

BitLearn could explain how a request travels and how a server survives a crowd. What was missing is the part in between, which most people touch every day: the page itself. Why does it freeze, forget, jump or show the wrong thing? The plan was a course of 45 to 48 lessons with simulators, programs and realistic interviews.

## What changed for the reader

**Course 18 has 47 lessons in six units, on 329 pages.** Six friends plan a dinner with a small app, and the same app comes back in every unit.

| Unit | What you can do in it |
| --- | --- |
| From Text to Picture | Type HTML and see the tree that your own browser makes of it, let three rules argue about a color, and repair an invitation with four faults |
| The Page Listens | Put promises and timers in order, follow a click through four boxes, and send six people with bad luck through one form |
| One Truth | Change the data and watch the page follow, travel back through a painting, and find out why five phones show five lists |
| Talking to the Server | Keep an old app alive, let answers overtake each other, and get five phones to agree on one list |
| Strangers at the Table | Lock out a page about kittens, pack a comment for four places, and wait for a word from the bank |
| Quick, Even on a Bus | Unpack 489 kB, keep a button still, scroll through 10,000 rows, and use a page with three keys and no mouse |

- **47 new simulators**, which makes 498 in the gallery under Labs. Most of them have a small web page inside. Each has a goal that a test proves can be reached.
- **47 programs** to change and run: 31 in JavaScript, 14 web pages that redraw while you type, and two in SQL.
- **The mix is the same as everywhere:** 141 pages with text and a graphic (42.9%), 94 mixed (28.6%) and 94 hands-on (28.6%). There are no quizzes.

**The interview guide has six cases:** a cinema with 240 seats on a phone, a permit for a street party, a drawing board in a children’s hospital, a library that searches while you type, donations for an animal shelter, and a school menu for parents on the bus. Each one follows the 45 minutes of a real interview, with questions, math, a plan that grows next to a sketch of the page, three surprises and a simulator.

**Four things got better in all courses:**

- A web page in the code editor sometimes started before its frame had a width. Whatever it measured was then wrong. Now the frame gets its size first.
- Simulators in the labs had pale text on their white parts in the dark theme. They now look the same as in a lesson.
- A chosen yellow button keeps its color when the mouse is over it.
- Reference cards show code as code, and a long word in one no longer runs over the edge on a phone.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/webapp/pages/`, `src/webapp/hands/` |
| Units and lessons | `src/webapp/course.ts` |
| Interview cases | `src/webapp/cases.ts` |
| Models of the simulators | `render.ts`, `events.ts`, `state.ts`, `talk.ts`, `strangers.ts` and `swift.ts` in `src/sims/` |
| The simulators themselves | The files with the same names and `.tsx`, with shared parts in `src/sims/Frame.tsx` and `src/sims/webapp.css` |
| Shared parts that changed | `src/run/Runner.tsx`, `src/style.css`, `src/sims/scale.css`, `src/read/Art.tsx`, `src/read/Text.tsx` and `src/read/read.css` |
| Course picture | `public/webapp.webp` |

The lessons have the numbers 1510–1556. The fifth unit has seven lessons, the others have eight. No existing number, answer or storage key changed, so saved progress stays valid.

## How it was checked

- `npm test`: 32 files, two of them new. `tests/webapp-models.test.mjs` has 48 tests. They compare the models with worked examples of the web standards, with calculations by hand, with a real JavaScript engine, or try every possible setting. `tests/webapp.test.mjs` checks the units, the terms, the drawings and the interview math.
- `npm run test:webapp` reads all 47 lessons offline, one of each unit at phone width, uses four simulators without a mouse, and plays all six interviews: every question, slider, step, surprise and simulator.
- `npm run test:sims` solves the task on all 787 pages with a simulator.
- All other browser suites: the seventeen other courses, the code editor, and sync across three browsers.
- All pages with text were looked at twice: in the light theme on a wide screen, and in the dark theme at phone width. The simulators and interviews were looked at in both as well. That’s how a cut-off reference card and a plan that was too wide were found.
- A script pressed every button and moved every slider of the 47 new simulators and measured contrast, cut-off text and labels that touch. It found the pale text in the labs.
- Rules and limits of the web were checked against the sources in the [design notes](../../DESIGN-AND-REFERENCES.md#web-applications-review), mostly through search results.

## Limits

- Times are plausible, but made up. They depend on the phone, the network and the page.
- Browsers change. Limits such as the 200 milliseconds for a reaction may be different in a few years.
- The security lessons explain attacks on made-up pages. They contain no tools that work against a real site.
- Safari and physical phones haven’t been tested.
