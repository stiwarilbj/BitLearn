import { python } from '../../run/model.ts'
import { fmt } from '../../llm/model.ts'
import {
  branch,
  code,
  compare,
  dial,
  labels,
  lanes,
  lesson,
  lines,
  links,
  loop,
  note,
  page,
  runs,
  steps,
  story,
  strip,
  tiles,
  versus,
  waffle,
} from '../../read/model.ts'

export const processes = [
  lesson(
    [
      page(
        'The recipe and the cake',
        `A cookbook on the shelf doesn’t smell of anything. Only when somebody opens it and starts baking does something happen: flour on the table, an oven getting hot, a finger on line four.

The cookbook is the *program*, a file on your disk. The baking is the [[process]]. Two people can bake from the same book, and one of the cakes may still burn.`,
        versus(
          'Program: A file; Never changes; Exists once',
          'Process: It runs; Changes all the time; Can exist many times',
        ),
      ),
      page(
        'What belongs to a process?',
        `Open the box and look inside. Four things make a process.

If you start a program twice, you get two of these boxes. They don’t know about each other.`,
        labels(
          'grid',
          'Memory=The code, the variables and everything it has loaded.|Place in the code=Where it is right now, and what’s in the registers.|Open files=Which files and connections it’s using.|Identity=Its number, its owner and its parent.',
        ),
      ),
    ],
    [
      page(
        'The same number twice',
        `Two copies of a game are running. Both say their score is at address 5000, and both are right.

Each process has its own numbering for its memory. Address 5000 of the first is a different place from address 5000 of the second. How that works is a story of its own, later in this course.`,
        links('Game 1: 5000|Game 2: 5000', 'Score 320|Score 75', '0>0|1>1', 'Address|What’s there'),
      ),
      page(
        'Saving where nobody notices',
        `The code of a program never changes while it runs. So the system loads it once and lets all copies use it.

The more you start, the better the deal gets. Programs also share common libraries this way.`,
        dial(
          'Windows',
          [1, 10, 3],
          (n) =>
            'An editor has 50 MB of code and 20 MB of data per window. {} window' +
            (n > 1 ? 's' : '') +
            ' need **' +
            (50 + 20 * n) +
            ' MB** instead of ' +
            70 * n +
            ' MB.',
        ),
      ),
    ],
    [
      page(
        'Why your browser has so many',
        `If you look at your list of processes, your browser may show up twenty times. That’s no mistake.

A process is a wall. It costs memory, and it keeps trouble in one room.`,
        python(
          `separate = True  # try False
pages = ["mail", "video", "broken page", "news"]

still_open = []
for page in pages:
    # A crash takes down everything in the same process.
    hit = page == "broken page" if separate else True
    if not hit:
        still_open.append(page)
print("still open:", len(still_open), still_open)`,
          'Put all the pages into one process: set `separate` to `False`.',
          'separate = True ~> separate = False',
          'still open: 0',
        ),
      ),
    ],
    [
      '',
      'Ask for each item: if one of the two changed it, would the other one be disturbed? Things that never change can be shared.',
    ],
    [
      'Whatever never changes can be shared. Whatever changes needs one copy per process.',
      'Data that’s written stays private, and so does the place in the code.',
    ],
    'It’s only read, so one copy is enough.|Each process has its own number.|Everybody writes a different text.|Each one is at a different place.',
  ),
  lesson(
    [
      page(
        'At the doctor’s',
        `At any moment, a patient is in one of three situations. With the doctor. In the waiting room, ready to go in. Or at home, waiting for a test result.

It makes no sense to call the third one into the room. The doctor would only ask: *Do you have the result?* No. *Then come back later.*`,
        loop('Ready|Running|Blocked'),
      ),
      page(
        'Four roads between three states',
        `A [[process]] changes its state all the time. Not every change is possible, though.

Notice what’s missing: there’s no road from *blocked* straight to *running*. After a wait, you always go through the waiting room.`,
        story(
          'Chosen=Ready → running. The scheduler picks it.|Time’s up=Running → ready. It could go on, but it’s somebody else’s turn.|Waits=Running → blocked. It needs data from the disk.|News=Blocked → ready. The data has arrived.',
        ),
      ),
    ],
    [
      page(
        'Hundreds of sleepers',
        `Look at the list of processes on your computer. Hundreds of them, and the processor is at 3%. How does that fit together?

Nearly all of them are [[blocked]]. The mail program waits for the clock, the printer service waits for a print job. While they’re waiting, they cost memory but no processor time at all.`,
        waffle('Waiting for something:96|Ready:3|Running:1'),
      ),
      page(
        'Keep asking, or sleep?',
        `A program needs a key press. It could look again and again. Or it says to the kernel: *wake me when there’s one*.

A blocked process isn’t a sign of trouble. It’s good manners.`,
        compare(
          'Keep asking=The core is at 100% and gets warm. The battery drains, and nothing gets done.',
          'Sleep=The core is free for others, or it rests. When you press a key, the program is awake within microseconds.',
          runs('Core:? ? ? ? ? ? K'),
          runs('Core:- - - - - - K'),
        ),
      ),
    ],
    [],
    [
      '',
      'A key was pressed, but another task has the core. Which state means *I could run if you let me*?',
    ],
    [
      'Only one of the three states needs the processor right now. The others need permission or news.',
      'News turns blocked into ready. Only the scheduler turns ready into running.',
    ],
    'It’s using the core at this moment.|It lacks nothing but the core.|Without a key, it has nothing to do.',
  ),
  lesson(
    [
      page(
        'The patient’s file',
        `A doctor sees thirty people a day and doesn’t remember every detail. There’s a file for each of them. Name, last visit, what was agreed.

The kernel sees thousands of tasks. For each [[process]], it keeps a record with everything it needs to know. Textbooks call it the *process control block*.`,
        note('Process 7', 'State: ready|Parent: 1|Priority: 5|Open files: 4|Saved at: line 82'),
      ),
      page(
        'What’s it for?',
        `Every line in this record answers a question that comes up sooner or later.

If a fact doesn’t help with any question, it doesn’t belong there. The kernel’s memory is precious.`,
        tiles(
          'Who should run next?=State and priority.|How do I continue it?=The saved stack pointer. It leads to all the saved registers.|May it open this file?=The owner’s number.|Who wants to know when it’s done?=The parent’s number.',
        ),
      ),
    ],
    [
      page(
        'A record, not the process',
        `The record is small, a few kilobytes on Linux. The process itself may have gigabytes of memory.

So the record doesn’t *contain* the memory. It says where it is. When the kernel switches tasks, it copies no gigabytes. It only looks into another file from the cabinet.`,
        links(
          'Record of 7|Record of 8',
          'Memory of 7|Memory of 8',
          '0>0|1>1',
          'In the kernel|Elsewhere',
        ),
      ),
      page(
        'Look for yourself',
        `On Linux, you can read these records. There’s a folder for each process under \`/proc\`, full of files that don’t exist on any disk. The kernel writes them at the moment you open them.

Tools like \`top\` and \`ps\` do nothing else. They read these files and arrange them nicely.`,
        code(
          '$ cat /proc/7/status\nName:    editor\nState:   S (sleeping)\nPid:     7\nPPid:    1\nThreads: 3',
          [2],
          'S means blocked',
        ),
        python(
          `key = None  # try "a"

# Sleeping isn't a problem. It means there's nothing to do.
state = "S" if key is None else "R"
print("editor:", state)
print("uses the core:", "0 %" if state == "S" else "for a moment")`,
          'Press a key for the editor: set `key` to `"a"`.',
          'key = None ~> key = "a"',
          'editor: R',
        ),
      ),
    ],
    [],
    [
      'The next task needs the core’s registers for itself. So where can the kernel put what belongs to the old one?',
      'To restart P7, somebody has to choose it and then find its saved values. A property of the hardware helps with neither.',
    ],
    [
      'Everything the kernel must remember about a paused task is in a record that belongs to it.',
      'Two kinds of facts are in it: those for choosing a task, and those for continuing it.',
    ],
  ),
  lesson(
    [
      page(
        'A copy that knows it’s one',
        `How is a new [[process]] created? On Unix, in a surprising way: a running process copies *itself*. The call is named [[fork]].

Afterward there are two, with the same variables, the same open files, at the same line. Only one thing differs: the parent gets the child’s number as an answer, and the child gets a zero.`,
        branch('fork(){parent~gets 4711;child~gets 0}'),
      ),
      page(
        'One question sets them apart',
        `Both copies continue with the same code. So the code has to ask: *who am I?*

Read it twice. It’s the only function you’ll meet that’s called once and returns twice.`,
        code(
          'pid = os.fork()\nif pid == 0:\n    print("I’m the child")\nelse:\n    print("My child is", pid)',
          [1],
          'Both processes reach this line',
        ),
        story(
          'Before=There’s one process, just before the first line.|fork=Now there are two. One holds 4711, the other 0.|Child=It compares its 0 with 0. True, so it prints “I’m the child”.|Parent=It compares 4711 with 0. False, so it prints the child’s number.',
        ),
      ),
    ],
    [
      page(
        'Isn’t that wasteful?',
        `Copying a browser with 2 GB of memory, only to start a small helper? If the kernel really did that, everything would be slow.

So it cheats. Both processes share the same memory at first, and it’s marked as *look, don’t touch*. Only when one of them writes something does the kernel copy that one small page.`,
        links('Parent|Child', 'Page A|Page B|Page C', '0>0|0>1|0>2|1>0|1>1|1>2'),
      ),
      page(
        'A bomb in one line',
        `What happens if a program forks in an endless loop?

It’s called a *fork bomb*, and it’s an old and unfunny joke. Systems defend themselves by limiting how many processes one user may have.`,
        dial(
          'Rounds',
          [1, 20, 5],
          (n) =>
            'After {} round' +
            (n > 1 ? 's' : '') +
            ', there are **' +
            (2 ** n).toLocaleString('en-US') +
            ' processes**.' +
            (n > 14 ? ' By now, nothing works anymore.' : ''),
        ),
      ),
    ],
    [
      page(
        'Who goes first?',
        `Parent and child are both ready. Which one runs first?

Programs that rely on an order work a hundred times and fail the next time. You’ll see much more of that when we get to threads.`,
        python(
          `first = "parent"  # try "child"
prints = {"parent": "A", "child": "B"}

second = "child" if first == "parent" else "parent"
# Nobody promised an order. Both of these can happen.
print(prints[first] + prints[second])`,
          'Let the scheduler pick the child: set `first` to `"child"`.',
          'first = "parent" ~> first = "child"',
          'BA',
        ),
      ),
    ],
    ['', 'Count only the *new* ones. The process you started with doesn’t count as a child.'],
    [
      'After a fork, both copies run the next line, so the next fork happens in each of them.',
      'Every round doubles the crowd, and the one you started with is always part of it.',
    ],
  ),
  lesson(
    [
      page(
        'New tenant, same house',
        `Fork gives you a copy of yourself. But you wanted to start a *different* program. For that there’s a second call: [[exec]].

It throws out everything inside: the code, the variables, the stack. Then it loads the new program and starts at its first line. The house stays the same, with the same number on the door. Only the tenant is new.`,
        compare(
          'Before exec=Process 7 is a shell, with the shell’s code and its variables.',
          'After exec=Process 7 is an editor. Nothing of the shell is left in it.',
          note('House no. 7', 'Tenant: shell|Memory: history|Open files: 0 1 2'),
          note('House no. 7', 'Tenant: editor|Memory: empty text|Open files: 0 1 2'),
        ),
      ),
      page(
        'The line that’s never reached',
        `Look at this short program. What does it print at the end?

If exec works, there’s nobody left to return to. If you ever see the line after it, you know that something went wrong: the file is missing, or you’re not allowed to run it.`,
        code('os.execvp("ls", ["ls"])\nprint("Done!")', [1], 'Is this ever printed?'),
        python(
          `found = True  # try False

def lines():
    yield "before exec"
    if found:
        yield "(the new program runs)"
        return  # the old code is gone, including its next line
    yield "Done!"  # so this only appears if exec failed

for line in lines():
    print(line)`,
          'Let the loading fail: set `found` to `False`.',
          'found = True ~> found = False',
          'Done!',
        ),
      ),
    ],
    [
      page(
        'Why two steps?',
        `Other systems have a single call for *start this program*. Why does Unix copy first and replace later?

Because of the moment in between. The child is already on its own, but still runs *your* code. There, it can prepare itself: redirect the output to a file, change the folder, give up rights. The new program finds everything ready and doesn’t have to know about it.`,
        steps('Copy yourself|Prepare: redirect output, change folder|Become the new program'),
      ),
      page(
        'What stays, what goes',
        `Most things vanish with an exec. A few survive.

Open files stay for a good reason. That’s how the shell gives a program its input and output.`,
        labels(
          'row',
          'Number=Stays. It’s still the same process.|Parent=Stays. Whoever is waiting for it can go on waiting.|Open files=Stay, unless they were marked “close on exec”.|Variables=Gone. The new program starts with fresh memory.',
        ),
      ),
    ],
    [],
    [
      'A successful exec changes what a process does. Think of an actor who changes the costume but stays on stage.',
      'One of the three actions creates somebody new, one ends somebody, and one turns somebody into something else.',
    ],
    [
      'Exec changes the program inside a process. The process, with its number, stays.',
      'A fork gives you another process, and an exec gives you another program.',
    ],
  ),
  lesson(
    [
      page(
        'The unopened letter',
        `A child process is done. It has a last message: *everything went well*, or *I failed with error 2*. The parent should read it. But the parent is busy.

So the kernel keeps the message. Everything else is cleared away, the memory, the files. Only the number and the message remain. This leftover has a dramatic name: [[zombie]].`,
        note('Process 4711', 'State: finished|Memory: none|Result: 0|Collected: no'),
      ),
      page(
        'Collecting the letter',
        `The parent calls \`wait\`. If the child has finished, it gets the result, and the last trace disappears.

A shell does this for each command you type. That’s how it knows whether the command was successful.`,
        story(
          'Running=The child works. The parent does other things.|Finished=The child ends. Its memory is free, and its message is stored.|Zombie=For a while, only the message is left.|Collected=The parent calls wait, reads “0, all is well”, and the entry is gone.',
        ),
      ),
    ],
    [
      page(
        'Can you kill a zombie?',
        `Sometimes you see a process marked *defunct* in your list. People try to end it by force, again and again.

The problem isn’t the zombie. It’s the parent that forgot to ask.`,
        python(
          `end = "zombie"  # try "parent"
left = ["parent", "zombie"]

if end == "parent":
    left.remove("parent")
    # Orphans go to process 1, and that one always collects.
    left.remove("zombie")
else:
    pass  # it's dead already, there's nothing left to stop
print("left:", left)`,
          'End the parent instead: set `end` to `"parent"`.',
          'end = "zombie" ~> end = "parent"',
          'left: []',
        ),
      ),
      page(
        'Harmless until there are many',
        `One zombie takes up a line in a table, nothing more. But the table is finite.

Imagine a server that starts a child per visitor and never waits. After a few days, there’s no number left, and the server can’t start *anything* anymore, though memory and processor are bored.`,
        lines('Zombies:0 80 160 240 320 400|Working:12 9 14 11 10 12', 'Hours', 'Processes'),
      ),
    ],
    [],
    [
      'The child has finished its work. But it left a message behind, and nobody has read it so far.',
      'Each wait collects one result. How many have to be collected so that two are left?',
    ],
    [
      'A process isn’t completely gone until somebody has asked how it ended.',
      'Every status that isn’t collected keeps one line in the process table.',
    ],
  ),
  lesson(
    [
      page(
        'Changing desks',
        `You’re doing your taxes. Then your phone rings, and it’s about the vacation. Papers away, brochures out. After five minutes, back to the taxes. Where were we?

With each change, you lose a little time in which you do neither. The processor has the same problem. It’s called a [[context switch]].`,
        strip('Taxes|switch|Trip|switch|Taxes', [1, 3]),
      ),
      page(
        'Direct and hidden costs',
        `Saving and loading the registers takes about a microsecond. That’s the smaller part.

Nobody sends a bill for the hidden costs. The program simply runs slower for a while.`,
        labels(
          'row',
          'Registers=Save the old ones, load the new ones. Quick.|Decision=The scheduler has to choose somebody.|Cold caches=The fast memory is full of the previous program’s data. The new one has to fetch its own, step by step.',
        ),
      ),
    ],
    [
      page(
        'How long should a turn be?',
        `Assume that a switch costs 1 ms. (In reality, it’s far less. The large number makes it easier to see.)

At one end, you waste your time. At the other end, you wait forever. Real systems choose a few milliseconds.`,
        dial(
          'Turn',
          '1|3|*9|19|99',
          (n) =>
            'With turns of {} ms, **' +
            fmt(100 / (n + 1)) +
            '%** of the time is lost. With ten programs, you wait up to ' +
            9 * (n + 1) +
            ' ms for your turn.',
        ),
      ),
      page(
        'Two cures',
        `If switching is expensive, there are two ways out. Do it less often, or make it cheaper.

Less often: longer turns, or let programs collect their work. Cheaper: switch between tasks that share their memory. That’s one reason why *threads* exist, which you’ll meet soon.`,
        versus(
          'Less often: Longer turns; Bundle small jobs',
          'Cheaper: Share memory; Stay on the same core',
        ),
      ),
    ],
    [],
    [
      'Switching between programs takes time in which no real work gets done. Compare it with the whole round, not only with the useful part.',
      'One millisecond of switching should be at most a tenth of the *whole* round, useful work included.',
    ],
    [
      'The loss is measured against the whole round, not only against the useful part.',
      'Longer turns waste less, but they make everybody wait longer.',
    ],
  ),
  lesson(
    [
      page(
        'One command, the whole story',
        `You type \`date\` and press Enter. A moment later, there’s the date. It looks like one step.

Behind it are the four calls from this unit. Look at who does what. The [[shell]] does surprisingly little.`,
        lanes('Shell|Child', '0>1 fork|1 exec date|1 print the date|1>0 exit|0 next prompt'),
      ),
      page(
        'If the shell didn’t copy itself',
        `Suppose somebody forgot the fork and called [[exec]] directly.

You can try this yourself. Type \`exec date\` in a terminal window, one you don’t need anymore.`,
        compare(
          'With fork=The copy turns into “date”, prints and ends. The shell is still there and waits for the next command.',
          'Without fork=The shell itself turns into “date”. It prints, it ends, and with it your window closes.',
        ),
      ),
    ],
    [
      page(
        'A shell in six lines',
        `Now you can read the heart of a real shell. It’s just an endless loop.

Everything else, such as history, colors and completion, is comfort around these lines. Many computer science courses let students write exactly this program.`,
        code(
          'while True:\n    cmd = input("$ ").split()\n    pid = os.fork()\n    if pid == 0:\n        os.execvp(cmd[0], cmd)\n    os.waitpid(pid, 0)',
          [2, 4, 5],
          'Copy, become, wait',
        ),
      ),
      page(
        'What does the & do?',
        `If you put an \`&\` after a command, the shell asks for the next one immediately, while the command is still running.

One missing line, and you have background jobs. That’s how elegant the design is.`,
        python(
          `background = False  # try True
takes = 30  # seconds

wait = 0
if not background:
    wait = takes  # the shell sleeps until it's done
print("you can type after", wait, "s")`,
          'Send it to the background: set `background` to `True`.',
          'background = False ~> background = True',
          'you can type after 0 s',
        ),
      ),
    ],
    [
      page(
        'Look at your own machine',
        `Next time you open a terminal, type \`ps -f\`. You’ll see two or three lines, and among them a column named PPID, the parent’s number.

The command \`ps\` itself appears in its own list. Its parent is your shell. You’ve caught a child in the short moment of its life.`,
        code(
          'PID   PPID  CMD\n2301  2290  bash\n4711  2301  ps -f',
          [1, 2],
          'The child knows its parent',
        ),
      ),
    ],
    [
      '',
      'The parent can collect a result only once there is one. And the child can finish only after it has run.',
    ],
    [
      'The shell stays alive because it’s the copy that turns into the command.',
      'Fork, exec, exit, wait: every command you type goes through these four steps.',
    ],
    'First there has to be a copy.|The copy changes its costume.|It works and ends.|The parent wakes up and reads the result.',
  ),
]
