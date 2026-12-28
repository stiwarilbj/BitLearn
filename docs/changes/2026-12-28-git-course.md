# Version Control: Git and GitHub, a new course

**Date:** 2026-12-28

## Why

Git is usually taught as a list of commands. That works until something goes wrong, and then the list doesn’t help. The plan was a course of 15 to 18 lessons in which you can see what each command does to the history, with simulators in place of quizzes, with real commands that run in the browser, and with interviews that sound like real ones.

## What changed for the reader

**Course 26 has 18 lessons in three units, on 126 pages.** Tilda, Kofi and June write songs together. At the start, there are eight files called something like `ferry_final_v2`, and nobody knows which one is the newest. At the end, the three of them work on the same songs from three laptops, and no line gets lost.

| Unit | What you can do in it |
| --- | --- |
| Every Version, Kept | Find out which of eight files came from which, sort a messy evening into commits, change one letter in the past, and get back three days of work after the wrong command |
| Many Versions at Once | Move branches like sticky notes, settle a conflict, rebase and see who gets into trouble, and turn nine steps into two |
| Together on GitHub | Play two laptops and a server, cut a week into requests that get read, write rules for who gets asked, and race against a key that got out |

- **The practice shell knows all of Git that you need, and a small GitHub.** You can commit, branch, merge, rebase, stash, bisect, cherry-pick, and dig in the reflog. Three people can push to the same server and open pull requests with `gh`. After each command that changes something, the editor draws the history, and you can step back and forth through it.
- **18 new simulators**, which makes 940 in the gallery under Labs. Each has a goal that a test proves can be reached. Most of them use the practice Git in the background.
- **35 short programs** to change and run: 32 in a terminal, and one each in Python, SQL and JavaScript. In Python, you build Git’s store yourself, and in JavaScript its merge.
- **The mix is the same as everywhere:** 54 pages with text and a graphic (42.9%), 36 mixed (28.6%) and 36 hands-on (28.6%). There are no quizzes.
- **New drawings:** a history with sticky notes, papers in trays, song sheets with changes, a pull request with its conversation, and a look into Git’s store.

**The interview guide has six cases**, two for each unit: eleven files called “final” at an institute for glaciers, three days that vanish on a Friday afternoon, a branch that’s three months old, one hole in three versions of a ticket machine, a force push to main with nine people staring at the screen, and a key in a public repository on a Sunday evening. Each one follows the 45 minutes of a real interview, with questions, math, a plan that grows next to a sketch, three surprises and a simulator.

## Also changed in other courses

- **Nine interview guides had a word missing.** Their first sentence began with “cases as they come up” and not with the number of cases. That was in CI/CD, Web Applications, Docker and Kubernetes, Concurrency, Networking, GPU Architecture, Cloud Computing, Compiler Design, and Scalability, Security and Reliability.
- **A program in the CI/CD course was too quick to be happy.** In lesson 1969, about one of four runs reached its goal before you had changed anything. A goal that forbids a word now looks at the whole output and not at single lines.
- **Long names wrap on a phone.** The picture of a command could be wider than the screen.
- **`sed '2,3c\text'`** swaps a range of lines for one line, as in real life, and not for one line each.

## Where it is

| What | Where |
| --- | --- |
| Pages, programs and terms | `src/git/pages/`, `src/git/hands/` |
| Units and lessons | `src/git/course.ts` |
| Interview cases | `src/git/cases.ts` |
| The practice Git and the small GitHub | `src/run/flow/`, above all `git.ts`, `repo.ts`, `again.ts`, `afar.ts`, `deep.ts`, `hub.ts` and `band.ts` |
| The picture of a history in the editor | `src/run/Film.tsx`, `film.css` and `src/run/flow/lanes.ts` |
| Models of the simulators | `takes.ts`, `strands.ts` and `company.ts` in `src/sims/` |
| The simulators themselves | Three `.tsx` files next to them, with `tapes.css` |
| Histories, trays, sheets, requests and the store | `src/read/Tape.tsx`, `tape.ts` and `tape.css` |
| Course picture | `public/git.webp` |

The lessons have the numbers 1981–1998. No existing number, answer or storage key changed, so saved progress stays valid.

## How it was checked

- `npm test`: 55 files, four of them new. `tests/git.test.mjs` compares the practice Git with recorded answers of git 2.43, line by line, for 540 commands. `tests/band.test.mjs` checks the small GitHub, the pictures and the setups. `tests/git-models.test.mjs` has 18 tests for the models. Many of them get the same answer in a second way, for example by calculating the names of the commits with the SHA-1 of Node. `tests/git-course.test.mjs` checks the units, the terms, the programs, and the interview math at both ends of every slider.
- **The last checks found six mistakes** just before the release: the missing words in the guides, the hasty goal in lesson 1969, a page that was too wide for a phone, a text field that hid its last line, and two commands that answered differently than the real Git. `git reset --keep` refused in other words, and `git fsck --lost-found` left out commits. All six are repaired.
- `npm run test:git` reads all 18 lessons offline, uses five simulators without a mouse, and plays all six interviews: every question, slider, step, surprise and simulator.
- `npm run test:sims` solves the task on all 1,229 pages with a simulator.
- All other browser suites: the 25 other courses, the code editor, and sync across three browsers.
- Pages, simulators and interviews were looked at in light on a wide screen and in dark on a phone.
- Rules and numbers were checked against the sources in the [design notes](../../DESIGN-AND-REFERENCES.md#version-control-review), mostly through search results.

## Limits

- The practice Git isn’t Git. It knows the commands of the course and their usual options, and it says so when it doesn’t know one.
- The small GitHub lives in your browser. It knows pull requests, reviews, forks and rules, and not issues, Actions or the website. Its messages for refused pushes are shortened.
- GitLab and other places for repositories aren’t part of it. The ideas are the same, and some words are different.
- Safari and physical phones haven’t been tested.
