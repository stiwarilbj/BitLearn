# Simulators in seven courses

**Date:** 2026-12-23

## Why

Most interactive parts asked a question or turned over a card. You could finish a lesson about neural networks without ever adding a neuron, and one about schedulers without scheduling anything. Now you can build the thing, break it and repair it.

## What changed for the reader

There are 42 simulators, and 212 explanation pages in 209 lessons use one. They took the place of walks, before-and-after cards, guesses and other small parts, so about one in nine interactive parts is now a simulator.

| Course | Pages with a simulator | What you can do |
| --- | --- | --- |
| Machine Learning | 37 | Add layers and neurons, cut or change single connections, choose the inputs and train the network. Drop a ball on a loss landscape, bend a curve, grow a tree, move a cutoff, place group centers, turn a line |
| Large Language Models | 19 | Train a small writer on your own text, aim an attention query, move vectors, choose the size of a model and see its memory |
| Distributed Systems | 22 | Crash servers and split a network, move keys around a ring, set quorums, send messages between clocks, overload a queue, calm a retry storm, let two phones meet |
| DSA to Pass Interviews | 39 | Edit Python and step through it in both directions, race two sorts, build walls for a search, grow trees and hash tables, unfold a recursion, place queens |
| Operating Systems | 25 | Change jobs and scheduling rules, decide which thread moves next, let five guests share five forks, translate an address, cause page faults, hand out memory, move a disk head |
| Computer Architecture | 42 | Wire up logic gates, write assembly, reorder a pipeline, map a cache, flip bits, follow a line between three cores, fool a branch predictor |
| CS Concepts for Technical Interviews | 28 | Run SQL one stage at a time, lose packets, mix the steps of two transactions, and use the simulators of the other courses |

- **Each page sets a small task**, such as “Give it just enough neurons to get 98% right.” It turns green when you’ve done it. Skipping it is fine, and Continue is never locked.
- **Nothing is scripted.** The network really learns, the Python and the SQL really run, and your own changes count.
- **A gallery** under Labs opens all 42 with every control and no task: `#labs/simulators`.
- **The boards work with the keyboard.** On a map, a chessboard or a grid of memory cells, Tab enters the board and the arrow keys move from square to square.

System Design Interviews was added while this was being built. It has its own design studios, so its lessons are unchanged.

Lesson IDs, answers and saved progress are unchanged.

## Where it is

| What | Where |
| --- | --- |
| Models that do the calculating, without any drawing | `src/sims/*.ts` |
| The simulators themselves | `src/sims/*.tsx` |
| Shared sliders, buttons, tasks and stages | `src/sims/kit.tsx` |
| Names, settings and the numbers a task can use | `src/sims/model.ts` |
| Gallery | `src/sims/Gallery.tsx` |

Lessons load a simulator only when a page needs it. After the first visit, they all work offline.

## How it was checked

- **Every task can be done.** `npm run test:sims` opens all 212 pages in a browser, performs a recorded solution from `tests/moves.mjs` and waits for the green line.
- **The models are right.** `tests/sims.test.mjs` compares them with known results: truth tables, Belady’s anomaly, sorted lists, shortest paths, hit rates and every possible order of two transactions.
- **The Python runner matches Python 3.** All 66 lesson programs were run in both, and none printed anything different. One of them never ends, on purpose.
- **The SQL engine matches SQLite** on the join and `NULL` queries it was compared on.
- `npm test`, the build and all nine course and sync suites pass, with System Design Interviews included.
- Every simulator page was looked at on a wide screen or at phone width in dark mode, and none scrolls sideways. All 42 react to the keyboard.

## Limits

- The Python runner covers what the lessons use, not the whole language. It says so when it meets something it doesn’t know. The Python playground still runs the full MicroPython.
- The SQL engine reads `SELECT` queries on its own small tables.
- Models are kept small so you can see all of them. A cache with 16 numbers behaves like a real one, but its hit rates don’t carry over to your computer.

## Still open

Safari and physical phones haven’t been tested.
