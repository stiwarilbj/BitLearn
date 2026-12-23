# No more quizzes

**Date:** 2026-12-23 · **Try it:** [Learn a line from six leaves](https://stiwarilbj.github.io/BitLearn/#lesson/1)

## In short

- **Questions, answer checks and guesses are gone.** Each one is replaced by something you use: a short program to change and run, or the lesson’s own model without the grading.
- **Nothing is locked.** You can move on from any page. **Show me** and **Change it for me** set things up if you only want to look.
- **The page mix stays:** 40–50% text with a graphic, about 30% text with something to try, and 20–30% pages that are mostly hands-on.

## Where it stands

| Course                               | Programs | Models and simulators | Text | Mixed | Hands-on | Quizzes |
| ------------------------------------ | -------- | --------------------- | ---- | ----- | -------- | ------- |
| Machine Learning                     | 209      | 75                    | 41%  | 31%   | 28%      | gone    |
| Distributed Systems                  | 232      | 57                    | 41%  | 30%   | 29%      | gone    |
| DSA to Pass Interviews               | 262      | 45                    | 42%  | 31%   | 28%      | gone    |
| Large Language Models                | 233      | 121                   | 43%  | 30%   | 27%      | gone    |
| Operating Systems                    | 329      | 130                   | 43%  | 28%   | 30%      | gone    |
| Computer Architecture                | 330      | 180                   | 41%  | 28%   | 30%      | gone    |
| CS Concepts for Technical Interviews | 273      | 99                    | 42%  | 28%   | 30%      | gone    |
| System Design Interviews             | 128      | 72                    | 43%  | 29%   | 29%      | gone    |
| AI Agents and Agentic Systems        | 32       | 32                    | 43%  | 29%   | 29%      | next    |
| Databases & Management               | 80       | 10                    | 43%  | 29%   | 29%      | next    |

## How it works

- `src/Player.tsx` shows a lesson as a row of pages. Two of them are hands-on pages, marked with `hands` in the data.
- The hands-on pages of a course are in `src/<course>/hands/`, one file per unit. They have a sentence or two above the program and one below it.
- `src/read/Lab.tsx` shows the lesson’s own model with something to aim for. Nothing is graded.
- Programs can draw a grid of colored cells with `grid(rows, title)`, next to `chart(data, title)`.
- Python programs can use more of the standard library: `bisect`, `Counter`, `deque`, `heapq`, `itertools`, `lru_cache`, `statistics` and others. They’re in `src/run/glue.js`.
- `static` variables in C programs now keep their value between calls. Before, they started over every time.
- **Change it for me** comes back after you press **Reset**. It used to disappear for good once the change had worked.
- An empty field in a table can be written as `null` or `NULL`. Lowercase `null` used to be stored as a word, so the query in lesson 150 found nothing. Empty tables are shown with their columns.
- On a large screen, the code editor is wider than the text around it, so lines don’t wrap.
- Lesson IDs, the storage key and saved progress are the same. A lesson counts as finished after its second hands-on page.
