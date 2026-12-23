import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  branch,
  choose,
  compare,
  dial,
  labels,
  lanes,
  lesson,
  lines,
  links,
  note,
  page,
  runs,
  steps,
  story,
  table,
  tiles,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

export const diagnosis = [
  lesson(
    [
      page(
        'The detective’s first rule',
        `The heating is cold. Do you immediately buy a new boiler? First you’d check whether it’s switched on, then whether water is flowing, then whether the valve is stuck.

With a slow computer, people often buy the boiler first. In this unit, you’ll learn to look before you repair. The most important question is always: *where does the time go?*`,
        bars('Key|Wake-up|Waiting|Drawing', [1, 1, 45, 4], 'Milliseconds from key to letter'),
      ),
      page(
        'Break it down',
        `Every delay can be broken down into sections. Then you see which one is worth looking at.

This only works if you measure and don’t guess. Even experts are wrong astonishingly often.`,
        dial('Drawing, ms', [0, 4, 4, 2], (n) =>
          n === 4
            ? 'The drawing takes {} ms, and the letter appears after **51 ms**.'
            : 'If you speed up the drawing to {} ms, the letter appears after **' +
              (47 + n) +
              ' ms** instead of 51. Nobody will notice.',
        ),
      ),
    ],
    [
      page(
        'Running or waiting?',
        `If a thread is slow, it’s in one of three states. Each one leads to a different suspect.

You know these states from the second unit. Back then they were theory. Now they’re a tool.`,
        tiles(
          'It’s running=It’s calculating. Look at the **program**: what’s it doing for so long?|It’s ready=It would like to, but it can’t. Look at the **other programs** on the core.|It’s blocked=It’s waiting for something. Find out **for what**.',
        ),
      ),
      page(
        'Who’s taking its place?',
        `The editor has been waiting for 45 ms. So who had the core all this time? Perhaps a backup that’s just running, or a browser tab with an endless loop.

That’s how what you’ve learned about scheduling becomes useful in everyday life.`,
        python(
          `backup = 9  # its weight, try 1
editor = 1

# The backup still gets done, only a bit later.
print("editor gets", round(100 * editor / (editor + backup)), "%")`,
          'Give the backup less weight: `1`.',
          'backup = 9 ~> backup = 1',
          'editor gets 50 %',
        ),
      ),
    ],
    [],
    [
      '',
      'The editor is ready at two. It may wait four more ticks. When does it have to get the core at the latest?',
    ],
    [
      'One step takes up most of the time. Improving the others wouldn’t be noticeable.',
      'The waiting starts with the wake-up, not with the key press.',
    ],
    'Quick, as it should be.|No delay at all.|Four fifths of the time are here.|Normal for this work.',
  ),
  lesson(
    [
      page(
        'Busy isn’t the same as useful',
        `Someone runs through the office all day with a stack of paper. They look very busy. But has anything been finished?

The number that everybody looks at is the *load*: 100%, so we need more computers! The number that counts is the [[throughput]]: how many jobs are finished per second?`,
        table('Server,Load,Finished per second/A,100%,900/B,100%,12/C,15%,40'),
      ),
      page(
        'Three servers, three stories',
        `Look at the table. Server A is fine. What’s going on with the other two?

With just the load, B would have looked like A.`,
        tiles(
          'B: fully loaded, hardly anything done=The threads are spinning in front of a lock.|C: bored, and still slow=It’s waiting for something: a disk, a database, another server.',
        ),
      ),
    ],
    [
      page(
        'Two cooks too many',
        `A server gets more and more threads. At first, it gets faster. Then something odd happens.

This is [[contention]]. They all want the same lock, and the more there are, the more time is lost at the door.`,
        compare(
          'What you’d expect=More threads, more done. At some point, it levels off.',
          'What really happens=It goes up, and then it goes *down* again.',
          lines('Per second:100 190 270 330 360 370', 'Threads', 'Finished'),
          lines('Per second:100 190 260 270 210 140', 'Threads', 'Finished'),
        ),
      ),
      page(
        'How do you find the lock?',
        `You can’t look at every line of code. But you can ask a hundred times: *what are you all doing at the moment?* If in eighty of a hundred answers a thread is at the same line, you’ve found your suspect.

It’s called *sampling*. A profiler does nothing else, only a thousand times per second.`,
        python(
          `from collections import Counter

# Ten times, we looked at what it was doing. Try "read file".
samples = ["wait for L"] * 8 + ["work"] * 2

name, times = Counter(samples).most_common(1)[0]
print("most of the time:", name, "-", times * 10, "%")`,
          'Take samples of another program: use `"read file"`.',
          '["wait for L"] * 8 + ["work"] * 2 ~> ["read file"] * 8 + ["work"] * 2',
          'most of the time: read file',
        ),
      ),
    ],
    [],
    [
      'A processor at 100% isn’t always doing something useful. Put “how busy” and “how much finished” side by side.',
      'Compare the finished requests, but only for the plans with fewer than ten retries. The busiest plan isn’t automatically the best.',
    ],
    [
      'You need two numbers: how busy the machine is and how much it finishes.',
      'More workers aren’t automatically better. Beyond a certain point, they only get in each other’s way.',
    ],
    'Lots of movement, but nothing gets done.|Nobody’s working because everyone’s waiting.|That’s what it’s supposed to look like.',
  ),
  lesson(
    [
      page(
        'One symptom, two suspects',
        `All of a sudden, everything is slow, and the disk is working like mad. Is the disk broken? Or is there not enough memory?

From a distance, both look the same. In one case, the disk is the culprit. In the other, it’s the victim: it’s being flooded with pages that wouldn’t have to move if there were enough memory.`,
        versus(
          'Slow disk: Few requests; Each takes long',
          'Too little memory: Very many requests; Mostly page faults',
        ),
      ),
      page(
        'Guess, then test',
        `A good detective has a suspicion and then looks for something that could *disprove* it. That’s called a [[hypothesis]].

If it’s right, the number of faults has to fall as soon as you make room. If it doesn’t, you were wrong, and that’s also progress.`,
        story(
          'Observe=Everything’s slow, and there are thousands of major faults per second.|Suspect=“The working sets don’t fit into memory anymore.”|Predict=“If I stop one tenant, the faults disappear.”|Try=You stop it. The faults drop to nearly zero.|Conclude=The suspicion has held up. The disk was innocent.',
        ),
      ),
    ],
    [
      page(
        'Do the math',
        `You don’t always have to try it out. Often a rough calculation is enough.

Notice the jump. It isn’t a bit slower with one more. It’s a different world.`,
        dial(
          'Tenants',
          [1, 8, 4],
          (n) =>
            'With {} tenant' +
            (n > 1 ? 's' : '') +
            ' of 6 GB and 4 GB for the system, you need ' +
            (4 + 6 * n) +
            ' of 32 GB. ' +
            (4 + 6 * n <= 32 ? '**It fits.**' : '**' + (4 + 6 * n - 32) + ' GB too much. Thrashing.**'),
        ),
      ),
      page(
        'Change one thing at a time',
        `You’re nervous, because the system is down. So you buy memory, restart, change three settings and update the database. It works again!

Why? You’ll never know. And next month, when it happens again, you’re back at the start. Change *one* thing, look at what happens, and write it down. It feels slow. It’s the fastest way.`,
        steps('Change one thing|Measure|Write it down|The next thing'),
      ),
    ],
    [],
    [
      'If the pages are constantly being moved back and forth, there’s a reason. Which two amounts would you compare?',
      'First subtract what the kernel needs. How many complete tenants fit into the rest without going over?',
    ],
    [
      'If what’s needed at the same time is larger than the memory, no faster disk will help.',
      'One tenant too many is enough to ruin it for all of them.',
    ],
  ),
  lesson(
    [
      page(
        'The dripping tap',
        `The water meter shows a high number. Is something leaking? You can’t tell from that. Perhaps you’ve just taken a bath.

Look twice, with some time in between and with all taps closed. If the number has risen, something’s dripping. With memory, it’s the same. A single number says nothing. The *course* says a lot.`,
        lines('Leak:200 260 320 380 440|Cache:200 480 500 505 505', 'Rounds', 'MB'),
      ),
      page(
        'Which number do you look at?',
        `There are several numbers for *memory*, and only one of them is right for this question.

You’ve met them in the unit on memory: *promised* and *resident*. Whoever confuses them will hunt for ghosts.`,
        choose('reserved|resident|cached files', [
          'If {} memory grows, it’s **not a reason to worry**. It’s only a promise.',
          'If {} memory grows in every round, **look more closely**.',
          'If {} grow, **all is well**. The kernel gives this back when someone needs it.',
        ]),
      ),
    ],
    [
      page(
        'How do you forget memory?',
        `In languages like C, a [[memory leak]] is easy: somebody asks for memory and never returns it. But it happens in Python and Java, too, where everything is cleaned up automatically.

The computer can’t know that you no longer *need* something. It only sees that you can still *reach* it.`,
        python(
          `visitors = []

for n in range(1000):
    page = {"number": n}
    visitors.append(page)  # just for a moment ...
    # visitors.pop()

# Python only cleans up what nobody can reach anymore.
print("still in memory:", len(visitors))`,
          'Take it off the list: remove the `#` in front of `visitors.pop()`.',
          '# visitors.pop() ~> visitors.pop()',
          'still in memory: 0',
        ),
      ),
      page(
        'From suspicion to proof',
        `A rising curve is a suspicion. For proof, take a picture: list all the objects in memory, by kind. Do some work, and take a second one.

What’s in the second but wasn’t in the first? If there are exactly 1,000 more *orders* after 1,000 requests, you know where to look. This comparison often takes only minutes and saves days.`,
        table('Number of,Before,After/texts,8100,8140/connections,20,20/orders,300,1300'),
      ),
    ],
    [],
    [
      '',
      'One line stays flat, one rises and stops, and one goes on rising. Which of them looks like something’s being forgotten?',
    ],
    [
      'A leak shows itself in the slope, not in the height.',
      'A growth that never stops is suspicious. A single picture is only a hint, though, and not a proof.',
    ],
    'It fluctuates, but it doesn’t grow.|60 more in every round, without end.|A single jump, then calm.|Large, but completely steady.',
  ),
  lesson(
    [
      page(
        'A silent phone line',
        `You’re on the phone, and the other person says nothing. Have they hung up? You’d hear a beep. So the line is still open. Perhaps the phone is lying on the table, and everyone has left the house.

A reader on a [[pipe]] is in this situation. There’s no beep. So somewhere, somebody still has the receiver off the hook.`,
        lanes('Worker|Pipe|Reader', '0>1 Last bytes|0 Exits|1>2 Last bytes|2 Waits and waits'),
      ),
      page(
        'Whom have you forgotten?',
        `At each [[fork]], all open numbers are copied. With three processes, it already gets confusing.

Anyone in this picture can be the culprit, even somebody who has never used the pipe.`,
        branch('Supervisor{Worker;Helper}'),
        python(
          `alive = ["supervisor", "helper"]  # try it without the helper
workers = ["worker 1", "worker 2"]

# The dead are out of the question. Look at the living.
print("to check:", [p for p in alive if p not in workers])`,
          'End the helper as well: remove `"helper"`.',
          'alive = ["supervisor", "helper"] ~> alive = ["supervisor"]',
          "to check: ['supervisor']",
        ),
      ),
    ],
    [
      page(
        'A method, not luck',
        `You could stare at the code until you find it. There’s a more reliable way.

Such a list takes two minutes. Staring can take a whole afternoon.`,
        story(
          'Find it=Find out what the reader is waiting for. Each pipe has a number.|List=List all the processes that have this number open.|Filter=Cross out all those who only read.|Close=Everyone who’s left should have closed it. There’s your bug.',
        ),
      ),
      page(
        'Bugs that hide',
        `Why did nobody notice earlier? Because the helper used to live for only a second. When it ended, its end was closed, and all was well.

Then somebody changed the helper so that it keeps running. In a completely different file. The bug had been there for years. It only became visible now. That’s how it often is: the last change isn’t the cause, it only turned on the light.`,
        versus(
          'Before: Helper ends quickly; Pipe closes by accident',
          'After: Helper keeps running; The old bug shows',
        ),
      ),
    ],
    [],
    [
      'Both workers are gone, and still nobody says *it’s over*. Who might be keeping the door open without knowing it?',
      'It’s about the writing ends only. Closing the reading end would only make the consumer blind.',
    ],
    [
      'The end is reached when the last writing end is closed, no matter who has it.',
      'Two are left that could still write. As long as only one of them is open, the reader waits.',
    ],
  ),
  lesson(
    [
      page(
        'The fastest delivery service in the world',
        `*We deliver in ten seconds!* How do they do it? They stop the clock as soon as the package is in the truck.

Many a [[benchmark]] for disks works like that. The program writes 1 GB, the kernel puts it in memory, and the clock says: 5 GB per second. Your old hard disk was never that fast.`,
        lanes('Program|Memory|Disk', '0>1 1 GB|1>0 Got it! STOP|1>2 Now it’s written'),
      ),
      page(
        'When do you stop the clock?',
        `The same disk, the same data, two different moments.

None of the numbers is wrong. They just answer different questions. It’s only wrong if you don’t say which one.`,
        choose('after the write|after the fsync', [
          'Stop {}: 1 GB in 0.2 s. **5 GB per second.** That’s your memory.',
          'Stop {}: 1 GB in 6 s. **0.17 GB per second.** That’s your disk.',
        ]),
      ),
    ],
    [
      page(
        'How to check a claim',
        `Someone shows you an impressive number. Which question do you ask first?

You don’t have to be an expert for this. Curiosity is enough, and so is the courage to ask.`,
        tiles(
          'What exactly was measured?=From where to where did the clock run?|What was the comparison?=Same computer, same amount, same cache?|How often?=Once is a coincidence. Ten times is a measurement.|What does it mean for me?=Do I even do what the test did?',
        ),
      ),
      page(
        'The test that’s too small',
        `A test reads a file of 100 MB, a thousand times, and measures 10 GB per second. The computer has 32 GB of memory.

A test has to be large enough that the thing you’re interested in really gets something to do.`,
        python(
          `file_gb = 1  # try 64
memory_gb = 16

# What fits into memory comes from there the second time.
print("measures:", "the memory" if file_gb <= memory_gb
      else "the disk")`,
          'Read a file that doesn’t fit: `64` GB.',
          'file_gb = 1 ~> file_gb = 64',
          'measures: the disk',
        ),
      ),
    ],
    [
      page(
        'Honest numbers',
        `Good measurements have something in common: they could also have turned out badly. If you only look for numbers that prove you right, you’ll find them.

Write down what you did so that somebody else can repeat it. What computer, what amount, when the clock started and when it stopped. If they get something similar, you’ve really found something out.`,
        note(
          'Test report',
          'Amount: 64 GB|Cache: emptied|Clock: until fsync|Repeats: 10|Result: 0.17 GB/s',
        ),
      ),
    ],
    [
      'The clock was stopped when the program had handed over the data. Where was the data at that moment?',
      'You want to know when the data is *safe*. Which is the first moment that can say so?',
    ],
    [
      'A measurement that stops too early measures how fast memory is.',
      'The clock has to run until the moment you care about, or you’re measuring something else.',
    ],
  ),
  lesson(
    [
      page(
        'Where was the day?',
        `You’re asked what you did today. Eight hours at the office. Two of them you worked, one you were in line at the coffee machine, and five you waited for a reply.

If you want to finish earlier tomorrow, typing faster won’t help. With a request to a server, it’s the same. Add up *all* the sections, including those in which nothing seems to happen.`,
        waffle('Working:25|In line:12|Waiting for others:63'),
      ),
      page(
        'Three pieces of a request',
        `A request takes 40 ms: 4 ms of calculating, 6 ms of waiting for a core, 30 ms for the disk. You can cut *one* of them in half.

Before you optimize something, multiply: how large is the piece, and how much of it can you save?`,
        choose('the calculating|the waiting for a core|the disk', [
          'Halve {}: **38 ms**. The best programmer in the world couldn’t get more out of it.',
          'Halve {}: **37 ms**. A bit better.',
          'Halve {}: **25 ms**. That’s where to start.',
        ]),
      ),
    ],
    [
      page(
        'The bottleneck moves',
        `You’ve sped up the disk. Now it takes only 3 ms. The request needs 13. And now?

That’s how it always goes: you solve the largest problem, and the second largest becomes the largest. At some point, it’s good enough, and you stop.`,
        python(
          `parts = {"wait for a core": 6, "compute": 3, "disk": 5}  # try 1

# After every repair, something else is the slowest.
print("next:", max(parts, key=parts.get))`,
          'Shorten the wait for a core: set it to `1`.',
          '"wait for a core": 6 ~> "wait for a core": 1',
          'next: disk',
        ),
      ),
      page(
        'Pieces may overlap',
        `So far, we’ve simply added up. That’s only right if things happen one after the other.

If a program asks the disk *and* calculates at the same time, you don’t wait for the sum. You wait for the longer one. So there are two ways to get faster: make pieces shorter, or place them side by side.`,
        runs('One by one:D D D C C C|Disk:D D D - - -|Calc:C C C - - -'),
      ),
    ],
    [],
    ['', 'Work out the total for each of the three suggestions. Only one of them gets down to 15.'],
    [
      'Waiting is part of the response time, even if nobody’s working during it.',
      'The same effort is worth the most where the largest share is.',
    ],
    'That’s work, and only a small part.|It wants to, but it isn’t allowed to.|The disk is working, and it’s waiting.',
  ),
  lesson(
    [
      page(
        'One last journey',
        `You press a key, and a letter appears. You press *Save*, and it’s safe. At the beginning of this course, these were two simple things.

Now you know what’s behind them. Let’s go through it one more time, from your finger to the disk. You’ll recognize every station.`,
        steps('Key|Interrupt|Wake-up|Core|Memory|File|Disk'),
      ),
      page(
        'From the finger to the screen',
        `The first half takes a few milliseconds. Tap through and see whether you can explain each step.

If one of them seems strange to you, go back to its unit. That’s what the course map is for.`,
        walk(
          'Interrupt=The keyboard reports. The kernel drops everything and picks up the key.|Wake-up=The editor was blocked. Now it’s ready.|Dispatch=The scheduler gives it a core.|Edit=It adds the letter to its text, somewhere on the heap.|Draw=A new picture is made in the back buffer and swapped in.',
        ),
      ),
    ],
    [
      page(
        'From Save to safe',
        `The second half looks simple and has the most pitfalls.

If somebody asks you why saving is sometimes slow, you’ve got an answer now, and even several.`,
        labels(
          'stack',
          'write()=A system call. The text goes into the page cache. The page is dirty.|fsync()=The editor waits. The kernel now has to write.|Journal=First the plan, then the mark, then the real places.|Driver and disk=The request gets a number, the disk does its work and reports with an interrupt.',
        ),
      ),
      page(
        'What if the power fails here?',
        `Take any station and imagine it goes dark. What’s left?

You can now answer this for every single moment. That’s more than most people who use a computer can.`,
        tiles(
          'After the key press=The letter is only in the editor. **Gone.**|After write()=It’s in the kernel’s memory. **Gone as well.**|After the commit mark=The plan is complete. **Safe**, even if the rest isn’t done.|After “Saved”=If the editor is honest, **safe**.',
        ),
      ),
    ],
    [
      page(
        'The art of pretending',
        `What does an operating system do, when you get down to it? It tells beautiful stories.

Every program has the computer to itself. Memory is endless. Files have names. Whatever has been saved stays. None of that’s true, and all of it works, because underneath somebody takes care of the messy reality. From now on, you’ll see both: the story, and what’s behind it.`,
        links(
          'A core for me alone|Endless memory|A file|Saved',
          'Time slices|Pages and a disk|Blocks everywhere|A journal',
          '0>0|1>1|2>2|3>3',
          'The story|What’s behind it',
        ),
      ),
    ],
    [
      'The key was pressed long ago, the letter has long been on the screen. When may the editor say *saved*, honestly?',
      'Start with the keyboard. Then the editor has to be woken up and get a core. And only at the very end may there be a message.',
    ],
    [
      '*Saved* is true once the disk has confirmed it, and not a moment sooner.',
      'Every part of the course is in this one path: interrupts, scheduling, memory, files.',
    ],
  ),
]
