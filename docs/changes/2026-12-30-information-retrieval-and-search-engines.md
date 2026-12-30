# Part 33 · Information Retrieval and Search Engines

[Open Information Retrieval and Search Engines](https://stiwarilbj.github.io/BitLearn/#information-retrieval-and-search-engines) · [Concept map](https://stiwarilbj.github.io/BitLearn/#map/information-retrieval-and-search-engines) · [Search lab](https://stiwarilbj.github.io/BitLearn/#labs/sim-irStudio)

A reader can now follow an archive query from a crawler’s queue to the last shard reply. The course has 22 lessons in five units with 154 pages. Of those, 66 explain an idea with a graphic, 44 mix explanation and controls, and 44 center on an experiment. Each lesson contains a runnable Python example, a separate two-input response map, a comparison and a short reference. There are no quizzes.

| Lesson IDs | Start a unit | Interview |
| --- | --- | --- |
| 2544–2547 | [What belongs in the collection?](https://stiwarilbj.github.io/BitLearn/#lesson/2544) | [An alert before the eclipse](https://stiwarilbj.github.io/BitLearn/#labs/retrieval-0) |
| 2548–2552 | [Inside an inverted index](https://stiwarilbj.github.io/BitLearn/#lesson/2548) | [A quotation lost in the archive](https://stiwarilbj.github.io/BitLearn/#labs/retrieval-1) |
| 2553–2557 | [Why this page ranked first](https://stiwarilbj.github.io/BitLearn/#lesson/2553) | [The manual that never wins](https://stiwarilbj.github.io/BitLearn/#labs/retrieval-2) |
| 2558–2561 | [Measuring search quality](https://stiwarilbj.github.io/BitLearn/#lesson/2558) | [Clicks up, answers down](https://stiwarilbj.github.io/BitLearn/#labs/retrieval-3) |
| 2562–2565 | [Serving a live search engine](https://stiwarilbj.github.io/BitLearn/#lesson/2562) | [The deadline after a split](https://stiwarilbj.github.io/BitLearn/#labs/retrieval-4) |

The search lab works with editable local text. Inspect positions, step through the intersection, repair a spelling or compare the default BM25 ranking with a tuned one. Three other views let you rewire a graph, judge results and replay a cache trace. Each 45-minute interview adds a calculator and two changes of constraint.

## Implementation

The course lives in **src/retrieval**. The source for its diagrams, editor examples and teaching sequence is described in the lesson guide. Vector Databases and this course share the sample page builder and drawing helpers. The new IDs follow the existing 2,543 lessons. Progress and bookmarks keep their original keys.

## Verification

The production build and automated tests passed. The Python runtime reproduced all 1,782 precomputed values to display precision. The browser checks covered all 22 simulator goals, edited code, every lesson, five interviews, practice, bookmarks and the concept map. A separate WebKit run used the cached site with the preview server stopped. The Vector Databases browser suite and the simulated Google sign-in and Drive sync test across all 33 courses passed.

## Publishing from a second runner pool

Pushes to main keep the default Ubuntu runner. If that queue is delayed, a manual run of **Publish BitLearn** can use the standard Ubuntu ARM runner for both jobs. Select **use_arm** when starting the run. The build, tests and Pages permissions are identical.
