# Writing lessons

BitLearn teaches first and asks second. A page explains one idea, and the next interaction lets the reader see that the idea is true. Use this guide for new courses and when you add explanations to an existing one.

## Voice

These are the project’s writing guidelines. They apply to every page, question, hint and piece of feedback.

> Write in simple, natural, casual-professional English that is easy to read and feels genuinely human. Keep the writing concise, but not flat or robotic, and make sure each sentence has a clear purpose. Vary sentence length, structure, rhythm, and openings so the writing does not sound monotone, repetitive, templated, or AI-generated. Use creative phrasing and interesting transitions when they make the writing more engaging, but avoid forced jokes, dramatic language, gimmicks, or anything that sounds overly polished in an unnatural way.

In practice:

- Start with something the reader already knows, such as a coat check, a foggy hill or a restaurant table. Then name the idea.
- Explain a term the first time it appears, and add it to the `terms.ts` of your course so it can be tapped later.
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
| Page | Another side of it: a real case, a cost, a common mistake |
| Question | The same idea under different conditions |
| Page | What to keep, its limits, or a link to the next lesson |

- **Every course keeps this mix**, counted over all its screens. The tests check it.

  | Share | Kind of screen | What’s on it |
  | --- | --- | --- |
  | 40–50% | Text with a graphic | An explanation and a picture that shows what the words say |
  | About 30% | Mixed | An explanation with something to run, build or change between the paragraphs |
  | 20–30% | Hands-on | A short text, then the reader does the work: a question, a simulator or a program |

- A page has a title and 25 to 130 words, usually in two or three short paragraphs. About 60 words is typical.
- Most lessons have five pages, some have four. Leave one out when it has nothing to add.
- A page before a question teaches with a different example from the question, so it doesn’t give away the answer.

## Mix the two

Explanations have something to touch, and questions have something to read.

**On explanation pages.** About four in ten hold an interactive part. It sits between two paragraphs: the first one sets it up, and the next one says what it means. It is always optional, nothing is saved, and Continue is never locked. Builders are in `src/read/model.ts`.

