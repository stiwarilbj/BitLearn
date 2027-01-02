# Cybersecurity and Privacy, a new course

**Date:** 2027-01-02

## Why

Most courses about security are lists: ten dangers, twenty rules, and a test at the end. You can know all of them and still not see why a letter needs a seal, or why an alarm that’s right 99% of the time is useless. The request was a full course with 63 lessons, in which you can attack and repair things yourself, with programs that really run, simulators in place of quizzes, and interviews that sound like real ones.

## What changed for the reader

**Course 41 has 63 lessons in nine units, on 441 pages.** It takes place in the Hotel Marabou, which has 63 rooms and lies by a lake. Henrike sits at the night desk, Samir looks after keys and computers, and the guest in room 12 listens to everything that goes through the hallway.

| Unit | What you can do in it |
| --- | --- |
| Who Would Want That? | Do the math of a thief, draw a tree of ways in, and spend seven coins before a summit |
| Letters Nobody Can Read | Turn back an alphabet, read two letters with the same pad, and bend a payment that you can’t read |
| Strangers Who Share a Secret | Agree on a key out loud, forge a signature, and sit in the middle |
| The Page That Obeys Strangers | Find out what one text does in four places, write a policy, and hide a button under a button |
| When a Program Forgets Its Borders | Write over the edge of a box, throw nonsense at a program, and stop a worm |
| Someone on the Line | Listen through a wall, put a doorman’s rules in order, and stop an urgent payment |
| Somebody Was Here | Make an alarm worth hearing, set bait, and get through the first hour |
| What They Know About You | Read envelopes, follow somebody from shop to shop, and put names back on a list |
| Useful Without Knowing | Ask a thousand people who may lie, cut a code in pieces, and prove something without saying it |

- **Python with a listener.** Your program sends messages through a hallway, and the editor shows each one as the listener sees it: what can be read, which keys have been collected, and what’s still unknown. The locks and signatures are the real methods (ChaCha20, Poly1305, X25519, Ed25519, HMAC and SHA-256). It’s also in the playground under Labs, as the sixteenth practice environment.
- **63 new simulators**, which makes 1,362 in the gallery. Each has a goal that a test proves can be reached.
- **63 short programs** to change and run: 27 in Python, 16 in Python with a listener, seven each in JavaScript and HTML, and two each in C, SQL and the shell.
- **The mix is the same as everywhere:** 189 pages with text and a graphic (42.9%), 126 mixed (28.6%) and 126 hands-on (28.6%). There are no quizzes.
- **The interview guide has nine cases**, one for each unit: a vet with €5,000, 40,000 thermometers that talk, tickets without a network, comments with bold text, a wedding video that kills the player, a new bank account, three hundred alarms before breakfast, two million bike rides, and a calendar that nobody else may read. Each follows the 45 minutes of a real interview, with questions, math that moves with its sliders, a plan that grows step by step next to a sketch, surprises, and a simulator at the end.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/security/pages/`, `src/security/hands/` |
| Units and lessons | `src/security/course.ts` |
| Interview cases | `src/security/talks/`, collected in `cases.ts` |
| The simulators | `src/security/sims/`, with `crypt.ts` for the real ciphers |
| Python with a listener | `src/run/hall/hall.py` and `src/run/Hall.tsx` |
| Course picture | `public/security.svg` |

The lessons have the numbers 3094–3156. No existing number, answer or storage key changed, so saved progress stays valid.

## What changed elsewhere

- **Two new drawings** for everybody: paper with lines, for letters, logs and code, and small pictures made of dots. They’re in `src/structures/draw.ts`.
- **The playground** has a new example, “Somebody listens in the hallway”.

## How it was checked

- `npm test`: 78 files, three of them new. `tests/security.test.mjs` plays every simulator, looks for boxes that cover each other, and calculates the interviews at both ends of every slider. `tests/hall.test.mjs` compares the locks with the official examples and with Node’s own library. `tests/security-models.test.mjs` has 42 tests that find the answers of the simulators in a second way, mostly by trying everything.
- `npm run test:security` reads all 63 lessons offline, runs the programs, uses seven simulators without a mouse, and plays all nine interviews. It also asks the browser itself: 568 times, it compares what a simulator says about tags, scripts and policies with what Chromium does.
- `npm run test:sims` solves the task on all 2,359 pages with a simulator.
- All other browser suites: the 40 other courses, the code editor, and sync across three browsers.
- All simulators and interviews were looked at on a phone in light and on a computer in dark mode.
- **These checks found mistakes.** The simulator “One text in four places” said that twelve of its 80 combinations run a program, but in a real browser, they only break the page. It now tells the two apart. The one-time pad program asked for quotation marks that it never printed, so its goal couldn’t be reached. And 74 pages had too few words above their interactive part. All of that is repaired.
- **The facts were compared with sources.** The passages on about 25 encyclopedia pages were read, and about 35 more names, years and numbers were compared with a web search. The story of the aquarium mixed up two reports, and now tells them one after the other. A few facts still come from memory. The [design notes](../../DESIGN-AND-REFERENCES.md#cybersecurity-and-privacy--2027-01-02) say which ones.

## Limits

- The targets are made up, and nothing in the lessons can reach a real one. Attacks are explained as far as somebody needs it to defend against them.
- The locks in the editor are written in plain Python so that they can run in the page. They’re right, but slow. Real programs should use a well-tested library.
- Passwords, passkeys, access rules, SQL injection and the supply chain are in Scalability, Security and Reliability, and aren’t repeated here.
- Safari and physical phones haven’t been tested.
