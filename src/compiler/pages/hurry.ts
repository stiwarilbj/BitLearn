import {
  boxes,
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  lesson,
  lines,
  note,
  page,
  parts,
  strip,
  table,
  waffle,
  walk,
  type Told,
} from '../../read/model.ts'

export default {
  1778: lesson(
    [
      page(
        'Going to the shelf for a single book',
        `You need 64 books, one after the other. They stand in a shelf at the other end of the building. Each time you go there, you may bring back a whole row. Would you take one book from the first row, then one from the second, and put everything back in between?

That’s exactly what many programs do. The memory is far away for the machine, and it always hands over a whole piece at once, usually 64 bytes. That piece is called a [[cache line]]. If you use all of it, you travel once. If not, you travel again and again.`,
        columns(
          'on the desk:1|on the shelf:100',
          '',
          'What it takes to get a number in our model, in beats. In real computers, the gap is similar.',
        ),
      ),
      page(
        'A table is really one long row',
        `Memory has no rows and columns. It’s a single long street. So a table is laid down piece by piece: first row 0, then row 1, and so on.`,
        choose(
          'one to the right|one down',
          [
            'If you go {}, the next number is right next door. It’s in the same piece, so it’s on the desk already.',
            'If you go {}, you skip a whole row. That’s eight houses further, in another piece. So it means a new trip.',
          ],
          (i) => strip('00|01|02|03|04|05|06|07|10|11', i ? [1, 9] : [1, 2]),
        ),
      ),
    ],
    [
      page(
        'Who may be on the inside?',
        `Two loops, one inside of the other. The inner one runs all the time, so it should take the small steps. The outer one may take the big ones. If it’s the other way around, a compiler can swap them. That’s called [[loop interchange]].

The sum doesn’t care, since plus works in any order. In our example, 64 trips become 8, without a single calculation less. That’s what is so strange about it: if you only count the instructions, both programs look the same.`,
        compare(
          'Across the shelves=Each step lands in another row.',
          'Along the shelf=Eight steps in one row, then the next.',
          code('for col in 0 … 7\n  for row in 0 … 7\n    sum += sea[row][col]', [1]),
          code('for row in 0 … 7\n  for col in 0 … 7\n    sum += sea[row][col]', [1]),
        ),
      ),
      page(
        'Fortran does it the other way around',
        `Whether a table is laid down row by row or column by column is a decision that somebody made at some point.`,
        flip(
          'C, Python’s NumPy=Row by row. The right-hand number changes fastest.',
          'Fortran, MATLAB=Column by column. The left-hand number changes fastest. If you translate a program from one to the other, word for word, you’ll turn a fast loop into a slow one.',
          strip('0,0|0,1|0,2|1,0|1,1|1,2', [0, 1, 2]),
          strip('0,0|1,0|0,1|1,1|0,2|1,2', [0, 1]),
        ),
      ),
    ],
    [
      page(
        'Do you have to do it yourself?',
        `Many compilers can swap loops, but they don’t like to promise it. They’d have to prove that nobody notices, and with pointers or calls in the loop, that’s often hard. Some only try it with −O3.

So it’s worth knowing about. Whenever you walk through a table, ask yourself what’s right next to each other in memory. It’s one of the few changes where you swap two lines, and your program is several times as fast. And nobody has to understand anything new.`,
        note(
          'Walking through a table',
          'In C: the last index on the inside|In Fortran: the first index on the inside|Objects: used together, kept together|Not sure?: try both and stop the time',
        ),
      ),
    ],
  ),
  1779: lesson(
    [
      page(
        'When swapping doesn’t help',
        `You want to turn a table: what was a row becomes a column. So you read along the shelf and write across it. If you swap the loops, you write along the shelf and *read* across it. One of the two always has the long way.

Now what? If the desk were large enough for everything, it wouldn’t matter. It’s too small for the whole table. But it’s large enough for a corner of it.`,
        table(
          'Loops,Reading,Writing/rows outside,along the shelf,across!!/columns outside,across!!,along the shelf',
        ),
      ),
      page(
        'Finish one corner first',
        `So we cut the table into [[tiles|loop tiling]] and finish one before we go on to the next. All that’s needed for one tile fits on the desk at the same time.`,
        walk(
          'Fetch=For a tile of 4 × 4, we need 4 pieces of the old table and 4 of the new one. That’s 8 shelves.|Work=16 numbers move over. All of them are on the desk, so nobody has to walk.|Next tile=8 more pieces, and again 16 numbers. The old ones may be put away now. We’re done with them for good.|The end=16 tiles times 8 trips are 128. Without tiles, it would’ve been 320.',
          (i) =>
            [
              table('A tile needs,Pieces/of the old table,4 pieces/of the new table,4 pieces'),
              waffle('moved:16|still to do:240'),
              waffle('moved:32|still to do:224'),
              columns('no tiles:320|4 × 4:128', 'trips'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Too small, too large, just right',
        `If the tiles are too small, you use only a part of each piece and have to fetch it again later. If they’re too large, the desk overflows, and the first piece is gone before you’re done with it. In between, there’s a good size. Which one depends on the desk.

That’s awkward. Your phone, your laptop and the computer in the data center all have desks of different sizes. The best tile for one of them isn’t the best for the others.`,
        lines(
          '4 shelves on the desk:320 224 320 320 320|8 shelves on the desk:320 192 128 320 320|16 shelves on the desk:320 192 128 128 320',
          'size of a tile: 1, 2, 4, 8 and none',
          'trips',
        ),
      ),
      page(
        'Several desks at once',
        `Real machines don’t have only one desk. Tap them, from near to far. Each one is larger than the one before, and slower.`,
        parts(
          'stack',
          'Cups=The registers. A few dozen numbers, and they’re available right away.|Small desk=The first cache, often 32 to 64 kilobytes. A few beats away.|Large desk=The second cache, around a megabyte. A dozen beats or so.|Side table=The third cache. Many megabytes, shared by all cores.|Shelf=The memory. Gigabytes, and hundreds of beats away. If you want to use all of the desks well, you put tiles into tiles.',
        ),
      ),
    ],
    [
      page(
        'What, and in which order?',
        `With tiles, two simple loops become four, and with two sizes of tiles, six. Nobody can read that anymore. And for the next machine, it starts all over again.

In 2012, people at MIT had a nice idea for photo filters. In their language Halide, you write down *what* should be calculated in one place, and in *which order* in another. Then you can try twenty orders without touching the calculation, and you can’t break it. Photoshop uses it, for example.`,
        compare(
          'What=It never changes, no matter which machine.',
          'In which order=This part is tried out and exchanged.',
          code('blur(x, y) = (in(x-1, y) + in(x, y) + in(x+1, y)) / 3'),
          code('blur.tile(x, y, 64, 64)\n    .vectorize(x, 8)\n    .parallel(y)'),
        ),
      ),
    ],
  ),
  1780: lesson(
    [
      page(
        'Are we there yet?',
        `A child in the back of a car asks that every minute. In a loop, it’s the same: for each number, there’s one sum, and then one step forward, a question, and a jump back. Three quarters of the time, the machine is busy with the loop and not with your work.

What if it only asked every four numbers? You write the inside of the loop four times in a row and take steps of four. That’s called [[loop unrolling]].`,
        waffle('your sum:1|step forward:1|question:1|jump back:1'),
      ),
      page(
        'The same loop, only longer',
        `The work stays the same. What disappears is the talking in between, as you can see on the yellow lines.`,
        flip(
          'Before=For 20 numbers, it asks 21 times.',
          'After=For 20 numbers, it asks 6 times. The sums are the same as before, and in the same order.',
          code('while i < 20 {\n  sum = sum + fog[i]\n  i = i + 1\n}', [0, 2]),
          code(
            'while i < 20 {\n  sum = sum + fog[i]\n  sum = sum + fog[i + 1]\n  sum = sum + fog[i + 2]\n  sum = sum + fog[i + 3]\n  i = i + 4\n}',
            [0, 5],
          ),
        ),
      ),
    ],
    [
      page(
        'What about the last two?',
        `20 can be divided by 4. And 22? After five big rounds, two numbers are left. If you simply go on, you’ll read behind the end of the list. If you stop, you’ll forget two numbers. You’ve seen in the simulator what comes out of that.

So there’s a second, small loop that collects the rest one by one. It’s dull, it makes the program longer, and it’s the place where most people go wrong. Good that a compiler never forgets it.`,
        strip('4|4|4|4|4|1|1', [5, 6], 'big|big|big|big|big|rest|rest'),
      ),
      page(
        'Why not a hundred rounds in one?',
        `The more, the better? Turn it up and look at what’s left to win, and at what you pay for it.`,
        dial(
          'Rounds in one',
          '1|2|*4|8|16|100',
          (n) =>
            `With {} in one, there are ${Math.ceil(1000 / n).toLocaleString('en-US')} questions for a thousand numbers. The inside of the loop is ${n === 1 ? 'one line' : n + ' lines'} long.${n === 100 ? ' At some point, the program itself doesn’t fit on the desk anymore.' : ''}`,
          (n) => columns(`questions:${Math.ceil(1000 / n)}|lines:${n}`),
        ),
      ),
    ],
    [
      page(
        'The strangest loop in the world',
        `In November 1983, Tom Duff was working on animations at Lucasfilm. A loop that copied numbers to a screen was too slow. Duff packed eight rounds into one, and didn’t want to write a second loop for the rest. So the program simply jumps into the *middle* of the first round.

It looks as if two pieces of code had been mixed up by accident, and it’s valid C to this day. Duff wrote to colleagues that it felt like a mixture of pride and revulsion. Please don’t do it yourself. The compiler can do it better, and nobody has to read it.`,
        code(
          'switch (count % 8) {\ncase 0: do { *to = *from++;\ncase 7:      *to = *from++;\ncase 6:      *to = *from++;\n  …\ncase 1:      *to = *from++;\n        } while (--rounds > 0);\n}',
          [0, 6],
          'Duff’s device: a loop begins inside of a switch.',
        ),
      ),
    ],
  ),
  1781: lesson(
    [
      page(
        'One command, four people',
        `“Everybody take one step forward!” You say it once, and four people move. If you had to tell each of them on their own, it would take four times as long.

Modern machines have wide cups with several [[lanes|simd]]. In each lane lies a number, and one instruction works on all of them. It’s no faster to add one number than to add eight. This is the reason why your phone can play films and change pictures without running hot.`,
        table(',lane 1,lane 2,lane 3,lane 4/a,3,8,1,6/b,5,5,5,5/a + b,8!!,13!!,6!!,11!!'),
      ),
      page(
        'It’s been getting wider',
        `Over the years, more and more numbers have fit into one of the wide cups. Here are four stops on the way.`,
        walk(
          '1999=SSE came with the Pentium III: four small decimals at once.|2011=AVX: eight at once.|2016=AVX-512, first in machines for science: sixteen at once.|Phones=On most phones, it’s four. New ones can do more, and the program doesn’t even have to know how many.',
          (i) => strip(Array.from({ length: [4, 8, 16, 4][i] }, () => '·').join('|'), []),
        ),
      ),
    ],
    [
      page(
        'What happens to an if?',
        `All lanes do the same thing. That’s the deal. But what if only *some* of the numbers should be changed? In a normal loop, you’d write an if. Here, nobody can turn off on their own.

So all lanes do the work, and at the end, each one decides what it keeps. First they compare, and that gives a yes or no for each lane. This row of yeses and noes is called a mask. Then the mask picks from two results. Half of the work may have been for nothing, and it’s still faster.`,
        table(',lane 1,lane 2,lane 3,lane 4/a,3,8,1,6/a > 5?,no,yes!!,no,yes!!/result,3,5!!,1,5!!'),
      ),
      page(
        'What doesn’t go with it?',
        `A compiler looks at each loop and asks whether it could be done in lanes. Tap a card to see what gets in the way.`,
        parts(
          'grid',
          'A call=Nobody knows whether the function could be called for four numbers at once.|A leftover=19 numbers in lanes of four: three are left over, and they’re done one by one.|Big steps=If only every tenth number is needed, they have to be picked up one by one before the lanes can start.|Waiting=Round 5 needs the result from round 4. Then they can’t run at the same time. That’s our next lesson.',
        ),
      ),
    ],
    [
      page(
        'How do I get my lanes?',
        `You hardly ever have to program them by hand. Ready-made tools such as NumPy use them for you: \`light = fog + 5\` with a million numbers runs in lanes. In a loop that you write yourself in C, the compiler tries it, and you can ask it to tell you why it didn’t work.

If you want to make it easy for it, write boring loops. One list after the other, from front to back, without calls and with as few ifs as possible. Dull code is often the fastest.`,
        code(
          'loop.c:12: loop vectorized using 32 byte vectors\nloop.c:19: couldn’t vectorize loop\nloop.c:19: possible alias between “to” and “from”',
          [1, 2],
          'Such reports exist in GCC and Clang. The last line should look familiar to you.',
        ),
      ),
    ],
  ),
  1782: lesson(
    [
      page(
        'Can four people paint four fences?',
        `Four fences, four people, all at once: no problem. Four *coats of paint* on one fence, with four people at once? That’s not going to work. The second coat has to wait until the first one is dry.

It’s the same with rounds of a loop. If none of them needs anything from another, they can run at the same time, or in any order. If one reads what another has written, there’s a [[dependence]], and the order has to stay.`,
        boxes(
          'fence1: |fence2: |fence3: |coat1: first|coat2: second|coat3: third',
          'coat1>coat2|coat2>coat3',
          'coat1 coat2 coat3',
          'Fences don’t wait for each other. Coats of paint do.',
        ),
      ),
      page(
        'Three kinds of waiting',
        `Two rounds use the same place. When does the order matter? There are three cases, and only one of them is really serious.`,
        choose(
          'write, then read|read, then write|write, then write',
          [
            'Here it’s {}: the second one needs the result. If it comes too early, it reads something old. That’s a real reason to wait.',
            'Here it’s {}: the first one still needs the old value. If the second one is too early, it’s gone. With a place of its own, there’d be no problem.',
            'Here it’s {}: the last one wins. If they swap, the wrong value stays. Two places would solve this, too.',
          ],
          (i) =>
            code(['light = 5\nflash(light)', 'flash(light)\nlight = 5', 'light = 5\nlight = 9'][i], [1]),
        ),
      ),
    ],
    [
      page(
        'How far apart are they?',
        `In \`list[i] = list[i - 3] + 1\`, each round reads what was written three rounds earlier. So round 5 needs round 2, but not round 4. The *distance* is 3.

That’s good news. Three rounds can always run together, since none of them waits for one of the others. Only four are too many. So the compiler doesn’t just want to know *whether* there’s an arrow. It wants to know how long it is.`,
        boxes(
          'r1: round 1|r2: round 2|r3: round 3|r4: round 4|r5: round 5|r6: round 6|r7: round 7|r8: round 8',
          'r1>r4|r2>r5|r3>r6|r4>r7|r5>r8',
          'r5 r2',
          'No arrows within a row: those three can run together.',
        ),
      ),
      page(
        'Small change, long queue',
        `Look at the place that’s read. It’s only one little sign, and yet one loop can use lanes and the other can’t.`,
        flip(
          'Reads the next one=list[i] = list[i + 1]. Each round reads a place that nobody has touched yet. In lanes, all the numbers are read first and then written. That works.',
          'Reads the last one=list[i] = list[i - 1]. Each round needs the one right before it. The first value travels through the whole list, and nobody can hurry it up.',
          code('list[i] = list[i + 1]\n\n3 8 1 6   →   8 1 6 6', [0]),
          code('list[i] = list[i - 1]\n\n3 8 1 6   →   3 3 3 3', [0]),
        ),
      ),
    ],
    [
      page(
        'When everyone adds to the same sum',
        `\`sum = sum + fog[i]\`: each round needs the sum from the last one. The distance is 1, so no lanes? For something that happens so often, that would be sad.

There’s a way out. Each lane collects a sum of its own, and at the end, the four are added up. That’s allowed because with whole numbers, the order doesn’t matter. With decimals, it does matter, as you’ve seen at the end of the last unit. So for decimals, the compiler only does it if you explicitly allow it.`,
        table(
          ',lane 1,lane 2,lane 3,lane 4/round 1,3,8,1,6/round 2,+ 2,+ 4,+ 9,+ 1/each lane,5,12,10,7/in the end,34!!,,,',
        ),
      ),
    ],
  ),
  1783: lesson(
    [
      page(
        'Where does the time go?',
        `Pia has measured the sea floor around the lighthouse: 64 × 64 squares. A program should find the deepest one before the next fog comes. It works, and it’s much too slow.

Don’t start changing things right away. First look at where the time goes. In this case, two thirds of all beats are trips to the shelf. The calculations are the smaller part. If you made them twice as fast, you’d hardly notice.`,
        waffle('trips to the shelf:67|calculations:33'),
      ),
      page(
        'In which order do I improve?',
        `Four tools, and each has its place. Tap them from top to bottom, since that’s the order in which they usually pay off.`,
        parts(
          'stack',
          'First: the walk=Which number comes after which? It’s often the biggest win, and it’s easy to change.|Second: empty the loop=What’s the same in every round moves out. What could be done once at the end moves behind it.|Third: fewer questions=Several rounds in one, or two loops melted into one.|Last: lanes=If the walk is right and the loop is simple, the compiler often does this on its own.',
        ),
      ),
    ],
    [
      page(
        'A law against false hope',
        `Say trips take 67% of the time, and you make everything *else* infinitely fast. How much faster is the whole thing? Only one and a half times. The trips are still there.

Gene Amdahl put it into a formula in 1967: the part that you don’t improve limits everything. It sounds obvious. Yet people keep polishing calculations for days that make up 3% of the time. So measure first, then choose.`,
        columns(
          'now:100|no calculations:67|no trips:33|1 of 8 trips:41',
          '%',
          'What’s left of the time, if you improve …',
        ),
      ),
      page(
        'A bill for each step',
        `Here’s how our reference solution went, from the first version to the last. Step through it, and watch how the number of beats drops.`,
        walk(
          'At first=607,300 beats. Each square means a trip.|Swap the names=245,200 beats. Now each row is used up before the next one comes.|Move the division=179,700 beats. “Times 10, by 5” is enough once, at the very end, for the deepest square.|One loop instead of two=161,700 beats. The squares lie next to each other, so a single counter from 0 to 4,095 is enough.',
          (i) =>
            columns(
              `start:607${['', '|swapped:245', '|swapped:245|division:180', '|swapped:245|division:180|one loop:162'][i]}`,
              'k',
            ),
        ),
      ),
    ],
    [
      page(
        'What stays in your head',
        `None of these changes made the machine any faster. None of them has changed a result. You’ve only put the same work into another order, and it was more than three times as fast.

Compilers can do a lot of this, but not all of it. They don’t know that your list is small, that two pointers never meet, or that you’d be fine with a slightly different rounding. You know that. In the next unit, we’ll leave the loops behind and go to the very bottom: from the draft to the machine’s own words.`,
        cheat(
          'Loops in a hurry',
          'Walk: along the shelf, not across|Tiles: finish one corner, then the next|Fewer questions: several rounds in one, and mind the rest|Lanes: one command, many numbers|Arrows: who needs whose result?|First of all: measure where the time goes',
        ),
      ),
    ],
  ),
} as Record<number, Told>
