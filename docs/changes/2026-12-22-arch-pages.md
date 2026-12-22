# Explanations in Computer Architecture

**Date:** 2026-12-22

## Why

This is the longest course, and the one that reads most like a parts list: adders, pipelines, tags, coherence states. You could solve its puzzles without ever learning why a processor has any of them. Now each part first gets a reason to exist.

## What changed for the reader

| | Before | Now |
| --- | --- | --- |
| Explanation pages | 0 | 673 |
| Share of screens that explain | 0% | 68% |
| Pages with something to touch | 0 | 372, or 55% |
| Questions with a short text above them | 100 | 320 |
| Underlined terms with a definition | 0 | 190 |

- The course now tells one story, from a single switch to a computer with many cores. Each unit ends with the question that the next one answers.
- Everyday scenes carry the ideas: loads of laundry for the pipeline, a fridge for the cache, a leaky bucket for memory, two calendars for coherence, a chess master for graphics cards.
- Gate diagrams light up as you change their inputs, and clock diagrams show when a value is stored.
- You can step through a carry, a function call, a wrong guess at a branch, a cache conflict and a lost dollar in a bank account.
- Pages use different examples from the questions, so they don’t give answers away.
- Lesson times in the course list went up by two minutes.

## Two new drawings

Any course can use them.

- `gate`: logic gates with their real symbols and wires that light up.
- `waves`: signals over time, such as a clock and the data next to it.

## Measured, not quoted

Some claims in this course sound hard to believe, so small C programs measured them on a four-core server. The pages use these results:

| What | Result |
| --- | --- |
| One read with 16 KB of data, and with 256 MB | 1.3 ns and 183 ns |
| Adding up a large matrix by columns instead of rows | 4 times as long |
| Two cores that both miss the other one’s write | 29,756 times in a million, and never with a fence |
| Two threads that each add one a million times, without atomic instructions | About 1,150,000 instead of 2,000,000 |
| Two counters on the same cache line instead of separate ones | 7 times as long |

## Where it is

- `src/arch/pages/`: one file per unit, with the glossary in `terms.ts`
- `src/read/model.ts`, `Draw.tsx` and `Art.tsx`: the two drawings
- `src/read/library.ts`: loads the pages with the course
- `src/arch/course.ts`: lesson times

## How it was checked

- 63 automatic tests, and all eight browser suites. The Computer Architecture suite reads all 673 pages offline and uses every interactive part.
- Every setting at 390 and 640 pixels wide, in light and dark. The five finished courses were checked again, because the drawing code changed.
- One of each interactive part with the keyboard only.
- A script worked out the numbers again: binary values, floating point, cache hits and misses, schedules, averages and speedups. They match the text.

## Still open

Typical figures, such as “about 15 cycles for a wrong guess”, are rough and vary between processors. Charts that say “as an example” show a plausible case, not a measurement.
