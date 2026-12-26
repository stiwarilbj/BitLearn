# Docker and Kubernetes, a new course

**Date:** 2026-12-26

## Why

Cloud Computing has one unit about containers. It explains what they’re good for, but nobody types a command there. The plan was a short course of 15 to 18 lessons that uses the real commands and files, without asking anybody to install something first.

## What changed for the reader

**Course 20 has 18 lessons in three units, on 126 pages.** Alma’s website about beehives moves from a laptop into containers, and then into a cluster.

| Unit | What you can do in it |
| --- | --- |
| One Box at a Time | Start three containers from one image, sort a Dockerfile until a build takes seconds, X-ray an image, keep notes in a volume, plug networks together, and start everything with one file |
| A Crew of Machines | Send the scheduler home and watch what stops, follow a call through a Service, find out when a setting arrives, seat eight pods on four machines, and get through three evenings of updates |
| Keep It Running | Lead a pod back to its disk, plan a night of jobs, draw a rush of visitors, punch a card for a robot, let Git repair the cluster, and survive a Saturday with a power cut |

- **A practice Docker and a practice cluster.** `docker`, `docker compose` and `kubectl` work in the editor, in the terminal of a simulator, and in the code playground. They read Dockerfiles, Compose files and manifests, keep time, and answer in the words of the real tools.
- **Dockerfiles and YAML in the editor.** That makes eight languages. The line that an error names is marked. The answers of Docker and `kubectl` get the full width, so their tables stay in columns, and on a phone you can swipe them sideways.
- **18 new simulators**, which makes 592 in the gallery under Labs. Each has a goal that a test proves can be reached.
- **18 files and commands** to change and run: twelve in YAML, two Dockerfiles and four in the shell.
- **The mix is the same as everywhere:** 54 pages with text and a graphic (42.9%), 36 mixed (28.6%) and 36 hands-on (28.6%). There are no quizzes.
- **Drawings of systems can show somebody who calls themselves.** The arrow curls back to its own box. The page about `localhost` needed that.

**The interview guide has six cases:** a build that takes 14 minutes, tills in 40 toy shops with bad internet, a ticket shop that wants to change its table while people are buying, twelve teams that share a cluster, 900 roads that need salt before seven, and a clinic whose database didn’t come back at night. Each one follows the 45 minutes of a real interview, with questions, math, a plan that grows next to a sketch, three surprises and a simulator.

## Where it is

| What | Where |
| --- | --- |
| Practice Docker and cluster | `src/run/harbor/` |
| Pages, programs and terms | `src/docker/pages/`, `src/docker/hands/` |
| Units and lessons | `src/docker/course.ts` |
| Interview cases | `src/docker/cases.ts` |
| Models of the simulators | `dock.ts`, `crew.ts` and `keeping.ts` in `src/sims/` |
| The simulators themselves | The files with the names `Dock.tsx`, `Crew.tsx` and `Keeping.tsx` next to them, with `harbor.css` and `keeping.css` |
| Course picture | `public/docker.webp` |

The lessons have the numbers 1633–1650, six for each unit. No existing number, answer or storage key changed, so saved progress stays valid.

## How it was checked

- **Against the real tools.** A real Docker 29.10 and a Kubernetes 1.37 cluster with four machines ran during the work. 14 of the 18 programs gave the same result there. The [design notes](../../DESIGN-AND-REFERENCES.md#how-real-are-the-commands) list which ones, and why the others couldn’t be compared completely.
- `npm test`: 37 files, three of them new. `tests/harbor.test.mjs` checks the practice Docker and cluster. `tests/docker-models.test.mjs` compares the drawn models with that engine, for example a whole night of jobs, minute by minute. `tests/docker.test.mjs` checks the units, the terms, the drawings and the interview math.
- `npm run test:docker` reads all 18 lessons offline, two of each unit at phone width, uses four simulators without a mouse, and plays all six interviews: every question, slider, step, surprise and simulator.
- `npm run test:sims` solves the task on all 881 pages with a simulator.
- All other browser suites: the nineteen other courses, the code editor, and sync across three browsers.
- All pages were looked at in light at phone width, and the interviews also in dark on a wide screen.
- Rules and times were checked against the sources in the [design notes](../../DESIGN-AND-REFERENCES.md#docker-and-kubernetes-review), mostly through search results.

## Limits

- The practice version knows the commands and fields of the course, and not all of them. If you use a real one that’s missing, it says so and doesn’t call it a typo.
- Programs with an Ingress and the autoscaler couldn’t be compared with a real cluster. They follow the documentation.
- Image sizes are rounded, and build times are shortened.
- Installing Docker or a cluster, Helm and service meshes aren’t part of the course.
- Safari and physical phones haven’t been tested.
