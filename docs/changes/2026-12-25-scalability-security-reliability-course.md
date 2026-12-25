# Scalability, Security and Reliability, a new course

**Date:** 2026-12-25

## Why

The courses on systems show how to build something that works. This one asks three harder questions about it: what if ten times as many people come, what if somebody wants to steal from it, and what if a part breaks? The plan was a course of 115 to 118 lessons, with 37 to 43 for each of the three.

## What changed for the reader

**Course 17 has 117 lessons in 15 units, on 819 pages.** Each section has 39 lessons and a heading of its own on the course page. One small company, a ticket shop named Curtain, runs through all of them.

| Section | Unit | What you can do in it |
| --- | --- | --- |
| Scalability | How Much Is Too Much? | Turn up a crowd until a kitchen can’t keep up, find the narrowest place, and plan a sale for 40,000 people |
| | Sharing the Work | Send jobs to eight servers, write a rule that adds more of them by the hour, and live through the first 20 minutes of a rush |
| | Remembering the Answer | Decide what a small cache throws out, find the one bad order of five steps, and bring an empty cache back to life |
| | When the Data Won’t Fit | Cut a database into pieces, and move it to a new home while people are using it |
| | Growing Without Going Broke | Keep a loud customer from waking the others, take a bill apart, and grow from 100 users to ten million |
| Security | Think Like a Burglar | Look for the cheapest way in, put walls behind walls, and go through a drawing with six questions |
| | Who Are You? | Race thieves against passwords, fall for a fake page three times, and write the rules for a help desk |
| | What May You Do? | Type a name that turns into a command, let a surgeon in at 3 am, and try to cover your tracks in a log |
| | Keys, Seals and Strangers | Hide a picture in noise, change a sealed message, and put a bad evening in the right order |
| | Catching the Thief | Set limits, make an alarm believable, and pull the cable without destroying the traces |
| Reliability | How Good Is Good Enough? | Spend 43 minutes of downtime wisely, and let the person on call sleep |
| | Seeing Inside | Hang up four curves, write a log line for 3 am, and find out what changed on Tuesday |
| | When Others Fail You | Tune a fuse, build watertight rooms, and cut the power between two steps |
| | Change Without Breaking | Send one canary first, turn the sign between two sets of servers, and rename a column live |
| | The Worst Day | Burn down any building, pull five plugs, and run a call with ten people |

- **117 new simulators**, which makes 451 in the gallery under Labs. Each page has a goal that a test proves can be reached.
- **117 programs** to change and run: 62 in Python, 24 in JavaScript, 24 in SQL and seven in a shell.
- **The mix is the same as everywhere:** 351 pages with text and a graphic (42.9%), 234 mixed (28.6%) and 234 hands-on (28.6%). There are no quizzes.

**The interview guide has 15 cases:** a ferry with 9,000 car places, a show on television, a weather app before a storm, a family chat, a gym in January, a doctor online, a city hall, a school portal, a camera for babies, gift cards, an emergency call, pizza orders, a parking gate, cash machines, and a radio station by a river. Each one follows the 45 minutes of a real interview, with questions, math, a plan that grows next to a sketch, three surprises and a simulator.

**A few things changed in other courses, too.** Plans of systems show a fitting symbol for about 40 more names. Warnings on dark sketches are easier to read. The shared drawings of columns and staggered bars can now leave out marks that aren’t needed.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/scale/pages/`, `src/scale/hands/` |
| Sections, units and lessons | `src/scale/course.ts` |
| Interview cases | `src/scale/cases.ts` |
| Models of the simulators | `load.ts`, `sharing.ts`, `caching.ts`, `stores.ts`, `growth.ts`, `threats.ts`, `identity.ts`, `rights.ts`, `keys.ts`, `defense.ts`, `targets.ts`, `watch.ts`, `partners.ts`, `rollout.ts` and `worst.ts` in `src/sims/` |
| The simulators themselves | The files with the same names and `.tsx`, with shared parts in `src/sims/Rig.tsx` and `src/sims/scale.css` |
| Shared drawings that changed | `src/read/Draw.tsx`, `src/read/Touch.tsx`, `src/read/Wire.tsx`, `src/read/model.ts` and `src/read/screen.css` |
| Course picture | `public/scale.webp` |

The lessons have the numbers 1393–1509. The first four units of each section have eight lessons and the last one seven. No existing number, answer or storage key changed, so saved progress stays valid.

## How it was checked

- `npm test`: 30 files, two of them new. `tests/scale-models.test.mjs` has 108 tests that compare the models with calculations by hand, published values, or every possible order of the steps. `tests/scale.test.mjs` checks the sections, the terms, the drawings and the interview math.
- `npm run test:scale` reads all 117 lessons offline, one of each unit at phone width, uses three simulators without a mouse, and plays all 15 interviews: every question, slider, step, surprise and simulator.
- `npm run test:sims` solves the task on all 740 pages with a simulator.
- All other browser suites: the sixteen other courses, the code editor, and sync across three browsers.
- All pages with text were looked at on a narrow dark screen, and a selection in a wide window. The interviews were looked at in both, too.
- A script pressed every button and moved every slider of the 117 new simulators, once on a dark phone and once in a wide light window. It measured contrast, cut-off text and labels that touch. Seven drawings had pale text on a light shape, and five tables were too narrow for their text. All of them are fixed.
- Numbers and events with a date were checked against the sources in the [design notes](../../DESIGN-AND-REFERENCES.md#scalability-security-and-reliability-review), which also name what couldn’t be traced.

## Limits

- The simulators calculate with textbook rules. How often a thief succeeds or how much a measure helps are plausible assumptions.
- The security lessons explain attacks on made-up pages. They contain no tools that work against a real site.
- Some numbers, such as leaked keys per year or days unnoticed, change every year.
- Safari and physical phones haven’t been tested.
