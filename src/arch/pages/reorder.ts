import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  code,
  compare,
  flip,
  labels,
  lanes,
  lesson,
  links,
  page,
  runs,
  stack,
  story,
  strip,
  tiles,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

export const reorder = [
  lesson(
    [
      page(
        'More than one lane',
        `A pipeline is like a road on which one car after another drives. With full lanes, you’ve reached the limit: one car per second. What do you do if you need more? You add a second lane.

A [[superscalar]] processor fetches several instructions per cycle and starts all of them at once. Phones manage up to eight or ten.`,
        runs(
          'First:F D E M W - -|Second:F D E M W - -|Third:- F D E M W -|Fourth:- F D E M W -',
          [],
          true,
        ),
      ),
      page(
        'The slots stay empty',
        `Two lanes, but nobody next to you. That happens a lot, because many instructions have to wait for each other.

On average, real programs reach two or three per cycle on a core that could do eight.`,
        compare(
          'Independent=a = 1, b = 2, c = 3, d = 4: done in **2 cycles**.',
          'A chain=a = 1, b = a + 1, c = b + 1, d = c + 1: it takes **4 cycles**, and half of the slots are empty.',
          runs('Slot 1:a c - -|Slot 2:b d - -', [], true),
          runs('Slot 1:a b c d|Slot 2:- - - -', [], true),
        ),
      ),
    ],
    [
      page(
        'How wide is it worth it?',
        `Why not start a hundred at once? Then every program would be done in no time.

It’s a race against the program. At some point, there’s just nothing left that could be done at the same time.`,
        python(
          `width = 4  # try 8
independent = [2, 1, 4, 2, 1, 3, 2, 3]  # found in each tick

started = sum(min(n, width) for n in independent)
# More places don't help if there's nobody to fill them.
print("started:", started, "used:",
      round(100 * started / (width * len(independent))), "%")`,
          'Double the width: `8`.',
          'width = 4 ~> width = 8',
          'used: 28 %',
        ),
      ),
      page(
        'It takes more than lanes',
        `If you want to start eight instructions, you have to fetch eight, decode eight, and read sixteen registers, in every single cycle. And all of them have to be compared with each other to see who depends on whom.

Twice the width means four times as many comparisons. That’s why the step from four to eight took more than twenty years.`,
        bars('2 wide|4 wide|8 wide', [1, 6, 28], 'Pairs to compare in each cycle'),
      ),
    ],
    [],
    [
      'A processor can start several instructions at once, as long as they don’t depend on each other. Does the second one need something from the first?',
      'Eleven instructions in four cycles. With two per cycle, only eight get through. So how many have to start at the same time?',
    ],
    [
      'Two lanes help only those who don’t have to drive one behind the other.',
      'The width says how many *could* start. It’s an upper limit, not a promise.',
    ],
    'They don’t share a single name.|Both just get a number.|The second one needs a.|It has to wait for the load.',
  ),
  lesson(
    [
      page(
        'Ten cooks and one egg',
        `An egg takes five minutes to boil. Ten cooks can’t do it in half a minute. Some things just take as long as they take, no matter how many people you put to work on them.

In a program, that’s the longest row of steps in which each one needs the one before. It’s called the [[critical chain]].`,
        stack('d needs c|c needs b|b needs a|a', 0),
      ),
      page(
        'Find the longest path',
        `Four steps: a and b, then c from both of them, and d from c. How long does it take, at 1 cycle each?

So you don’t count *how many* there are. You count *how deep* it goes.`,
        story(
          'Cycle 1=a and b don’t need anyone. Both start.|Cycle 2=c needs both. Now it can go.|Cycle 3=d needs c.|Done=Four instructions in **3 cycles**. More adders wouldn’t help.',
        ),
      ),
    ],
    [
      page(
        'Rebuild the chain',
        `You want to add up eight numbers. If you do it one after the other, you get a chain of seven.

It’s the same number of additions. But the depth has gone from seven to three.`,
        flip(
          'One after the other=((a+b)+c)+d … **7 steps**, one behind the other.',
          'In pairs=(a+b), (c+d), (e+f), (g+h), then two more rounds: **3 steps**.',
          runs('Adder:1 2 3 4 5 6 7', [], true),
          runs('A:1 5 7|B:2 6 -|C:3 - -|D:4 - -', [], true),
        ),
      ),
      page(
        'May the compiler do that?',
        `With whole numbers, yes. With floating-point numbers, no, not without being asked.

You know why: with rounding, (a + b) + c isn’t always the same as a + (b + c). The result could differ in the last digit. So the compiler leaves the slow chain as it is, unless you explicitly say that you don’t mind. That’s one of the reasons why some options carry names like *fast-math*.`,
        code(
          'float sum = 0;\nfor (int i = 0; i < n; i++)\n    sum += x[i];   // one long chain',
          [2],
          'C',
        ),
      ),
    ],
    [],
    [
      'A chain of steps that depend on each other can’t be hurried by adding workers. Which of these additions have to wait for another one?',
      'Four additions, 2 cycles each. The longest chain may take only four cycles. How long may it be, and how many chains does that make?',
    ],
    [
      'The longest chain sets the time, however many adders there are.',
      'If you break the chain into pieces, they can run side by side.',
    ],
    'None waits for another.|The second needs the first.|Each one needs the one before.',
  ),
  lesson(
    [
      page(
        'Two people named Alex',
        `In the office, there are two people named Alex. *Send this to Alex* leads to chaos. You need the last names, and everything’s clear.

In programs, it’s the same with registers. There are only 32 names, so they’re used over and over. Two instructions both write to R5, but they mean completely different things. Do they have to wait for each other?`,
        code('R5 = a + b\nc  = R5 * 2\nR5 = d + e     # a new R5\nf  = R5 - 1', [0, 2]),
      ),
      page(
        'Real and false dependencies',
        `There are three ways in which two instructions can be connected. Only one of them is unavoidable.

The last two are just a shortage of names. If there were enough of them, these problems wouldn’t exist.`,
        tiles(
          'Read what was just written=**Real.** The value has to exist before you can use it.|Write what is still being read=**False.** Use a different place, and nobody’s disturbed.|Write to the same place twice=**False.** Use two places.',
        ),
      ),
    ],
    [
      page(
        'A place for each result',
        `The solution: the processor has far more registers than names, often several hundred. Whenever something is written, it takes a fresh one and remembers which name belongs to it.

It’s called [[register renaming]]. The program doesn’t notice anything. It still says R5.`,
        walk(
          'Line 1=R5 = a + b. From now on, R5 stands for P1.|Line 2=c = R5 × 2 reads P1.|Line 3=R5 = d + e. Now R5 stands for **P2**. P1 stays where it is.|Line 4=f = R5 − 1 reads P2.',
          (i) => links('R5', 'P1|P2', i < 2 ? '0>0' : '0>1', 'Name|Real place'),
        ),
      ),
      page(
        'When is a place free again?',
        `At some point, all the [[physical registers|physical register]] are taken. When may P1 be used again?

Only when nobody can ask for it any more. That’s the case once the instruction that gave R5 a *new* place has become final. Until then, there might be a wrong guess or an error, and the old value would be needed again. So the chip is careful and keeps it a little longer.`,
        links('R5|R6|R7', 'P1|P2|P3|P4|P5', '0>1|1>2|2>4', 'Name|Real place'),
      ),
    ],
    [],
    ['', 'Someone may still need the old value in P2. So where should the new one go?'],
    [
      'Only the name was shared. The values had nothing to do with each other.',
      'As long as nobody’s place is overwritten, nobody has to wait.',
    ],
  ),
  lesson(
    [
      page(
        '“Order for table 8!”',
        `In a restaurant, nobody stands at the counter all evening, asking every minute whether the food’s ready. The kitchen calls out a number. If it’s yours, you get up.

Instructions sit in such a waiting room, the [[issue queue]]. When a result is finished, its name is called out: *P8 is ready!* Everybody who’s waiting for P8 wakes up.`,
        lanes('Adder|Waiting room', '0>1 P8 is ready!|1 Who needs P8?|1 MUL wakes up'),
      ),
      page(
        'Who may go?',
        `An instruction is ready when all of its inputs are there. Not earlier, and not later.

A real queue has a hundred or more places, and each of them listens to every call. It’s one of the hottest spots on the chip.`,
        python(
          `called = "P3"  # try "P9"
needs = {"first": ["P3", "P8"], "second": ["P3"], "third": ["P9"]}

# Everything it needs has to be the one that was called.
print("can start:", [n for n in needs if needs[n] == [called]])`,
          'Call `P9` instead.',
          'called = "P3" ~> called = "P9"',
          "can start: ['third']",
        ),
      ),
    ],
    [
      page(
        'The order changes',
        `That’s the heart of the matter: the instructions no longer run in the order in which you wrote them. They run in the order in which their inputs arrive.

This is called [[out-of-order]] execution. Whoever’s ready goes ahead. Whoever’s waiting doesn’t block anyone.`,
        flip(
          'In order=The LOAD takes 5 cycles, and everyone behind it waits.',
          'Out of order=Whoever doesn’t need the LOAD goes ahead.',
          runs(
            'LOAD:L L L L L - - -|ADD:- - - - - a - -|SUB:- - - - - - s -|MUL:- - - - - - - m',
            [],
            true,
          ),
          runs(
            'LOAD:L L L L L - - -|ADD:- a - - - - - -|SUB:- - s - - - - -|MUL:- - - - - m - -',
            [],
            true,
          ),
        ),
      ),
      page(
        'If several are ready',
        `Sometimes four are ready, but there’s only one multiplier. Who gets it?

Usually the *oldest* one. Why? The older an instruction is, the more others are likely to be waiting for it. It’s a rule of thumb, not a law. A perfect choice would take longer to make than it saves.`,
        stack('Oldest: goes first|Second: waits|Third: waits|Youngest: waits', 0),
      ),
    ],
    [],
    [
      'The multiplication has everything except P8. It’s asleep in the waiting room, so what is it listening for?',
      'It needs *both* values. One is there in cycle 1. When does the other one arrive?',
    ],
    [
      'It’s not a certain time it’s waiting for, but a certain name.',
      'The last missing part decides when it can start.',
    ],
  ),
  lesson(
    [
      page(
        'At the bakery counter',
        `Four people order at the same time. The one who wants a roll is served in a second. The one with the birthday cake takes ten minutes. Everyone gets their things as soon as they’re ready.

But the *receipts* are written in the order in which people came. If something’s wrong with the first one, none of the later ones count yet. For processors, that’s a surprisingly good rule.`,
        strip('done|busy|done|done', [0], '1st|2nd|3rd|4th'),
      ),
      page(
        'The great list',
        `Every instruction gets a place in a long list, in the order of the program. This is the [[reorder buffer]].

Working is chaos, finishing is order. From the outside, it looks as if everything had happened neatly one after the other.`,
        labels(
          'row',
          'Join=An instruction gets the next free place in the list. In program order.|Work=It’s carried out as soon as its inputs are there. In **any** order.|Done=A check mark is set in the list.|Retire=When it’s at the front and has its check mark, its result becomes official. In program order again.',
        ),
      ),
    ],
    [
      page(
        'Why not just let them go?',
        `Wouldn’t it be faster if everyone became official as soon as they’re done?

It’s also needed for wrong guesses. Whatever comes after the wrong branch is simply crossed off the list.`,
        python(
          `fails = "b"  # try None
order = ["a", "b", "c"]
already_official = ["a", "c"]  # c was in a hurry

late = order.index(fails) if fails else 99
# After an error in b, c should never have happened.
wrong = [x for x in already_official if order.index(x) > late]
print("can't be undone:" if wrong else "all good", *wrong)`,
          'Take away the error: `fails = None`.',
          'fails = "b" ~> fails = None',
          'all good',
        ),
      ),
      page(
        'How long is the list?',
        `It has room for 500 or even 600 instructions these days. All of them are under way at the same time.

That’s so that a slow load doesn’t stop everything. While it takes 200 cycles, the core can look further ahead and find something else to do. But at some point, the list is full. Then even the fastest core stands still and waits for one single number.`,
        bars(
          '1995|2010|2025',
          [40, 128, 576],
          'Instructions in progress at once, for typical large cores',
        ),
      ),
    ],
    [],
    [
      'Instructions may finish in any order. But they become official in the order in which the program listed them. Start at the top and stop at the first one that isn’t done.',
      'The add finished early. But who’s in front of it, and when are they done?',
    ],
    [
      'Being done isn’t enough. Everyone in front of you has to be done, too.',
      'The oldest one holds up all the others, even if they’ve been ready for a long time.',
    ],
    'It’s the oldest, and it’s done.|All before it are done.|This one holds everything up.|Done, but it has to wait.|Done, but it has to wait, too.',
  ),
  lesson(
    [
      page(
        'The letter in the outbox',
        `You’ve written a letter. It’s still in the outbox on your desk. A coworker asks: *what did you write to the Smiths?* Do you say *wait until it’s been delivered*? No, you look in the outbox.

A processor has an outbox like that as well: the [[store buffer]]. Values wait there until they may go to memory.`,
        links('5 for address 40|3 for address 52', 'Memory 40|Memory 52', '0>0|1>1', 'Waiting|Later'),
      ),
      page(
        'Why let them wait at all?',
        `A store could be on the wrong path. If it had already written to memory, there’d be no way back.

So a program doesn’t have to wait for its own stores. That’s a big win, since writing is slow and nobody needs an answer.`,
        walk(
          'Calculate=Address and value are known. Both go into the buffer.|Wait=Perhaps an earlier branch isn’t decided yet.|Retire=The store is official.|Write=Now it moves to memory, whenever there’s a gap.',
        ),
      ),
    ],
    [
      page(
        'What if the address isn’t known?',
        `In front of the load, there’s a store whose address is still being calculated. Is it the same one?

Processors guess here as well. They even remember which loads were wrong before, and let those wait next time.`,
        python(
          `store_to = 80  # turns out later, try 40
load_from = 40

# The load didn't wait. It took a chance and read right away.
if store_to == load_from:
    print("bad luck, do it again")
else:
    print("lucky, a lot of time saved")`,
          'Let it be the same address: `store_to = 40`.',
          'store_to = 80 ~> store_to = 40',
          'do it again',
        ),
      ),
      page(
        'A small detour',
        `One case is annoying. You write one byte and then read four, and the byte is one of them. Now part of the answer is in the buffer, and the rest is in memory.

Most chips can’t put that together. They wait until the buffer is empty, which takes a dozen cycles. You’ll rarely notice it. But if a program is inexplicably slow, this is one of the more exotic suspects.`,
        strip('?|?|7|?', [2], 'memory|memory|buffer|memory'),
      ),
    ],
    [],
    [
      'The store is waiting to write a 7 to address 12. Now someone wants to read address 12. What would be right, seen from the program?',
      'The value 6 isn’t in memory yet. For which address is a store with this value waiting?',
    ],
    [
      'Whoever reads has to see what was written last, even if it’s still on its way.',
      'Look among the waiting ones first, and only then in memory.',
    ],
  ),
  lesson(
    [
      page(
        'Stop the film',
        `In a film, someone falls off a ladder. You press *pause*. Everything before that moment has happened, and nothing after it has. It would be strange if the ambulance were already in the picture.

But inside a processor, the ambulance has often been there for a while: later instructions are already done. For an [[exception]], this has to be hidden.`,
        strip('done|done|error|done|busy', [2], '1st|2nd|3rd|4th|5th'),
      ),
      page(
        'Clean up, then report',
        `The trick is to wait. An error isn’t reported when it *occurs*, but when its instruction is up next in the list.

What the operating system finds then is called a [[precise exception]]. Seen from outside, it stopped at exactly one place.`,
        walk(
          'Error=The third instruction fails. It’s only noted in the list.|Wait=The first and the second become official.|Its turn=The third is at the front. *Now* it’s reported.|Clean up=Everything after it is crossed off.',
        ),
      ),
    ],
    [
      page(
        'An error that never was',
        `Here’s a special case. The faulty instruction is on the wrong path of a branch.

It sounds like a detail, but it’s essential. Otherwise, programs would crash because of things they never did.`,
        python(
          `right = False  # was this way guessed right? try True
error = "divided by zero"

# The error waits in line like everything else.
if right:
    print("report the error:", error)
else:
    print("thrown away, nobody ever hears of it")`,
          'Let the guess be right: set `right` to `True`.',
          'right = False ~> right = True',
          'report the error',
        ),
      ),
      page(
        'Once upon a time, it was imprecise',
        `In the 1960s, there were computers that simply said: *there was an error, somewhere around here*. You had to find out yourself which instruction it was.

With fast computers, people had to live with that for a while. Today, it’d be unthinkable. When a page is missing in memory, the operating system fetches it and starts again at *exactly* the right instruction. That happens thousands of times per second, and you never notice.`,
        versus('Imprecise: Somewhere near 1,200', 'Precise: Exactly at 1,208'),
      ),
    ],
    [],
    [
      'In the program, there’s an order. What would be done and what wouldn’t if the instructions had run one after another?',
      'The third one fails, and nothing after it may count. Which instructions come before it in the program?',
    ],
    [
      'Everything before the error counts, and nothing after it does, no matter what’s already been calculated.',
      'Being finished gives nobody the right to stay. Only the place in line counts.',
    ],
  ),
  lesson(
    [
      page(
        'The toll booth',
        `At the toll booth, two cars can go through at once. But if the first in line is looking for change, it doesn’t matter how ready the others are.

This has a name: *head-of-line blocking*. You’ll find it at the supermarket, in network routers, and in the [[reorder buffer]].`,
        strip('ready|searching|ready|ready|ready', [1], '1st|2nd|3rd|4th|5th'),
      ),
      page(
        'Follow the exit',
        `Six instructions, two exits per cycle. The third one, the LOAD, takes until cycle 4.

In cycles 2 and 3, nobody leaves, although three of them are done. In the end, that’s not a loss: they used the time to work.`,
        walk(
          'Cycle 1=The first two are done and leave.|Cycles 2, 3=The third is still loading. Nobody leaves.|Cycle 4=The LOAD arrives. The third and fourth leave.|Cycle 5=The fifth and sixth follow.',
          (i) =>
            strip(['go|go|LOAD|ok|ok|ok', '-|-|LOAD|ok|ok|ok', '-|-|go|go|ok|ok', '-|-|-|-|go|go'][i]),
        ),
      ),
    ],
    [
      page(
        'The big picture',
        `At the front, order. In the middle, chaos. At the back, order again.

Everything you’ve learned in the last three units comes together here. This is what a fast core looks like today.`,
        labels(
          'row',
          'Fetch=In order, along the predicted path. Up to eight per cycle.|Rename=Each result gets a place of its own.|Wait=Whoever has all their inputs is ready.|Execute=Out of order, on ten or more units.|Retire=In order. Only now does it count.',
        ),
      ),
      page(
        'What was it all for?',
        `All this machinery has one goal: your program should run as if it were being carried out one instruction at a time, only faster. You write simple code, one line after the other, and never see what’s going on.

It’s an incredible effort for an illusion. The part of a core that really calculates takes up only about a tenth of its area.`,
        waffle('Calculating:10|Keeping order:45|Memory in the core:45'),
      ),
    ],
    [
      page(
        'The best trick doesn’t help',
        `A core that looks 500 instructions ahead still gets stuck if a number has to come from main memory.

So the next big question isn’t how to calculate faster. It’s how to keep the right data close.`,
        tiles(
          'Superscalar=Starts **several** per cycle.|Renaming=Gets rid of **false** dependencies.|Out of order=Whoever’s **ready** goes first.|Reorder buffer=Makes it look as if everything had gone **in order**.',
        ),
      ),
    ],
    [
      'Two could leave per cycle. A is done. Who’s next in line, and what are they doing?',
      'In the first cycle, only one can go. After that, B gets done. From then on, two at a time.',
    ],
    [
      'One that isn’t done is enough to hold up everyone behind it.',
      'As soon as the obstacle is gone, the others follow quickly.',
    ],
  ),
]
