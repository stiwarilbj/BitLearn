# Explanations in Distributed Systems

**Date:** 2026-12-22

## Why

Distributed systems are mostly about situations: a reply that never comes, two people who edit the same list, a leader that doesn’t know it was replaced. The course asked about those situations without ever describing them calmly. Now it does.

## What changed for the reader

| | Before | Now |
| --- | --- | --- |
| Explanation pages | 0 | 438 |
| Share of screens that explain | 0% | 70% |
| Pages with something to touch | 0 | 259, or 59% |
| Questions with a short text above them | 57 | 192 |
| Underlined terms with a definition | 0 | 121 |

- Each unit starts with something familiar. Quorums begin with chairs in a small room, sagas with a trip you book piece by piece, load shedding with a ship in a storm.
- Many pages show messages traveling between machines. You can lose a reply, move a timeout, change the size of a group and watch who may still decide.
- The last unit builds one system, a ticket shop on opening night, and reuses the tools from the eleven units before it.
- Questions still use their own examples, so the pages don’t give answers away.
- Lesson times in the course list went up by two minutes.

## Better drawing in every course

- Notepads show text and prices as well as tally marks.
- Names on maps move out of the way of arrows, and cycles with more than four steps have room for their arrows.
- When you choose between words in a sentence, the rest of the sentence continues right behind the last choice.
- Labels under rows of boxes no longer touch, and code is readable inside interactive parts.
- In questions that ask for a line in a log or a program, the chosen line stays readable while the pointer rests on it.

## Where it is

- `src/systems/pages/`: one file per unit, with the glossary in `terms.ts`
- `src/read/Art.tsx`, `Touch.tsx`, `model.ts`, `read.css`: the drawing improvements
- `tests/pages.test.mjs`: now also catches tables with uneven rows and overlapping circles without a middle label
- `tests/systems-browser.mjs`: reads the opening pages before it tries the first simulation

## How it was checked

- 63 automatic tests, and all eight browser suites. The Distributed Systems suite reads all 438 pages offline and uses every interactive part.
- Every setting at 390 and 640 pixels wide, in light and dark. The two courses that were already published were checked again, because the drawing code is shared.
- One of each interactive part with the keyboard only.
- Numbers were recalculated. The claim about virtual nodes comes from a simulation with ten servers.

## Still open

Response times and traffic numbers are typical examples and not measurements. The pages haven’t been compared with the original papers line by line.
