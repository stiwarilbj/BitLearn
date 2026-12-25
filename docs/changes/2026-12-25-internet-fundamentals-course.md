# Internet Fundamentals, a new course

**Date:** 2026-12-25

## Why

Everybody uses the internet, and most explanations of it are lists of abbreviations. This course follows a single tap instead and stops wherever something could go wrong. The plan was a shorter course of 55 to 58 lessons.

## What changed for the reader

**Course 15 has 56 lessons in seven units, on 392 pages.**

| Unit | What you can do in it |
| --- | --- |
| A Click Goes Out | Pull the plug of a helper and see which error appears, move a router through a flat, and repair a choppy video call |
| Addresses and Routes | Flip the 32 switches of an address, cut a network into streets, and win visitors back from an impostor |
| Names | Send a resolver around, repair the records of a shop, and move it to a new server without losing a visitor |
| Delivery | Lose packets on purpose, fill a long line, make one download greedy, and keep a live concert running |
| Speaking HTTP | Type a request by hand, let a search engine loose on a photo album, and run a tea shop through its API |
| Secrets and Trust | Look at somebody’s traffic from the next table, make a secret in public, and set the rules of a cookie |
| Fast and Always There | Rearrange what a page waits for, put copies around the world, and order books inside a tunnel |

- **56 new simulators**, which makes 262 in the gallery under Labs. Each page has a goal that a test proves can be reached.
- **56 programs** to change and run: 26 in JavaScript, 21 in Python, six in a shell, two in SQL and one live web page. Those that need a network talk to an invented one, and never to the real one.
- **The mix is the same as everywhere:** 168 pages with text and a graphic (42.9%), 112 mixed (28.6%) and 112 hands-on (28.6%). There are no quizzes.
- **Five new kinds of pictures:** cables on a world map, letters between a browser and a server, envelopes in envelopes, a chart of what loads when, and addresses as bits.

**The interview guide has seven cases:** a line for a mountain village, a conference without addresses, a shop that moves, buses on a map, a movie theater that charges twice, a login on a shared computer, and a newspaper during the evening news. Each one follows the 45 minutes of a real interview, with questions, math, a plan that grows next to a sketch, three surprises and a simulator.

## Also changed, in every course

- **Five network commands in the shell:** `ping`, `dig`, `traceroute`, `whois` and `curl` work wherever a lesson describes a network for them.
- **Code on colored buttons is readable in the dark theme.** It used to be dark on dark.
- **Letters in interview sketches keep straight quotes**, as code should.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/net/pages/`, `src/net/hands/` |
| Units and lessons | `src/net/course.ts` |
| Interview cases | `src/net/cases.ts` |
| The invented internet | `src/net/web.ts` for JavaScript, `src/run/net.ts` for the shell |
| Models of the simulators | `signals.ts`, `routes.ts`, `names.ts`, `delivery.ts`, `letters.ts`, `trust.ts` and `quick.ts` in `src/sims/` |
| The simulators themselves | The files with the same names and `.tsx`, and `src/sims/net.css` |
| New pictures | `src/read/Net.tsx`, `src/read/world.ts`, `src/read/net.css` |
| Course picture | `public/internet.webp` |

The lessons have the numbers 1265–1320. No existing number, answer or storage key changed, so saved progress stays valid.

## How it was checked

- `npm test`: 26 files, two of them new. `tests/net-models.test.mjs` checks the simulators, the network commands and the clock of the invented internet, and `tests/net.test.mjs` the terms, the drawings and the interview math.
- `npm run test:net` reads all 56 lessons offline, one of each unit at phone width, repairs the live web page, uses three simulators without a mouse, and plays all seven interviews: every question, slider, step, surprise and simulator.
- `npm run test:sims` solves the task on all 551 pages with a simulator.
- All other browser suites, since shared code changed: the fourteen other courses, the code editor, and sync across three browsers.
- One long Python program in the AI course ran out of time once, while the computer was busy with several suites. It takes about 2.5 seconds, so the tests now wait up to 30.
- All pages and simulators were looked at in a wide window and on a narrow dark one, and all interview steps in a wide window.
- Numbers and outages with a date were checked against the sources in the [design notes](../../DESIGN-AND-REFERENCES.md#internet-fundamentals-review).

## Limits

- The simulators calculate with simple rules. Real networks have more ways to recover, and more ways to fail.
- The network commands print only the lines that people look for. Real ones print more.
- Some numbers, such as the share of HTTP/3 or the length of certificates, change every year.
- Safari and physical phones haven’t been tested.
