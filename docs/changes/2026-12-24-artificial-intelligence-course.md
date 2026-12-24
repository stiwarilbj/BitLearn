# Artificial Intelligence, a new course

**Date:** 2026-12-24

## Why

BitLearn had courses on machine learning, language models and agents, but none on the ideas they grew from: searching for a way, playing against someone, fitting a timetable, drawing conclusions, living with doubt and learning from rewards. They’re also a regular part of technical interviews.

## What changed for the reader

**Course 11 has 96 lessons in twelve units, on 672 pages.** Each lesson starts with something you know, such as a wolf, a goat and a cabbage, a lost key or an umbrella you didn’t need. Then it goes one step deeper and says where the method fails.

| Unit | What you can do in it |
| --- | --- |
| Agents and Their Worlds | Let three robots clean the same office. They only differ in what they know about it |
| Finding a Way | Pour water between jugs on a map of all states, and build walls in front of a search |
| Good Guesses | Find a route with and without a guess, and put a traffic jam on it |
| Climbing and Evolving | Climb a hill in the fog, untangle a trip through fourteen cities, and breed walkers |
| Someone Plays Against You | Change a small game tree, and play four in a row against a computer that thinks ahead |
| Making Everything Fit | Color a map, and move exams until nobody has two at the same time |
| Knowledge and Logic | Write down what you know, see which worlds are left, and change the rules of an expert system |
| Planning What to Do | Stack blocks in the right order, or let a planner do it |
| Living with Doubt | Say what you saw and watch the chances of all causes change |
| Tracking What You Can’t See | Follow a robot with hundreds of guesses, then carry it to another place |
| Decisions and Rewards | Let the value of gold spread over a map, and see a robot fall for a badly chosen reward |
| Learning, and Choosing the Right Tool | Build a small neural network, fool a digit reader, and set the bar for loans in two groups |

- **26 new simulators**, which makes 103 in the gallery under Labs. The course uses 29 of them on 73 pages, and each page has a goal that a test proves can be reached.
- **121 programs to change and run** in Python, JavaScript and SQL. Each one shows a single idea and names the line to change.
- **The mix is the same as everywhere:** 288 pages with text and a graphic (42.9%), 192 mixed (28.6%) and 192 hands-on (28.6%). There are no quizzes.

**The interview guide has twelve cases**, from cleaning robots to a supermarket chain whose forecasts fail overnight. Each follows the 45 minutes of a real interview: ask, calculate, draw, handle trouble, answer the last questions. A simulator and a sheet to keep are at the end. The last case asks the question this course was planned around: choose a strategy for a changing world, and say when it fails.

## Also changed, in every course

- **Names on small maps no longer sit on top of arrows.** They move to the side where there’s room. This also improves 19 pages in five other courses.
- The drawings in the interview guides no longer hide a number behind another one, and parts such as sensors or rules have their own icons.
- Steps that end with a question mark no longer get a period after it.
- The description that search engines and shared links show has the right number of lessons again.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/ai/pages/`, `src/ai/hands/` |
| Units and lessons | `src/ai/course.ts` |
| Interview cases | `src/ai/cases.ts` |
| The interview page, now shared with the agent course | `src/interview/Room.tsx`, `src/interview/model.ts` |
| Models of the new simulators | `src/sims/worlds.ts`, `climb.ts`, `games.ts`, `fits.ts`, `logic.ts`, `odds.ts`, `reward.ts`, `see.ts` |
| The simulators themselves | `src/sims/Worlds.tsx`, `Climb.tsx`, `Games.tsx`, `Fits.tsx`, `Logic.tsx`, `Odds.tsx`, `Reward.tsx`, `See.tsx` |
| Course picture | `public/ai.webp` |

The lessons have the numbers 1057–1152. No existing number, answer or storage key changed, so saved progress stays valid.

## How it was checked

- `npm test`: 17 files. `tests/ai.test.mjs` checks the page mix, the terms and the interview math. `tests/ai-models.test.mjs` compares the simulators with results worked out by other means, such as a full search or exact probabilities. `tests/run.test.mjs` runs every program before and after its change.
- `npm run test:ai` reads all 96 lessons offline, one in eight of them at phone width, and plays all twelve interviews: every question, slider, step, change and simulator.
- `npm run test:sims` solves the task on all 376 pages with a simulator.
- All other browser suites, since shared code changed: the ten other courses, the code editor, and sync across three browsers.
- Every page was looked at. A script also searched for labels that overlap or leave their picture at phone width, and another compared the button names in the text with the real buttons. Together they found about 30 pages, and they’re fixed.
- Statements about history and studies were checked against the sources listed in the [design notes](../../DESIGN-AND-REFERENCES.md#artificial-intelligence-review).

## Limits

- The worlds in the simulators are small on purpose, so that you can follow every step. Real maps, timetables and robots are much larger.
- Customers, prices and rates in the interview cases are made up.
- Safari and physical phones haven’t been tested.
