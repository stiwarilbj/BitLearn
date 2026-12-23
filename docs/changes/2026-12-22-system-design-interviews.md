# Part 8 · System Design Interviews

[Open the course](https://stiwarilbj.github.io/BitLearn/#system-design-interviews) · [Unit guide](../../README.md#system-design-interviews) · [Practice plan](../../PLANS.md#part-8--system-design-interviews) · [Visual review](../../DESIGN-AND-REFERENCES.md#system-design-interviews-review)

## What changed

Eight interview cases add 64 lessons with IDs 817–880. Each lesson has three informational screens, two explanatory pages with optional interaction and two hands-on tasks. All 64 lessons include a real editable Python example. Eight studios add clarifying questions, 18 request walkthroughs, reversible incident simulations, capacity drills, longer Python programs and space to rehearse a follow-up. Learners can complete a lesson without running code or typing an interview response.

## Files and behavior

- `src/design/course.ts` binds stable lesson IDs to the eight unit files in `src/design/pages/`. The page builder combines the cases, scenario openings, glossary terms, worked estimates and follow-up defenses. `questions.ts` builds matching, ranking, fault-finding and calculation activities.
- `model.ts` supplies the calculation, Python example and boundary check. `Art.tsx` and `design.css` draw the unit emblems, illustrated stages and capacity charts. `public/design.webp` contains the original course artwork.
- `cases.ts` and `briefs.ts` hold studio constraints. `routes.ts` describes the records shown by `Trace.tsx`. `experiments.ts` replays each incident from the chosen events. `Studio.tsx` presents the drills, editable examples from `programs.ts` and rehearsal notes.
- The catalog, lesson and lab routes, reader, practice flow and shared visual controls recognize the new course. `src/Python.tsx` can run a supplied snippet inside the existing local sandbox. Existing lesson IDs and the progress file format stay intact.
- `tests/design.test.mjs`, `tests/design-events.mjs` and `tests/design-browser.mjs` cover curriculum balance, boundaries, request paths, replay, Python and learner flows. The course-boundary and sync tests include Part 8.

## Verification

Run `npm test`, `npm run build` and `npm run preview`. In a second terminal run `npm run test:design` and `npm run test:sync`. The production preview passed all nine browser suites and 67 automated tests. The sync suite carries a partial Part 8 answer across profiles, finishes the challenge and imports the combined backup. It uses simulated Google services.
