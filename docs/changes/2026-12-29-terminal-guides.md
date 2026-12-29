# Terminal Commands · Everyday Commands in Depth

[Open the course](https://stiwarilbj.github.io/BitLearn/#terminal-commands) · [Start Unit 3](https://stiwarilbj.github.io/BitLearn/#lesson/2257) · [Practice the backup interview](https://stiwarilbj.github.io/BitLearn/#labs/terminal-3)

## A reference to keep open

The [master chart](https://stiwarilbj.github.io/BitLearn/terminal-guides/BitLearn-chart.pdf) lists 144 commands, options and symbols on two pages. Start with the [12 essentials](https://stiwarilbj.github.io/BitLearn/terminal-guides/BitLearn-first.pdf). The [full set](https://stiwarilbj.github.io/BitLearn/terminal-guides/BitLearn-complete.pdf) includes the chart, that starter sheet and 14 topic guides. Each guide pairs a short example with an explanation and a memory aid. Select a heading in the two-page chart to open its guide online. In the full set, headings link directly to pages inside the file and each guide links back to its chart.

Search by command or task on the course page, or open **Quick guide** from a lesson to see the matching sheet. Close it to keep working on the same page. The examples assume Linux and Bash. The chart includes all 73 entries in the practice manual and extra tools you may need to install separately. Check the local manual for macOS options.

## What to try

In the new unit, inspect the arguments Bash passes to a program, replace the target of two kinds of link and search folders with spaces in their names. Count matching lines and individual log events. Build a numeric ranking, total sales with `awk` and compare redirection orders. Finish by restoring a backup into a separate directory and finding a missing order.

The eight lessons have 24 illustrated explanations, 16 mixed pages and 16 editable shell experiments. Terminal Commands now has 24 lessons on 168 pages, with 37 editable programs, 27 simulator pages and four interviews. Existing IDs 1193–1208 stay in place. The new lessons use 2257–2264.

## Maintenance and checks

- The unit lives in `src/terminal/course.ts`, `src/terminal/pages/deep.ts` and `src/terminal/hands/deep.ts`. The practice shell now handles `grep -x` for whole lines.
- `src/terminal/Guides.tsx` and `scripts/terminal-guides.py` share `src/terminal/reference.ts`. After editing the entries, run `python3 scripts/terminal-guides.py` with ReportLab 4 and a Node version that supports `--experimental-strip-types`. Include the regenerated PDFs from `public/terminal-guides`. The site caches them on first load.
- Run `npm test` and `npm run build`. With the preview server running, use `npm run test:terminal` for the chart, lesson guides, offline lessons, keyboard controls and interviews. Use `npm run test:sync` for the simulated Drive merge.
- For this release, all 16 starting scripts and 16 suggested edits were checked against local Bash in temporary directories. The output comparison allowed for leading spaces on counts and differences in archive listing order. Offline download checks compared all 17 files with the build.
