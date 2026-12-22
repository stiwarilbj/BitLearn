# Writing lessons

BitLearn teaches first and asks second. A page explains one idea, and the next interaction lets the reader see that the idea is true. Use this guide for new courses and when you add explanations to an existing one.

## Voice

These are the project’s writing guidelines. They apply to every page, question, hint and piece of feedback.

> Write in simple, natural, casual-professional English that is easy to read and feels genuinely human. Keep the writing concise, but not flat or robotic, and make sure each sentence has a clear purpose. Vary sentence length, structure, rhythm, and openings so the writing does not sound monotone, repetitive, templated, or AI-generated. Use creative phrasing and interesting transitions when they make the writing more engaging, but avoid forced jokes, dramatic language, gimmicks, or anything that sounds overly polished in an unnatural way.

In practice:

- Start with something the reader already knows, such as a coat check, a foggy hill or a restaurant table. Then name the idea.
- Explain a term the first time it appears, and add it to `src/read/glossary.ts` so it can be tapped later.
- Go one step deeper than feels necessary. Say why it works, where it breaks and what people get wrong.
- Use American spelling.
- Read the page aloud. If two neighboring pages open the same way, change one.

## Shape of a lesson

| Screen | Job |
| --- | --- |
| Page | A concrete situation and the main idea |
| Page | How it works, often with a figure to touch |
| Question | Predict something, using those pages |
| Page | Why it happened, a little deeper |
| Question | The same idea under different conditions |
| Page | What to keep, its limits, or a link to the next lesson |

- **Explanation pages make up 50 to 70% of a course.** Large Language Models is at 61%.
- A page has a title and 25 to 120 words, usually in two or three short paragraphs. About 60 words is typical.
- A lesson can have three pages or four. Leave one out when it has nothing to add.

## Prove the text

A question earns its place by demonstrating something the reader was just told. In `claims`, write down the sentence each question supports. The player shows it as “What this shows” once the answer is right.

Before you keep a question, ask:

1. Could someone answer it from the pages before it, without outside knowledge?
2. Would a wrong answer reveal a real misunderstanding?
3. Does it feel different from the last few questions?

Two questions in a lesson should never ask for the same answer in different words. Calculate every number that appears in the text. If a figure shows it, take it from the function that draws the figure.

## Question formats

Pick the format that matches the thinking. Builders are in `src/play/model.ts`.

| Format | Good for | Example |
| --- | --- | --- |
| `sort` | Telling categories apart | Is this fact in the weights or in the context? |
| `place` | Estimating a number | How many zeros are in this one-hot vector? |
| `match` | Linking parts with their jobs | Query, key and value in a library visit |
| `spot` | Finding a fault, a cell or a line of code | Tap the line with the bug |
| `fill` | Completing a rule or a calculation | New state = x + change |
| `sketch` | Predicting the shape of a curve | Draw the validation loss |
| `build` | Reaching a target from parts | Flip switches that make 11 |
| `rank` | Ordering steps or sizes | Order storage from fastest to slowest |

Multiple choice, sliders and the simulations in each course still have their place. Consecutive lessons shouldn’t open with the same format. Going forward, look for new ways to interact as well. If an idea needs a format that doesn’t exist, add one to `src/play/`.

Every format must work with a click, with the keyboard and at 390 pixels wide. Dragging is an extra. Two or more correct answers are fine for `build`, as long as the feedback fits all of them.

Things that trip up the builders:

- `match` splits each pair at the first `=`.
- In `fill`, square brackets mark the blanks, so the sentence can’t contain any others.
- `spot` needs enough cells to fill its last row. With one column it looks like numbered code and keeps the indentation.
- A question can have up to ten pieces.

## Where things go

| What | Where |
| --- | --- |
| Explanation pages | `src/llm/pages/`, one file per unit, collected in `index.ts` |
| Page layout, live figures and glossary | `src/read/` |
| Question formats | `src/play/model.ts` and `src/play/Play.tsx` |
| New openers for the other six courses | `src/play/<course>.ts`, by lesson ID, with a short `primer` |

The six other courses have primers and new openers, and no explanation pages so far. To teach one of them, write its pages in the same format and add them to the lookup in `src/Player.tsx`.

**Never change** a lesson ID, an existing `demo` or the storage key `bitlearn.ml.1`. Saved progress on people’s devices depends on them. To replace a question, add an opener or a `two`.

## Before you publish

Run `npm test` and `npm run build`, then the browser suite of the course you changed. `tests/pages.test.mjs` checks the page ratio, page lengths, defined terms, claims, answers and variety. Then open a few lessons on a phone-sized screen in both themes and read them as a student would.
