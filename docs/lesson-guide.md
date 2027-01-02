# Writing lessons

BitLearn explains an idea and then lets the reader see that it’s true, with a program to change or a model to use. **There are no quizzes.** Picking the right answer teaches nothing, so nothing is asked, checked, scored or locked. Use this guide for new courses and when you add explanations to an existing one.

## Voice

These are the project’s writing guidelines. They apply to every page, task and comment in the code.

> Write in simple, natural, casual-professional English that is easy to read and feels genuinely human. Keep the writing concise, but not flat or robotic, and make sure each sentence has a clear purpose. Vary sentence length, structure, rhythm, and openings so the writing does not sound monotone, repetitive, templated, or AI-generated. Use creative phrasing and interesting transitions when they make the writing more engaging, but avoid forced jokes, dramatic language, gimmicks, or anything that sounds overly polished in an unnatural way.

In practice:

- Start with something the reader already knows, such as a coat check, a foggy hill or a restaurant table. Then name the idea.
- Explain a term the first time it appears, and add it to the `terms.ts` of your course so it can be tapped later.
- Go one step deeper than feels necessary. Say why it works, where it breaks and what people get wrong.
- Use American spelling.
- Read the page aloud. If two neighboring pages open the same way, change one.

## Shape of a lesson

| Page | Job |
| --- | --- |
| Before | A concrete situation and the main idea |
| Before | How it works, often with something to touch |
| **Hands-on** | Run it: a short program, or the lesson’s own model |
| Between | Why it happened, a little deeper |
| Between | Another side of it: a real case, a cost, a common mistake |
| **Hands-on** | The same idea under different conditions |
| After | What to keep, its limits, or a link to the next lesson |

- **Every course keeps this mix**, counted over all its pages. The tests check it.

  | Share | Kind of page | What’s on it |
  | --- | --- | --- |
  | 40–50% | Text with a graphic | An explanation and a picture that shows what the words say |
  | About 30% | Mixed | An explanation with something to run, build or change between the paragraphs |
  | 20–30% | Hands-on | A sentence or two, then a program or a model. The reader does the work |

- Every lesson has exactly two hands-on pages. They’re in `src/<course>/hands/`, and the other pages are in `src/<course>/pages/`.
- A page has a title and 25 to 130 words, usually in two or three short paragraphs. About 60 words is typical.
- Most lessons have five pages, some have four. Leave one out when it has nothing to add.
- The two hands-on pages of a lesson show different things. Neither repeats an example from the pages next to it.

## Something to touch

About four in ten explanation pages hold an interactive part. It sits between two paragraphs: the first one sets it up, and the next one says what it means. It is always optional, nothing is saved, and Continue is never locked. Builders are in `src/read/model.ts`.

