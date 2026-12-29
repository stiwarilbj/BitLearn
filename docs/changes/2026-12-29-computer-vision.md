# Computer Vision · Part 30

[Start the course](https://stiwarilbj.github.io/BitLearn/#computer-vision) · [Open the image lab](https://stiwarilbj.github.io/BitLearn/#labs/sim-cvStudio) · [Try the first interview](https://stiwarilbj.github.io/BitLearn/#labs/vision-0)

## What changed

The course adds 77 lessons in ten units, with stable IDs 2387–2463. Follow light through a camera, filter noisy pixels, match features across views, recover depth, track motion and evaluate a deployed detector. Each lesson includes a short Python experiment, a second investigation and a reminder of where the method can fail. Explorations are optional and there are no scored questions.

The 539 pages include 231 illustrated explanations, 154 guided comparisons and 154 hands-on pages. Ten separate 45-minute interviews add design constraints, an experiment and follow-up problems. In the parcel case, work out how short the shutter time must be to keep a moving barcode legible. Then consider what happens when the label material changes.

## How it works

- `src/vision/lessons.txt` and `scripts/vision-lessons.py` supply the examples. Each map samples the original Python over 81 input pairs. Learners can run their own edits in the browser and compare against the unchanged reference.
- `pages.ts`, `Frame.tsx`, `experiments.ts`, `investigations.ts` and `Bench.tsx` connect the pictures, plotted measurements and experiments in `src/vision`.
- The image lab processes a small preview locally. Compare the same scene before and after a kernel edit, move a stereo camera and inspect depth estimates, or drag boxes to test how overlap and confidence change which detections survive. `filter.ts` and `geometry.ts` contain the calculations.
- `briefs.ts` and `cases.ts` pair each interview with a lesson. Course navigation, the concept map, bookmarks, practice, saved progress and offline caching use the existing BitLearn infrastructure.

## Verification

- `npm test` passed all 1,381 tests and `npm run build` produced the offline site. The reference maps cover 6,237 input pairs across the course.
- `npm run test:vision -- http://127.0.0.1:4186/` exercised all lessons and interviews on the production preview, including offline navigation, edited Python, photo input, filters, depth and box controls.
- `npm run test:sync -- http://127.0.0.1:4186/` checked progress merging across 30 courses and recovery of the last lesson on another browser profile with simulated Google sign-in and Drive responses.
