import {
  branch,
  chips,
  choose,
  code,
  compare,
  dial,
  film,
  flip,
  formula,
  labels,
  lesson,
  links,
  note,
  page,
  parts,
  steps,
  story,
  table,
  tiles,
  twig,
  versus,
  walk,
  wire,
  cheat,
  type Told,
} from '../../read/model.ts'
import { draftOf, tree, wordsOf } from '../made.ts'

const blink = 'repeat 3 {\n  flash(2)\n  dark(1)\n}'
const mult = [
  'push 2\npush 3\npush 4\nmul\nadd',
  'push 2\npush 3\npush 4\nmul\nadd',
  'push 2\npush 12\nadd',
  'push 14',
]

export default {
  1703: lesson(
    [
      page(
        'Somebody has to tell the lamp',
        `On a rock in the sea there’s a lighthouse, and Nel looks after it. The lamp is switched by a small old computer, which everybody calls Lantern. Ships know where they are by the rhythm of the light: this one shines for two beats, then it’s dark for one.

A new harbor means a new rhythm. For Nel, that’s one sentence. For Lantern, it isn’t anything at all. A machine can’t read sentences.`,
        film(
          'Now:6 -2 6 -2 6:long and calm|The new one:2 -1 2 -1 2 -1 2 -1 2 -1 2 -1:six times two beats, with a short break',
        ),
      ),
      page(
        'About twenty words, all of them tiny',
        `Every computer understands a fixed list of commands, and that list was decided when it was built. It’s called the [[instruction set]]. Lantern’s has about twenty of them. The chip in your phone has more than a thousand, but they aren’t any smarter.

Those were six of them. Notice what’s missing: there’s no “six times”, no “until morning”, and no names for things.`,
        parts(
          'grid',
          'set=Puts a number into one of four small cups, the registers.|add=Adds two numbers and keeps the result in a cup.|less=Compares two numbers. The answer is 1 for yes and 0 for no.|jump=Continues at another line instead of the next one.|ifnot … jump=Does the same, but only if a cup holds a 0.|flash=Switches the lamp on for a number of beats.',
        ),
      ),
    ],
    [
      page(
        'The same rhythm, twice',
        `With enough patience, you can say anything in tiny words. “Three times” turns into a cup that counts, a comparison, and a jump back to the start. That’s what you’ve just built from cards, and it’s what happens inside every computer when you write a loop.

On the left is how Nel would like to say it. The language is called Minnow, and Nel is making it up as we go. On the right is what Lantern needs.`,
        compare(
          'What Nel writes=Four lines. You can read them aloud.',
          'What Lantern gets=Eleven commands, and only four of them have to do with light.',
          code(blink),
          wordsOf(blink),
        ),
      ),
      page(
        'Every machine has its own words',
        `So why not just learn the machine’s words? People did that, for years. Then they bought a new machine and started again.

Pia looks after a lighthouse on the next island. The computer over there is called Beacon, and it’s a different make.`,
        choose(
          'Lantern|Beacon|A laptop|A phone|A browser',
          [
            'To add 1 to a number, you tell {} this. The result comes first, then the two things to add.',
            'To add 1 to a number, you tell {} this. It can only add into a cup that’s already in use.',
            'To add 1 to a number, you tell {} with an x86 chip this. The cup is called eax, for reasons from the seventies.',
            'To add 1 to a number, you tell {} with an ARM chip this. It looks close to Lantern’s way, but not close enough.',
            'To add 1 to a number, you tell {} this, in WebAssembly. No cups here: it works with a pile of numbers.',
          ],
          (i) =>
            code(
              [
                'add r0, r0, 1',
                'ADD A, 1',
                'add eax, 1',
                'add w0, w0, #1',
                'local.get 0\ni32.const 1\ni32.add\nlocal.set 0',
              ][i],
            ),
        ),
        2,
      ),
    ],
    [
      page(
        'A program that translates programs',
        `The way out is a translator. A [[compiler]] reads a program in one language, the [[source code]], and writes a program that does the same in another, usually the machine’s. You write the readable version once. The tiny words are somebody else’s problem.

It sounds obvious today. In the early fifties, it didn’t. Grace Hopper had a program working in 1952 that assembled other programs from ready-made pieces, and most people wouldn’t touch it. The first big compiler, for FORTRAN, was delivered in 1957. It took about 18 years of work, spread over a small team. By the end of this course, you’ll know what they needed all that time for.`,
        steps(
          'Nel writes Minnow|The compiler translates it, once|Lantern gets its tiny words|The lamp blinks, every night',
        ),
      ),
    ],
  ),
  1704: lesson(
    [
      page(
        'Two ways to use a foreign cookbook',
        `Imagine a cookbook in a language you don’t speak. You could ask a friend to stand next to you and read it out: “now two eggs”, you do it, “now stir”. Or you ask for a written translation, wait a day, and then cook from that, for years.

Programs have the same two ways. An [[interpreter]] reads your program and does what it says, right away. A compiler writes it down in the machine’s words, and is no longer needed afterward.`,
        compare(
          'Read it out=Starts at once. But your friend has to be in the kitchen every single time.',
          'Write it down=First you wait. After that, you don’t need your friend anymore.',
          wire('Program:0:0|Interpreter:1:0|Lamp:2:0', '0>1 every run|1>2 light', [1]),
          wire('Program:0:0|Compiler:1:0|Tiny words:1:1|Lamp:2:1', '0>1 once|1>2 writes|2>3 light', [2]),
        ),
      ),
      page(
        'The price of asking again',
        `Reading out sounds harmless, until there’s a loop. The interpreter has no memory for what it has already understood. In round 50, it looks at the same line again and works out again that “times” means multiply.`,
        dial(
          'Rounds',
          '1|*10|100|1000',
          (n) =>
            `A loop with {} rounds and three small parts in its line: the interpreter works out what to do **${(3 * n).toLocaleString('en-US')} times**. The compiler does that three times, ${n === 1 ? 'which makes no difference here.' : 'and then never again.'}`,
          (n) => ({
            art: 'columns' as const,
            unit: '',
            say: 'How often somebody has to think about the line',
            bars: [
              ['Read out', String(3 * n)],
              ['Written down', '3'],
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'It depends on how often you’ll run it',
        `In the simulator, the blinking program had to run four times a night before translating it paid off. The fog signal, with its sixty rounds, was worth it on the very first run. And a program that Nel rewrites every evening and runs once is best read out.

This is why both ways are still around. A script you use one time doesn’t need to be quick. A game that draws 60 pictures a second does.`,
        branch(
          'Will it run often, or for long?{no~Read it out;yes~Does it change all the time?{no~Translate it;yes~Both: start by reading out, translate the busy parts}}',
        ),
      ),
      page(
        'Languages aren’t born one or the other',
        `People say “Python is interpreted” and “C is compiled”. That’s a habit, not a law. It describes the usual tool, and most real tools mix both ways.`,
        walk(
          'C=A compiler such as GCC or Clang translates everything before the program starts. The computer runs its own words, and nobody is reading along.|Python=The usual Python first translates your file into simple steps for a machine that only exists as a program. Then it reads those steps out. The files in __pycache__ hold them.|JavaScript=The browser starts by reading out, so that the page appears quickly. Functions that turn out to be busy get translated while the page is running.|Java=Translated twice: once by the author, into steps for an imaginary machine, and once more on your computer, while it’s running.',
        ),
      ),
    ],
    [
      page(
        'What each way is good at',
        `Speed isn’t the only difference. An interpreter can stop in the middle of a line and show you everything it knows, which is wonderful for finding mistakes. A compiler sees the whole program before anything happens. So it can complain about line 80 even if nobody would have reached line 80 today.

This course is about writing it down. But you’ll meet the other way again near the end, in a machine that does both.`,
        cheat(
          'Read out or written down',
          'Read out: Starts at once, slow in loops|Written down: Takes a moment, then runs at full speed|Mistakes: The reader finds them when it gets there. The writer finds many before the start|Another machine? The reader comes along. The writer has to translate again|Most real tools: Do a bit of both',
        ),
      ),
    ],
  ),
  1705: lesson(
    [
      page(
        'Nobody translates in one go',
        `Turning text into machine words in a single step would be a nightmare. So compilers work like an office with a row of desks. Every desk gets a sheet of paper from the one before, does one small job, and passes on a new sheet.

Nobody at the third desk has ever seen your text. Nobody at the second one knows what Lantern’s words are. That ignorance is what keeps each job small.`,
        story(
          'Cut into words=Letters become words and signs.|Build a tree=Words become a sentence with structure.|Check the names=Does everything exist, and does it fit?|Write a draft=Small steps, for no machine in particular.|Improve it=Same light, less work.|Machine words=The draft becomes Lantern’s language.',
        ),
      ),
      page(
        'One line on its way through the office',
        `Follow \`flash(2 + 3 * 4)\` through the office. At each desk, it becomes something that the next one can work with, and a little more of the text you typed is gone.`,
        walk(
          'As text=Sixteen characters in a row, spaces included. To a computer, that’s sixteen numbers, and not even the 2 and the 3 mean anything yet.|As words=Now there are eight pieces, and each has a kind: a name, a bracket, a number, a sign. The spaces have done their job and are gone.|As a tree=The tree says what belongs together. The multiplication sits lower, so it happens first. No brackets needed.|As a draft=One small step per line. Whatever comes out of a step gets a name.|As a better draft=All the numbers were known already. Why should Lantern calculate that every night?|As machine words=Two words are left. That’s the whole line.',
          (i) =>
            [
              chips('f|l|a|s|h|(|2|·|+|·|3|·|*|·|4|)'),
              chips('flash|(|2|+|3|*|4|)', [0]),
              tree('flash(2 + 3 * 4)'),
              draftOf('flash(2 + 3 * 4)'),
              draftOf('flash(2 + 3 * 4)', ['fold', 'drop']),
              wordsOf('flash(2 + 3 * 4)'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Front, middle, back',
        `The desks fall into three groups. The [[front end]] understands your language: words, sentences, names. If it finds a mistake, you hear about it. The [[middle end]] improves the draft and has no idea which language it came from. The [[back end]] knows the machine, and nothing else.

In the simulator, the \`2 + 2\` never made it to the last desk. The middle had worked it out long before. And if you broke a line, everything after the desk that noticed stayed empty.`,
        labels(
          'row',
          'Front=Words, sentences, names. Knows your language.|Middle=Improves the draft. Knows neither side.|Back=Machine words, cups, order. Knows the chip.',
        ),
      ),
      page(
        'Who complains about what?',
        `You can often tell from an error message which desk it came from. Each of them only sees its own kind of mistake.`,
        choose(
          'flash(2 $ 3)|flash(2 + )|flash(tow)|flash(true)|flash(1 / zero)',
          [
            'With {}, the first desk complains. In this language, there’s no word or sign that looks like $.',
            'With {}, the second desk complains. All the words are fine, but it isn’t a sentence. Something has to follow the plus.',
            'With {}, the third desk complains. It’s a proper sentence about something that doesn’t exist.',
            'With {}, it’s the third desk again. The lamp needs a number of beats, and “true” isn’t one.',
            'With {}, nobody complains, although zero is 0. Dividing by it goes wrong when the program runs, and by then the office is closed.',
          ],
          (i) =>
            note(
              ['Desk 1, words', 'Desk 2, tree', 'Desk 3, names', 'Desk 3, names', 'On the night'][i],
              [
                'Sees: characters|Says: I don’t know this sign',
                'Sees: words in a row|Says: A value is missing',
                'Sees: the tree|Says: Nobody has made a “tow”',
                'Sees: the tree|Says: A number is needed here',
                'Sees: real numbers|Says: Can’t divide by zero',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Where this course goes from here',
        `You’ve seen every desk now, for about a minute each. The rest of the course sits down at them, one after the other, and stays for a while. First words and sentences, then names and types, then the draft and everything you can do with it. Machine words come last, and after them the question whether you can trust any of it.

Whenever you feel lost, come back to this picture. Every lesson belongs to one of these desks.`,
        table(
          'Desk,Gets,Passes on/Words,characters,words with a kind/Tree,words,a tree/Names,a tree,a tree that makes sense/Draft,the tree,small steps/Better draft,small steps,fewer small steps/Machine,small steps,Lantern’s words',
        ),
      ),
    ],
  ),
  1706: lesson(
    [
      page(
        'What the ship can see',
        `A captain out at sea has a book that says: two beats of light, one of darkness. The captain doesn’t know what Lantern does between two flashes, and couldn’t care less.

That’s the deal between you and a compiler. It must keep everything that can be observed from outside: light, text on a screen, files, the answer that comes back. Everything else belongs to the compiler. This is called the [[as-if rule]]: the program has to behave as if every line had been followed exactly.`,
        versus(
          'Has to stay: What appears on the screen; Files and messages; The order of both; The final answer',
          'May change: How many steps it takes; Which cup holds what; Whether a loop is still a loop; Whether a name still exists',
        ),
      ),
      page(
        'Six is six',
        `All of these programs light the lamp for six beats, and then it’s dark for one. From outside, there’s no way to tell them apart.`,
        choose(
          'The long way|With a loop|Straight|Too much of it',
          [
            '{}: two and four are added first. Two extra steps, same light.',
            '{}: three rounds of two beats. On the ship, three lights in a row without a break look like one long one.',
            '{}: just say six. This is what a good compiler leaves over from the other two.',
            '{}: a number is calculated and nobody ever looks at it. The compiler may throw that line away.',
          ],
          (i) =>
            code(
              [
                'let long = 2 + 4\nflash(long)\ndark(1)',
                'repeat 3 { flash(2) }\ndark(1)',
                'flash(6)\ndark(1)',
                'let spare = 40 * 40\nflash(6)\ndark(1)',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The trap below zero',
        `In the simulator, it’s tempting to replace the whole loop with \`turns * 2\`. With 5 turns, that’s right. With 20 as well. Then somebody enters minus 3, and the original says 0, because the loop never starts. The clever version says minus 6.

This is what makes the job hard. “It works for the numbers I tried” isn’t enough. A change is only allowed if it’s right for every number that can possibly turn up, including the silly ones.`,
        table('turns,The loop,turns × 2/−3,0,−6!!/0,0,0/1,2,2/5,10,10/20,40,40'),
      ),
      page(
        'When the rules say “anything goes”',
        `Some languages leave cases open on purpose. In C, a number that grows too large for its box has no defined meaning, and the compiler may assume that it never happens. That allows it to simplify more. It also means that a check you wrote may vanish.`,
        flip(
          'What was written=The idea: if a number gets smaller by adding 1, it must have run over. Sounds reasonable.',
          'What is left=The compiler argues: running over isn’t allowed, so this can’t be true, so the check is useless. It removes it, and the rules are on its side.',
          code('if (seats + 1 < seats) {\n  stop("too many");\n}\nseats = seats + 1;', [0, 1, 2]),
          code('seats = seats + 1;'),
        ),
      ),
    ],
    [
      page(
        'Two promises',
        `So a compiler makes two promises, and the first one always wins. The program means the same as before. And, if possible, it’s quicker.

You’ll see this fight in half of the lessons to come. Odo, who repairs things in Nel’s lighthouse, has a new trick every week. Most of them are brilliant, and some change the light. Finding out which is which is most of the work.`,
        cheat(
          'Before you change anything',
          'First: Does it still mean the same?|For which numbers? For all of them, also 0 and −3|In which order? Texts, files and lights stay in line|What if it stops halfway? Then it still has to stop there|Only then: Is it quicker?',
        ),
      ),
    ],
  ),
  1707: lesson(
    [
      page(
        'Every pair needs an interpreter',
        `Pia calls from the next island. Could Minnow run on Beacon too? And Odo has a language as well, a kind of Basic, and would like it to run on both.

At a meeting with four languages, you could hire an interpreter for every pair. Or you agree that everybody translates into English, and from English into their own. The more languages there are, the better the second plan looks.`,
        compare(
          'Everyone with everyone=Three languages and three machines make nine compilers.',
          'One in the middle=Three fronts, one draft, three backs. Seven parts, and each is smaller.',
          links('Minnow|Basic|Lisp', 'Lantern|Beacon|Phone', '0>0|0>1|0>2|1>0|1>1|1>2|2>0|2>1|2>2'),
          wire(
            'Minnow:0:0|Basic:0:1|Lisp:0:2|Draft:1:1|Lantern:2:0|Beacon:2:1|Phone:2:2',
            '0>3 front|1>3 front|2>3 front|3>4 back|3>5 back|3>6 back',
            [3],
          ),
        ),
      ),
      page(
        'Times or plus',
        `The whole argument is one of the simplest in this course. If everybody talks to everybody, you multiply. If everybody meets in the middle, you add.`,
        dial(
          'Languages',
          [1, 10, 4],
          (n) =>
            `With {} and five machines, you need **${n * 5}** direct compilers, or **${n + 5}** halves around one shared draft. ${n === 1 ? 'With just one, the draft is a detour.' : n < 4 ? 'The next language costs one half instead of five compilers.' : 'And the next one still costs one half.'}`,
          (n) => ({
            art: 'columns' as const,
            unit: '',
            say: 'Things to write',
            bars: [
              ['Direct', String(n * 5)],
              ['Shared', String(n + 5)],
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'The draft has to suit everybody',
        `A good meeting place isn’t easy to find. If the draft looks too much like Minnow, Odo’s Basic won’t fit. If it looks too much like Lantern, Beacon can’t do anything with it. It should be simple, exact, and nobody’s favorite.

People first dreamed of one draft for all languages in 1958, under the name UNCOL, and it never came. But a draft for a whole family of languages turned out to be possible. Compiler people call it an [[intermediate representation]], or IR.`,
        code(
          'fn main:\n  t1 = turns > 0\n  if t1 go B2 else B3\nB2:\n  flash(turns)\n  turns = turns - 1',
          [2],
          'No brackets, no cups, no “while”. Every language can end up here, and every machine can start here.',
        ),
      ),
      page(
        'Improve once, and everybody gains',
        `There’s a second reason, and in the long run it’s the bigger one. All the clever improvements work on the draft. Write one, and it helps every language on every machine.`,
        parts(
          'row',
          'C and C++=The compiler Clang turns them into LLVM’s draft.|Rust=Its compiler also ends in LLVM’s draft, after a draft or two of its own.|Swift=The same meeting place, from yet another direction.|LLVM’s draft=Decades of improvements, written once, for all of them.|Laptop, phone, browser=One back end each, shared by every language on the left.',
        ),
      ),
    ],
    [
      page(
        'The price of the middle',
        `A stop in the middle costs time, and something can get lost there. Minnow knows that a \`repeat\` runs a fixed number of times. In the draft, it’s only a jump like any other, and somebody has to work that out again. That’s why some compilers have two or three drafts, one below the other, each a little closer to the machine.

For one language on one machine, a direct translation is fine. As soon as there’s a second of either, meet in the middle.`,
        story(
          'Tree=Still speaks Minnow|High draft=Loops are still loops|Low draft=Only jumps are left|Machine words=Cups and their numbers',
        ),
      ),
    ],
  ),
  1708: lesson(
    [
      page(
        'Which compiler compiled the compiler?',
        `The C compiler GCC used to be written in C. The compiler for Rust is written in Rust, and the one for Go in Go. That sounds like a person lifting a chair while sitting on it.

It works because of time. There’s always an older one. And if you go back far enough, somebody sat down and wrote the first one in something else, by hand.`,
        story(
          'By hand=A tiny compiler in machine words. Ugly and slow, but it runs.|First translation=It translates a better compiler, written in the new language.|Second translation=The better one translates itself.|From now on=Every version is built by the one before. The tiny one goes into a drawer.',
        ),
      ),
      page(
        'Two questions about every program',
        `To keep track, separate two things. What a program *can do* is decided by its text. How *quickly* it does that is decided by whoever translated it. A brilliant text, translated by a bad compiler, is a slow program with brilliant results.`,
        choose(
          'C0|C1|C2|C3',
          [
            '{} is written by hand. It’s slow, and the programs it makes are slow as well.',
            '{} is the good text, translated by C0. It makes quick programs. But it was made by a slow maker, so it takes forever to do so.',
            '{} is the same good text, translated by C1. C1 makes quick programs, and this one is a program too.',
            '{} is the same text once more, translated by C2. If all is well, it’s the same as C2, down to the last bit.',
          ],
          (i) =>
            formula(
              [
                'machine words:by hand|→|C0:slow, makes slow things',
                'good text:the source|+|C0:the tool|→|C1:slow, makes quick things',
                'good text:the source|+|C1:the tool|→|C2:quick, makes quick things',
                'good text:the source|+|C2:the tool|→|C3:the same as C2',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Why anybody builds it three times',
        `That last step looks like a waste. It’s a test, and a clever one. C2 and C3 come from the same text. C2 was made by C1, and C3 by C2. If C2 has any mistake that changes how it translates, C3 will probably look different.

When you build GCC the usual way, exactly this happens. It’s built three times, and the last two results are compared byte by byte. The whole business is called [[bootstrapping]], after the idea of pulling yourself up by your own bootstraps.`,
        wire(
          'C0 by hand:0:0|C1 is slow:1:0|C2 is quick:2:0|C3 is quick:3:0|same?:2:1',
          '0>1 builds|1>2 builds|2>3 builds|2>4 compare|3>4 compare',
          [2, 3],
        ),
      ),
      page(
        'New words arrive one version late',
        `There’s one rule that surprises people. A compiler can’t use a feature in its own text before the version that translates it knows that feature.`,
        flip(
          'Too early=Version 2 teaches the compiler the word “repeat” and uses it at the same time. The old compiler reads its text and stops at a word it has never seen.',
          'One step later=First comes a version that knows “repeat” but doesn’t use it. Once that is built, the next one may.',
          code('fn read(words) {\n  repeat 4 { … }\n}', [1], 'The old compiler: what is “repeat”?'),
          code('fn read(words) {\n  while n < 4 { … }\n}', [], 'The old compiler: no problem.'),
        ),
      ),
    ],
    [
      page(
        'Something that isn’t in any text',
        `In 1984, Ken Thompson, one of the people behind Unix, gave a talk that still makes people uneasy. Suppose a compiler has a hidden rule: whenever you translate the login program, add a back door. And another one: whenever you translate a compiler, add both rules. Then you remove them from the text and build it one last time.

Now the text is clean, and the rules are still there, handed down from version to version. The lesson isn’t to panic. It’s that a program depends on more than its text. That’s a reason to have several independent compilers, and to compare what they make.`,
        links('Clean text|Old compiler', 'The rules live on', '0>0|1>0', 'Goes in|Comes out', [1]),
      ),
    ],
  ),
  1709: lesson(
    [
      page(
        'Four wheels, one sum',
        `Time to put the pieces together, with the smallest language that’s still worth a compiler: sums. No names, no lamps, just numbers, four signs and brackets.

Even that needs all the important desks. Someone has to see that \`12\` is one number and not two. Someone has to know that multiplication comes first. And someone has to put the steps into an order a machine can follow.`,
        steps(
          'Cut: 2 + 3 * 4 becomes five words|Build: the times goes below the plus|Write: numbers first, then what to do with them|Run: a pile of numbers, and one is left at the end',
        ),
      ),
      page(
        'A machine with a pile',
        `The code is for a machine that keeps its numbers on a pile, like plates. \`push\` puts one on top. Every sign takes the top two away and puts their result back.`,
        walk(
          'push 2=The 2 is on the pile. Nothing to do with it yet.|push 3=The 3 lies on top of it.|push 4=Three plates now, and the 2 has to wait at the bottom.|mul=Takes the 4 and the 3, and puts 12 back. The 2 hasn’t been touched.|add=Takes the 12 and the 2. One plate is left, and that’s the answer.',
          (i) => ({
            art: 'stack' as const,
            layers: [['2'], ['3', '2'], ['4', '3', '2'], ['12', '2'], ['14']][i],
            hot: 0,
          }),
        ),
      ),
    ],
    [
      page(
        'The tree decides everything',
        `When you took a wheel out, the other three kept working perfectly, on the wrong paper. That’s what makes mistakes in compilers so sneaky. If the tree says “add first”, nobody after it can know that you meant something else.

Look at the two trees. The same five words, and one line drawn differently. One gives 14, the other 20.`,
        twig('(+ 2 (* 3 4))::times first: 14|(* (+ 2 3) 4)::plus first: 20'),
      ),
      page(
        'Doing the work before it’s needed',
        `One desk is missing in this pocket compiler: the one that improves. All numbers in a sum are known, so there isn’t anything left to calculate on the night.`,
        choose(
          'As written|After one look|After two',
          [
            '{}, the code has five steps, and Lantern would do them every night.',
            '{}, somebody noticed that 3 times 4 is always 12. Three steps are left.',
            '{}, there’s nothing left to do. The compiler was the calculator, and the program only says the answer.',
          ],
          (i) => code(mult[i + 1]),
        ),
      ),
    ],
    [
      page(
        'What’s still missing',
        `Your pocket compiler is a real one. It reads a language, understands its structure and writes code for a machine. Between it and the compiler behind your browser, there are mostly questions of size: names, functions, types, loops, a real chip with too few cups.

The next unit goes back to the first desk. There, we’ll look much more closely at something this one did in half a line: finding out where a word ends.`,
        tiles(
          'Names=let beats = 2. Where is it kept, and who may see it?|Mistakes=What do you say when somebody writes 2 + + 3?|Loops=Code that goes back. Now a draft needs a map.|Four cups=A real machine has no endless pile. Who gets a place?',
        ),
      ),
    ],
  ),
} as Record<number, Told>
