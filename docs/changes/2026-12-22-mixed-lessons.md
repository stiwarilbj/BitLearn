# Text and interaction mixed, starting with Large Language Models

**Date:** 2026-12-22

## Why

Explanations and interaction used to live on separate screens. You read a page, and then you did something. Now an explanation can have something to touch between its paragraphs, a question has something to read above it, and about 70% of the screens explain.

## What changed for the reader

**Eight interactive parts that sit inside an explanation.** They are optional, so Continue always works.

| Part | What you do |
| --- | --- |
| Adjustable number | Change a number and the sentence updates |
| Adjustable word | Switch between two to five cases in one sentence |
| Guess first | Pick an answer before reading on. Each choice has its own reply |
| Walk through | Follow a process one step at a time |
| Tap the picture | Tap a piece to read what it does |
| Before and after | Flip between two states |
| Flip cards | Turn over a case to see what is behind it |
| Race | Compare times or sizes by watching them |

**Ten new kinds of pictures:** line charts, message lanes, code, squares out of 100, decision trees, rulers, memory strips, overlapping circles, scatter plots and small tables.

**Large Language Models**

| | Before | Now |
| --- | --- | --- |
| Explanation pages | 407 | 628 |
| Share of screens that explain | 61% | 71% |
| Pages with something to touch | 24% | 54% |
| Pages with text only | 14% | 2% |
| Questions with a short text above them | 0 | 256 |

- Most lessons now go page, page, question, page, page, question, page.
- Sorting, matching and ranking questions can explain each piece after you solve them.
- Lesson times in the course list went up by two minutes to match.

## Where it is

- `src/read/model.ts`: builders for pages, pictures and interactive parts
- `src/read/Touch.tsx`, `Draw.tsx`, `Picture.tsx`, `Text.tsx`: what they look like and how they react
- `src/read/library.ts`: which course loads which pages. A course’s text is downloaded only when you open one of its lessons
- `src/llm/pages/`: the pages, with the texts above the questions in `notes.ts` and the glossary in `terms.ts`
- `docs/lesson-guide.md`: when to use which part, and the new targets

## How it was checked

- 63 automatic tests. New ones check the 70% share, how the interactive parts are spread, and every part at every setting.
- All eight browser suites. The language suite reads all 628 pages and uses the interactive part on each one.
- Every setting of every part at 390 and 640 pixels wide, in light and dark, looking for text that overflows or overlaps.
- One of each part with the keyboard only.

## Still open

The other six courses follow, one at a time. Example numbers on the pages are marked as examples. A check against the research papers is still on the list in [Progress.md](../Progress.md).
