# Part 28 · Software Architecture

[Course](https://stiwarilbj.github.io/BitLearn/#software-architecture) · [First lesson](https://stiwarilbj.github.io/BitLearn/#lesson/2125) · [Interview guide](https://stiwarilbj.github.io/BitLearn/#labs/software-0) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/software-architecture)

## What changed

The course explores how code, data and teams fit together. A ferry operator measures the time to an open latch. A theater keeps ownership of a paid seat when the printer fails. An island ticket office sells a bounded allocation while disconnected. Seventeen projects cover 132 lessons, each with a worked example, a short editable Python program, an adjustable model and field notes. There are no grades or required answers.

| Kind of page | Count | Share |
| --- | ---: | ---: |
| Text with a graphic | 396 | 42.9% |
| Guided experiment | 264 | 28.6% |
| Hands-on exploration | 264 | 28.6% |
| Total | 924 | 100% |

Shares are rounded independently. The 132 model activities use ten simulation types. Pin a run, change the controls and compare outcomes. Examples include a cost crossover, propagation through a dependency tree, mixed-format releases, replaying reordered deliveries, queues and reservations. Select a period, cell or turn to inspect the details.

Each interview uses a 45-minute schedule with clarification, an adjustable capacity estimate, a four-stage drawing, three complications and a final rehearsal. The 51 complications include contrasting responses and practical recovery steps. The estimator assumes even arrivals. Trial timings, prices and capacities are teaching examples.

## Where it lives

- `src/software/course.ts` contains the outline and map. IDs 2125–2256 follow the previous courses without changing their saved progress.
- `src/software/pages/` holds the scenarios, examples, experiments and programs. `study.ts` assembles their pages. Python runs in the existing local editor.
- `Art.tsx`, `journey.css` and `public/software.svg` draw the diagrams and course artwork. `models.ts`, `Workbench.tsx` and `workbench.css` implement the models and pinned comparisons.
- `briefs.ts`, `cases.ts` and `Studio.tsx` connect the cases to the shared interview room. The catalog, player, simulator gallery, search, review and concept map use the existing site routes.
- The combined guide, plans and design notes include the course, direct lesson and interview links and six examples in the screenshot gallery.

## How to check it

Run `npm test` and `npm run build`. With `npm run preview` on port 4173, run `npm run test:software`, `npm run test:sims -- 2125 2256` and `npm run test:runner`. The browser tests exercise every lesson and interview, a queue chart at narrow width, forecast selection, pinned replay, progress, practice and bookmarks. `npm run test:sync` uses simulated Google sign-in and Drive responses across all 28 courses. No live account is required.

For a manual editor check, open the first lesson, advance to Python and run the starter. The lookup alone takes 120 ms. Change the last line to `print(scan + lookup + latch + 12)`. It should print 237, including an extra 12 ms wait. Reset and rerun to restore 120.
