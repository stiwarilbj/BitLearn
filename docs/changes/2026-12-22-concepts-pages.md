# Explanations in CS Concepts for Technical Interviews

**Date:** 2026-12-22

## Why

This was the last course without explanations. It covers fourteen subjects in 112 short lessons, so it’s easy to end up with a pile of facts. An interview asks for something else: an idea in your own words, a reason, and what it costs. The new pages teach both, the subject and how to talk about it.

## What changed for the reader

| | Before | Now |
| --- | --- | --- |
| Explanation pages | 0 | 463 |
| Share of screens that explain | 0% | 67% |
| Pages with something to touch | 0 | 236, or 51% |
| Questions with a short text above them | 70 | 224 |
| Underlined terms with a definition | 0 | 148 |

- Each lesson starts with an everyday scene and ends with how you’d say it in an interview: two hotels with a room 120, a whiteboard that two people write on, a wedding order in front of you at the bakery.
- Many pages prepare you for the follow-up question, such as “And what if it crashes right here?”
- You can step through a page fault, a DNS lookup, a lost message and a stale cache, and turn the dials on thread counts, hit rates, retries and percentiles.
- The last unit gives you a method for open questions, and the last lesson puts the whole course together in one ticket sale.
- Pages use different examples from the questions, so they don’t give answers away.
- Lesson times in the course list went up by two minutes.

## All seven courses are done

| Course | Pages | Share of screens |
| --- | --- | --- |
| Machine Learning | 411 | 70% |
| Distributed Systems | 438 | 70% |
| DSA to Pass Interviews | 422 | 71% |
| Large Language Models | 628 | 71% |
| Operating Systems | 625 | 68% |
| Computer Architecture | 673 | 68% |
| CS Concepts for Technical Interviews | 463 | 67% |
| **Together** | **3,660** | **69%** |

## Where it is

- `src/concepts/pages/`: one file per unit, with the glossary in `terms.ts`
- `src/read/library.ts`: loads the pages with the course
- `src/concepts/course.ts`: lesson times

## How it was checked

- 63 automatic tests, and all eight browser suites. The CS Concepts suite reads all 463 pages offline and uses every interactive part.
- Every setting at 390 and 640 pixels wide, in light and dark.
- One of each interactive part with the keyboard only.
- The Python and SQL examples were run, and a script worked out the numbers again. They match the text.

## Still open

Typical figures, such as how long a round trip or an allocation takes, are rough. Details about products, such as default isolation levels, can change with new versions.
