# Terminal Commands, a new course

**Date:** 2026-12-24

## Why

Several courses mention commands, but none of them taught how to use a terminal. It comes up on the first day of nearly every technical job, and interviewers like to hand people a broken server. The plan was a short course of 15 to 18 lessons.

## What changed for the reader

**Course 13 has 16 lessons in two units, on 112 pages.** You type a command on the first hands-on page and keep typing until the end.

| Unit | What you can do in it |
| --- | --- |
| Files and Folders | Walk to a folder by its path, clean up after a busy month, catch files with a pattern, set nine permissions, and find out what filled a disk |
| Pipes, Programs and Scripts | Send errors one way and results another, build a pipe piece by piece, stop a program that won’t listen, write a script, and repair a shop that lost a setting |

- **A live terminal.** It’s a small Linux machine inside the page, with folders, owners, programs, ports and a disk that can fill up. Files stay between commands, Tab finishes names, and Arrow up brings back earlier lines. A panel next to it shows the folder tree, the running programs or the disk.
- **18 new simulators**, which makes 151 in the gallery under Labs. They’re on 27 pages of the course, and each page has a goal that a test proves can be reached.
- **21 programs** to change and run: 16 in the shell, three in Python, one in JavaScript and one in SQL. The last five show that the same idea exists elsewhere.
- **The mix is the same as everywhere:** 48 pages with text and a graphic (42.9%), 32 mixed (28.6%) and 32 hands-on (28.6%). There are no quizzes.
- **Five new kinds of pictures:** a terminal, a tree of folders, a pipe with the text between its commands, one command taken apart, and the nine permissions.

**The interview guide has four cases:** a full disk, a file with salaries that forty people could read, a night with three times the visitors, and a backup that nobody has ever restored. Each one follows the 45 minutes of a real interview, with questions, math, a plan that grows, three surprises, and the commands with their output next to every step.

## Also changed, in every course

- **The shell is much closer to a real one.** Quotes, patterns, redirects, functions, `sed`, `awk` and `sort` now behave like bash in 140 recorded cases. A folder without the right to enter it is closed to everybody else, as it should be.
- **Commands in a sentence keep their straight quotes**, so they can be copied and still work. Before, they were turned into curly ones like the rest of the text.
- **Short commands and options don’t break at the end of a line** anymore.
- In pictures with labels on the left, the labels have more room, so long ones wrap less often. A label that is only a number no longer shows the same number again as its icon.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/terminal/pages/`, `src/terminal/hands/` |
| Units and lessons | `src/terminal/course.ts` |
| Interview cases | `src/terminal/cases.ts` |
| The shell and its `awk` | `src/run/shell.ts`, `src/run/awk.ts` |
| Machines for the terminal | `src/sims/machines.ts` |
| Models of the new simulators | `src/sims/shells.ts` |
| The simulators themselves | `src/sims/Terminal.tsx`, `Folders.tsx`, `Streams.tsx` |
| Drawn terminals, folders, pipes and permissions | `src/read/Term.tsx`, `src/read/term.css` |
| Quotes and line breaks in commands | `src/read/quotes.ts`, `src/read/Text.tsx` |
| Course picture | `public/terminal.webp` |

The lessons have the numbers 1193–1208. No existing number, answer or storage key changed, so saved progress stays valid.

## How it was checked

- `npm test`: 22 files, three of them new. `tests/shell.test.mjs` compares the shell with 140 results from bash 5.2, `tests/terminal-models.test.mjs` checks the simulators and machines, and `tests/terminal.test.mjs` the page mix, the terms and the interview math.
- `npm run test:terminal` reads all 16 lessons offline, one of each unit at phone width, works through a terminal without a mouse, and plays all four interviews: every question, slider, step, surprise and simulator.
- `npm run test:sims` solves the task on all 439 pages with a simulator.
- All other browser suites, since shared code changed: the twelve other courses, the code editor, and sync across three browsers.
- Every page, simulator and interview step was looked at in a wide window and on a narrow dark one.
- The quote from 1964 and the story from 2015 were checked against the sources in the [design notes](../../DESIGN-AND-REFERENCES.md#terminal-commands-review).

## Limits

- It’s a practice shell, not a whole Linux. Editors, SSH, `git` and package managers say that they aren’t there.
- Nothing you type is saved. A new visit starts with a fresh machine.
- Machines, shops and numbers are made up.
- Safari and physical phones haven’t been tested.
