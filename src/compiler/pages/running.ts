import {
  boxes,
  branch,
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  lesson,
  links,
  note,
  page,
  parts,
  runs,
  states,
  strip,
  table,
  twig,
  versus,
  waffle,
  walk,
  type Told,
} from '../../read/model.ts'

// Beats in all and the longest pause for each size, measured with the simulator’s model
const nursery: Record<number, [number, number]> = {
  4: [2874, 143],
  8: [1412, 121],
  16: [844, 111],
  32: [577, 91],
  48: [902, 81],
}
export default {
  1792: lesson(
    [
      page(
        'A hole with a name on it',
        `Nel’s program has become too long for one file. So the lamp gets a file, the fog gets one, and so does the clock. Each of them is compiled on its own. If you change something about the lamp, only that file has to be done again.

But now, one of them says \`call blink\`, and \`blink\` lives somewhere else. At which address? Nobody knows yet. So the compiler leaves a hole and writes a slip of paper: “blink goes in here”. What comes out is an [[object file]]: machine code with holes, and two lists. *This is what I have. This is what I need.*`,
        boxes(
          'main.o: has main; needs blink|lamp.o: has blink; needs wait|clock.o: has wait',
          'main.o>lamp.o blink|lamp.o>clock.o wait',
          'main.o',
        ),
      ),
      page(
        'First a place, then the numbers',
        `The program that puts everything together is called a [[linker]]. It goes through all of the files twice, and each round has a job of its own.`,
        walk(
          'Collect=Who has what, and who needs what? Is there someone for each name, and only one?|Place=All pieces are put in a row. Only now does each one get an address: main at 0, blink at 8, wait at 14.|Fill=“blink goes in here” becomes “8”. Everywhere, and then the slips of paper can go.|Done=A single file that the machine can start. There are no names in it anymore.',
          (i) =>
            [
              table('File,Has,Needs/main,main,blink/lamp,blink,wait/clock,wait,nothing'),
              strip('main|blink|wait', [], 'at 0|at 8|at 14'),
              code('call ????  // blink\ncall 8', [1]),
              strip('main|blink|wait', [0, 1, 2], 'at 0|at 8|at 14'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Two messages that everyone knows',
        `If you’ve ever built a larger program in C, you’ve seen both of these. They don’t come from the compiler. For the compiler, each file was fine. It’s the linker that’s complaining.

“Unresolved symbol”: somebody needs it, and nobody has it. Usually, you’ve forgotten a file or a library, or the name is spelled differently. “Already defined”: two files have it. The linker could simply take the first one, but maybe you meant the other. So it would rather ask.`,
        code(
          'main.o: in function ‘main’:\n  unresolved symbol ‘blink’\n\noldclock.o:\n  ‘wait’ is already defined\n  (first seen in clock.o)',
          [1, 4],
        ),
      ),
      page(
        'Packed in, or fetched at the start?',
        `Nearly every program needs the same few things: write text, open files, draw letters. Does each of them have to bring its own?`,
        flip(
          'Packed in=The linker copies everything into your program. It’s larger, but it runs on its own, even in ten years. Go does it like this.',
          'Fetched at the start=The holes stay open. When the program starts, the operating system looks for the library and fills them in. That’s [[dynamic linking]]. If there’s a security hole in the library, one update is enough for everyone. And if it’s missing, nothing starts.',
          strip('yours|text|files|letters', [1, 2, 3], 'one large file'),
          links('your program|another one', 'one library', '0>0|1>0', 'small|for everyone', [0]),
        ),
      ),
    ],
    [
      page(
        'The first one who sees everything',
        `The compiler only ever sees one file. The linker is the first to see all of them. So it can do things that nobody else could do before. It can throw away functions that nobody calls. In our simulator, the program shrinks from 30 to 23 words, because \`party\` isn’t needed.

And it can go further. If each file brings its draft along, everything can be improved once more, across all files. Then a small function from one file can be copied into a loop in another. Large browsers are built like that. It just takes a while.`,
        columns('everything:30|only what’s called:23', '', 'words in the finished program'),
      ),
    ],
  ),
  1793: lesson(
    [
      page(
        'Write once, run everywhere',
        `Nel wants to give the program to other lighthouses. They have other machines. Does it have to be compiled again for each of them?

There’s another way. You invent a machine that’s so simple that you can imitate it on any computer. Then you compile only for that one. Its words are called [[bytecode]], because each often takes only a single byte. Java became famous with this in 1995. Python does it, too: the \`.pyc\` files on your disk are full of it.`,
        links(
          'one bytecode',
          'an old PC|a phone|the Lantern',
          '0>0|0>1|0>2',
          'compiled once|runs on',
          [0],
        ),
      ),
      page(
        'What’s it doing all day?',
        `The imitated machine is a program, the [[virtual machine]]. At its heart, there’s a single loop. It’s the same three steps, millions of times in a second.`,
        walk(
          'Fetch=Take the next word from the list, and move the finger one further.|Find out=What does it mean? A big “switch” leads to the right place.|Do it=For “add”, take two numbers from the pile and put their sum back. Then it starts all over again.',
          (i) =>
            code(
              'while (true) {\n  const word = code[at++]\n  switch (word) {\n    case ADD:\n      push(pop() + pop())\n  }\n}',
              [[1], [2, 3], [4]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A lot of talk, little work',
        `Adding two numbers is one tiny step for a real machine. But the virtual one first has to fetch the word and find out what it means. In our model, four out of five beats go into that.

So you’d like to have fewer words that each do more. If “get” is almost always followed by “push”, you make one word out of the two. In the simulator, three such words were enough to get from 3,305 beats to 2,297. Real virtual machines do that, too. The new words are called superinstructions.`,
        columns(
          'at first:3305|one:2901|two:2501|three:2297',
          '',
          'beats, with one, two and three new words',
        ),
      ),
      page(
        'What a made-up machine can do',
        `It’s slower than a real one. In return, it can do things that no chip in the world offers. Tap them.`,
        parts(
          'grid',
          'Say no=Place 9 in a list of 5? A real machine reads whatever is there. This one stops and says so.|Lock you in=The program only knows the words you’ve given it. If there’s none for deleting files, it can’t delete any.|Take notes=How often did this line run? What kind of values came by? That will be very useful soon.|Stay the same=Your program from 2005 still runs, although there are completely different chips now.',
        ),
      ),
    ],
    [
      page(
        'Words that adapt',
        `Python’s machine has been doing something clever since version 3.11. At first, each “plus” is a general one: it can deal with numbers, texts and lists, and it has to find out each time what it’s got. If it sees whole numbers a few times in a row, it replaces *itself* with a word that’s only made for whole numbers.

If a text comes along, it changes back. The program doesn’t notice any of this, except that it’s faster. You’ve just met the most important idea of this unit: watch, then bet.`,
        compare(
          'At first=It could be anything.',
          'After a while=It’s been whole numbers so far.',
          code('LOAD_FAST  a\nLOAD_FAST  b\nBINARY_OP  +', [2]),
          code('LOAD_FAST  a\nLOAD_FAST  b\nBINARY_OP_ADD_INT', [2]),
        ),
      ),
    ],
  ),
  1794: lesson(
    [
      page(
        'Who’s cleaning up here?',
        `Each list and each text needs room in memory. At some point, nobody needs them anymore. Who gives the room back?

In C, you do it yourself. If you’re too late or forget it, the memory slowly fills up. If you’re too *early*, it’s worse. Somebody else moves in, and you’re still writing to the old address. In 1960, John McCarthy had had enough of it and built a [[garbage collector]] into the language Lisp. Since then, there have been languages where you don’t have to think about it at all.`,
        table(
          'You give it back,What happens?/at the right time,all is well/never,memory fills up/too early,you write into somebody else’s room!!/twice,the memory’s own notes are broken!!',
        ),
      ),
      page(
        'Where’s the door?',
        `To find out what’s still needed, you follow the strings. But where do they start? There are three places from which your program can reach something.`,
        parts(
          'stack',
          'Names that everyone can see=They exist from the start to the end. Whatever hangs on them is always needed.|The pile=Every function that’s waiting has values in its piece. When it goes on, it’ll need them.|The cups=The machine might be holding an address right now that isn’t written down anywhere else.',
        ),
      ),
    ],
    [
      page(
        'Marked is needed, the rest goes',
        `The method is called [[mark and sweep]]. First, you follow all strings from the door and mark every box you come to. If you meet one with a mark, you turn around. Otherwise, you’d walk in circles forever. Then you go through all the boxes once. No mark? Then it can go.

It doesn’t matter how many strings a box has on it. If two only hold each other, nobody comes by, and both go. But be careful: *reachable* isn’t the same as *needed*. If you put something into a list and forget about it, it stays forever.`,
        states(
          'door:0:0|lamp:1:0|plan:2:0|old:1:1|copy:2:1',
          'door>lamp|lamp>plan|old>copy|copy>old',
          'door lamp plan',
          'Yellow has a mark. “old” and “copy” only know each other.',
        ),
      ),
      page(
        'Please wait, we’re cleaning',
        `While somebody follows the strings, your program would better not move any of them. So the simplest way is to stop it.`,
        flip(
          'All at once=The program stands still until everything has been cleaned. With a lot of memory, that can take a second. In a game, it’s an eternity.',
          'In small pieces=A little cleaning, a little program, and so on. All in all, it takes longer, but nobody notices.',
          runs('program:x x · · · · x x|cleaning:· · x x x x · ·', [2, 3, 4, 5]),
          runs('program:x · x · x · x ·|cleaning:· x · x · x · x', []),
        ),
      ),
    ],
    [
      page(
        'Three colors against confusion',
        `If you clean in small pieces, you have to remember where you were. Three colors are enough. White: nobody’s been here yet. Gray: found, but I haven’t looked inside. Black: done. When there’s no gray left, everything that’s still white is rubbish.

And if the program ties a string from a black box to a white one in the meantime? Nobody would look there again, and a needed box would be thrown away. So each time the program changes a string, a tiny piece of code runs along and says: careful, make this one gray. The compiler puts it there for you.`,
        states('white:0:0|gray:1:0|black:2:0', 'white>gray found|gray>black done', 'gray'),
      ),
    ],
  ),
  1795: lesson(
    [
      page(
        'Gone after a moment',
        `You put a text together from five pieces. In between, four other texts were made that nobody will ever see again. It’s like that everywhere: most boxes in a program live for a moment, and a few stay for hours.

If you search the whole memory each time, you’ll look at the same old boxes again and again. And they’re still needed, as they were yesterday. So why not look where the rubbish is? That’s [[generational collection]]. David Ungar built an especially simple version for Smalltalk in 1984.`,
        waffle('gone early:80|stay longer:20'),
      ),
      page(
        'Moving out instead of tidying up',
        `New boxes come into the nursery. If it’s full, nobody goes around looking for rubbish there. It’s done the other way around.`,
        walk(
          'Full=8 boxes are in there. Only two of them are still needed.|Carry out=The two are carried over to the old ones. That’s work for two, not for eight.|Empty=The door is closed, the whole room counts as empty. Nobody had to touch the other six.',
          (i) =>
            strip(
              ['a|b|c|d|e|f|g|h', 'c|g|·|·|·|·|·|·', '·|·|·|·|·|·|·|·'][i],
              [[2, 6], [0, 1], []][i],
              ['||needed||||needed|', 'moved|moved||||||', '|||||||'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'No holes in the floor',
        `There’s another gift that comes with it. If you only pick up the rubbish, holes are left everywhere. For each new box, somebody has to look for a hole that’s large enough. In the end, there may be a lot of room and still no place for a large box. That’s [[fragmentation]].

If you carry everything out, there are no holes. The next free place is always right behind the last one. Making a new box then takes about as long as adding two numbers. That’s why it isn’t bad at all to make many small objects in such languages.`,
        compare(
          'Picked up=Four places free, but none for a box of three.',
          'Carried out=The same four places, all in one piece.',
          strip('a|·|b|·|·|c|·|d', [1, 3, 4, 6]),
          strip('a|b|c|d|·|·|·|·', [4, 5, 6, 7]),
        ),
      ),
      page(
        'How large should the nursery be?',
        `This is the simulator with 80% that go early. Whoever has survived two cleanings moves out. Turn the size, and watch both numbers.`,
        dial(
          'Places',
          '4|8|16|*32|48',
          (n) => {
            const [beats, longest] = nursery[n]
            return `With {} places, cleaning takes ${beats.toLocaleString('en-US')} beats in all, and the longest pause is ${longest}. ${n < 16 ? 'It’s full so quickly that nobody has had time to go.' : n > 32 ? 'Now it takes so much room that the old ones have to be searched more often.' : n === 32 ? 'That’s the best one here.' : 'It’s getting better.'}`
          },
          (n) => columns(`all:${nursery[n][0]}|longest:${nursery[n][1]}`, '', 'beats'),
        ),
      ),
    ],
    [
      page(
        'An old one holds a young one',
        `There’s one catch. If only the nursery is cleaned, you start at the door, and you don’t look at the old ones. But what if an old box holds a young one? You’d never find that string, and you’d throw away something that’s still needed.

So there’s a small list at the nursery door: these old ones hold somebody in here. Whenever the program writes into an old box, it’s checked whether it has to be put on the list. Again, the compiler adds that check. You pay a tiny bit with each write, and you save a huge amount with each cleaning.`,
        boxes(
          'door: |lamp: old|note: young|plan: young',
          'door>lamp|lamp>note on the list!|door>plan',
          'lamp',
        ),
      ),
    ],
  ),
  1796: lesson(
    [
      page(
        'The last one turns off the light',
        `How do you know when you can turn off the light in the office? You could walk through all rooms once an hour. Or you could hang a counter at the door. Everybody who comes in adds one, and everybody who leaves takes one off. If it says 0, the light goes out.

That’s [[reference counting]], and it’s as old as following strings: George Collins described it in 1960. Python, Swift and the files of your operating system use it. The nice thing: something is gone *the moment* nobody needs it, and there are no long pauses.`,
        table('Line,Hands on the box/lamp = box,1/spare = lamp,2/lamp = none,1/spare = none,0: gone!!'),
      ),
      page(
        'The small print of an equals sign',
        `\`b = a\` looks harmless. But somebody has to keep the counters right, and that work is added by the compiler.`,
        flip(
          'What you write=One line. You’d think that only an address is copied.',
          'What happens=One more hand on the new one, one less on the old one, and then a question. If several threads run at once, the counting itself has to be protected, and that’s really expensive.',
          code('b = a'),
          code(
            'a.count = a.count + 1\nb.count = b.count - 1\nif b.count == 0 { throw_away(b) }\nb = a',
            [0, 1, 2],
          ),
        ),
      ),
    ],
    [
      page(
        'Two who hold each other',
        `A folder knows its pages. Each page knows its folder. Now you let go of the folder. Is it gone? No: the pages still hold it. And the pages? The folder holds them. Nobody can reach them from outside, and the counters never get to 0. They’re stuck forever.

So one of the two directions has to be a [[weak reference]]. It points at something without holding on to it. The usual rule: whoever owns something holds it tightly. Looking back to the owner is weak.`,
        boxes(
          'folder: 1 hand|page: 1 hand',
          'folder>page holds|page>folder holds',
          'folder page',
          'Nobody outside knows them, and both counters say 1.',
        ),
      ),
      page(
        'Which one would you take?',
        `There are three ways to get rid of rubbish, and none of them is the best. It depends on what you’re building.`,
        choose(
          'By hand|Counting|Following strings',
          [
            '{}: nothing costs less if you do it right. If you make a mistake, it’s often the kind that lets strangers in.',
            '{}: small, even pauses, and little memory is needed. In return, each equals sign costs a bit, and rings stay behind.',
            '{}: rings are no problem, and equals signs cost almost nothing. In return, there are pauses, and it needs a good deal of spare memory.',
          ],
          (i) =>
            note(
              ['By hand', 'Counting', 'Following strings'][i],
              [
                'Used in: C|Rings: your problem|Pauses: none',
                'Used in: Swift and Python|Rings: stay, unless weak|Pauses: short',
                'Used in: Java and Go and JavaScript|Rings: no problem|Pauses: yes, but well hidden',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What if the compiler counts?',
        `Often, you can see from the text alone that a box is only needed here. Then nobody has to count while the program is running. Swift’s compiler deletes many of the “one more, one less” pairs again for that reason.

Rust goes all the way: each box has exactly one owner. If the owner is done, so is the box. If you hand it on, you’re no longer the owner, and the compiler won’t let you touch it again. That’s [[ownership]]. No counter, no cleaning crew, and still no mistakes. The price is that you have to argue with the compiler more often.`,
        code(
          'let lamp = Box::new(5);\nlet other = lamp;      // moves to a new owner\nprintln!("{}", lamp);\n// error: borrow of moved value: `lamp`',
          [3],
        ),
      ),
    ],
  ),
  1797: lesson(
    [
      page(
        'One line, many functions',
        `\`animal.speak()\`: which function is that? It depends on who’s standing in \`animal\` right now. A dog barks, a frog croaks. The line stays the same, and that’s so handy about it. It’s called [[dynamic dispatch]].

But somebody has to search. Does the poodle have a \`speak\` of its own? No. So look at the dog. Does the dog have one? Yes. If you do that by comparing names, it takes a while. And lines like this one are everywhere, in some languages even behind every plus sign.`,
        twig(
          '(animal (dog poodle terrier) cat frog)::The poodle has no “speak”, so we go up to dog.',
          'poodle dog',
        ),
      ),
      page(
        'Searching, or counting?',
        `If the compiler knows the types, it can make it easier for itself. All it has to do is agree on numbers.`,
        flip(
          'By name=Each animal has a small dictionary. The program looks for “speak” in there, and in the one above if it isn’t there.',
          'By number=The compiler decides: “speak” is always in place 1. Then each kind has a table, and the answer is always one step away. That’s a [[vtable]]. C++ and Java do it like this.',
          code(
            'book = animal.kind.words\nwhile "speak" not in book:\n  book = book.above\nbook["speak"]()',
            [1, 2],
          ),
          table('Place,Dog,Cat/0: eat,chew,nibble/1: speak,woof!!,meow!!/2: sleep,snore,purr'),
        ),
      ),
    ],
    [
      page(
        'It’s nearly always the same one',
        `In Python or JavaScript, there are no types that the compiler could rely on. But if you look at a single line while it’s running, you’ll notice something. The same kind comes by nearly every time.

So you put a note there: “last time it was a dog, and the function was this one”. Next time, you only check whether it’s a dog again. If so, you’re done. It’s called an [[inline cache]]. It was invented for the language Smalltalk in the 1980s, and today, it’s one of the main reasons why JavaScript is quick.`,
        code(
          '// animal.speak()\nif animal.kind == dog {   // the note\n  dog_speak(animal)\n} else {\n  search, and write a new note\n}',
          [1],
        ),
      ),
      page(
        'From one kind to far too many',
        `These are the numbers from the simulator for a row of twelve animals. Without a note, it always takes 144 beats.`,
        walk(
          'One kind after the other=Sorted by kind, with room for a single one: 3 searches, **56 beats**.|Mixed=The same animals, all mixed up. The note is wrong each time: **155 beats**. That’s worse than without one.|Four on the note=Mixed, but with room for four: 3 searches again, **66 beats**.|Five kinds=Too many. The line gives up and searches each time from then on: **154 beats**.',
          (i) =>
            columns(
              `no note:144|${['sorted:56', 'mixed:155', 'four:66', 'five kinds:154'][i]}`,
              '',
              'beats',
            ),
        ),
      ),
    ],
    [
      page(
        'Same fields, same order',
        `For JavaScript, an object is of the same kind if it has the same fields in the same order. \`{x, y}\` and \`{y, x}\` look alike to you. For the note, they’re two different kinds.

So here’s a simple tip that really helps: always create your objects the same way. All fields right at the beginning, always in the same order, even if some of them are still empty. Your line will only ever see one kind then. You don’t have to do more than that.`,
        compare(
          'One kind=The note is always right.',
          'Three kinds=Same content, three different notes.',
          code('({ x: 1, y: 2 })\n({ x: 3, y: 4 })\n({ x: 5, y: 0 })'),
          code('({ x: 1, y: 2 })\n({ y: 4, x: 3 })\n({ x: 5 })'),
        ),
      ),
    ],
  ),
  1798: lesson(
    [
      page(
        'Who’s really busy here?',
        `In almost every program, a small part does nearly all of the work. A few functions are called a million times, and hundreds are called once or never. If you compile all of them thoroughly, you spend most of the time on things that nobody needs.

So start running right away, slowly. Count along who’s called how often. If one of them turns out to be busy, compile it *while* the program goes on. That’s [[just-in-time compilation]]. Java’s machine is even named after it: HotSpot.`,
        columns('fog:1000|ship:400|sound:60|menu:8|map:1', '', 'calls in the simulator'),
      ),
      page(
        'When does it pay off?',
        `Reading out costs 20 beats each time. Compiling quickly costs 60 once and then 6 each time. Compiling thoroughly costs 2,400 and then 1.`,
        dial(
          'Calls',
          '1|*10|100|1000|10000',
          (n) => {
            const all: [string, number][] = [
              ['reading it out', 20 * n],
              ['compiling quickly', 60 + 6 * n],
              ['compiling thoroughly', 2400 + n],
            ]
            return `With {} ${n === 1 ? 'call' : 'calls'}, **${all.reduce((a, b) => (b[1] < a[1] ? b : a))[0]}** is the cheapest.`
          },
          (n) => columns(`read:${20 * n}|quick:${60 + 6 * n}|thorough:${2400 + n}`, '', 'beats in all'),
        ),
      ),
    ],
    [
      page(
        'A gearbox with four gears',
        `If you only had the slow way and the thorough one, there’d be a long, tough stretch in between. That’s why the machine in Chrome now has four gears. Each one compiles longer than the one before, and its code runs faster.

Sparkplug came in 2021. It hardly thinks at all: it goes through the bytecode once and writes machine code for each word. Maglev followed in 2023 and sits between Sparkplug and the most thorough one, TurboFan. For all of this, the notes from the last lesson are worth their weight in gold: they say what kind of values come by.`,
        table(
          'Gear,Name,What it does/1,Ignition,reads bytecode/2,Sparkplug,translates word by word/3,Maglev,improves a little/4,TurboFan,improves thoroughly!!',
        ),
      ),
      page(
        'Changing the tires while driving',
        `The function has been called only *once*, but there’s a loop in it that will run a million times. Are you going to wait until it’s over?`,
        flip(
          'Next time=The new version is ready. But it’s only used with the next call, and there may never be one.',
          'Right now=At the end of a round, the machine moves all values from the old version into the new one and goes on there. It’s called on-stack replacement. The loop doesn’t notice.',
          runs('slow:x x x x x x x x|fast:· · · · · · · ·', []),
          runs('slow:x x x · · · · ·|fast:· · · x x x x x', [3]),
        ),
      ),
    ],
    [
      page(
        'Warm up first',
        `So with such machines, the first minute isn’t like the others. If you want to measure how quick something is, let it run for a while first. And if you start a new server, don’t give it all of the visitors right away.

Not everybody can live with that. An app on your phone should be there at once, and it shouldn’t use up the battery with compiling. That’s why many are compiled beforehand. Then again, nobody has seen yet which values will really come. Both have their place, and some systems do both.`,
        versus(
          'Compiled before: quick from the start; always the same; has to guess what will come',
          'Compiled while running: slow at first; needs memory for the compiler; has seen what really comes',
        ),
      ),
    ],
  ),
  1799: lesson(
    [
      page(
        'It was a number 5,000 times',
        `What does \`a + b\` mean in JavaScript? If both are numbers, add them. If one is a text, glue them together. If it’s an object, ask it for its value first. The slow way asks all of these questions, each time, and that’s right.

But in this line, it’s been two numbers 5,000 times. Will it be the same next time? Very likely. For sure? No. So the compiler does something daring. It writes code that *only* works for numbers, and in front of it, it puts a tiny question. That’s [[speculation]].`,
        branch('a is a number?{yes~b is a number?{yes~add;no~glue};no~an object?{yes~ask it;no~glue}}'),
      ),
      page(
        'Four parts of a good bet',
        `Nobody’s being careless here. A bet like this has four parts, and if a single one is missing, it goes wrong.`,
        parts(
          'stack',
          'The notes=What has come by so far? Without having watched for a while, you’d only be guessing.|The bet=“It’s always a whole number.” The narrower it is, the faster the code. And the easier it is to lose.|The guard=One quick look at each value. It costs one beat, and it can never be left out.|The way back=If the bet is lost, it has to go on somehow, right in the middle of the line. With the right result.',
        ),
      ),
    ],
    [
      page(
        'Lost. And now?',
        `In the middle of the quick code, a text turns up. The quick code can’t deal with it. So the machine has to go back to the slow version, and not to the beginning of the function: half of the work has been done already, and the lamp has flashed twice.

So for each guard, the compiler has written a list: at this point, \`sum\` is in cup 1, and \`i\` is in cup 3. With this list, all values are put back where the slow version expects them. Then it goes on there as if nothing had happened. It’s called [[deoptimization]], and it’s one of the trickiest parts of such a machine.`,
        links('cup 1|cup 3|cup 0', 'sum|i|the text', '0>0|1>1|2>2', 'quick version|slow version', [2]),
      ),
      page(
        'The same guests, four bets',
        `These are the results from the simulator. The first decimal comes at call 3,000, and then every tenth is one. A single text comes at call 4,200.`,
        choose(
          'No bet|A whole number|Any number|Any number, no guard',
          [
            '{}: 60,000 beats. It’s always right, and always slow.',
            '{}: 32,653 beats. From call 3,000 on, it loses again and again, and after three times, it gives up.',
            '{}: 17,751 beats. Each step is a bit slower than with whole numbers, but it only loses once.',
            '{}: 11,400 beats, and one wrong result. A program that’s wrong once in 5,000 times is a nightmare. You’d search for that for weeks.',
          ],
          (i) =>
            columns(
              `no bet:60000|${['this one:60000', 'whole:32653', 'number:17751', 'no guard:11400'][i]}`,
              '',
              'beats',
            ),
        ),
      ),
    ],
    [
      page(
        'Watch, bet, and look twice',
        `In this unit, the compiler has moved in with your program. It cleans up behind it, remembers who came by, and rewrites the busy parts while everything goes on.

A bet that’s lost too often is worse than none. So a good machine remembers that as well and gets more careful. And even so, it can go wrong: people have broken into browsers because a compiler like this one had left out a guard. How do you find such mistakes before somebody else does? That’s what the last unit is about.`,
        cheat(
          'While it’s running',
          'Linker: fills holes with addresses|Bytecode: words for a machine that you imitate|Mark and sweep: who can’t be reached goes|Nursery: clean where the young ones are|Counting: at 0 it goes, but mind the rings|Note on the line: it’s nearly always the same kind|Bet: only with a guard and a way back',
        ),
      ),
    ],
  ),
} as Record<number, Told>
