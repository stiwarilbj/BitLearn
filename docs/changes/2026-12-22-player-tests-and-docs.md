# Player, saved progress, tests and docs

**2026-12-22** · The work underneath the new lessons

## Lesson player

- A lesson can now be a series of screens that mixes pages and questions, with a back arrow and one progress bar for all of them.
- Closing a lesson in the middle of an explanation brings you back to the same page later, also on another device through Google sync.
- Reviews in Practice go straight to the questions. “Reread the explanation” opens the text again.
- Half-finished answers to the new questions are saved too.

## Saved progress

Lesson IDs, completed lessons, bookmarks and the storage key are unchanged, and older backups still load. Two optional fields were added in `src/progress.ts`: `page` for your place in the text and `draft` for an unfinished answer.

## Size and offline use

The lesson player, explanation pages and new openers load as separate files. There are no new dependencies, and everything still works offline.

## Tests

- `tests/pages.test.mjs` is new. It checks the share of text, page length, definitions, answers, variety and American spelling.
- `tests/progress.test.mjs` also covers older backups and the two new fields.
- All eight browser suites follow the new lesson flow. They answer the new questions through `tests/solve.mjs`.
- Set `BITLEARN_CHROMIUM` to use a Chromium build in place of Chrome.

At the end of this work, all 61 unit tests and all eight browser suites passed in Chromium. Safari and physical phones were not tested.

## Documentation

- `docs/lesson-guide.md` holds the writing guidelines and explains how to build lessons.
- `CLAUDE.md` gives future coding sessions the project rules, including committing finished work and adding a file here for every change.
- `README.md` describes the new lessons and test options.
- The consolidated layout from `main` was kept: `README.md`, `PLANS.md` and `DESIGN-AND-REFERENCES.md`. The older files it replaced in `docs/` stay removed.
