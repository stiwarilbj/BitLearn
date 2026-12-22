# BitLearn

A static React and TypeScript site with interactive computer science courses. Read [README.md](README.md) for how to run and test it.

- Read [docs/lesson-guide.md](docs/lesson-guide.md) before writing or changing any lesson text or question. It holds the owner’s writing guidelines, the 70% share of explanation pages, the interactive parts inside them, and the rule that each interaction must prove something the text says.
- Always look for new, creative ways to make a lesson interactive. Don’t fall back on the same format.
- Never change lesson IDs, existing `demo` answers or the storage key. Saved progress depends on them.
- Lesson data must load in Node: import with `.ts` extensions, and keep JSX and icons out of it.
- Code style: no semicolons, single quotes, lines up to 105 characters.
- The live site publishes from `main`.
- Commit your work every time you finish a change, including changes to a pull request. Before you end a turn, run `git status` and commit anything of yours that is left. Never commit secrets or build output.
- For every change, add a file to `docs/changes/` in the same commit and list it in [docs/changes/README.md](docs/changes/README.md). Update [docs/Progress.md](docs/Progress.md) too.
- When the owner’s computer is connected, copy `Progress.md` and `changes/` to the “BitLearn Documentation” folder in its Downloads. If it isn’t connected, say that the local copy still needs updating.
