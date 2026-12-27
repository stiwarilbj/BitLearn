# CI/CD, a new course

**Date:** 2026-12-27

## Why

Most explanations of CI/CD are lists of tools. The reader copies a file, it’s green or red, and nobody can say why. The plan was a course of 45 to 48 lessons in which you can break a pipeline and see what happens, with simulators in place of quizzes, with real workflow files that run in the browser, and with interviews that sound like real ones.

## What changed for the reader

**Course 25 has 48 lessons in six units, on 336 pages.** A cable car takes guests up a mountain in Arven. Jonna and Emre write its app, and at the start, a release is a sticky note with eleven steps. At the end, a change rides from their laptop to the summit in half an hour, and comes down by itself if something’s wrong.

| Unit | What you can do in it |
| --- | --- |
| Small Cabins, Often | Hand eleven steps to a robot, merge after one day or after three weeks, and find one bad change among 64 |
| A Recipe for a Robot | Decide what wakes the robot, cut the arrows between jobs, label a pantry, and test in twelve kitchens at once |
| Gates You Can Trust | Hang up three nets, find the tests that lie, let mutants loose on a program, and line up in front of main |
| One Cabin, All the Way Up | Pack the same files twice until every byte matches, move a label at night, and swap a key for a letter |
| The Ride to the Top | Exchange twelve cabins without a gap, pull a lever, count troubles in the first cabin, and find out how far back you can still go |
| The View from the Summit | Watch five numbers change with your habits, let a robot turn a screw back, and find one line among 900 |

- **The code editor speaks a twelfth language: workflow files for GitHub Actions.** A practice pipeline in the browser runs them, with jobs, matrices, caches, artifacts, secrets, environments and approvals. The steps are real, too: Python, pytest, Ruff, git, a Linux shell, Docker and Kubernetes. It draws all jobs on a timeline, and every step can be opened.
- **On Jonna’s laptop, git works as well.** You can commit, merge, revert, bisect and move tags in a terminal.
- **48 new simulators**, which makes 922 in the gallery under Labs. Each has a goal that a test proves can be reached.
- **49 short programs** to change and run: 30 workflows, nine sessions in a terminal, five programs in Python, three in SQL, one in JavaScript, and one manifest for Kubernetes.
- **The mix is the same as everywhere:** 144 pages with text and a graphic (42.9%), 96 mixed (28.6%) and 96 hands-on (28.6%). There are no quizzes.
- **New drawings:** a cable with cabins, a pipeline with its jobs, branches that meet, two fleets on two cables, and a sealed crate with a note.

**The interview guide has six cases:** a team that stays up until two in the morning once a month, a comma that takes 52 minutes, 4,000 tests that nobody believes, one lost key for 40 projects, a new way to pay for nine million phones, and 200 teams with 200 pipelines. Each one follows the 45 minutes of a real interview, with questions, math, a plan that grows next to a sketch, three surprises and a simulator.

## Also changed in other courses

- **The practice Python with threads had a mistake.** An attribute with the value `None` was reported as missing. That’s repaired, so your own programs in the Concurrency course work better, too.
- **`tar` keeps the time and the owner of each file**, as in real life, and `tar -tv` shows them.
- **`kubectl delete --ignore-not-found`** works in the practice cluster.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/cicd/pages/`, `src/cicd/hands/` |
| Units and lessons | `src/cicd/course.ts` |
| Interview cases | `src/cicd/cases.ts` |
| The practice pipeline, git, pytest and Ruff | `src/run/flow/` |
| The picture of a run | `src/run/Pipeline.tsx` |
| Models of the simulators | `cabins.ts`, `robot.ts`, `gates.ts`, `cargo.ts`, `ascent.ts` and `summit.ts` in `src/sims/` |
| The simulators themselves | Six `.tsx` files next to them, with `lift.css` |
| Cables, jobs, branches, fleets and crates | `src/read/Cable.tsx`, `cable.ts` and `cable.css` |
| Course picture | `public/cicd.webp` |

The lessons have the numbers 1933–1980. No existing number, answer or storage key changed, so saved progress stays valid.

## How it was checked

- `npm test`: 51 files, three of them new. `tests/flow.test.mjs` compares the practice pipeline with recorded answers of the real tools: 442 expressions and 58 broken files with GitHub’s own packages, 37 programs with Python and pytest, and 234 commands with git. `tests/cicd-models.test.mjs` has 48 tests for the models. Many of them get the same answer in a second way, for example by running the workflow in the practice pipeline. `tests/cicd-course.test.mjs` checks the units, the terms, the programs, and the interview math at both ends of every slider.
- **The last checks found four small mistakes** just before the release. The long log in lesson 1977 counted 612 passed tests at its end, and only 576 were in it. A chart in lesson 1939 had a bar of zero. One text was three words too long, and three boxes in the interviews were too narrow for what they said. All four are repaired.
- `npm run test:cicd` reads all 48 lessons offline, uses five simulators without a mouse, and plays all six interviews: every question, slider, step, surprise and simulator.
- `npm run test:sims` solves the task on all 1,211 pages with a simulator.
- All other browser suites: the 24 other courses, the code editor, and sync across three browsers.
- Pages, simulators and interviews were looked at in light on a wide screen and in dark on a phone.
- Rules and numbers were checked against the sources in the [design notes](../../DESIGN-AND-REFERENCES.md#cicd-review), mostly through search results.

## Limits

- The practice pipeline isn’t GitHub. Nothing leaves your browser, and its times are made up from a few simple rules.
- It knows the six actions that the course uses, and not the thousands of others. Its Python, git and shell know the usual commands.
- Other systems, such as GitLab CI or Jenkins, aren’t part of it. The ideas are the same, and the files look different.
- Safari and physical phones haven’t been tested.
