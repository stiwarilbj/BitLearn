# Neural Networks · Part 29

[Start the course](https://stiwarilbj.github.io/BitLearn/#neural-networks) · [Train a network](https://stiwarilbj.github.io/BitLearn/#labs/sim-nnSurface) · [Open the interviews](https://stiwarilbj.github.io/BitLearn/#labs/neural-0)

## What changed

The new course uses IDs 2265–2386 and preserves the IDs and saved work of earlier courses. Its 15 units run from a single weighted input through nonlinear layers, tensors, losses, gradient checks, optimization, vision, sequence memory, generation, evaluation and deployment. Each unit has a separate 45-minute interview. Try the data split in the wildlife camera case or diagnose a captioner that can read its future inputs.

Of 854 pages, 366 pair an explanation with a graphic, 244 combine a guided change and a plot, and 244 offer an editor or a lab. Each lesson ends with a reminder and a practical pitfall. Explorations are optional. The course has no scored questions.

## How it works

- `src/neural/lessons.txt` and `scripts/neural-lessons.py` supply 122 short programs and reproducible sample grids. The source, explanations and numerical examples ship with the site. Edits run in the existing local Python worker.
- `pages.ts`, `pictures.ts`, `Plot.tsx`, `probes.ts` and `investigations.ts` in `src/neural` provide diagrams, paired plots and two different experiments per lesson. The map offers an unchanged reference even after the learner edits the Python.
- `Bench.tsx`, `Classifier.tsx`, `network.ts` and `Specialists.tsx` in the same directory provide the response maps, trainable classifier, image filter and attention controls. The classifier computes full-batch gradients locally.
- `briefs.ts`, `cases.ts` and `Studio.tsx` connect the interview room to the same experiments. Each case has a worked example, changes to the problem and a link to its underlying lesson.
- The course catalog, lesson player, labs, practice queue, concept map, progress and offline cache use the existing site infrastructure. No new external service or account is required.

## Verification

Run `npm test` and `npm run build`, serve the production build with `npm run preview` and run `npm run test:neural -- http://127.0.0.1:4173/` against that preview. Substitute the actual port if it changes. The neural tests compare all 9,882 grid samples with the browser Python runtime, check gradients against centered differences, train XOR, walk the lessons offline and exercise the interview cases. The browser test replaces an entire example with a sum of squares, verifies the output and restores the starter. Run `npm run test:sync -- http://127.0.0.1:4173/` to check merging and offline backup in isolated profiles with simulated Google responses.
