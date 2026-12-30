# Recommendation Systems · Part 31

[Start the course](https://stiwarilbj.github.io/BitLearn/#recommendation-systems) · [Open the shelf lab](https://stiwarilbj.github.io/BitLearn/#labs/sim-recStudio) · [Interview guide](https://stiwarilbj.github.io/BitLearn/#labs/picks-0) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/recommendation-systems)

## What changed

Recommendation Systems adds 55 lessons in eight units, IDs 2464–2518. Readers follow a fictional book service from impression logging and cold starts through similarity, collaborative filtering, matrix factorization, retrieval, ranking and evaluation. They finish by testing exploration policies, sizing a ranking service and estimating the cost of a fallback.

The 385 pages include 165 illustrated explanations, 110 mixed pages with controls and 110 exploration pages. Each lesson has a pair of illustrated cases, an editable Python example, a two-input experiment and a reference card. Activities are optional. Eight separate 45-minute interviews include a calculator, a design walkthrough and two changes to the original problem. One case asks why a more powerful ranker fails when retrieval omits relevant books. Another asks whether an improvement in overall saves justifies a launch that hurts new readers.

## How the examples work

- `src/picks/lessons.txt` and `scripts/picks-lessons.py` produce the outline and 55 sets of 81 reference points. Each comparison uses two actual points from its lesson. The Python editor executes changes locally, so readers can explore outside the sampled range.
- `src/picks/pages.ts`, `experiments.ts` and `Frame.tsx` connect explanations and illustrations. `src/sims/Surface.tsx` provides the two-input map, pin and comparison curve for this course and Computer Vision.
- `src/picks/models.ts` and `Bench.tsx` implement the book shelf, editable neighbor matrix, two-factor model and exploration replay. Fictional ratings and simulated visits keep the experiments reproducible and available offline.
- `src/picks/briefs.ts`, `cases.ts` and `Studio.tsx` connect each interview to its source lesson. The catalog, practice list, bookmarks and progress storage use the existing BitLearn navigation and save format.

## Verification

- `npm test` passed 1,389 tests. The Python editor matched the reference values for 4,455 sampled pairs within rounding tolerance. `npm run build` produced the offline site.
- `npm run test:picks -- http://127.0.0.1:4187/` exercised all 55 lessons and eight interviews on the preview, including a custom Python edit, profile changes, hidden ratings and policy replay. `BASE_URL=http://127.0.0.1:4187/ npm run test:sims -- 2464 2518` reached all 55 simulator goals.
- `npm run test:vision -- http://127.0.0.1:4187/` checked all 77 Computer Vision lessons and ten interviews after extracting the shared map.
- `npm run test:sync -- http://127.0.0.1:4187/` checked merging, manual saves and offline backup across 31 courses with simulated Google Identity and Drive responses.
