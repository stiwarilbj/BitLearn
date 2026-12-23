import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  branch,
  code,
  compare,
  dial,
  lanes,
  lengths,
  lesson,
  links,
  loop,
  page,
  runs,
  sim,
  story,
  strip,
  table,
  tiles,
  waffle,
  walk,
} from '../../read/model.ts'

export const branches = [
  lesson(
    [
      page(
        'A fork at full speed',
        `You’re driving 70 miles an hour, and the road splits. The sign with the names is only *behind* the fork. You can stop and look. Or you take the way you usually take, and turn around if it was wrong.

A processor has the same problem at every *if*. The condition is only known a few stages later, but the next instruction has to be fetched *now*.`,
        branch('if x > 0{yes~Go left;no~Go right}'),
      ),
      page(
        'What does stopping cost?',
        `Every fifth or sixth instruction is a [[branch]]. In a modern pipeline, it takes about 15 cycles until the answer’s there.

So it guesses. That’s called [[branch prediction]]. Whatever it does until the answer’s there is only provisional.`,
        python(
          `right = 0  # percent, 0 means it always waits, try 90
wait = 2  # ticks lost each time

# About every fifth instruction is a branch.
average = 1 + 0.2 * (100 - right) / 100 * wait
print("ticks for each instruction, on average:", average)`,
          'Guess right nine times out of ten: `right = 90`.',
          'right = 0 ~> right = 90',
          'average: 1.04',
        ),
      ),
    ],
    [
      page(
        'Guess, then check',
        `This little loop goes around three times. After each jump, two instructions have been fetched for nothing. They're crossed out in the picture, and the time they took is lost.

If the processor guesses that the loop goes on, the right instructions are already there. And if it's wrong, nothing bad happens. The wrong ones are thrown away before they've changed anything. Only a bit of time is gone.`,
        sim(
          'pipe',
          {
            code: `MOV R1, 3
again: SUB R1, R1, 1
CMP R1, 0
BNE again
MOV R2, 7`,
            forward: true,
            guess: false,
          },
          'Let it guess, and get through the loop without throwing anything away.',
          'flushed=0 count>=11',
        ),
      ),
      page(
        'How good are they?',
        `You’d think that it’s about fifty-fifty. It isn’t. Good predictors are right in more than 95 of 100 cases, often even 99.

How can that be? Because programs are creatures of habit. An error check almost never finds an error. A loop almost always goes around again. If you know what happened yesterday, you’re pretty good at guessing what happens today.`,
        waffle('Right:97|Wrong:3'),
      ),
    ],
    [],
    [
      'When a program reaches a fork, the processor doesn’t know yet which way it will go. So it guesses and keeps running. What’s that work worth in each case?',
      'The loop starts again at address 16, but the branch hasn’t been decided yet. Which guess sends the processor back there?',
    ],
    [
      'A right guess costs nothing. A wrong one costs about as much as waiting would have.',
      'The guess decides what’s fetched next, long before the condition is known.',
    ],
    'The work counts, as if it had been known.|It was the wrong work.|Nothing was started, so nothing’s lost or won.',
  ),
  lesson(
    [
      page(
        'Always the same answer',
        `*Is it going to rain tomorrow?* If you live in the desert, you just always say no. You’ll be right 350 days a year, without a single instrument.

The first processors predicted just like that: always *jump*, or always *don’t jump*. It’s written into the circuit and costs nothing at all.`,
        strip('dry|dry|dry|dry|rain|dry|dry|dry', [4]),
      ),
      page(
        'Backward means loop',
        `There’s a little trick to make it better. Look at the direction of the jump.

This rule has a long name: *backward taken, forward not taken*. It’s right about two times out of three, and that’s without any memory.`,
        tiles(
          'It jumps **back**=That’s probably the end of a loop. Guess: it **jumps**.|It jumps **forward**=That’s probably skipping an *if*. Guess: it **doesn’t**.',
        ),
      ),
    ],
    [
      page(
        'How long is the loop?',
        `Here, the guess is always *it jumps*. The loop jumps three times and then doesn't, so one guess in four is wrong. T stands for *taken*, and N for *not taken*. How does it look if the loop goes around more often?

For long loops, it's nearly perfect. But a loop with only three rounds, inside a larger one, makes the same mistake again and again. It has no memory, so it can't learn from it.`,
        sim(
          'predict',
          { pattern: 'TTTN', kind: 'taken' },
          'Make the loop longer until the guess is right at least 85% of the time.',
          'rate>=85',
        ),
      ),
      page(
        'You can help',
        `In some languages, you can tell the compiler which way is the likely one. It then arranges the program so that the common path runs straight ahead.

That doesn’t change the guess in the chip. But the instructions that are needed most often are next to each other, and that helps in another place, as you’ll see. For most programs, it isn’t worth the trouble. For a function that runs a billion times a day, it is.`,
        code('if (error) [[unlikely]] {\n    report(error);\n}\nprocess(data);', [0], 'C++'),
      ),
    ],
    [],
    [
      '',
      'The guess is always “doesn’t jump”. So it’s right only when the branch really falls through. How many T may there be if three of eight guesses should be right?',
    ],
    [
      'For a loop, even the simplest guess is surprisingly good.',
      'A fixed guess is right exactly as often as the program happens to agree with it.',
    ],
  ),
  lesson(
    [
      page(
        '“Same as yesterday”',
        `What will the weather be like tomorrow? If you always say *like today*, you’re right surprisingly often. You only need to remember one thing.

A processor can do that, too. For each [[branch]], it remembers a single bit: did it jump last time or not? Next time, it bets on the same.`,
        links(
          'Branch at 40|Branch at 72|Branch at 96',
          'Jumped|Didn’t jump',
          '0>0|1>1|2>0',
          'Which one|Last time',
        ),
      ),
      page(
        'It learns quickly',
        `Compared with a fixed guess, that’s real progress. If a branch changes its habits, the prediction follows after one mistake.

It’s perfect for anything that stays the same for a long time and then changes for a long time.`,
        walk(
          'Start=The bit says “jump”.|First=It jumps. The guess was right.|Then=It doesn’t jump. Wrong! The bit flips to “don’t jump”.|From now on=It doesn’t jump again. Right.',
        ),
      ),
    ],
    [
      page(
        'Too quick to judge',
        `One rainy day in July, and the forecast says: rain again tomorrow. That's just as wrong. This predictor always expects the same as last time. After a loop has ended, it makes two mistakes: one at the end and one at the next start.

It has no patience. A single exception turns everything around, and that costs twice. The worst case is a branch that changes every time. Then this method is worse than flipping a coin. It's reliably wrong.`,
        sim(
          'predict',
          { pattern: 'TTTTN', kind: 'one' },
          'Find a pattern that this predictor gets wrong *every single time*.',
          'rate=0',
        ),
      ),
      page(
        'Many branches, little space',
        `A program has thousands of branches. The table for them has perhaps 4,096 entries, and the last few bits of the address say which one is used.

So two branches can end up with the same entry and confuse each other, like two people who share a mailbox. It’s annoying, but not dangerous. It’s only a guess, after all, and each guess gets checked.`,
        links(
          'Branch at 0x1040|Branch at 0x5040|Branch at 0x1088',
          'Entry 040|Entry 088',
          '0>0|1>0|2>1',
        ),
      ),
    ],
    [],
    [
      'The simplest predictor remembers one thing: what happened last time. Compare each outcome with the one right before it. Where do they differ?',
      'The index starts at 0. Find the exit, the N, and then look at what comes right after it.',
    ],
    [
      'A single surprise leads to two mistakes: one now, and one when things go back to normal.',
      'After an exit, it still believes in “no jump”, just when the loop starts again.',
    ],
    'This is where it starts.|The same as before.|Still the same as before.|It expected another T.|It had just learned N.|Back to normal again.|Still the same as before.|The next surprise.',
  ),
  lesson(
    [
      page(
        'An old friend is late',
        `A friend has always been on time, and today they’re late. Do you now think that they’re unreliable? No. You think: something must have come up. If it happens a second time, you start to wonder.

That’s patience, and it can be built with two bits. It’s called a [[saturating counter]]: it goes from 0 to 3 and stops at both ends.`,
        strip('0|1|2|3', [2, 3], 'surely not|rather not|rather yes|surely yes'),
      ),
      page(
        'One up, one down',
        `In this loop, the predictor with one bit is wrong twice per round. Now give it a counter with four positions, from *surely not* to *surely yes*. One exception moves it by one step, and that's not enough to change its mind.

That's one mistake per run instead of two. Just one more bit has cut it in half. Always betting on *jump* would do just as well here, but only here. The counter also handles branches that almost never jump.`,
        sim(
          'predict',
          { pattern: 'TTTTN', kind: 'one' },
          "Choose a predictor that's right 80% of the time with this loop.",
          'rate>=80',
        ),
      ),
    ],
    [
      page(
        'More patience?',
        `If two bits are better than one, would three be better still?

People have tried it all. Two bits are a sweet spot, and you’ll find them in many places on a chip.`,
        python(
          `steps = 4  # try 16
really = "T" * 20 + "N" * 20

at, mistakes = steps - 1, 0
for answer in really:
    mistakes += (at >= steps // 2) != (answer == "T")
    at = min(steps - 1, at + 1) if answer == "T" else max(0, at - 1)
# Patience helps against exceptions, but hurts when things change.
print("mistakes:", mistakes)`,
          'Make it much more patient: `steps = 16`.',
          'steps = 4 ~> steps = 16',
          'mistakes: 8',
        ),
      ),
      page(
        'Up to about 90%',
        `With a table full of such counters, a processor is right around nine times out of ten. In 1981, that was a sensation.

Is it enough? With 15 cycles lost each time and a branch at every fifth instruction, no. Out of 100 instructions, 20 are branches, and 2 are wrong. That’s 30 lost cycles. We need something better.`,
        bars('Always the same|One bit|Two bits', [65, 82, 90], 'Right guesses in percent, typical'),
      ),
    ],
    [],
    [
      'With two bits, a predictor needs two surprises in a row before it changes its mind. Go step by step: T is one up, N is one down, and there’s a ceiling at 3.',
      'It starts at 3 and says “jump” as long as it’s at 2 or 3. How many steps down does it take?',
    ],
    [
      'A single exception isn’t enough to change its mind.',
      'Only the second surprise in a row pushes it over the line.',
    ],
  ),
  lesson(
    [
      page(
        'There’s a system to it',
        `Your neighbor goes jogging every other day. *Like yesterday* is wrong every single time. A two-day rule would always be right.

Many branches have such rhythms: every other time, every fourth time, only when the previous *if* was true. A single counter can’t see that. It has to know what came *before*.`,
        strip('run|rest|run|rest|run|rest|?', [6]),
      ),
      page(
        'Remember the pattern',
        `This branch jumps twice and then doesn't, over and over. For you, it's obvious what comes next. A counter doesn't see it. It only knows that *jump* is more common.

So don't keep just one counter. Keep one for each history. Then it's no longer about *how often*. It's about *after what*. The last few outcomes are the [[branch history]], and after two jumps, the answer has always been no.`,
        sim(
          'predict',
          { pattern: 'TTN', kind: 'two' },
          'Find a predictor that sees through the pattern completely.',
          'rate=100',
        ),
      ),
    ],
    [
      page(
        'Branches know each other',
        `It gets even better: one branch often tells you something about the next one.

That’s why good predictors look at the last few *hundred* branches, whichever ones they were.`,
        python(
          `x = 12  # try 7

first = x > 10
# If it's more than 10, it's more than 5 as well.
print("first:", first)
print("second:", "yes, for sure" if first else "must be checked")`,
          'Let the first one be no: `x = 7`.',
          'x = 12 ~> x = 7',
          'second: must be checked',
        ),
      ),
      page(
        'A bit of machine learning',
        `The best predictors today keep several tables: one for short histories, one for medium and one for very long ones. The longest that has something to say wins.

Others use tiny neural networks that learn while the program is running. They have about one nanosecond for each answer, and they’re right in more than 97% of cases. It’s probably the most widespread use of machine learning, and hardly anyone knows about it.`,
        table(
          'History,Good for/none,habits/short: 5 branches,small rhythms/long: 200 branches,distant connections',
        ),
      ),
    ],
    [],
    [
      'T, N, T, N. What does the last outcome tell you here? And what does the next one do?',
      'There are eight outcomes in all. Work out for each predictor how many it gets right.',
    ],
    [
      'If something keeps alternating, “same as last time” is always wrong.',
      'The clever one isn’t always the best. It depends on the pattern.',
    ],
  ),
  lesson(
    [
      page(
        'Turn, but where to?',
        `*At the next light, turn.* Yes, but to where? For the processor, the direction isn’t enough. It needs the address of the next instruction, and it needs it right away.

The target is in the instruction. But at this point, the instruction hasn’t even been decoded. It isn’t even known that it *is* a [[branch]].`,
        lanes(
          'Fetch|Decode',
          '0 Gets what’s at 40|0>1 Take a look|0 What comes next?|1>0 It was a jump to 28',
        ),
      ),
      page(
        'Look it up',
        `So the processor keeps a small address book: *the last time I was at 40, it went to 28*. This is the [[branch target buffer]].

If the address is in there, the processor knows three things at once: that it’s a branch, whether it’ll jump, and where to.`,
        walk(
          'Address=The PC says 40.|Look up=Is there an entry for 40? Yes.|Guess=It’ll probably jump.|Target=28. In the very next cycle, it’s fetched from there.',
        ),
      ),
    ],
    [
      page(
        'When the target keeps changing',
        `Most branches always go to the same place. But one kind doesn’t.

The solution is lovely: a small [[stack]] inside the processor. With each call, the return address goes on it, and with each return, it comes off.`,
        python(
          `use_stack = False  # try True
calls_from = [104, 208, 312]  # one function, three callers

right, last = 0, None
for back_to in calls_from:
    # A call leaves the way back on the stack.
    guess = back_to if use_stack else last
    right += guess == back_to
    last = back_to
print("right:", right, "of", len(calls_from))`,
          'Use a stack: set `use_stack` to `True`.',
          'use_stack = False ~> use_stack = True',
          'right: 3 of 3',
        ),
      ),
      page(
        'Always check',
        `An entry in the address book can be out of date. Perhaps a different program was running there a moment ago.

That’s why it’s checked every single time: the instruction is decoded, the real target is calculated, and the two are compared. If they differ, it’s treated like a wrong guess. The rule of this whole unit is: *guess boldly, check everything*.`,
        loop('Guess|Go on|Check|Learn'),
      ),
    ],
    [],
    [
      '“It jumps” is only half an answer. What else do you have to know before you can fetch the next instruction?',
      'Look through the table for the entry with target 3. Which address belongs to it?',
    ],
    [
      'Without a target, even the best guess is no use.',
      'The table is searched by the address of the branch, not by its target.',
    ],
  ),
  lesson(
    [
      page(
        'A wrong turn',
        `You took the wrong exit. What do you do? You go back to the fork. But you don’t start your whole journey over. Everything up to the fork was right.

After a [[misprediction]], it’s the same. The instructions behind the branch are thrown out, and those in front of it are kept. This is called a [[flush]].`,
        runs(
          'Branch:F D E M W - - -|Wrong 1:- F D - - - - -|Wrong 2:- - F - - - - -|Right:- - - F D E M W',
          [3],
          true,
        ),
      ),
      page(
        'Why is that possible?',
        `The wrong instructions have already calculated something. How do you undo that?

It’s just like writing in pencil. Only when you’re sure do you go over it in ink.`,
        python(
          `known = False  # is the "if" decided? try True
done = ["add", "if", "mul"]

final = []
for step in done:
    if step == "if":
        if not known:
            break  # nothing gets past it
        continue
    final.append(step)
print("final:", final)`,
          'Add the check for the “if”: set `known` to `True`.',
          'known = False ~> known = True',
          "final: ['add', 'mul']",
        ),
      ),
    ],
    [
      page(
        'What it costs',
        `In our short pipeline, a wrong guess costs two or three cycles. In a modern one, it’s 15 to 20, and up to eight instructions per cycle could have been done in each of them.

That’s why chip makers spend so much effort on the last few percent.`,
        dial(
          'Cycles lost each time',
          '3|*15|20',
          (n) =>
            'With {} cycles lost and 2 wrong guesses per 100 instructions, that’s **' +
            2 * n +
            ' extra cycles** for every 100.',
        ),
      ),
      page(
        'A trace remains',
        `For a long time, everyone thought that a wrong path left nothing behind. In 2018, researchers showed that this isn’t quite true.

The results disappear, but the memory near the core has changed: some values are now faster to reach than before. By measuring the time, you can work out what the processor saw on the wrong path. The attack is called *Spectre*. It affected nearly every computer in the world.`,
        lengths('Touched before:4|Never touched:200', 'cycles', 'The time gives it away.'),
      ),
    ],
    [],
    [
      'Which instructions are only there because of the wrong guess? Everything older than the branch was needed in any case.',
      'The branch itself was right to be there. Which entries came in only after it, from the wrong road?',
    ],
    [
      'The wrong path is erased, and what came before it stays.',
      'Anything that may still be wrong must not leave a mark anywhere.',
    ],
  ),
  lesson(
    [
      page(
        'What does guessing wrong cost you?',
        `Three numbers decide it. How many branches are there? How many of them are guessed wrong? And how much does each mistake cost?

You can turn any of these three knobs. The compiler can avoid branches, the predictor can get better, and the pipeline can be shorter.`,
        story(
          'Branches=Of 1,000 instructions, 200 are branches.|Wrong=5% of these: 10 wrong guesses.|Each=15 cycles are lost each time.|Together=10 × 15 = **150 cycles**. If the rest took 500, that’s 30% more.',
        ),
      ),
      page(
        'The sorted list',
        `Here’s a famous puzzle. A program adds up all the numbers over 128 in a long list. If you *sort* the list first, it runs several times faster. It’s the same numbers, with the same sum.

You now know more about this than most programmers. It’s one of the most-read questions on the internet about programming.`,
        python(
          `numbers = [3, 9, 1, 8, 2, 7, 4, 6]  # try sorted([...])

answers = ["yes" if n > 5 else "no" for n in numbers]
# "Like last time" is wrong at every change.
changes = sum(1 for a, b in zip(answers, answers[1:]) if a != b)
print(" ".join(answers))
print("changes:", changes)`,
          'Sort it first: use `sorted(...)`.',
          'numbers = [3, 9, 1, 8, 2, 7, 4, 6] ~> numbers = sorted([3, 9, 1, 8, 2, 7, 4, 6])',
          'changes: 1',
        ),
      ),
    ],
    [
      page(
        'Without any branch',
        `If a branch can’t be predicted, you can sometimes do without it. You calculate both and pick the right one.

With this, there’s nothing to guess. It’s worth it if both sides are short and it’s really unpredictable.`,
        compare(
          'With a branch=The processor has to guess. If it’s wrong, 15 cycles are lost.',
          'Without one=Both values are there, and a single instruction picks one. It’s always the same speed.',
          code('if a > b:\n    m = a\nelse:\n    m = b', [0]),
          code('CMP  a, b\nCSEL m, a, b, GT', [1]),
        ),
      ),
      page(
        'Small numbers, large effect',
        `From 95% to 98% doesn’t sound like much. But look at the mistakes: from 5 down to 2. That’s less than half.

For things that rarely go wrong, always look at how often they *fail*, not at how often they succeed. It’s the same with airbags, backups and vaccines.`,
        bars('95% right|98% right|99% right', [5, 2, 1], 'Mistakes in 100 guesses'),
      ),
    ],
    [
      page(
        'Guess boldly, check everything',
        `The pipeline is now nearly always full.

But it still processes one instruction after the other. If one of them has to wait, they all do, even those that could go ahead. Does it have to be that way?`,
        tiles(
          'One bit=Bets on **the same as last time**.|Two bits=Needs **two surprises** to change its mind.|History=Recognizes **patterns**.|Target buffer=Knows **where** it goes.',
        ),
      ),
    ],
    [
      '',
      '100 cycles are needed in any case, and 120 are allowed. How many mistakes at 5 cycles each fit into the rest?',
    ],
    [
      'How often, how wrong, how expensive: multiply the three, and you have the price.',
      'If you know your budget, you know how good the guesses have to be.',
    ],
  ),
]
