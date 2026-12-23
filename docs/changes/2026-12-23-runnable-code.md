# Code you can run, and a new mix of pages

**Date:** 2026-12-23 · **Try it:** [Code playground](https://stiwarilbj.github.io/BitLearn/#labs/7) · [Supervised learning in twelve lines](https://stiwarilbj.github.io/BitLearn/#lesson/6)

## In short

- **565 short programs** now sit inside the lessons of all ten courses. You can edit any line, run it and see what really happens. 485 of them use the new editor, and the other 80 are the SQL examples in Databases & Management.
- **Every course has the same mix of pages:** 41–43% text with a graphic, 28–31% text with something to try, and 27–30% hands-on.
- **750 new illustrations.** Most of them replace cards, switches and tap-to-reveal parts that felt like small quizzes. You now see the whole picture at once.

## The code editor

A program is a snippet with readable names, one or two comments and a highlighted line that asks for a change. Below it is a small task, such as “Set `servers` to `4`. How many visitors does each one get?” Press **Run** and the output appears next to the code. **Change it for me** does the task if you only want to look, and **Reset** brings the original back.

Nothing in the output is prepared in advance:

| Language | What runs it | Programs |
| --- | --- | --- |
| Python | MicroPython, compiled to WebAssembly | 366 |
| JavaScript | Your browser | 44 |
| SQL | SQLite, compiled to WebAssembly | 23, plus 80 in the Databases editor |
| C | A small interpreter that also catches bad memory access | 38 |
| Shell | A small shell with its own files, processes and pipes | 11 |
| HTML | Your browser, in a frame of its own | 3 |

Mistakes behave like mistakes. A typo gives the real error and marks its line, and an endless loop runs until you press **Stop** or the time limit ends it. Programs run in a sandbox. They can’t reach your progress, the page or the network, and everything works offline.

Some programs are also the first question of a lesson. You solve it by getting the program to do what the task asks.

## The mix of pages

Counted over all screens of a course, in percent:

| Course | Text with a graphic | Mixed | Hands-on | Pages | Programs |
| --- | --- | --- | --- | --- | --- |
| Machine Learning | 41 | 31 | 28 | 456 | 51 |
| Distributed Systems | 41 | 30 | 29 | 474 | 42 |
| DSA to Pass Interviews | 42 | 31 | 28 | 464 | 49 |
| Large Language Models | 43 | 30 | 27 | 677 | 57 |
| Operating Systems | 43 | 28 | 30 | 674 | 55 |
| Computer Architecture | 41 | 28 | 30 | 734 | 69 |
| CS Concepts for Technical Interviews | 42 | 28 | 30 | 518 | 66 |
| System Design Interviews | 43 | 29 | 29 | 320 | 64 |
| AI Agents and Agentic Systems | 43 | 29 | 29 | 320 | 32 |
| Databases & Management | 43 | 29 | 29 | 400 | 80 |

No page is text only. The new illustrations come in five kinds: tiles with icons, side-by-side comparisons, stories and comics, bars in true proportion, and labeled drawings.

## Two courses joined on the way

AI Agents and Databases & Management arrived on `main` from another session while this was in progress. Both are merged in unchanged, with one exception: the 32 Python examples in AI Agents and the 64 in System Design now use the new editor and have a task each.

## Where it is

| Part | Files |
| --- | --- |
| Editor, output and playground | `src/run/Runner.tsx`, `Playground.tsx`, `run.css` |
| Languages and the sandbox | `src/run/engine.ts`, `glue.js`, `c.ts`, `shell.ts`, `ordered.ts` |
| How a program is written down | `src/run/model.ts`, with rules in the [lesson guide](../lesson-guide.md#programs-to-run) |
| Illustrations | `src/read/Still.tsx`, `still.css`, `icons.ts` |
| Rules for the page mix | `tests/pages.test.mjs` |

Lesson IDs, saved answers and progress are unchanged.

## How it was checked

- **Every program runs in the tests, twice.** The unchanged one has to miss its goal, and the changed one has to reach it. Two programs with random numbers sometimes missed their goal. They were fixed and then repeated 200 times each.
- **Every program was also changed and run in a real browser**, offline, as part of the course suites.
- `npm run test:runner` types in the editor, stops an endless loop, checks error lines, and makes sure a program can’t read the site or use the network.
- All course suites, the sync suite and all 262 simulator goals pass.
- The illustrations were measured at 360 and 900 pixels wide, and looked at on a desktop and on a phone in both themes.

## Limits

- MicroPython covers most of Python but not every module. C and the shell cover what the lessons use, and say so when they meet something they don’t know.
- Programs can’t read files from your computer or install packages.
- Your edits are gone when you leave the page.
