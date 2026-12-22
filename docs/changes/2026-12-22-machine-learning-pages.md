# Explanations in Machine Learning

**Date:** 2026-12-22

## Why

The course asked good questions and taught almost nothing. A lesson was a short primer and two exercises. Now most screens explain, and the exercises check whether it made sense.

## What changed for the reader

| | Before | Now |
| --- | --- | --- |
| Explanation pages | 0 | 411 |
| Share of screens that explain | 0% | 70% |
| Pages with something to touch | 0 | 235, or 57% |
| Questions with a short text above them | 56 | 176 |
| Underlined terms with a definition | 0 | 108 |

- A lesson usually goes page, page, question, page, page, question, page.
- The pages start from everyday things: a shower that reacts too strongly, two ice cream trucks on a beach, a smoke detector that never beeps. The math comes after the idea.
- They use a different example from the question, so reading them doesn’t give the answer away.
- You can turn lines, move cutoffs, step down a loss curve and count votes on the pages themselves.
- Sorting, matching and ranking questions explain each piece once you’ve solved them, and every question ends with one line on what it shows.
- Lesson times in the course list went up by two minutes.

## Where it is

- `src/ml/pages/`: one file per unit, with the glossary in `terms.ts`
- `src/read/library.ts`: loads the pages when you open a lesson of this course
- `src/read/Draw.tsx`, `Touch.tsx`, `read.css`: centered labels on overlapping circles, commas in large adjustable numbers, straight text on flip cards
- `tests/`: every course suite can now read pages between and after the questions

## How it was checked

- 63 automatic tests, including the 70% share, page lengths, variety, defined terms and every interactive part at every setting.
- All eight browser suites. The Machine Learning suite reads all 411 pages and uses every interactive part.
- Every setting at 390 and 640 pixels wide, in light and dark, with no overflow, overlap or console error.
- One of each interactive part with the keyboard only.
- Numbers in the text were recalculated. The claim about distances in many dimensions comes from a simulation with 1,000 random points.

## Still open

Example data on the pages is made up and introduced as such. The pages haven’t been compared with a textbook line by line.
