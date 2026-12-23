# BitLearn

A static React and TypeScript site with interactive computer science courses. Read [README.md](README.md) for how to run and test it.

- Read [docs/lesson-guide.md](docs/lesson-guide.md) before writing or changing any lesson text or question. It holds the owner’s writing guidelines, the mix of pages (40–50% text with graphics, about 30% text with something to try, 20–30% hands-on), and the rule that each interaction must prove something the text says.
- Always look for new, creative ways to make a lesson interactive. Don’t fall back on the same format. If an idea can be shown with a short program, give the reader one to change and run (`src/run/`).
- No quizzes. Don’t add questions, choices, answer checks, scores or guesses. Every hands-on page is a program to change and run, or a model to use (`src/<course>/hands/`).
- Never change lesson IDs, existing `demo` answers or the storage key. Saved progress depends on them.
- Lesson data must load in Node: import with `.ts` extensions, and keep JSX and icons out of it.
- Code style: no semicolons, single quotes, lines up to 105 characters.
- The live site publishes from `main`. The owner wants every finished change there without being asked: when the tests and browser suites pass, commit, push, merge into `main` and push that. Fetch `main` first and merge what’s new, because the owner also works on it from other sessions. Then check that the publish run succeeded, that the live site shows the change, and that no pull request is left open.
- Commit your work every time you finish a change, including changes to a pull request. Before you end a turn, run `git status` and commit anything of yours that is left. Never commit secrets or build output.
- For every change, add a file to `docs/changes/` in the same commit and list it in [docs/changes/README.md](docs/changes/README.md). Update [docs/Progress.md](docs/Progress.md) too.
- When the owner’s computer is connected, copy `Progress.md` and `changes/` to the “BitLearn Documentation” folder in its Downloads. If it isn’t connected, say that the local copy still needs updating.