| Part | Use it to | Write |
| --- | --- | --- |
| `dial` | Change a number and see the consequence | `dial('Servers', '3\|*5\|7', (n) => 'With {} servers, a majority is **…**')` |
| `choose` | Compare two to five cases in one sentence | `choose('TCP\|UDP', ['With {}, …', 'With {}, …'])` |
| `guess` | Commit before reading on | `guess('Which finishes first?', '*B=Right, because …\|A=…')` |
| `walk` | Follow a process, one sentence per step | `walk('Trap=…\|Load=…\|Retry=…')` |
| `parts` | Name the pieces of a row, stack or grid | `parts('stack', 'Cache=…\|Memory=…')` |
| `flip` | Compare before and after, with a picture each | `flip('Before=…', 'After=…', show, show)` |
| `cards` | Turn over a myth, a symptom or a case | `cards('More threads are faster=…\|…')` |
| `race` | Feel a difference in time or size | `race('Memory:100\|Disk:9000', 'ns', '…')` |
| `python`, `js`, `sql`, `html`, `c`, `shell` | Change a short program and run it | see [Programs to run](#programs-to-run) |
| `sim` | Build, run or break the real thing | `sim('net', { data: 'circle', layers: [1] }, 'Get 98% right.', 'accuracy>=98')` |

- Neighboring pages in a lesson never use the same part, and a unit uses at least five kinds.
- No page has text and nothing else. If there is nothing to touch, use an [illustration](#illustrations) or a picture: `lines`, `lanes`, `code`, `waffle`, `branch`, `ruler`, `strip`, `venn`, `cloud`, `board`, `table`, a figure from the course, or `own` for the lesson’s own diagram.
- The example numbers have to be right at every setting. If they are made up, say so on the page.

**Database lessons** pair one editable SQLite example with every concept. Introduce a specific change above the query, such as moving a filter from ON to WHERE. Keep the starter short. Include a final SELECT after a write so the effect is visible. Use the six seeded tables or create temporary data in the same script. Keep concurrent sessions, remote replicas and hardware costs in the visual models. Each experiment should name its assumptions and accept any setting that meets its stated goal. Run the database browser suite after editing a card.

### Programs to run

A program is worth adding when one small change makes the idea visible. The reader sees working code, changes a line and gets the real output. Nothing is prepared: Python runs in MicroPython, SQL in SQLite, JavaScript and HTML in the browser’s own engine, and C and the shell in small versions from `src/run/`.

```ts
python(
  `visitors = 900
servers = 2  # try 4

# Each server takes an equal share.
print("per server:", visitors // servers)`,
  'Set `servers` to `4`. How many visitors does each one get?',
  'servers = 2 ~> servers = 4',
  'per server: 225',
)
```

The arguments are the program, the task, one way to do it (`old ~> new`, one per line) and what the output has to contain afterward. Between slashes, that last one is a pattern. For SQL and the shell, a fifth argument holds the tables or files.

- **Keep it to a snippet.** 5 to 15 lines is typical, 22 is the limit, and no line is longer than 66 characters. If more code is needed, put it in the fifth argument. It runs first and stays folded.
- **Names say what they are.** `servers`, `price` and `retry_after` need no comment. `n`, `tmp` and `arr2` do.
- **Point at the line to change** with a comment that starts with “try” or “change”. That line is highlighted.
- **One or two comments** explain why, not what the syntax does. The text above says what the program shows and why it matters.
- **The task is a small change with a visible result.** The goal can’t be met by the unchanged program, and the output has to differ.
- Pick the language people use for the topic: SQL for joins, C for pointers, shell for processes, JavaScript for the event loop. Otherwise use Python.
- Random programs need a goal that holds for every seed.
- MicroPython lacks a few things, such as `{**a}`, `str.ljust` and `statistics`. `npm test` runs every program and tells you.

### Illustrations

These explain without asking for anything. Use them where a card or a switch would only hide text.

| Illustration | Use it for | Write |
| --- | --- | --- |
| `tiles` | A few facts or parts, each with an icon | `tiles('Cache=…\|Memory=…')` |
| `compare` | Two sides next to each other | `compare('Before=…', 'After=…', show, show)` |
| `story` | Steps in order. With a picture per step it becomes a comic | `story('Ask=…\|Wait=…', (i) => show)` |
| `lengths` | Numbers in their true proportion | `lengths('Memory:100\|Disk:9000', 'ns', '…')` |
| `labels` | The parts of a row, stack, grid or nest | `labels('stack', 'Cache=…\|Memory=…')` |

Icons come from the words in the title. If one doesn’t fit, change the title or add a rule in `src/read/icons.ts`.

### Simulators

**Simulators come first.** If the idea can be run, use `sim` and not a card or a quiz. A reader who adds three neurons and sees the border bend has understood more than one who picked the right answer. There are 61 so far, listed in `src/sims/model.ts` and shown at `#labs/simulators`.

- Give each one a **task** with a result you can measure. `reach` holds the rule, such as `'accuracy>=98 neurons<=3'`, and the names it may use are in `numbers` in `model.ts`. All conditions have to be true at the same moment.
- The best tasks need the idea from the text. “Get the wait below 2 without a second worker” is better than “Move the slider to 5.”
- Repair tasks work well: a program with a wrong line, a circuit without its last gate, a query that counts twice.
- The task shouldn’t be done when the page opens, and the text around it has to stay true if the reader skips it.
- Show only the controls the task needs. The others wait under “More to try”.
- Record a solution in `tests/moves.mjs` under `'<lesson> <page title>'`. The steps are the labels a reader would press, for example `'More: Neurons*2 > Train'`.
- If no simulator fits, build one from the parts in `src/sims/kit.tsx`. The model goes into a `.ts` file without any drawing, so that Node can test it.

**On questions.** Each question has 15 to 48 words above it that say what to look at and why, without giving the answer away. After the answer comes the reason. When a sort, match, spot or rank needs it, add a short reason for each piece.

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
| Explanation pages | `src/<course>/pages/`, one file per unit, collected in `index.ts` |
| Terms with a definition | `terms.ts` in the same folder |
| Page layout, pictures and interactive parts | `src/read/` |
| Simulators, their settings and the gallery | `src/sims/` |
| The code editor, its languages and the samples under Labs | `src/run/` |
| Which course loads which pages | `src/read/library.ts` |
| Question formats | `src/play/model.ts` and `src/play/Play.tsx` |
| New openers for the other six courses | `src/play/<course>.ts`, by lesson ID. The text above a question comes from the lesson’s pages |

To add pages to a course, write them with `lesson()` from `src/read/model.ts`, export `taught` and `terms` from the folder’s `index.ts`, and add one line to `src/read/library.ts`. The browser then loads those pages only when somebody opens a lesson of that course.

**Never change** a lesson ID, an existing `demo` or the storage key `bitlearn.ml.1`. Saved progress on people’s devices depends on them. To replace a question, add an opener or a `two`.

## Before you publish

Run `npm test` and `npm run build`, then the browser suite of the course you changed. `npm run test:sims 40 48` tries the simulators in lessons 40 to 48, and without numbers it tries them all. `npm run test:runner` tests the code editor, and `tests/run.test.mjs` runs every program before and after its change. `tests/pages.test.mjs` checks the mix of pages, page lengths, defined terms, claims, answers, variety, and each interactive part at every setting. Then open a few lessons on a phone-sized screen in both themes and read them as a student would.
