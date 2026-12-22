# New questions in every course

**2026-12-22** · All seven courses

## Why

All 816 lessons opened with the same three-option multiple choice question.

## Eight new formats

| Format | What you do |
| --- | --- |
| Sort | Put cards into groups |
| Place | Set a value on a number line |
| Match | Pair items from two columns |
| Spot | Tap the faulty line, cell or item |
| Fill | Complete a sentence or calculation with tiles |
| Sketch | Draw a curve, then compare it with the real one |
| Build | Pick pieces that add up to a target |
| Rank | Put items in order |

Each one works with clicks and with the keyboard, and fits a 390-pixel phone screen. Sort, Match, Fill and Rank also support dragging, and you can draw directly on a Sketch.

## New openers in the other six courses

424 of 688 lessons have a new first question, with a short primer above it that explains the idea. That covers at least half of every unit.

| Course | New openers | Lessons |
| --- | --- | --- |
| Machine Learning | 56 | 88 |
| Distributed Systems | 57 | 96 |
| DSA to Pass Interviews | 55 | 88 |
| Operating Systems | 86 | 144 |
| Computer Architecture | 100 | 160 |
| CS Concepts for Technical Interviews | 70 | 112 |

By format: 92 sort, 83 match, 56 spot, 53 fill, 50 rank, 39 place, 30 sketch and 21 build.

Large Language Models got its own new questions, described in [its change file](2026-12-22-language-model-explanations.md).

## What stayed the same

- The second question in these six courses, with its sliders, simulations and Python examples.
- The original first questions. They are still in the lesson data, and lessons without a new opener use them.

In most lessons with a new opener, the lesson’s diagram no longer appears above the first question. It’s still part of the second one where it was used there. Lesson 89 keeps its diagram because the “Lose request” switch exists only there.

## Where it is

Formats are in `src/play/model.ts` and `src/play/Play.tsx`. The openers are in `src/play/`, one file per course.

## Checked

Every new opener was solved in a real browser at phone and desktop sizes. Tests check that each has a reachable answer, helpful feedback and a primer, and that every unit mixes at least three formats.
