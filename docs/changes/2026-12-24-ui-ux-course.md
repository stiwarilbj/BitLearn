# UI/UX Principles, a new course

**Date:** 2026-12-24

## Why

BitLearn taught how to build systems, but not how to make them easy to use. Design questions come up in interviews for front-end and product roles, and a clear screen is worth as much as a fast server. The plan was a shorter course of 35 to 40 lessons.

## What changed for the reader

**Course 12 has 40 lessons in five units, on 280 pages.** Each lesson starts with a screen or a thing you know, such as a stove with confusing knobs, a full cart that nobody pays for, or a form that complains too early.

| Unit | What you can do in it |
| --- | --- |
| What the Eye Sees First | Turn parts of a poster up and down, line things up, and look at a chart with other eyes |
| Knowing What to Do | Rebuild a stove, hit targets on a moving bus, and make five seconds of waiting feel shorter |
| Getting It Done | Sort a menu with other people’s help, follow a thousand buyers through a checkout, and draw the screens everybody forgets |
| For Everyone, Everywhere | Shop with two keys, listen to a page, pull a window down to phone width, and switch to Arabic |
| Finding Out What Works | Test a paper prototype, repair it after five people, and get fooled by a hundred equal versions |

- **30 new simulators**, which makes 133 in the gallery under Labs. They’re on 36 pages of the course, and each page has a goal that a test proves can be reached. At the end of each unit, you repair a whole screen with a limited number of hours.
- **30 live web pages.** You change the HTML or CSS, the page next to it follows while you type, and a line below measures the result: contrast, size, order or width.
- **14 more programs** in Python, JavaScript and SQL, such as one that works out how many visitors a test needs.
- **The mix is the same as everywhere:** 120 pages with text and a graphic (42.9%), 80 mixed (28.6%) and 80 hands-on (28.6%). There are no quizzes.
- **Drawn screens** are a new kind of picture. They show before and after, good and bad states, or the same screen in another language.

**The interview guide has five cases:** an alarm in intensive care, a coffee machine with 64 drinks, a canceled flight, a reminder for pills, and a news site whose clicks go up while its readers leave. Each follows the 45 minutes of a real interview. A sketch of the screen grows next to the drawing, and every surprise shows what the screen looks like afterward.

## Also changed, in every course

- **Web pages in the code editor redraw while you type.** Before, you had to press Run each time.
- A page that is still loading now gives way to a newer one. Without that, a quick change could leave the old result on the screen.
- In drawn conversations, each speaker keeps one color.
- Bar pictures write percentages without a space.
- The lottery program in lesson 423 draws 10,000 tickets instead of 1,000. Before, chance could keep it from reaching its goal about once in 120 runs.
- The program about comments that run as code (lesson 797) no longer asks for an image that doesn’t exist.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/ux/pages/`, `src/ux/hands/` |
| Units and lessons | `src/ux/course.ts` |
| Interview cases with their sketches | `src/ux/cases.ts` |
| Drawn screens | `src/read/Screen.tsx`, `src/read/screen.css` |
| Measurements for live pages | `src/ux/measure.ts` |
| Models of the new simulators | `src/sims/looks.ts`, `acts.ts`, `flows.ts`, `access.ts`, `study.ts`, `repairs.ts` |
| The simulators themselves | `src/sims/Looks.tsx`, `Acts.tsx`, `Flows.tsx`, `Access.tsx`, `Study.tsx` |
| Redrawing while typing | `src/run/Runner.tsx` |
| Course picture | `public/ux.webp` |

The lessons have the numbers 1153–1192. No existing number, answer or storage key changed, so saved progress stays valid.

## How it was checked

- `npm test`: 19 files. `tests/ux.test.mjs` checks the page mix, the terms, the interview math and every drawn screen. `tests/ux-models.test.mjs` compares the simulators with published formulas and with results worked out by hand.
- `npm run test:ux` reads all 40 lessons offline, one in eight of them at phone width, changes each of the 30 live web pages, and plays all five interviews: every question, slider, step, change and simulator.
- `npm run test:sims` solves the task on all 412 pages with a simulator.
- All other browser suites, since shared code changed: the eleven other courses, the code editor with a new check for quick changes, and sync across three browsers.
- Every page and every state of the drawn screens was looked at, and all interview steps too.
- Numbers and cases were checked against the sources listed in the [design notes](../../DESIGN-AND-REFERENCES.md#uiux-principles-review).

## Limits

- The people in the simulators follow simple rules plus chance. They show why a method works, but they don’t replace watching a real person.
- Clinics, shops and rates in the lessons and interview cases are made up.
- Safari, physical phones and real screen readers haven’t been tested.
