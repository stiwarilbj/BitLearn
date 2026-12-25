# Networking, a new course

**Date:** 2026-12-25

## Why

Internet Fundamentals shows what happens between a tap and a page. It leaves out how the boxes along the way do their work, and that’s where interviews go deeper: why a line is slow, how a network repairs itself, and what to do at three in the morning. The plan was a course of 70 to 73 lessons.

## What changed for the reader

**Course 16 has 72 lessons in nine units, on 504 pages.**

| Unit | What you can do in it |
| --- | --- |
| Bits on a Wire | Shake a wire until bits flip, walk away from a router, and build a link across a valley before it rains |
| One Local Network | Teach four computers some manners, let a shout run in circles, and find out why an office goes quiet |
| Planning the Addresses | Cut 256 addresses for four teams, draw a map with dying packets, and join two companies that chose the same numbers |
| Finding the Way | Turn signposts by hand, watch a false rumor grow, and keep a call alive while a ring is cut |
| Waiting in Line | Fill a line until it gets out of hand, save a phone call from an upload, and plan the day of a busy office |
| TCP from the Inside | Repair a transfer, make two connections share, and get ten gigabits to Sydney |
| Programs That Talk | Cut a stream in the wrong place, bring a crowded server back, and aim at a player who has moved on |
| Data Centers and Clouds | Wire a data center within a budget, write the list for a tunnel, and put rules in the right order |
| Finding the Fault | Search a recording for five lost seconds, change a router far away, and take the call at ten past three |

- **72 new simulators**, which makes 334 in the gallery under Labs. Each page has a goal that a test proves can be reached.
- **72 programs** to change and run: 64 in Python, three in JavaScript, three in SQL and two in a shell.
- **The mix is the same as everywhere:** 216 pages with text and a graphic (42.9%), 144 mixed (28.6%) and 144 hands-on (28.6%). There are no quizzes.
- **Six new kinds of pictures:** signals on a wire, the fields of a packet, plans of a network, messages that take time, packets in a queue, and the front of a switch.

**The interview guide has nine cases:** a camera on a barn, a school that stands still, addresses for 40 bakeries, a second line for a hospital, robot voices at five o’clock, a slow copy to Singapore, a game with 100 players, three floors of servers, and a bank that locked itself out. Each one follows the 45 minutes of a real interview, with questions, math, a plan that grows next to a sketch, three surprises and a simulator.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/networking/pages/`, `src/networking/hands/` |
| Units and lessons | `src/networking/course.ts` |
| Interview cases | `src/networking/cases.ts` |
| Models of the simulators | `wire.ts`, `lan.ts`, `blocks.ts`, `paths.ts`, `queues.ts`, `reliable.ts`, `sockets.ts`, `cloud.ts` and `faults.ts` in `src/sims/` |
| The simulators themselves | The files with the same names and `.tsx`, and `src/sims/networking.css` |
| New pictures | `src/read/Wire.tsx`, `src/read/Topo.tsx`, `src/read/topo.css` |
| Course picture | `public/networking.webp` |

The lessons have the numbers 1321–1392. No existing number, answer or storage key changed, so saved progress stays valid.

## How it was checked

- `npm test`: 28 files, two of them new. `tests/networking-models.test.mjs` compares the simulators with results from elsewhere, and `tests/networking.test.mjs` checks the terms, the drawings and the interview math.
- `npm run test:networking` reads all 72 lessons offline, one of each unit at phone width, uses three simulators without a mouse, and plays all nine interviews: every question, slider, step, surprise and simulator.
- `npm run test:sims` solves the task on all 623 pages with a simulator.
- All other browser suites: the fifteen other courses, the code editor, and sync across three browsers.
- Pages and simulators were looked at in a wide window, and a selection on a narrow dark one. All interview steps were looked at in a wide window.
- Numbers and events with a date were checked against the sources in the [design notes](../../DESIGN-AND-REFERENCES.md#networking-review). For the outage at a Boston hospital in 2002, only summaries of the sources could be read.

## Limits

- The simulators calculate with textbook rules. Real equipment adds details of its own, and prices are rough.
- Some numbers, such as the largest attack or the reach of L4S, change every year.
- Safari and physical phones haven’t been tested.
