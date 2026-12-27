import {
  balance,
  boxes,
  branch,
  cheat,
  choose,
  code,
  dial,
  flip,
  lengths,
  lesson,
  loop,
  nest,
  page,
  parts,
  stack,
  strip,
  table,
  twig,
  waffle,
  walk,
  type Told,
} from '../../read/model.ts'
import { tree } from '../made.ts'

// The chance that at least one of n programs shows a mistake that one in a thousand shows
const chance = (n: number) => Math.round((1 - 0.999 ** n) * 100)
export default {
  1800: lesson(
    [
      page(
        'The tests you don’t think of',
        `Nel has written 40 small programs to test the compiler, and all of them work. But Nel wrote the compiler, too. Whoever forgets something while building will forget it while testing as well.

So let somebody test who doesn’t think at all. Dice can write programs: a name here, a minus there, a number that no sensible person would ever use. That’s called [[fuzzing]]. It’s cheap, it doesn’t get tired, and it has no idea what’s “normal”. That’s exactly what makes it so good.`,
        table(
          'Nel’s tests,What the dice wrote/show(4 ÷ 2),let c = b ÷ 4 with b = −3/if fog > 3,if a < b with a = 2147483647/a − b,a − b and then b − a',
        ),
      ),
      page(
        'Who knows the right answer?',
        `One thing is still missing. If a program comes from dice, nobody knows what it’s supposed to do. So how would you notice that something’s wrong?`,
        parts(
          'stack',
          'Without improving=Run it once as it is and once improved. Both have to do the same. That’s what our simulator does.|With somebody else’s compiler=The same program through two different compilers. If they disagree, at least one of them is wrong.|With a slow, simple twin=Walk through the tree directly. It’s slow, but it’s so short that you can read all of it.|Written differently=Put “if true” around the program. Nothing should change.',
        ),
      ),
    ],
    [
      page(
        'Every single one of them fell over',
        `Comparing two results like that is called [[differential testing]]. In 2011, a group at the University of Utah published what had come out when they did it with C compilers. Their dice, called Csmith, had been rolling for three years.

They had reported more than 325 bugs that nobody had known about. Every compiler they tested had crashed at some point. And every one had also, without a word, translated something wrong. Those were the tools that most of the world’s software is built with.`,
        boxes(
          'dice: one program|plain: result|improved: result|compare: the same?',
          'dice>plain|dice>improved|plain>compare|improved>compare',
          'compare',
        ),
      ),
      page(
        'How long do you have to roll?',
        `Say that one program in a thousand would show the mistake. Then a thousand programs aren’t enough to be sure that you’ll see it.`,
        dial(
          'Programs',
          '100|*1000|2000|5000',
          (n) =>
            `After {} programs, you’ve found it with a chance of **${chance(n)}%**. ${n < 1000 ? 'Most likely, you’ll think that all is well.' : n === 1000 ? 'In more than one of three cases, you’d go home without having seen it.' : 'So just keep rolling. The dice don’t mind.'}`,
          (n) => waffle(`found:${chance(n)}|not yet:${100 - chance(n)}`),
        ),
      ),
    ],
    [
      page(
        'Dice that learn',
        `If you roll nothing but letters, you’ll get “kq;)7(” a million times. The parser turns it away, and the back of the compiler never has anything to do. That’s why our dice only write programs that are valid.

There’s another trick. Watch which parts of the compiler are used. If a program gets somewhere nobody has been before, keep it, change it a little, and try again. With every round, you get into darker corners. You saw the numbers for that in the simulator: “never” meant that you still knew nothing about that part.`,
        loop('Take an old one|Change it a bit|Run it|New corner? Keep it'),
      ),
    ],
  ),
  1801: lesson(
    [
      page(
        '“It’s broken” isn’t enough',
        `The dice have found something: a program with 60 lines, two results, and one of them is wrong. You send it to the person who takes care of the compiler. What happens? Nothing, for weeks. Nobody likes to search through 60 lines written by dice.

If you send three lines instead, it’s often repaired on the same day. Then the mistake is almost visible with the naked eye. So before you report something, make it smaller. You’ll save the other person an afternoon, and sometimes you’ll find the reason yourself.`,
        code('let tide = 0 - 7\nshow(tide / 2)\n// as it is: -3   improved: -4', [2]),
      ),
      page(
        'Half, and then half again',
        `You don’t have to understand anything for this. Just cut off a large piece and look. In this example, lines c and f together are to blame.`,
        walk(
          'Left half=Take out a to d. Now it works, so at least one of those lines is needed. Put them back.|Right half=Take out e to h. It works again. So the guilty ones sit on both sides.|Quarters=Take out a and b. Still wrong! They can go for good.|Go on=Take out g and h, too. Still wrong. Four lines are left, and now you go on with single ones.|Done=Only c and f. If you take out either, it works.',
          (i) =>
            strip(
              'a|b|c|d|e|f|g|h',
              [
                [4, 5, 6, 7],
                [0, 1, 2, 3],
                [2, 3, 4, 5, 6, 7],
                [2, 3, 4, 5],
                [2, 5],
              ][i],
              [
                'out|out|out|out|in|in|in|in',
                'in|in|in|in|out|out|out|out',
                'out|out|in|in|in|in|in|in',
                'out|out|in|in|in|in|out|out',
                'out|out|in|out|out|in|out|out',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Ask exactly the right question',
        `This method is called [[delta debugging]], and Ralf Hildebrandt and Andreas Zeller described it in 2000. It needs only one thing from you: a test that says yes or no. It has to be a good one.

If you only ask “are the results different?”, you may be in for a surprise. In the end, you’ll have a tiny program that divides by zero, and that’s something else entirely. So ask for everything at once: it compiles, it doesn’t stop with an error, *and* the two results differ.`,
        branch('compiles?{yes~two results?{yes~leave it out;no~put it back};no~put it back}'),
      ),
      page(
        'Cutting along the branches',
        `Our machine needed 25 attempts, and 17 of them weren’t even programs anymore. If you know the language, you can cut more cleverly.`,
        flip(
          'By lines=If you take out the first line, a bracket is missing at the end. You’d have to hit all three at once.',
          'By branches=In the tree, the whole “if” hangs on one branch. Snip it off, and what’s left is a program for sure. A tool called C-Reduce has many such scissors just for C.',
          code('if bright > 50 {\n  show(bright)\n}\nshow(pause)', [0]),
          twig('(program (if > show) show)', 'if'),
        ),
      ),
    ],
    [
      page(
        'It works for time, too',
        `“It still worked in March.” Since then, there have been 1,000 changes. Which one broke it? You could look at all of them. Or you take the one in the middle and test it. Broken? Then it was in the first half. Again in the middle, and again. After 10 tests, you’ve got it.

Git can do that for you, and the command is called \`git bisect\`. Whether it’s lines, changes, settings or files: as long as you can ask “still wrong?”, you can keep halving.`,
        lengths('one after the other:1000|always halving:10', '', 'tests at most, for 1,000 changes'),
      ),
    ],
  ),
  1802: lesson(
    [
      page(
        'A lost morning',
        `In 1976, somebody at Bell Labs spent a whole morning looking for a bug that had been repaired long ago. The text was right, but nobody had compiled it again. The old version was still running. Stuart Feldman, a colleague, wrote a small tool because of that, and called it Make.

Make has a list: this is made from that. If the ingredient is newer than the result, the result has to be made again. That’s all there is to it, and half the world still uses it.`,
        table(
          'Result,Made at,Ingredient changed at,So/lamp.o,9:15,8:50,nothing to do/fog.o,9:15,10:42,again!!/program,9:16,fog.o is new,again!!',
        ),
      ),
      page(
        'When has something changed?',
        `That sounds like a simple question. But there are three good answers to it, and each one saves you more waiting than the one before.`,
        choose(
          'By its date|By its content|By what others see',
          [
            '{}: is the file newer than what was made from it? That’s quick to check. But if you add a space and take it out again, everything starts all over.',
            '{}: you calculate a short number from all of its letters, a [[fingerprint]]. The same number means the same content. If a step gives the same result as last time, the chain stops there.',
            '{}: whoever calls a function only needs its name and its types. If you change something inside, the others don’t have to know.',
          ],
          (i) =>
            code(
              [
                'fog.mw   10:42\nfog.o     9:15   too old',
                'fog.mw   a91f → 07c2   different\nfog.o    55e0 → 55e0   the same!',
                'fn measure(place: int) -> int {\n  // whatever happens in here\n}',
              ][i],
              [[1], [1], [0]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The longest chain decides',
        `If you do everything one after the other, our nine steps take 55 seconds. With two helpers, it’s 37, and with three it’s 35. And with a hundred? Also 35.

The reason is a chain in which everyone has to wait for the one before: sizes, fog, radio, main, link, tests. That’s 35 seconds, and no helper in the world can shorten that. It’s called the [[critical path]]. If you want to be faster, you have to shorten the chain, for example by letting main do without radio.`,
        lengths(
          'sizes:3|fog:6|radio:9|main:4|link and tests:13',
          's',
          'one after the other, whatever you do',
        ),
      ),
      page(
        'If the list is wrong',
        `All of this only works if the build knows who needs what. If something is missing from the list, you get the worst kind of mistake: it’s only there sometimes.`,
        parts(
          'grid',
          'Forgotten=lamp uses sizes, but it isn’t on the list. You change sizes, and lamp keeps using the old numbers.|Too much=Everybody lists everything, just in case. It’s never wrong, and it’s never quick.|The time gets in=A step writes today’s date into its result. So it’s different every day, and the chain never stops.|My computer=It uses a tool that’s only installed here. Everywhere else, something different comes out.',
        ),
      ),
    ],
    [
      page(
        'Same in, same out',
        `If a step always turns the same thing into the same result, something lovely happens. You don’t have to do it yourself. Somebody in your team has already compiled this version? Then take theirs. Large companies have shared shelves like that.

It also helps with trust. In 1984, Ken Thompson showed that a compiler can hide something in every program it makes, even in the next compiler, and there’s no trace of it in any text. How would you notice? Build your compiler with two others that have nothing to do with each other. Then let both results build the same text once more. If the bytes are identical, neither has slipped anything in. That only works with [[reproducible builds]].`,
        boxes(
          'A: one compiler|B: a stranger|A2: made by A|B2: made by B|compare: the same bytes?',
          'A>A2|B>B2|A2>compare once more|B2>compare once more',
          'compare',
        ),
      ),
    ],
  ),
  1803: lesson(
    [
      page(
        'You don’t have to do it all yourself',
        `Minnow has a front of its own, a middle and a back. That was the point of this course. But if you want to build a language that thousands of people use on all kinds of devices, you won’t want to write the back for each chip.

In 2000, a project began at the University of Illinois that does this for you: LLVM. You deliver the draft. It improves it and turns it into machine code for almost any chip. Swift, Rust, Julia and the C compiler Clang all do it like this. So your language can start with decades of work behind it.`,
        boxes(
          'Minnow: |Swift: |Rust: |LLVM: one draft|phone: |PC: |browser: ',
          'Minnow>LLVM|Swift>LLVM|Rust>LLVM|LLVM>phone|LLVM>PC|LLVM>browser',
          'LLVM',
        ),
      ),
      page(
        'The chip that’s in every browser',
        `There’s one more machine you should know, and it doesn’t exist as a chip. Every large browser understands [[WebAssembly]], in short: Wasm.`,
        walk(
          'A pile again=Like the machine in the last unit, it has a pile. Numbers go on top, and a plus takes two of them.|As bytes=“20” means get, and “6a” means plus. The number after “20” says which place. That’s 5 bytes for a sum.|Checked first=Before it runs, your browser checks everything: are the types right, is there really something on the pile? That takes one pass.|Then compiled=Only then does it turn into real machine words for your chip, by one of the compilers inside your browser.',
          (i) =>
            [
              stack('6|7', 1),
              strip('20|00|20|01|6a', [4], 'get|place 0|get|place 1|plus'),
              code(
                'get 0    // one number on the pile\nget 1    // two\nplus     // needs two, leaves one\nend      // promised: one. Right!',
                [3],
              ),
              strip('add|r0|r0|r1', [0], 'on your chip|||'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Locked up, and quick anyway',
        `A Wasm program can’t do anything on its own. It can’t open a file or draw a dot, and it can’t even see the time. Everything it wants to do has to be handed to it from outside. In our simulator, that’s \`flash\`, \`dark\` and \`show\`, and it’s also \`tick\`: with that, we can stop a program that never ends.

That’s why it’s also used outside of browsers, wherever somebody runs programs from strangers. In December 2019, it became an official standard of the web, next to HTML, CSS and JavaScript. Games, video editors and even the Python in this course run on it.`,
        nest('your computer|the browser|the page|the Wasm program', 3),
      ),
      page(
        'More than one draft',
        `LLVM’s draft is close to the machine. For some things, that’s too close. If you’re multiplying whole tables of numbers, you’d like to improve *that*, and not a million single jumps.`,
        flip(
          'High up=“Multiply these two tables.” One line, and you can still see what it’s about. You could swap the order or split up the work.',
          'Far down=Three loops and lots of jumps. It’s the same thing. But who could still tell?',
          code('C = multiply(A, B)', [0]),
          code('for i { for j { for k {\n  C[i][j] = C[i][j] + A[i][k] * B[k][j]\n} } }', [1]),
        ),
      ),
    ],
    [
      page(
        'Step by step down the stairs',
        `That’s why there’s MLIR, a kit for drafts that began at Google in 2019. You can invent your own words for your draft, a “dialect”. Many of them can stand in the same program. Then you go down one step at a time: from tables to loops, from loops to jumps, from jumps to the machine. On each step, you do the improvements that are easiest to see there.

It’s mostly used for calculations with huge tables of numbers, such as in machine learning. The idea is older than the tool, though: don’t throw away what you know until you have to.`,
        stack('tables|loops|jumps|machine words', 0),
      ),
    ],
  ),
  1804: lesson(
    [
      page(
        'The day before the light goes on',
        `Tomorrow, the old Lantern gets its new program. All desks have done their work, and only one signature is missing. Odo has had five last ideas overnight. Two of them would save more than all the others together.

You know what that means by now. An improvement has two sides: how much it saves, and whether it’s *right*. The first one is measured. The second one can’t be bought with any number of beats. For all numbers that there are, the same thing has to come out.`,
        balance('24 beats saved', '1 wrong light', 1),
      ),
      page(
        'One line, five desks',
        `Follow this line once more on its way through the office. At each desk, something is gone that’s no longer needed, and something new has been found out.`,
        walk(
          'Text=You wrote it. For the machine, it’s 18 characters and nothing else.|Words=The letters have become words. The spaces are gone.|Tree=Now it’s clear what belongs together: first the times, then the plus. The brackets are gone.|Draft=One small step per line, and each one has a name. The times has become a shift, because that’s always right.|Machine=The names are gone, too. There are only cups.',
          (i) =>
            [
              code('flash(far * 8 + 1)', [0]),
              strip('flash|(|far|*|8|+|1|)', [3, 5], '|||sign||sign||'),
              tree('far * 8 + 1', '*'),
              code('t1 = far << 3\nt2 = t1 + 1\nflash(t2)', [0]),
              code('shift r0, r0, 3\nadd r0, r0, 1\nflash r0', [0]),
            ][i],
        ),
      ),
    ],
    [
      page(
        'The most tempting ones were wrong',
        `Look at the savings. The three good ideas together save 5 beats, and the two bad ones save 24 on top of that. That’s no coincidence. What’s always right and saves a lot has usually been done long ago.

“Halve with a shift” is wrong for odd numbers below zero. “Times 8, divided by 8” is wrong as soon as times 8 no longer fits into 32 bits. Neither shows up if you only try 7. And you know a way to save both: if the compiler *knows* that \`far\` lies between 0 and 1,000, both are right. That’s what all the knowing was for.`,
        table(
          'Idea,Saves,Right for/far × 8 as a shift,3 beats,all/far − far is 0,1 beat,all/plus 0,1 beat more,all/far ÷ 2 as a shift,11 beats,not −1!!/× 8 ÷ 8 is nothing,16 beats,not 300000000!!',
        ),
      ),
      page(
        'What you could build next',
        `You now know how the tools that you use every day work inside. A lot of small, useful things are built in the same way. Tap one.`,
        parts(
          'grid',
          'A calculator with names=Words, a tree, and a walk through it. It’s done in an evening, and you’ll never read a formula the same way again.|A rule for your team=Go through the tree of your own programs and find what you don’t want in there. That’s a linter.|A language for settings=Small, with good error messages. The messages are what people will thank you for.|A backend for Pia’s Beacon=One cup, three words. Take Minnow’s draft and write the last desk yourself.',
        ),
      ),
    ],
    [
      page(
        'The light is on',
        `It’s evening. Nel turns the switch, and the Lantern starts to blink. Three short, three long, three short, just to test it. Next door, Pia answers.

Between your text and that light, there are 14 units of work. At every desk, somebody asked the same two questions: what do I know for sure, and what am I allowed to change? If you ask them too, you’ll write better programs. And the next time a compiler complains, you’ll know who’s talking to you.`,
        cheat(
          'The whole way',
          'Words: from letters to words|Tree: what belongs together|Names and types: what is meant, and does it fit|Draft: small steps that everybody understands|Knowing: what’s always true here|Improving: only if nothing changes|Machine: few cups, and the right words|Running: watch, clean up, bet|Trust: roll the dice, and look twice',
        ),
      ),
    ],
  ),
} as Record<number, Told>