| Part | Use it to | Write |
| --- | --- | --- |
| `dial` | Change a number and see the consequence | `dial('Servers', '3\|*5\|7', (n) => 'With {} servers, a majority is **…**')` |
| `choose` | Compare two to five cases in one sentence | `choose('TCP\|UDP', ['With {}, …', 'With {}, …'])` |
| `walk` | Follow a process, one sentence per step | `walk('Trap=…\|Load=…\|Retry=…')` |
| `parts` | Name the pieces of a row, stack or grid | `parts('stack', 'Cache=…\|Memory=…')` |
| `flip` | Compare before and after, with a picture each | `flip('Before=…', 'After=…', show, show)` |
| `race` | Feel a difference in time or size | `race('Memory:100\|Disk:9000', 'ns', '…')` |
| `python`, `js`, `sql`, `html`, `c`, `shell`, `docker`, `yaml` | Change a short program and run it | see [Programs to run](#programs-to-run) |
| `sim` | Build, run or break the real thing | `sim('net', { data: 'circle', layers: [1] }, 'Get 98% right.', 'accuracy>=98')` |

- Neighboring pages in a lesson never use the same part, and a unit uses at least five kinds.
- No page has text and nothing else. If there is nothing to touch, use an [illustration](#illustrations) or a picture: `lines`, `lanes`, `code`, `waffle`, `branch`, `ruler`, `strip`, `venn`, `cloud`, `board`, `table`, a figure from the course, or `own` for the lesson’s own diagram.
- The example numbers have to be right at every setting. If they are made up, say so on the page.

**Database lessons** pair one editable SQLite example with every concept. Introduce a specific change above the query, such as moving a filter from ON to WHERE. Keep the starter short. Include a final SELECT after a write so the effect is visible. Use the six seeded tables or create temporary data in the same script. Keep concurrent sessions, remote replicas and hardware costs in the visual models. Each model should name its assumptions and accept any setting that reaches its goal. Run the database browser suite after editing a card.

### Programs to run

A program is worth adding when one small change makes the idea visible. The reader sees working code, changes a line and gets the real output. Nothing is prepared: Python runs in MicroPython, SQL in SQLite, JavaScript and HTML in the browser’s own engine, C and the shell in small versions from `src/run/`, Minnow in its own compiler in `src/run/minnow/`, Python with threads on a machine in `src/run/threads/` that can stop after every step, CUDA C on a practice GPU in `src/run/gpu/`, and workflow files for GitHub Actions in a practice pipeline in `src/run/flow/`.

```ts
python(
  `visitors = 900
servers = 2  # try 4

# Each server takes an equal share.
print("per server:", visitors // servers)`,
  "Set `servers` to `4`. How many visitors does each one get?",
  "servers = 2 ~> servers = 4",
  "per server: 225",
);
```

The arguments are the program, the task, one way to do it (`old ~> new`, one per line) and what the output has to contain afterward. Between slashes, that last one is a pattern. For SQL and the shell, a fifth argument holds the tables or files. For C, it holds code that comes first.

- **Keep it to a snippet.** 5 to 15 lines is typical, 22 is the limit, and no line is longer than 66 characters. If more code is needed, put it in the fifth argument. It runs first and stays folded.
- **Names say what they are.** `servers`, `price` and `retry_after` need no comment. `n`, `tmp` and `arr2` do.
- **Point at the line to change** with a comment that starts with “try” or “change”. That line is highlighted.
- **One or two comments** explain why, not what the syntax does. The text above says what the program shows and why it matters.
- **The task is a small change with a visible result.** The goal can’t be met by the unchanged program, and the output has to differ.
- Pick the language people use for the topic: SQL for joins, C for pointers, shell for processes, JavaScript for the event loop. Otherwise use Python.
- Random programs need a goal that holds for every seed.
- **The internet in a program is invented.** `online(servers, code, …)` in `src/net/web.ts` gives JavaScript a `fetch`, and each server is a small function: `server('tea.example', 40, (ask) => 'Hello')`. The clock jumps to whatever is due next, so `now()` is exact and two requests that start together end together. For the shell, lines such as `@name shop.example A 203.0.113.10 300` and `@web https://shop.example/ 200 Lamps` describe what `dig`, `ping`, `traceroute`, `whois` and `curl` find. All kinds are listed in `src/run/net.ts`. Addresses always come from the ranges reserved for examples.
- **`docker` is a Dockerfile, and `yaml` a manifest or a Compose file.** Both run in the practice harbor in `src/run/harbor/`. The last argument sets the scene, one line each: `@docker` or `@kube workers=3` starts the machines, `server.js=…` writes a file (a line break inside is `\\n` in a template), `@image bees/web:1 server.js` puts a finished image on the shelf, `@save web.yaml` names the edited file, and `> kubectl apply -f web.yaml` is a command that runs and shows its answer. The small programs in there use words such as `page`, `listen`, `sleep` and `connect`.
- **What the harbor says comes from the real tools.** If you add a command or a field, record what Docker or a real cluster answers, and put it into `tests/harbor.test.mjs`.
- **`minnow` shows its work.** Lines in the last argument say what to print: `@see words tree names draft versions better blocks needed machine pile cost` picks the desks to look at, `@passes fold drop` the improvements, `@registers 3` the number of cups, and `@quiet` leaves out what the program itself does. A change to the compiler has to survive the 300 random programs in `tests/minnow.test.mjs`.
- **`threads` is Python with threads, and it can try every order.** It knows `threading`, `queue`, `asyncio`, `concurrent.futures`, `random` and `time`. Lines in the last argument say what to do: `@orders` plays every possible order, `@good Sold: 2` names a result that’s right so that all others turn red (there can be several, `\n` stands for a new line, and `/…/` is a pattern), `@runs 1000` rolls dice again and again, `@switch 0.01` sets how often somebody cuts in, `@switches 1` allows only that many interruptions, `@seed 7` repeats the same run, `@lanes` shows who did what, `@races` reports uses that nothing puts in order, `@whole Atomic` makes the functions of a class one single move, `@jumpy` wakes sleepers for no reason, `@pads` (or `@pads loose`) sends what’s written through a notepad that only `fence()` or a lock empties, and `@quiet` leaves out the output of a single run. Everything else in there is Python that runs first.
- **Use `cluster(code, task, fix, want, before)` for Python on simulated servers.** Show a small `Node` class and the choice the reader can change. Define `scene()` in `before` to call `machines` and schedule messages or faults after the class exists. Use `watch("pending disk.saved")` to compare memory and durable storage. An optional `end()` can return the result.
- **Make timing meaningful.** `delay(10, 14, "Waiter")` affects links involving the waiter. `delay(6, 9, "Ana>Ben")` affects a single direction. Use `runs` for repeated trials or `every_order` for a bounded search. The diagram shows the first 70 events. Keep the example short and check both versions with `npm run test:cluster -- 1 7 8`. A successful sample only establishes what happened in those runs.
- **Keep a program with `@orders` tiny.** Two threads with a few shared steps are enough. More than 15,000 situations are cut off, and the reader is told so. A program that starts broken on purpose goes into the list `broken` in `tests/run.test.mjs`.
- **What the practice Python prints comes from the real one.** If you add something, put a program with one possible output into `tests/threads.json`.
- **`gpu` is CUDA C on a practice GPU.** It knows kernels, blocks and warps, shared memory, barriers, atomics, shuffles, streams, events and four cards. `look(wall, wide, high, 'title')` draws an array as a wall of stones, and `on_gpu(n)` makes one. Both are in `src/gpu/made.ts`. Lines in the last argument say what else to show: `@meter lanes lines time` is a table of all kernels, `@lanes 0` follows warp 0 line by line, `@trays stones` draws the lines of memory that it fetched, `@races` reports places that two threads use at once, and `@timeline` shows what the CPU, the copies and the kernels did when. `@shuffle 3` runs the blocks in a random order, `@warp 64` changes the width of a crew, and `@cores 2` and `@slots 4` make the GPU smaller. Everything else in there is C that comes first.
- **Its results come from a real compiler.** If you add something, put a program into `tests/gpu-real.json` with what g++ makes of it. Its times come from the few rules in `src/run/gpu/time.ts`, so compare two kernels and don’t quote a time as if a real card had measured it.
- **`flow` is a workflow file on a practice pipeline.** The last argument sets the scene, one line each: files as `name=text\nmore`, then what happens: `@push main`, `@on prices by=Emre say=New prices` with the files of that commit below it, `@pull prices`, `@merge prices`, `@tag v2`, `@cron`, `@start`, and `+20s` for how much later. `@secret KEY=…`, `@var`, `@environment production reviewers=Wim`, `@approve`, `@require test`, `@runners 2` and `@trust` are the settings of the repository. `@tag v1 before` is a tag from long ago that starts nothing. `@docker` and `@kube` add the practice containers and a cluster, `$` lines run there first, and `>` lines at the end. `@open deploy` says which job’s log is open at the start. Pieces that many programs share are in `src/cicd/made.ts`.
- **`shell` with `@laptop` is Jonna’s laptop**, with git, Python and pytest. The setup is the same as above, and `@laptop cloud` means that somebody has signed in.
- **`shell` with `@git` or `@people tilda kofi` is the band’s Git.** The first is one folder on Tilda’s laptop. The second is a small GitHub with a folder for each person, and the program starts one level above them, so begin with `cd ~/tilda`. The setup tells how the history came about: `@commit [by=June] words` with the files of that commit below it, `@branch`, `@switch`, `@merge`, `@tag`, `@at kofi`, `@push`, `@fetch`, and `@run` for any other command. Files are written as `name=text\nmore`, `name+=one more line`, `name~old~new` or `-name`. `@desk` and `@staged` leave a change uncommitted, `@file concert.wav 640M` is only as heavy as it says, `@rule main pull reviews=1` protects a branch, `@outside june` may read but not push, and with `@plan`, the program is the to-do list of a rebase. The picture of the history draws itself. `src/run/flow/band.ts` explains it all at the top, and shared songs are in `src/git/made.ts`.
- **What the pipeline says comes from the real tools.** If you add something, record what GitHub’s packages, pytest or git answer in `tests/flow-real.json`, or in `tests/git-real.json` for longer stories with Git. Its times are made up, so compare two plans and don’t quote a time.
- **`shapes` is Python that draws what it keeps in memory.** After `show(x)`, the editor draws a list, a dictionary, a chain or a tree the way it really is. An object is a node if it has `next`, `left`, `right` or `kids`, and its text comes from `name`, `key`, `value` and a few others. Names point at something: `show(head, slow=node)` at a piece, and `show(shelf, left=2)` at a place. A text behind it is the caption. There’s also `show_heap` for a list as a tree, `show_grid`, `show_bits`, `show_levels` for express lanes, and `show_map` for a graph. `Shelf(...)` is a list that counts looks and moves, and after `watch(shelf)`, every move is a picture. It’s all in `src/run/shapes/shapes.py`, in plain Python, and a test compares its pictures with CPython. Look at the output of a new program yourself, before and after the change.
- **`steps` is Python that replays itself.** Every line counts as one step, and after Run, the reader walks through the program: the next line, the names and what they stand for, how often each line ran, and the tree of calls if a function calls itself. There are four helpers. `deck(n)` is a mixed deck with the cards 1 to n, always the same one. `steps(function, cards)` gives the number of steps. `race({'one': first, 'two': second}, sizes=(10, 20, 40))` draws a curve for each function. `lay(cards, 'a caption', hot=[i], done=range(i), low=low)` puts cards on the table, with names below the places. Everything from `shapes` works, too. A goal can ask for `line 6 ran 8×` or `36 steps`. After 400,000 steps, the program is stopped, and the reader is told why.
- **`hall` is Python with a listener.** `send("Ana", "Ben", note)` goes through a hallway, and the editor shows what the listener makes of it: what it reads, which keys it has collected, and what it still doesn’t know. `heard=False` takes a way that nobody hears. `say("Ben", "+ It fits.")` lets somebody speak, in green with a plus and in red with a minus. To lock and prove things, there are `new_key()`, `lock` and `unlock`, `scramble` and `unscramble` (without a seal, so that changes go unnoticed), `xor`, `seal`, `same`, `fingerprint`, `stretch`, `pair` and `agree`, `signing_pair`, `sign` and `signed_by`. In the hidden setup, `listener.hand = function` changes what goes by, and a function called `then()` runs after the reader’s program. A goal can ask for `The listener knows: nothing`.
- The shell knows about 70 commands, listed in `manual` in `src/run/shell.ts`. If you add one or change how one works, record what real bash prints in `tests/bash.json`.
- MicroPython lacks a few things, such as `{**a}`, `str.ljust` and `statistics`. `npm test` runs every program and tells you.

### Illustrations

Use a picture where an interactive part would only hide text.

| Illustration | Use it for | Write |
| --- | --- | --- |
| `tiles` | A few facts or parts, each with an icon | `tiles('Cache=…\|Memory=…')` |
| `compare` | Two sides next to each other | `compare('Before=…', 'After=…', show, show)` |
| `story` | Steps in order. With a picture per step it becomes a comic | `story('Ask=…\|Wait=…', (i) => show)` |
| `lengths` | Numbers in their true proportion | `lengths('Memory:100\|Disk:9000', 'ns', '…')` |
| `labels` | The parts of a row, stack, grid or nest | `labels('stack', 'Cache=…\|Memory=…')` |
| `columns` | A few numbers over time or side by side | `columns('Week 1:10\|Week 4:25', '%', '…')` |
| `wire` | A whole system: boxes in a grid and numbered arrows with a list below | `wire('User:0:0\|Agent:1:0', '0>1 Asks', [1])` |
| `thread` | A conversation between a person, a model and its tools | `thread('user: …\|call: scan(42)\|result: …')` |
| `mock` | A drawn screen: headings, buttons, fields, pictures and colors, one row per line. Interview steps use it for sketches | `mock('A ticket machine', 'big Where to?\nbutton.main Airport')` |
| `term` | A drawn terminal. Lines with `$` are typed, `!` is an error, `#` a remark | `term('~', '$ cat notes.tx\n! cat: notes.tx: No such file or directory', [1])` |
| `folders` | A tree of files, one per line and indented by two spaces. Behind a name, `*` marks it, `-` crosses it out and `#` only adds a remark | `folders('trip/\n  cat.jpg * new\n  sea.jpg -')` |
| `belt` | A pipe: every command with the text it hands on | `belt('ls photos\n  cat.jpg\n  sea.jpg\nwc -l\n  2')` |
| `anatomy` | One command, taken apart | `anatomy('ls:the program\|-l:how\|photos:to what')` |
| `keys` | The nine permissions of a file or folder | `keys('rwxr-x---')` |
| `pulse` | A signal on a wire, as voltages. More noise shakes it | `pulse('0 1 1 0', 0.2)` |
| `header` | The fields of a packet, as wide as their bytes | `header('To:6!\|From:6!\|Type:2\|Contents:1500')` |
| `topo` | A plan of a network. `*` marks a cable, `~` puts it in reserve, `x` cuts it | `topo('laptop Ana:0:0\|router R1:1:0*', 'Ana-R1:5 ms')` |
| `ladder` | Messages that take time, so their arrows lean. `x` loses one | `ladder('Sender\|Receiver', '0>1:0:40:Packet 1\|1>0x:40:80:Receipt')` |
| `buffer` | Packets that wait. A dash is an empty place | `buffer('Router:AABA--:full in 2 s', 'A:Backup\|B:Voice')` |
| `atlas` | Cables on a map of the world. `!` at the end shows a broken one | `atlas('New York>London:56 ms\|Lagos>Lisbon:cut!')` |
| `letter` | Requests and answers as they’re sent. An empty line ends the headers | `letter('You ask', 'GET /tea HTTP/1.1\nHost: tea.example')` |
| `nest` | Envelopes in envelopes, from the outside in | `nest('Wi-Fi:to the router\|IP:to the machine\|TCP:to the program', 1)` |
| `cascade` | What loads when, in milliseconds, with marks below | `cascade('page:0:300\|script:300:900!', 'picture:1200')` |
| `bits` | An address as 32 bits, cut after the first few | `bits('192.168.1.23', 24, 'the street\|the house')` |
| `glimpse` | Letters that grow toward the edge, so all of them can be read at once | `glimpse('HKTNRESAZDUVLMGCOB')` |
| `react` | The parts of a reaction, in milliseconds | `react('See:100:eye\|Decide:70:mind\|Move:70:hand')` |
| `beats` | Tasks as keystrokes: K for a key, B for a click, P for pointing, H for changing hands, M for thinking | `beats('With the mouse:H P B\|With a shortcut:M K K')` |
| `slices` | Layers of protection with holes. The arrow goes through, or stops at a layer | `slices('Label\|Pharmacy\|Alarm', 1)` |
| `hills` | Two bell curves and a line between them, on a scale from 0 to 10 | `hills('Fine:3:1.1\|Trouble:7:1.1', 'low\|high', 5)` |
| `strokes` | Drawn gestures, with or without points along the line | `strokes('circle:A circle\|check:A check', 16)` |
| `trio` | Three things that only matter together | `trio('Private data\|Strangers\|A way out', 'Danger')` |
| `twig` | A tree, or two next to each other. Brackets hold a node and its children, `_` is a space, and `\(` a bracket that’s drawn | `twig('(+ 2 (* 3 4))::right\|(* (+ 2 3) 4)::wrong')` |
| `states` | Circles with arrows. `*` marks an end | `states('start:0:0\|digits:1:0*', 'start>digits digit\|digits>digits digit')` |
| `boxes` | Blocks of a program and the roads between them | `boxes('B0: x = 3; y = 4\|B1: show(x)', 'B0>B1 yes')` |
| `film` | The lamp over time. A minus means darkness | `film('slow:6 -2 6\|quick:1 -1 1')` |
| `stage` | The puppet theater. A star means the puppet is missing. The curtain closes from 0 to 1, and the last argument switches off the light | `stage('fox:Ivo:Boo!\|king:Mara:Help!', '', 0.3)` |
| `plane` | All orders of two threads as a map. Walls are places where both can’t be at once | `plane('Ivo:crown\|bow', 'Mara:crown\|bow', '1-2:1-2:both', 'RRUU')` |
| `knots` | Who has what, and who wants what. Things start with `#`, and `?` means wanting | `knots('Ivo\|#Sword\|Mara', 'Mara>Sword has\|Ivo>Sword? wants')` |
| `shifts` | Who works when. `?` is waiting, `!` is bad news, `*` is the bar to look at | `shifts('Ivo:0-3 Carve;3-5? waits\|Mara:0-2 Paint', 'h', '5 Done')` |
| `mosaic` | Walls of stones. Motifs are `fish`, `sun`, `bird`, `half`, `checks`, `disk`, `triangles` and `rows`, and `laid 40`, `from 50`, `blocks 8x4`, `hot 1`, `blur 2` or `turn` say what has happened to them | `mosaic('Now=sun 24x16; Later=sun 24x16', 'laid 30;')` |
| `crew` | Who works at which call. The word after `#` is the tone | `crew('Lift:all\|coral# Polish:0-7:the others wait')` |
| `trolley` | Lines of memory with 32 places each | `trolley('In a row:0-31\|Every other:0-31/2')` |
| `die` | A chip seen from above | `die('cpu\|gpu')` |
| `roof` | How fast a kernel can get, from billions of sums and GB per second | `roof(82600, 1008, 'Add two pictures:0.17:120!')` |
| `tables` | Tables of numbers with glowing rows, columns or tiles | `tables('A:4x4:row 1\|B:4x4:col 2\|C:4x4:cell 1 2', '×\|=')` |
| `ride` | Cabins on a cable, from 0 to 1 on their way. The word after the number is the color, and `!` means trouble | `ride('Valley:laptop\|Summit:guests', '0.3 coral New prices\|0.7 coral Emre!')` |
| `jobs` | A pipeline. `+` is done, `!` failed, `~` runs, `-` was skipped, `?` waits, and `<` names what it needs. At most four in a row | `jobs('lint+\|test!:3 min<lint\|deploy-<test')` |
| `trunk` | Branches that meet, with commits by number | `trunk('main:0,1,4+=Merge\|prices:1>2,3>4')` |
| `fleet` | Two or more groups of cabins with their versions | `fleet('Blue:v1 v1 v1:all guests\|Green:v2')` |
| `crate` | A sealed package with a note | `crate('app.tar', 'Built from=9f3c\|Signed by=nobody!')` |
| `past` | A history with sticky notes. `T`, `K`, `J` or `A` is who wrote it, `<` where it comes from, `~` a commit that nobody points to, `*` where HEAD is, and `#` a tag | `past('main:0T First,1K Louder,4T<3 Merge\|loud:2J<0 Slower,3J', 'main*@4\|loud@3')` |
| `trays` | Papers in several places. The same number means the same text | `trays('Desk:ferry.txt=2\|History:ferry.txt=1', 'git add:0>1')` |
| `sheets` | Pages of a song next to each other, with who wrote what | `sheets([['Tilda’s', ['  The last ferry', '+T leaves at nine']]])` |
| `request` | A pull request with its conversation | `request('12 Add an outro', 'outro > main', ['J+ Lovely.'], 'open')` |
| `vault` | What Git keeps: commits, folders and texts | `vault('c1 First songs>t1', 't1>b1 ferry.txt', 'b1 The last ferry…')` |
| `shape` | Shelves, chains, trees, lockers and maps, from the helpers in `src/structures/draw.ts`. `*` is being looked at, `+` is new, `!` is a problem, `~` is lost, and `_` is an empty place | `shape(row('hat key* _', '1:here'))`, `shape(chain('hat > key > glove', 'hat:first'))`, `shape(tree('(40 (20 10 30) 60)'))` |
| `cheat` | A card to come back to, with a short rule per line | `cheat('Before you ship', 'Scope: …\|Limits: …')` |

In a `table`, two exclamation marks at the end of a cell highlight it. A bar inside a text is written `¦`, because the usual one separates the parts.

Commands go into backticks, in the text and in labels. Whatever stands between backticks keeps its straight quotes and stars, so `rm "my notes.txt"` can be copied as it is.

`mock('card.dark', …)` draws a dark screen, and `mock('phone.blur', …)` shows what’s left of one when you squint.

Icons come from the words in the title. If one doesn’t fit, change the title or add a rule in `src/read/icons.ts`.

### Simulators

**Simulators come first.** If the idea can be run, use `sim`. A reader who adds three neurons and sees the border bend has understood something that no paragraph can show. There are 1,362 so far, listed in `src/sims/model.ts` and shown at `#labs/simulators`.

- Give each one a **task** with a result you can measure. `reach` holds the rule, such as `'accuracy>=98 neurons<=3'`, and the names it may use are in `numbers` in `model.ts`. All conditions have to be true at the same moment.
- The best tasks need the idea from the text. “Get the wait below 2 without a second worker” is better than “Move the slider to 5.”
- Repair tasks work well: a program with a wrong line, a circuit without its last gate, a query that counts twice.
- The task shouldn’t be done when the page opens, and the text around it has to stay true if the reader skips it.
- Show only the controls the task needs. The others wait under “More to try”.
- Record a solution in `tests/moves.mjs` under `'<lesson> <page title>'`. The steps are the labels a reader would press, for example `'More: Neurons*2 > Train'`. Four words help with simulators that need time or a hand: `wait 2` pauses, `glide` follows a tunnel, `trace` draws a shape, and `Label=value` sets a slider or a field.
- **Let readers test themselves.** Reaction times, typing speed or a code from memory are the most convincing numbers there are. Draw their result next to the one from research, and never call it good or bad.
- **`terminal` is a whole machine.** Pick one from `src/sims/machines.ts` or write a new one, and let `check` be a line of shell that succeeds when the task is done, such as `test -d trip`.
- If no simulator fits, build one from the parts in `src/sims/kit.tsx`. The model goes into a `.ts` file without any drawing, so that Node can test it.

## Hands-on pages

These have little text: a sentence or two above that says what the reader is looking at, and one below that says what it means. Everything in between is theirs.

```ts
hands(
  'Give the second server some work',
  'All 900 visitors arrive at one address. With a second server, each one gets half of them.',
  python(…),
  'That’s why a busy site adds servers before it buys a bigger one.',
)
```

| Use | When |
| --- | --- |
| A program in one of the twelve languages | One changed line makes the idea visible. This is the usual choice |
| `lab(goal, done)` | The lesson has a model of its own, and reaching the goal needs the idea |
| `sim(…)` | One of the simulators shows it better than either |

**Web pages are live.** `web(…)` in `src/ux/measure.ts` shows an HTML page that redraws while the reader types. Give it a short script that measures something, such as `contrastOf('.price')`, and let the task ask for that number.

Before you keep one, ask:

1. **Does it prove something the text says?** If the reader changes it and sees no difference that matters, it’s decoration.
2. **Can the reader play with it?** A good program stays interesting after its task is done. Other values should give other results.
3. **Is it clear what to change?** The task names the line or the control, and the names in the code explain themselves.
4. **Does it feel different from the last few?** Look for new ways to show things. Programs can draw with `chart(data, title)` and `grid(rows, title)`.

**Change it for me** and **Show me** do the task for readers who would rather watch. Nobody has to finish a task to move on.

Calculate every number that appears in the text. If a figure shows it, take it from the function that draws the figure.

## Interview cases

The agent course has twelve, in `src/agents/cases.ts`, and the courses on AI, UI/UX, the terminal, human–computer interaction, the internet, networking, scalability with security and reliability, web applications, cloud computing, Docker, cloud-native architecture, compilers, concurrency, GPUs, CI/CD, Git, data structures, algorithms, and security have their own `cases.ts`. Each one follows the 45 minutes of a real interview, and nobody gets tested on anything.

- **The brief is one or two sentences**, the way an interviewer would say it. It leaves something important out on purpose.
- **Questions change the design.** Leave out any whose answer wouldn’t move a box.
- **The math has sliders.** The numbers on the card come from a small function, so they’re right at every setting.
- **The design grows in three to five steps.** Each step adds the parts for one reason, and the reason stands next to the drawing.
- **Show the screen or the commands if there are any.** `looks` holds a sketch for each step, and a change can bring its own `look`.
- **Trouble hits parts you can see.** For each change, show an answer that sounds easy and one that holds up, and mark the boxes it’s about.
- **End with a sheet and a simulator** about the idea the case depends on. Its solution goes into `interviews` in `tests/moves.mjs`.

## Where things go

| What | Where |
| --- | --- |
| Explanation pages | `src/<course>/pages/`, one file per unit, collected in `index.ts` |
| Hands-on pages | `src/<course>/hands/`, one file per unit with two pages per lesson |
| Terms with a definition | `terms.ts` in the same folder |
| Page layout, pictures and interactive parts | `src/read/` |
| Simulators, their settings and the gallery | `src/sims/` |
| The code editor, its languages and the samples under Labs | `src/run/` |
| Which course loads which pages | `src/read/library.ts` |
| The model of a lesson, on a hands-on page | `src/read/Lab.tsx` |

To add pages to a course, write them with `lesson(before, between, after)` from `src/read/model.ts`, add the hands-on pages with `withHands`, export `taught` and `terms` from the folder’s `index.ts`, and add one line to `src/read/library.ts`. The browser then loads those pages only when somebody opens a lesson of that course.

**Never change** a lesson ID, an existing `demo` or the storage key `bitlearn.ml.1`. Saved progress on people’s devices depends on them.

## Maintaining Neural Networks

Each line of `src/neural/lessons.txt` below a unit heading holds a title, two axes, the output label, Python, a short opening, an explanation and a practical risk. Each axis specifies a name, starting value and step. Separate Python statements with `~` and end with the expression to plot. Only use reviewed project examples here. The generator executes these statements locally.

Run `python3 scripts/neural-lessons.py` to regenerate `outline.json` and `examples.json`. Keep published IDs in order. Update the matching follow-up in `probes.ts` and the pinned coordinates and prompt in `investigations.ts`. Each reference pair must be on the nine-by-nine grid and different from the opening pair. Update the recorded moves in `tests/moves.mjs`, including any linked interview. Use `npm run test:neural -- URL` against a production preview to check the complete path.

## Maintaining Computer Vision

Use an `@` heading for each unit in `src/vision/lessons.txt`. The nine fields on a lesson line are its title, first axis, second axis, output label, Python, opening prompt, explanation, practical risk and follow-up. Separate fields with `|`. Each axis specifies a variable name, first value and increment. Use `~` between statements and finish with the expression to measure. Use only reviewed examples, since the generator executes them locally.

Run `python3 scripts/vision-lessons.py` to rebuild `outline.json` and `examples.json`. Preserve lesson order and IDs 2387–2463. Compare the starting point and the investigation in `investigations.ts` on the nine-by-nine map. Keep the measurements finite across both axes and update `tests/moves.mjs` when the investigation changes. Check the picture in `Frame.tsx` and the linked interview in `briefs.ts` against the example. The plot deliberately keeps the original samples after a learner edits Python.

Run `node --test tests/vision.test.mjs` to check the maps, filters, geometry and case links. Run `npm run test:vision -- URL` against a production preview to exercise the editors, lab controls, lessons and interviews offline.

## Maintaining Recommendation Systems

The examples in `src/picks/lessons.txt` use one `@` heading per unit and one line per lesson. Preserve their order so saved IDs 2464–2518 continue to open the same lesson. Each line has eighteen fields separated by vertical bars.

- Fields 1–4 give the title, horizontal input, vertical input and metric. An input contains a Python identifier, the first value and the interval between the nine samples.
- Fields 5–6 give the Python calculation with lines separated by `~` and the initial investigation’s two grid indices, column then row, both zero-based. The last calculation line is an expression. The compiler adds the inputs, imports and print statement.
- Fields 7–12 give the opening problem, the mechanism, a worked comparison, a practical caution, an optional code experiment and an open investigation.
- Fields 13–15 and 16–18 each describe one side of the comparison. Enter the two actual input values separated by a space, the heading and a short explanation. Use points on the sampled grid and check the prose against the calculated outputs.

Run `python3 scripts/picks-lessons.py` after reviewing the source. The generator executes the repository examples locally to produce `outline.json` and `examples.json`. Keep untrusted code out of the input file. Editor changes run separately inside the existing browser sandbox. `Frame.tsx` draws the lesson illustrations, `pages.ts` assembles seven screens per lesson and `src/sims/Surface.tsx` supplies the pinning controls shared with Computer Vision.

`models.ts` contains the shelf, neighbor, factor and exploration calculations. `Bench.tsx` connects them to the studio. Keep test judgments separate from training signals and compare policies using the same random seed. Each six-line block in `briefs.ts` starts with the zero-based lesson offset in that unit. The next three lines supply the interview questions and diagram steps. The last two introduce complications. Verify titles and goal coordinates in `tests/moves.mjs` whenever the outline or investigation changes.

Run `node --test tests/picks.test.mjs` to check page counts, sample values and models. Use `npm run test:picks -- URL` on the production preview for the offline walkthrough, then `BASE_URL=URL npm run test:sims -- 2464 2518` to reach every simulator goal. Supply the URL with a trailing slash. When changing the shared map, run `npm run test:vision -- URL` too.

## Maintaining Vector Databases

Edit the 25 records in `src/vectors/lessons.txt`. Each unit starts with `@`. The first fields set the title, the names and ranges of two inputs, the output label, the Python calculation and the map position to pin. Separate Python lines with `~` and put the result expression last. The two digits of the pin are the zero-based column and row. After the teaching text and prompts, include two sets of input values, headings and notes for the comparison.

Run `python3 scripts/vectors-lessons.py` after reviewing those programs. It calls `scripts/sample_lessons.py`, shared with Recommendation Systems, to build `outline.json` and `examples.json` from trusted examples. Each formula supplies a grid of nine by nine values. Learner edits execute separately in the browser’s Python runner. Keep the program short, put the reason to run it above the editor, and check that the follow-up experiment works within the control ranges.

The graphs in `Frame.tsx` illustrate the current inputs. `pages.ts` supplies the reading cues and reference notes. In `models.ts` and `Bench.tsx`, keep the exhaustive scan independent of candidate selection. When adjusting the graph, verify the local minimum and a route out of it. Test delayed writes after replay and compaction. Each case in `briefs.ts` uses a lesson offset within the unit, three discovery questions and two follow-ups. Update `tests/moves.mjs` if a pin or case title changes.

Run `node --test tests/vectors.test.mjs` for the models, slider examples, interview calculations and all 2,025 map values. After a production build, use `npm run test:vectors -- URL` and `BASE_URL=URL npm run test:sims -- 2519 2543` with a trailing slash on the preview URL. Changes to `src/sims/samples.ts` also need a pass through `npm run test:picks -- URL`.

## Maintaining Information Retrieval and Search Engines

Keep IDs 2544–2565 in order. Edit **src/retrieval/lessons.txt** and run **python3 scripts/retrieval-lessons.py** to rebuild the outline and the 22 reference grids. Each input line holds two axes, a Python calculation, a pin, a teaching sequence and two worked settings. Check both settings in the editor. The code runs independently of the compiled map.

Update **pages.ts** for the glossary, chart cues, lab directions and pocket notes. The seven-screen sequence lives in **src/sims/samplePages.ts**. Keep the dedicated diagrams in **Frame.tsx** readable across all 81 settings. Match the five six-line blocks in **briefs.ts** to a lesson in each unit. Their offsets start at zero within the unit.

**Bench.tsx** renders the editable archive, posting-list trace, score comparison, link walk, judgments and cache replay. Keep calculations in **models.ts** independent of the interface. Include an empty list, a repeated term, an empty graph row and a zero-gain ranking in any regression check.

After building, run **npm test**, **npm run test:retrieval -- URL** against a preview and **BASE_URL=URL npm run test:sims -- 2544 2565**. Include the trailing slash on the preview URL. Recheck Vector Databases after changes to the shared sample pages or diagram helpers.

## Maintaining Natural Language Processing

Keep IDs 2566–2635 in their original order. Edit `src/nlp/lessons.txt` and run `python3 scripts/nlp-lessons.py` to regenerate `outline.json` and `examples.json`. Inspect the resulting changes to both files. Each example needs two independent inputs, a readable calculation, two worked settings and a result the learner can reach. Keep the short editor prompt and reference in `src/nlp/pages.ts` aligned with the code. Check the drawing in `Frame.tsx` at both ends of each input range.

The ten language tools are in `src/nlp/Bench.tsx` with calculations in `models.ts`. The interview guide uses `cases.ts` and links to a lesson from the same unit. Keep those links stable when editing a case. Run `npm test` and `npm run build`. Start `npm run preview`, then pass its URL to `npm run test:nlp -- URL`. Check one edited example, one pinned comparison and one interview with a changed constraint by hand.

## Maintaining Reinforcement Learning

Keep IDs 2636–2685 in their original order. Edit `src/rl/lessons.txt` and run `python3 scripts/rl-lessons.py` to regenerate `outline.json` and `examples.json`. Inspect the resulting changes to both files. Each example needs two independent inputs, a readable calculation, two worked settings and a result the learner can reach. Keep the short editor prompt and reference in `src/rl/pages.ts` aligned with the code. Check the drawing in `Frame.tsx` at both ends of each input range.

The ten rover tools are in `src/rl/Bench.tsx` with calculations in `models.ts`. The interview guide uses `cases.ts` and links to a lesson from the same unit. Keep those links stable when editing a case. Run `npm test` and `npm run build`. Start `npm run preview`, then pass its URL to `npm run test:rl -- URL`. Check one edited example, one pinned comparison and one interview with a changed constraint by hand.

## Maintaining Software Testing

Keep IDs 2686–2722 in their original order. Edit `src/qa/lessons.txt` and run `python3 scripts/qa-lessons.py` to regenerate `outline.json` and `examples.json`. Inspect the resulting changes to both files. Each example needs two independent inputs, a readable calculation, two worked settings and a result the learner can reach. Keep the short editor prompt and reference in `src/qa/pages.ts` aligned with the code. Check the drawing in `Frame.tsx` at both ends of each input range.

The eight testing tools are in `src/qa/Bench.tsx` with calculations in `models.ts`. The interview guide uses `cases.ts` and links to a lesson from the same unit. Keep those links stable when editing a case. Run `npm test` and `npm run build`. Start `npm run preview`, then pass its URL to `npm run test:qa -- URL`. Check one edited example, one pinned comparison and one interview with a changed constraint by hand.

## Maintaining Linux and Unix Internals

Keep IDs 2723–2772 in their original order. Edit `src/unix/lessons.txt` and run `python3 scripts/unix-lessons.py` to regenerate `outline.json` and `examples.json`. Inspect the resulting changes to both files. Each example needs two independent inputs, a readable calculation, two worked settings and a result the learner can reach. Keep the short editor prompt and reference in `src/unix/pages.ts` aligned with the code. Check the drawing in `Frame.tsx` at both ends of each input range.

The ten Unix tools are in `src/unix/Bench.tsx` with calculations in `models.ts`. The interview guide uses `cases.ts` and links to a lesson from the same unit. Keep those links stable when editing a case. Run `npm test` and `npm run build`. Start `npm run preview`, then pass its URL to `npm run test:unix -- URL`. Check one edited example, one pinned comparison and one interview with a changed constraint by hand.

## Maintaining Robotics and Embedded Systems

Keep IDs 2773–2860 in their original order. Edit `src/robot/lessons.txt` and run `python3 scripts/robot-lessons.py` to regenerate `outline.json` and `examples.json`. Inspect the resulting changes to both files. Each example needs two independent inputs, a readable calculation, two worked settings and a result the learner can reach. Keep the short editor prompt and reference in `src/robot/pages.ts` aligned with the code. Check the drawing in `Frame.tsx` at both ends of each input range.

The eleven Robot tools are in `src/robot/Bench.tsx` with calculations in `models.ts`. The interview guide reads the questions in `briefs.ts` through `cases.ts` and links to a lesson from the same unit. Keep those links stable when editing a case. Update `tests/moves.mjs` when a target or title changes. Run `npm test` and `npm run build`. Start `npm run preview`, then pass its URL to `npm run test:robot -- URL`. Check one edited example, one pinned comparison and one interview with a changed constraint by hand.

## Maintaining Data Structures

Keep IDs 2861–2982 in their original order. Each unit has a file of the same name in `src/structures/pages/`, `hands/` and `sims/`, for example `tree.ts` for lessons 2909 to 2916. Terms are in `pages/terms.ts`, and the fifteen interviews in `talks/`.

**A simulator here is a plain object.** Write it with `bench({...})` from `src/structures/bench.ts`: how it starts (`start`), what can be pressed (`above`, `below`, `tap`), what a press does (`act`), what it looks like (`scene`), and what it says about itself (`facts`, `say`). `now` gives the numbers that a task may use. `Workbench.tsx` shows all of them, so none needs any JSX. The tests play every one of them in Node within a second. Add a new one to `Sim.tsx`, `model.ts` and `starts.ts` in `src/sims/`, and its solution to `tests/moves.mjs`.

**All pictures come from `scene.ts`**, no matter if they’re on a page, in a simulator or in the output of a program. If you change how something is placed, look at all four of its uses. `tests/structures.test.mjs` checks that no box covers another one or leaves the picture.

Run `npm test` and `npm run build`. Start `npm run preview`, and then `npm run test:structures` and `npm run test:sims 2861 2982`.

## Maintaining Algorithms 1

Keep IDs 2983–3093 in their original order. Each unit has a file of the same name in `src/algorithms/pages/`, `hands/` and `sims/`, for example `search.ts` for lessons 2999 to 3006. Terms are in `pages/terms.ts`, and the fourteen interviews in `talks/`.

**Most simulators are films.** Write one with `film({...})` from `src/algorithms/kit.ts`. `shots` runs the algorithm once, from beginning to end, and takes a picture after each step. Stepping, going back and playing come for free. Use `bench({...})` if the reader makes the moves, as in Data Structures. Both are shown by the same `Workbench.tsx` and drawn by the same `scene.ts`, so look at the other course, too, if you change one of those.

**Say what stays true.** A page about an algorithm should name the one sentence that holds from the first step to the last, and its picture should show that part in green.

**Check each answer in a second way.** `tests/algorithms-models.test.mjs` compares the simulators with brute force. If a task says “only 88 meters”, there has to be a test that nobody can do it with 87.

Run `npm test` and `npm run build`. Start `npm run preview`, and then `npm run test:algorithms` and `npm run test:sims 2983 3093`.

## Maintaining Cybersecurity and Privacy

Keep IDs 3094–3156 in their original order. Each unit has a file of the same name in `src/security/pages/`, `hands/` and `sims/`, for example `letters.ts` for lessons 3101 to 3107. Terms are in `pages/terms.ts`, and the nine interviews in `talks/`.

**Keep it on the side of the house.** A page may show how an attack works, as far as somebody needs it to defend against it. Targets are made up, programs can’t reach anything outside the editor, and there’s nothing about staying unnoticed. Invented keys should look invented, such as `band_live_…`.

**Attack first, then repair.** Most simulators let the reader do the damage before they get the tools against it. The goal is always the repair, or a repair at the end.

**Two drawings are new.** `lines` from `src/structures/draw.ts` is paper with one line per row, for letters, logs and code. What’s between `{` and `}` gets a color: `{runs}=` is green, `{runs}!` is red, and `{runs}*` is yellow. `pixels` shows small pictures next to each other, one letter or digit per dot.

**Ask the browser.** If a simulator says what a browser would do, `tests/security-browser.mjs` has to try the same thing in a real one. That’s how we found out that four ways in `One text in four places` only break the page and don’t run.

Run `npm test` and `npm run build`. Start `npm run preview`, and then `npm run test:security` and `npm run test:sims 3094 3156`.

## Before you publish

Run `npm test` and `npm run build`, then the browser suite of the course you changed. `npm run test:sims 40 48` tries the simulators in lessons 40 to 48, and without numbers it tries them all. `npm run test:runner` tests the code editor, and `tests/run.test.mjs` runs every program before and after its change. `tests/pages.test.mjs` checks the mix of pages, page lengths, defined terms, variety, and each interactive part at every setting. It also makes sure that no page asks for an answer. Then open a few lessons on a phone-sized screen in both themes and read them as a student would.
