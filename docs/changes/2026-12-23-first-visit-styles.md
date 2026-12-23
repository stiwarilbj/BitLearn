# Oversized icons on the first visit

**Date:** 2026-12-23

## What was wrong

If Labs was the first page you opened, its icons filled the whole screen. Titles on four course pages also wrapped onto a second line, and the link to the mock interview room lost its style.

The lesson player has loaded on demand since December 22, and a few styles that other pages need went with it. Once you’d opened a lesson, everything looked right, which is why the tests didn’t notice.

## What changed

Those styles moved from `src/llm/language.css` and `src/dsa/board.css` to `src/style.css`, which always loads.

## Checked

- 30 list pages look the same before and after a lesson has been opened, at 1280 and 390 pixels wide.
- 46 labs, lessons and lists kept exactly the same layout as before the move.
- `npm run test:browser` now opens Labs as the first page and measures the icons.
