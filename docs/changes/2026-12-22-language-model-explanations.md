# Explanations in Large Language Models

**2026-12-22** · Lessons 273–400, all 16 units

## Why

The courses asked questions without teaching anything first. Large Language Models is the first course where the explanation comes before the question. It was a good place to start because the course already had small working models to draw figures from.

## What changed

- **407 explanation pages** across 128 lessons. With 256 questions, that makes 61% of the screens explanations. The target was 50 to 70%.
- **Pages of 42 to 83 words**, usually around 60. Every page has a picture or a figure, and many can be moved, typed into or played.
- **A steady rhythm.** Every lesson starts with two pages and a question. In 88 lessons, a third page comes before the last question, and in 17 it comes after. The other 23 have a page in both places.
- **Questions that prove the text.** After a right answer, “What this shows” names the claim it demonstrated.
- **New first questions** in 109 of the 128 lessons, and one new second question. The rest were kept because they already fit the text. No two neighboring lessons open with the same format.
- **145 glossary terms.** Tap an underlined word for a short definition.

## Example

Lesson 275, *Count a Continuation*, first explains how a tally of words can predict the next one. Then you type into a tiny model that has read one short passage. It highlights each place it saw your word. Ask about *umbrella* and it has nothing to say, which is the weakness the next page explains.

## Where it is

| What | Where |
| --- | --- |
| The pages, one file per unit | `src/llm/pages/` |
| Page layout, pictures and live figures | `src/read/` |
| Definitions | `src/read/glossary.ts` |

## Checked

- The whole course was reread, and quoted numbers were recalculated or compared with the figures.
- Tests cover the share of text, page length, defined terms, claims and answers.
- All 128 lessons were completed in a browser, on phone and desktop sizes.

## Still open

- The text was not checked again against the research papers listed in the README.
- The other six courses have no explanation pages yet.
