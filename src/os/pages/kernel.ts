import { python } from '../../run/model.ts'
import { fmt } from '../../llm/model.ts'
import {
  balance,
  branch,
  choose,
  code,
  compare,
  dial,
  flip,
  labels,
  lanes,
  lengths,
  lesson,
  links,
  note,
  page,
  runs,
  shelf,
  stack,
  steps,
  story,
  strip,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const kernel = [
  lesson(
    [
      page(
        'One pair of hands',
        `Look at your computer right now. A browser, a chat, some music, and a hundred small helpers you’ve never heard of. A processor core, however, follows only one list of instructions at a time.

Somebody has to decide whose turn it is. That’s the job of the [[kernel]], the innermost part of the operating system. It sits between your programs and the hardware, and nobody gets past it.`,
        stack('Your programs|The kernel|The hardware', 1),
      ),
      page(
        'Too quick to see',
        `A film is only a row of still pictures. At 24 per second, your eye sees movement. Programs work the same way.

You don’t notice a pause of 40 ms. For the processor, that’s an eternity: it runs more than a hundred million instructions in that time.`,
        dial(
          'Turn',
          '1|*4|10|50|200',
          (n) =>
            'With ten programs and turns of {} ms, each one waits **' +
            9 * n +
            ' ms** between two turns. ' +
            (n < 5 ? 'Nobody notices.' : n < 50 ? 'Just about fine.' : 'That’s a visible stutter.'),
        ),
      ),
    ],
    [
      page(
        'How do you get the core back?',
        `A program that’s running has the core all to itself. The kernel isn’t running at that moment, so it can’t say *stop*. It needs help from the hardware.

The clock is the kernel’s alarm. Before it hands over the core, it sets one. When it rings, the kernel is back in charge.`,
        python(
          `clock = True  # try False
time_mouse = 0

for tick in range(1000):
    # An endless loop never gives the core back by itself.
    if clock and tick % 10 == 0:
        time_mouse += 1  # the clock interrupts it

print("the mouse got", time_mouse, "slices")
print("it moves" if time_mouse else "the mouse is frozen")`,
          'Take the clock away: set `clock` to `False`.',
          'clock = True ~> clock = False',
          'the mouse is frozen',
        ),
      ),
      page(
        'Same amount, different rhythm',
        `Take a photo editor and a video call. Both get half of the core. In the first plan, each one gets its half in a single piece. In the second, they take short turns.

After eight ticks, both have received exactly the same. Only one of the two plans gives you a call you can listen to.`,
        runs('In pieces:P P P P V V V V|In turns:P V P V P V P V'),
      ),
    ],
    [
      page(
        'The manager who’s never in the room',
        `It sounds as if the kernel were watching over everything, all the time. It isn’t.

Most of the time, your computer runs *your* programs. The kernel appears when it’s called or woken up, decides something in a few microseconds, and leaves again.`,
        compare(
          'A program runs=The kernel’s code isn’t running. It’s just sitting in memory, waiting for a reason to start.',
          'The timer goes off=Now the kernel runs. It picks the next program, sets the timer again and disappears.',
          runs('Core:App App App - - -', [0, 1, 2]),
          runs('Core:App App App K Mail Mail', [3]),
        ),
      ),
    ],
    [
      '',
      'Sound breaks up if the player waits too long between two turns. So look at the longest gap, not only at the number of turns.',
    ],
    [
      'A few short turns per second are enough for a program to seem as if it were always running.',
      'Equal shares aren’t enough. The turns also have to be spread out.',
    ],
  ),
  lesson(
    [
      page(
        'The counter at the bank',
        `In a bank, you can’t walk into the vault and take your money. You go to the counter, say what you want, and somebody checks your name. Only then do they fetch it.

Programs live with the same rule. Reading a file, sending a message, starting another program: for all of that they go to the counter. Such a request is a [[system call]].`,
        lanes('Program|Kernel|Disk', '0>1 Read, please|1 Allowed?|1>2 Fetch|2>1 Data|1>0 Here you are'),
      ),
      page(
        'Two modes in the hardware',
        `How does a computer prevent a program from simply reaching into the vault? With a switch in the processor itself.

In [[user mode]], some instructions just don’t work. A program that tries them gets stopped. In [[kernel mode]], everything is allowed.`,
        choose('user|kernel', [
          'In {} mode, the instruction *talk to the disk* **is refused**, and the kernel hears about it.',
          'In {} mode, the instruction *talk to the disk* **works**.',
        ]),
      ),
    ],
    [
      page(
        'You can’t choose the door',
        `There’s one more trick. A program can switch to kernel mode, but not at any place it likes. The switch always leads to the *same* entrance, and behind it stands the kernel’s own code.

If a program could jump right behind the checks, the checks would be worthless.`,
        story(
          'Ask=The program puts a number in a register: “I’d like to read.”|Enter=A special instruction switches the mode and jumps to the kernel’s entrance.|Check=The kernel looks at the request. Is this file open? Is that memory yours?|Work=It fetches the data and puts it where the program wanted it.|Leave=The mode switches back, and the program goes on with its next line.',
        ),
      ),
      page(
        'You rarely see it',
        `When you write \`print("hi")\`, you don’t think of system calls. A library wraps the request for you. Underneath, on Linux, there’s one called *write*.

With the tool \`strace\`, you can watch them. Even a tiny program makes dozens before its first own line, just to get loaded.`,
        code(
          '$ strace echo hi\nopenat("libc.so.6", O_RDONLY) = 3\nread(3, ..., 832)       = 832\nclose(3)                = 0\nwrite(1, "hi\\n", 3)     = 3\nexit_group(0)',
          [4],
          'Shortened. The marked line does the work.',
        ),
      ),
    ],
    [
      page(
        'Why bother?',
        `All that checking costs time. Some very old systems left it out, and any program could do anything.

Today, a crash usually costs you one window. That’s what the counter is for.`,
        compare(
          'Without a boundary=One bug in a game writes over the memory of the system. The entire computer freezes, and your unsaved letter is gone.',
          'With a boundary=The game tries the same thing. The processor refuses, the kernel closes the game, and your letter is still there.',
        ),
      ),
    ],
    [
      '',
      'A program hands over a file number and asks for data. Somebody has to check that number before the disk moves.',
    ],
    [
      'Anything that only touches a program’s own memory needs no help. Everything shared goes through the kernel.',
      'The check happens on the kernel’s side of the boundary, where the program can’t interfere.',
    ],
    'Your own numbers, your own registers.|The list is already in your memory.|The disk belongs to everybody.|So does the network.|A new program needs memory and processor time.',
  ),
  lesson(
    [
      page(
        'The phone or the soup',
        `You’re cooking. The soup boils over because you turned up the heat: your own doing. Or the phone rings: that has nothing to do with the soup. In both cases you drop the spoon.

A processor knows both kinds. If the running instruction is the reason, it’s an [[exception]]. If the reason comes from outside, it’s an [[interrupt]].`,
        versus('From inside: Boiling soup; Burned hand', 'From outside: The phone; The doorbell'),
      ),
      page(
        'Same reaction, different reason',
        `Whatever the reason, the processor does the same thing. It finishes or drops the current instruction, notes where it was, and jumps to a place in the kernel.

Which place? There’s a table for it, with one line per kind of event. The kernel fills it in while the computer starts.`,
        links(
          'Division by zero|Timer|Keyboard|Missing page',
          'Stop the program|Pick the next task|Read the key|Load the page',
          '0>0|1>1|2>2|3>3',
          'Event|Kernel code',
        ),
      ),
    ],
    [
      page(
        'What happens to the program?',
        `Afterward, the program may continue, try again or end. It depends on the event.

The one in the middle is surprising. The instruction didn’t work, but it wasn’t a mistake either. The kernel repairs the problem and lets it try once more.`,
        tiles(
          'A key was pressed=The program goes on with the **next** instruction. It never learns that anything happened.|A page is missing in memory=The kernel fetches it, and the **same** instruction runs again.|Division by zero=There’s nothing to repair. Usually the program is **ended**.',
        ),
      ),
      page(
        'Asking on purpose',
        `A [[system call]] is a strange case. The program causes the event itself, and it does so deliberately. It uses the same mechanism as an accident.

Think of a button on the counter that says *please ring*. You interrupt the clerk, but in an orderly way. Many books call this a *trap*.`,
        steps(
          'The program raises its hand|The processor switches to the kernel|The kernel does the favor|The program continues',
        ),
      ),
    ],
    [],
    [
      '',
      'Run the program twice in your head. An event that hits a different instruction the second time came from outside.',
    ],
    [
      'An exception belongs to an instruction. An interrupt just happens to arrive during one.',
      'Outside events don’t wait for a convenient moment, so they can hit any instruction.',
    ],
    'It’s caused by that very instruction.|The program asks on purpose.|The clock doesn’t care what’s running.|Packets come when they come.',
  ),
  lesson(
    [
      page(
        'A bookmark',
        `You’re reading, and someone calls you for dinner. You put a bookmark between the pages. After dinner, you go on as if nothing had happened.

A program that’s interrupted needs a bookmark too. It’s called the [[program counter]], and it holds the address of the next instruction.`,
        strip('line 40|line 41|line 42|line 43', [2], 'done|done|next|later'),
      ),
      page(
        'More than one number',
        `But the place alone isn’t enough. If you were in the middle of a long sum, you’d also need the total so far.

The kernel’s first instructions put all of this into memory. Only then does it dare to use the registers for its own work.`,
        labels(
          'row',
          'Program counter=Where to continue.|Registers=The numbers that the program was just working with.|Stack pointer=Where its notes about unfinished functions are.|Flags=Small facts, such as whether the last comparison came out equal.',
        ),
      ),
    ],
    [
      page(
        'The program never knows',
        `From the inside, there’s no gap. Between two instructions, a millisecond or a whole second may have passed, and the program can’t tell.

That’s the art of it: everything has to be *exactly* as before. One wrong register, and the program would calculate nonsense, far away from the real cause.`,
        walk(
          'Running=The program has just added two numbers. The result 12 is in a register.|Stopped=The kernel stores the 12 and the address of the next line.|Away=Another program uses the same register for a 7. Nobody minds.|Restored=The kernel puts the 12 back.|Continues=The program goes on with 12, as if it had never been away.',
          (i) =>
            note(
              'Register A',
              [
                'Program: 12|Saved: nothing',
                'Program: 12|Saved: 12',
                'Other: 7|Saved: 12',
                'Program: 12|Saved: 12',
                'Program: 12|Saved: nothing',
              ][i],
            ),
        ),
      ),
      page(
        'Next, or the same again?',
        `There’s one subtle point. After a timer, the program goes on with the *next* instruction, since the last one was finished.

If an instruction failed because a page of memory was missing, the bookmark points at *that* instruction. It gets a second chance once the page is there.`,
        versus(
          'After a timer: Last instruction done; Go on with the next',
          'After a missing page: Instruction not done; Try the same again',
        ),
      ),
    ],
    [
      page(
        'Where does the bookmark go?',
        `Every program keeps its own set of saved values, usually on a small private stack inside the kernel.

Without this habit, an operating system could never run two programs on one core.`,
        python(
          `own_place = True  # try False
stopped_at = {"A": 12, "B": 58}  # paused one after the other

saved = {}
for program, line in stopped_at.items():
    # A single place would be overwritten by the next one.
    saved[program if own_place else "shared"] = line

back = {p: saved[p if own_place else "shared"] for p in stopped_at}
print("they go on at", back)`,
          'Use one shared place: set `own_place` to `False`.',
          'own_place = True ~> own_place = False',
          "{'A': 58, 'B': 58}",
        ),
      ),
    ],
    [
      'Imagine you put a book away because the phone rings. What do you need to know to continue reading at the right place?',
      'Instructions that have finished must not run again. The one that comes after them hasn’t begun yet.',
    ],
    [
      'The program counter is the bookmark that brings the program back to the right place.',
      'The program continues with the first instruction that isn’t finished.',
    ],
  ),
  lesson(
    [
      page(
        'The referee and the rules',
        `A referee has a whistle. The whistle can stop the game, but it doesn’t know what offside means. That’s in the rulebook.

Good systems separate the two. The *mechanism* is what makes something possible. The [[policy]] says what should be done. Rules change often, and whistles hardly ever.`,
        versus(
          'Mechanism: Stop a task; Save it; Start another',
          'Policy: Whose turn is it?; For how long?',
        ),
      ),
      page(
        'One mechanism, three rules',
        `Imagine a queue at the doctor’s. The door opens, and one person may come in. Who?

The door is the same each time. If you want to change the rule, you don’t have to rebuild the door.`,
        choose('arrival|duration|urgency', [
          'If you go by {}, the person who’s been there longest comes in. **Fair, and easy to explain.**',
          'If you go by {}, the one who only needs a signature comes in. **The room empties quickly.**',
          'If you go by {}, the one with chest pain comes in. **That’s what an emergency room does.**',
        ]),
      ),
    ],
    [
      page(
        'You’ve seen this before',
        `Once you know the idea, you’ll find it in many places. A lock on a door is a mechanism. Who gets a key is a policy.

It’s one of those thoughts from operating systems that’s useful far beyond them.`,
        tiles(
          'A traffic light=Mechanism: it can stop cars. Policy: how long green lasts, and whether buses get it earlier.|A mail filter=Mechanism: it can move a message. Policy: what counts as spam.|A cache=Mechanism: it can throw something out. Policy: what goes first.',
        ),
      ),
      page(
        'When the two get mixed up',
        `Suppose the rule *games first* were built deep into the code that saves registers. Then a server, which never plays games, would have to change that code. One slip, and nothing runs anymore.

In Linux, you can give each task a class with its own rule, for example a normal one or one for real-time work. The switching underneath stays the same.`,
        links(
          'Normal task|Real-time task|Idle task',
          'Fair shares|Priority comes first|Only if it’s quiet',
          '0>0|1>1|2>2',
          'Class|Rule',
        ),
      ),
    ],
    [],
    [
      'A timer gives you the chance to choose. It says nothing about the choice itself. Look for the part that makes decisions.',
      'One plan goes by arrival, one by length and one by importance. Read what C needs before you pick.',
    ],
    [
      'The timer only creates the opportunity. The policy decides who benefits from it.',
      'With the same mechanism, a different rule leads to a completely different order.',
    ],
  ),
  lesson(
    [
      page(
        'The hen and the egg',
        `To load a program, you need an operating system. The operating system is a program. So who loads it?

The answer is a chain. A tiny program that’s stored on the board itself wakes up first. It’s called [[firmware]], and it knows just enough to load the next, slightly bigger one: the [[boot loader]].`,
        shelf('Firmware:3|Boot loader:4|Kernel:7|Everything else:10'),
      ),
      page(
        'The first seconds',
        `You press the power button. What happens until you see the login screen?

Each step can assume a little more than the one before. In the end, there’s a system that can do anything.`,
        story(
          'Firmware=It checks the memory and looks for a disk to start from.|Loader=The boot loader knows where the kernel lies on the disk and brings it into memory.|Kernel=It takes over the hardware: memory, timer, disks.|First process=The kernel starts one single program. On Linux, it has the number 1.|Services=That program starts all the others: network, sound, login.',
        ),
      ),
    ],
    [
      page(
        'A family tree',
        `From then on, new processes are only created by existing ones. So on a Linux machine, they form a family tree with process 1 at the root.

If a parent dies early, its children are adopted, usually by process 1. Nobody stays alone.`,
        branch('Process 1{Network;Login{Shell{Editor;Browser}};Sound}'),
      ),
      page(
        'Don’t trust just anyone',
        `Whoever controls the first step controls everything after it. A manipulated boot loader could load a manipulated kernel, and no virus scanner would ever notice.

This is known as *secure boot*. Each link in the chain vouches for the next one.`,
        python(
          `def sign(text, secret):
    # A toy signature. Real ones can't be forged.
    total = secret
    for letter in text:
        total = (total * 31 + ord(letter)) % 99991
    return total

signature = sign("load kernel", 4242)  # made by the manufacturer
program = "load kernel"  # try "load kernal"

ok = sign(program, 4242) == signature
print("started" if ok else "refused, somebody changed it")`,
          'Change one letter of the program: `"load kernal"`.',
          'program = "load kernel" ~> program = "load kernal"',
          'refused',
        ),
      ),
    ],
    [
      page(
        'Sleep instead of start',
        `You rarely see all this, because you usually just close the lid.

That’s also why a real restart cures so many problems. Everything is built up from scratch, and all the strange leftovers in memory are gone.`,
        compare(
          'Restart=Memory is emptied. The complete chain runs again, from the firmware to the login. It takes seconds or minutes.',
          'Sleep=Memory stays powered. The kernel only has to wake up the devices. It takes a moment.',
        ),
      ),
    ],
    [
      '',
      'Each step has to be loaded by the one before it. Services for the login need somebody who starts them.',
    ],
    [
      'At every stage, something small loads something bigger that couldn’t have started alone.',
      'Everything you use later descends from the first process that the kernel starts.',
    ],
    'It’s stored on the board and always there.|It’s small enough for the firmware to load.|Now somebody understands files and devices.|Programs need a running kernel.',
  ),
  lesson(
    [
      page(
        'Eight trips to the store',
        `You need eight eggs. You could drive to the store eight times and buy one each time. The eggs cost the same, but the driving would take all day.

A [[system call]] is such a trip. Switching to the kernel and back takes perhaps a tenth of a microsecond. That sounds like nothing, until you do it for every single letter.`,
        balance('1 trip, 8 eggs', '8 trips, 1 egg', 3),
      ),
      page(
        'Watch the trips add up',
        `Suppose you save a text with a million letters, and each trip costs 0.1 microseconds.

From some point on, it’s no longer worth it. The trips cost next to nothing, and the remaining time goes into the actual copying.`,
        dial(
          'Letters per trip',
          '1|*10|100|1000|10000',
          (n) =>
            'With {} letter' +
            (n > 1 ? 's' : '') +
            ' per trip, there are ' +
            (1e6 / n).toLocaleString('en-US') +
            ' trips. Together they cost **' +
            fmt(1e5 / n / 1000) +
            ' ms**.',
        ),
      ),
    ],
    [
      page(
        'The basket',
        `That’s why your language’s standard library collects small writes in a [[buffer]]. When it’s full, everything goes to the kernel at once. You write letter by letter, and still make few trips.

It’s also why text sometimes appears late, or never. If your program crashes, whatever is still in the basket is lost.`,
        code(
          'for i in range(1000):\n    print(i, end=" ")   # into the basket\nprint(flush=True)       # empty it now',
          [2],
          'flush sends everything on its way',
        ),
      ),
      page(
        'When you shouldn’t wait',
        `A full basket is efficient. But somebody may be waiting for the first egg.

Between speed and freshness, there’s no perfect answer, only a suitable one.`,
        choose('A backup|A chat|An error log', [
          '{} can wait for a **full basket**. Nobody looks at the single bytes.',
          '{} should send **right away**. The other person is sitting there.',
          '{} should send **every line**. The last line before a crash is the one you’ll need.',
        ]),
      ),
    ],
    [],
    [
      '',
      'Count the calls, not the bytes. Twelve bytes in at most three trips: how many have to fit into each trip?',
    ],
    [
      'Seven of the eight trips were unnecessary, and each one had cost the full price.',
      'Doubling the batch halves the number of trips, but the last batch may be partly empty.',
    ],
  ),
  lesson(
    [
      page(
        'Follow one request',
        `You’ve met all the pieces of this unit. Now watch them work together. A program wants to read a photo, and the photo isn’t in memory yet.

Follow the arrows from top to bottom. The program is only involved at the beginning and at the end.`,
        lanes(
          'Program|Kernel|Disk',
          '0>1 Read the photo|1>2 Fetch block 80|1 Let others run|2>1 Done!|1>0 Here it is',
        ),
      ),
      page(
        'How long is that wait?',
        `Computers have such different speeds that we can’t picture them. So let’s stretch time: one instruction takes a second.

Nobody would stand at the counter for so long and do nothing. Neither does the core.`,
        lengths(
          'Instruction:1|Memory:300|Fast disk:200000',
          'seconds',
          'On this scale, the fast disk takes more than two days to answer.',
        ),
      ),
    ],
    [
      page(
        'Three kinds of entry',
        `Look at the lanes again. The kernel was entered twice, and for two different reasons.

In between lies the most important moment: the kernel puts the program to sleep and gives the core to somebody else.`,
        tiles(
          'The program asks=A **system call**. The program knows about it and waits for the answer.|The disk answers=An **interrupt**. It hits whoever is running at that moment.|The timer goes off=Also an **interrupt**. It has nothing to do with the photo, but it may happen in between.',
        ),
      ),
      page(
        'Woken up isn’t running',
        `The disk is done, and the kernel marks our program as ready. Does it continue at once? Not necessarily.

Another program has the core now. Perhaps ours goes next, perhaps in a few milliseconds. *Ready* means: it could run, if somebody let it.`,
        runs('Core:P K Q Q Q Q K P|Disk:- - D D D D - -'),
      ),
    ],
    [
      page(
        'If it was already there',
        `One more shortcut. The kernel keeps blocks it has read in memory, in case somebody asks again.

So the same line of code can take a microsecond or many milliseconds. If a program is slow only the first time, now you know why.`,
        flip(
          'First time=The photo has to come from the disk. The program sleeps, and others use the core.',
          'Second time=The photo is still in the kernel’s memory. It’s copied, and the program goes on without a pause.',
          lanes('Program|Kernel|Disk', '0>1 Read|1>2 Fetch|2>1 Data|1>0 Here'),
          lanes('Program|Kernel|Disk', '0>1 Read|1 Still have it|1>0 Here'),
        ),
      ),
    ],
    [
      'A disk needs thousands of times longer than an instruction. Think about what the core could do in the meantime, and who decides that.',
      'Two different things happen at the end: the reader is allowed to run again, and it actually runs.',
    ],
    [
      'A waiting program doesn’t need the core, so somebody else gets it.',
      'The answer from the disk makes the reader ready. It still has to be chosen.',
    ],
  ),
]
