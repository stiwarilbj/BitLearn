# Vector Databases

Part 32 adds [Vector Databases](https://stiwarilbj.github.io/BitLearn/#vector-databases) with 25 lessons across five units. Lesson IDs 2519–2543 extend the catalog without changing any earlier progress IDs. The 175 pages include 75 illustrated explanations, 50 guided interactions and 50 hands-on pages. Each lesson includes an editable Python example, two worked cases, a map of outcomes and a reference sheet. No question or score blocks progress.

## Try the course

1. [Index a manual](https://stiwarilbj.github.io/BitLearn/#lesson/2519). Compare the context retained and the number of embeddings stored as the passage overlap increases.
2. [Find a missing neighbor](https://stiwarilbj.github.io/BitLearn/#labs/sim-vecStudio). Change the number of lists searched, compare the result to an exact scan and follow a two-layer graph search.
3. [Investigate compression](https://stiwarilbj.github.io/BitLearn/#lesson/2530). Round coordinates, budget product codes and rescore a shortlist against the original vectors.
4. [Combine retrieval methods](https://stiwarilbj.github.io/BitLearn/#lesson/2537). Inspect the contributions from two rankings, move the language filter and group passages by source.
5. [Restore a snapshot](https://stiwarilbj.github.io/BitLearn/#lesson/2542). Replay writes and deletions before switching to a new embedding model.

The [five interviews](https://stiwarilbj.github.io/BitLearn/#labs/vectors-0) cover manual ingestion, a regional latency spike, an image index with limited RAM, multilingual help search and a live encoder migration. Each has a 45-minute practice plan, worked calculations and two new constraints. All data and calculations run locally on small examples.

## Implementation and checks

The course lives in `src/vectors` with its cover in `public/vectors.svg`. The course and Recommendation Systems share `scripts/sample_lessons.py` and `src/sims/samples.ts`. The examples used by Recommendation Systems regenerate unchanged. The shared map uses the original examples and the editor runs learner changes independently.

The production build and all 1,399 automated tests passed. Tests compare the Python results against all 2,025 sampled inputs, verify examples within the slider ranges and check the interview calculators, graph traversal, ranking, filtering and replay behavior. Browser checks covered the 25 lessons, all simulator goals, all five interviews, custom Python edits, offline reloads, practice, bookmarks and the concept map. Regression checks included all 55 Recommendation Systems lessons and a simulated Google sign-in and Drive merge across the 32 courses.
