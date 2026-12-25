# Human–Computer Interaction, a new course

**Date:** 2026-12-25

## Why

The course on UI/UX shows how to repair a screen. This one explains why the repair works: what people can see, remember and do, and how to find out without fooling yourself. The plan was a shorter course of 55 to 58 lessons.

## What changed for the reader

**Course 14 has 56 lessons in seven units, on 392 pages.**

| Unit | What you can do in it |
| --- | --- |
| How People See and Hear | Read a departure board through a sharp spot the size of a thumbnail, fool your own eye and measure it, and compose three sounds that nobody mixes up |
| Attention | Miss something large in a short film, press when a lamp lights up, and set the alarms on a ward so that people still believe them |
| Memory and Learning | Type a code from memory, place reviews on a forgetting curve, and see what people do with password rules |
| Models of Movement and Time | Measure your hand in bits per second, predict how long an order takes, and write with a single switch |
| Error and Safety | Rewire a watch with a dead end, stop a dose that’s ten times too high, and hand the wheel to a hundred drivers |
| New Ways to Interact | Turn a photo with two fingers, teach a gesture, click with a gaze, and let two people type into one text |
| Studies You Can Trust | Repair an unfair comparison, run the same study twenty times, shuffle results, and find a neighbor in a list without names |

- **55 new simulators**, which makes 206 in the gallery under Labs. In about 20 of them, the reader is the test person, often with the result drawn next to the one from research. Each page has a goal that a test proves can be reached.
- **56 programs** to change and run: 24 in Python, 20 in JavaScript, seven in SQL and five live web pages.
- **The mix is the same as everywhere:** 168 pages with text and a graphic (42.9%), 112 mixed (28.6%) and 112 hands-on (28.6%). There are no quizzes.
- **Six new kinds of pictures:** a glimpse of letters, the parts of a reaction, tasks as keystrokes, layers with holes, two overlapping hills, and drawn gestures.

**The interview guide has seven cases:** train doors, couriers on bikes, a defibrillator, a voice for somebody who can’t speak, two patients with the same name, an operating room, and an app that promises more sleep. Each one follows the 45 minutes of a real interview, with questions, math, a plan that grows next to a sketch, three surprises and a simulator.

## Also changed, in every course

- **Wide plans in interviews are shown in full.** Next to a sketch, plans with four boxes in a row lost their right edge on mid-sized windows. The sketch now moves below the plan when there’s no room for both.
- **Drawn screens can be dark**, and there’s a sign for copying.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/hci/pages/`, `src/hci/hands/` |
| Units and lessons | `src/hci/course.ts` |
| Interview cases | `src/hci/cases.ts` |
| Models of the simulators | `senses.ts`, `mind.ts`, `recall.ts`, `move.ts`, `safety.ts`, `beyond.ts` and `studies.ts` in `src/sims/` |
| The simulators themselves | The files with the same names and `.tsx`, and `src/sims/hci.css` |
| New pictures | `src/read/People.tsx`, `src/read/people.css` |
| Course picture | `public/hci.webp` |

The lessons have the numbers 1209–1264. No existing number, answer or storage key changed, so saved progress stays valid.

## How it was checked

- `npm test`: 24 files, two of them new. `tests/hci-models.test.mjs` checks the simulators against the numbers in the text, and `tests/hci.test.mjs` the page mix, the terms and the interview math.
- `npm run test:hci` reads all 56 lessons offline, one of each unit at phone width, repairs the live web pages, uses three simulators without a mouse, and plays all seven interviews: every question, slider, step, surprise and simulator.
- `npm run test:sims` solves the task on all 495 pages with a simulator.
- All other browser suites, since shared code changed: the thirteen other courses, the code editor, and sync across three browsers.
- Pages, simulators and interview steps were looked at in a wide window, and pages also on a narrow dark one.
- Numbers from real studies were checked against the sources in the [design notes](../../DESIGN-AND-REFERENCES.md#humancomputer-interaction-review).

## Limits

- Times are measured in the reader’s browser. They’re good for comparing two tries, and not for comparing two people.
- Simulated drivers, nurses and testers follow simple rules.
- Speech and eye tracking are simulated. The site never uses a microphone or a camera.
- Safari and physical phones haven’t been tested.
