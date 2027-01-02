import {
  balance,
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  formula,
  lengths,
  lesson,
  lines,
  loop,
  machine,
  page,
  parts,
  race,
  steps,
  story,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { cells, row, shape } from '../draw.ts'

const fmt = (n: number) => n.toLocaleString('en-US')
export default {
  2869: lesson(
    [
      page(
        'The simplest shelf there is',
        `All places are the same width, and they stand side by side without a gap. That’s an [[array]]. It has a beginning, a width and a length, and nothing else. No slips of paper, no signs, no map.

Because it’s so simple, it can do something no other structure can. It can go to *any* place at once, without passing a single other one.`,
        shape(row('hat key bag ring lamp drum', '3:place_3')),
      ),
      page(
        'One multiplication, one addition',
        `Where’s place 41? The shelf begins at house number 1000, and every place is four boxes wide. Forty-one places come before it, so it’s 41 × 4 boxes further on: number 1164.

The calculation takes the same time for place 3 and for place 3 million. That’s why it’s *O(1)*, and why counting starts at 0: the first place is zero steps from the beginning.`,
        dial(
          'Place',
          '0|1|*41|1000|3000000',
          (n) =>
            `Place {} begins at 1000 + ${n.toLocaleString('en-US')} × 4 = **${(1000 + n * 4).toLocaleString('en-US')}**.`,
          (n) =>
            formula(
              `1000:start|+|${n.toLocaleString('en-US')}:place|×|4:width|=|${(1000 + n * 4).toLocaleString('en-US')}:house number`,
            ),
        ),
      ),
    ],
    [
      page(
        'The price of the trick',
        `The calculation only works if every place is the same width. What about names, which are short or long? Then the shelf holds addresses, all eight bytes wide, and the names themselves are somewhere else.

Python’s list does exactly that, for everything. So you can mix numbers, names and other lists in it, but each look takes one more step.`,
        flip(
          'In the shelf=In C, or with `array` in Python: the numbers themselves, side by side.',
          'Addresses in the shelf=A Python list: the places are equally wide, and the things lie elsewhere.',
          shape(row('17 52 41 88', '', { name: 'four numbers' })),
          shape([
            row('→ → → →', '', { name: 'four addresses' }),
            row('hat 41 umbrella 3.5', '', { name: 'somewhere in memory', from: false }),
          ]),
        ),
      ),
    ],
    [
      page(
        'What if there is no place 41?',
        `The formula doesn’t ask whether the place exists. In C, place 41 of a shelf with ten places is simply some other box in memory. You read nonsense, or worse, you overwrite something that belongs to somebody else. It’s one of the most common causes of security holes.

Python, Java and Rust check first and stop with an error. That costs a comparison, and it’s worth it.`,
        compare(
          ':x: Without a check=Place 4 of the lamps is in fact place 0 of the hats.',
          ':check: With a check=“There is no place 4.” The program stops before anything breaks.',
          shape(row('lamp lamp lamp lamp hat! hat', '4:place_4')),
          shape(row('lamp lamp lamp lamp', '4:stop')),
        ),
      ),
      page(
        'Where an array is at home',
        `Whenever you know the number, take an array. The seats in a tram, the days of a month, the pixels of a picture: all of them are numbered from the start.

It’s even quick when you *don’t* know the number, as long as there are only a few things. Everything lies side by side, and the processor loves that.`,
        tiles(
          ':calendar: Days=Day 17 is place 16.|:camera: Pixels=Row times width plus column.|:letters: Letters=`e` is letter 4, so its count is in place 4.|:ticket: Seats=Seat 41 is free or it isn’t.',
        ),
      ),
    ],
  ),
  2870: lesson(
    [
      page(
        'Everybody has to move over',
        `The shelf has no gaps, and that’s its strength. But now Bram wants to put a hat in the middle. There’s no room between two places, so everything behind it has to move over by one. The last one first, otherwise somebody would be overwritten.

With a hundred things behind it, that’s a hundred moves for a single hat.`,
        shape([
          row('bag key ring lamp drum _', '1:here', { name: 'before' }),
          row('bag hat+ key* ring* lamp* drum*', '', { name: 'after' }),
        ]),
      ),
    ],
    [
      page(
        'Taking out is the same in reverse',
        `When something leaves, there’s a hole. An array can’t have holes, or the formula would point at nothing. So everybody behind it moves back by one.

Only the last place is free of charge. There’s nobody behind it, neither when you put something there nor when you take it away. That’s why \`append\` and \`pop\` are quick, and \`insert(0, …)\` isn’t.`,
        story(
          'Key leaves=There’s a hole in place 1.|All move back=Ring first, then lamp, then drum.|Done=One place is left over at the end.',
          (i) =>
            shape(
              row(
                ['bag _ ring lamp drum', 'bag ring* lamp* drum* _', 'bag ring lamp drum'][i],
                i ? '' : '1:hole',
              ),
            ),
        ),
      ),
      page(
        'The place decides the price',
        `At the front, everybody moves. At the end, nobody does. On average, it’s half of the shelf.

A computer moves things surprisingly fast, because they lie side by side: a few thousand numbers take about a microsecond. So for a small shelf, don’t worry about it. For a large one that gets a new first place all day long, pick something else.`,
        dial(
          'Place',
          [0, 10, 2],
          (n) =>
            `If ten things are on the shelf and a new one goes to place {}, **${10 - n}** have to move.`,
          (n) =>
            shape(
              row(
                Array.from({ length: 11 }, (_, i) =>
                  i === n ? 'new+' : i > n ? i - 1 + '*' : i + '',
                ).join(' '),
                '',
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'The loop that moves the city',
        `\`tags.insert(0, tag)\` looks harmless. In a loop over 100,000 tags, it moves about five billion places. The same goes for \`tags.pop(0)\` when somebody uses a list as a waiting line.

The remedy is often simple: add at the end, and turn everything around once when you’re done.`,
        race(
          'Add, then turn:200|Always at the front:5000',
          'thousand moves',
          'For 100,000 tags, the real gap is 25,000 times. It wouldn’t fit on this page.',
        ),
      ),
      page(
        'Many at once',
        `Do you have to remove forty things, scattered all over the shelf? Don’t take them out one by one. Walk along once, and put everything that stays at the next free place from the front. Each thing moves at most once.

It’s the same trick behind “remove all duplicates” and “move the zeros to the end”.`,
        story(
          'Two fingers=One reads, one writes. Both start at the front.|Skip=The reading finger passes what should go. The writing finger waits.|Copy=What stays goes to where the writing finger is. Both step on.|Cut off=At the end, everything behind the writing finger is left over.',
          (i) =>
            shape(
              [
                row('a x! b x! c', '0:read,_write'),
                row('a x! b x! c', '1:write 2:read'),
                row('a b+ b- x! c', '2:write 4:read'),
                row('a b c+ x- c-', '3:end'),
              ][i],
            ),
        ),
      ),
    ],
  ),
  2871: lesson(
    [
      page(
        'The wall on the right',
        `There’s one more problem. To the right of the shelf stands something else: another list, a picture, whatever the program needed next. So you can’t simply screw on another board.

If the shelf is full, there’s only one way. Ask for a larger one, carry everything over, and give the old one back.`,
        shape([
          row('hat key bag ring wall! wall!', '4:full', { name: 'the old shelf', from: false }),
          row('hat= key= bag= ring= drum+ _ _ _', '', { name: 'the new one', from: false }),
        ]),
      ),
      page(
        'Length and room are two numbers',
        `That’s why a list keeps two numbers: how many things are in it, and how many places it has. The empty places at the end are there on purpose. As long as some are left, a new thing costs one step.

An array that grows like this is called a [[dynamic array]]. Python’s \`list\`, Java’s \`ArrayList\` and \`vector\` in C++ are all of this kind.`,
        parts(
          'row',
          'Start=The house number of place 0. It changes with every move.|Things=The length. Five things are in it, and only these count.|Room=The capacity. It has eight places, so three more things fit without a move.',
        ),
      ),
    ],
    [
      page(
        'How much larger?',
        `One place more? Then everybody has to move again tomorrow. Ten times as large? Then most of it stays empty. A good compromise is a *factor*: each new shelf is one and a half times or twice as large as the one before.

What matters is that it’s a factor and not a fixed number. Ten more places help at first, but not when there are a million things.`,
        choose(
          '1 place|10 places|half of what it has|as much as it has',
          [
            'If each new shelf gets {} more, a million things cost about 500 billion moves.',
            'If each new shelf gets {} more, a million things cost about 50 billion moves.',
            'If each new shelf gets {} more, a million things cost about 2 to 3 million moves.',
            'If each new shelf gets {} more, a million things cost about a million moves.',
          ],
          (i) =>
            columns(`This way:${[500000, 50000, 2.5, 1][i]}|Doubling:1`, '', 'Moves for each thing'),
        ),
      ),
      page(
        'Old house numbers are worthless',
        `When the shelf moves, all the things get new house numbers. Anybody who wrote down the old one now points at an empty room. In C++, that’s a classic: you keep a pointer to a place, add something, and the pointer is dead.

Write down the *place* instead, “number 3”. That stays true after the move.`,
        compare(
          ':x: House number=“The bag is at 1008.” After the move, somebody else lives there.',
          ':check: Place=“The bag is in place 2.” Correct before and after.',
        ),
      ),
    ],
    [
      page(
        'What real lists do',
        `Nobody agrees on the best factor. Java adds half. Many C++ libraries double. Python is careful and adds only about an eighth, so it moves more often and wastes less.

If you know from the start how many things are coming, say so. \`reserve\` in C++ and \`make([]int, 0, 1000)\` in Go build the right shelf at once, and nobody has to move.`,
        table(
          'Language,A new shelf is/Python list,an eighth larger/Java ArrayList,half as large again/C++ vector,1.5 or 2 times as large/Go slice,2 times; later a quarter more',
        ),
      ),
    ],
  ),
  2872: lesson(
    [
      page(
        'Most days are quiet',
        `On 999 days, you put one thing on the shelf, and that’s it. On day 1,000, the shelf is full, and everybody has to move. Is putting something away cheap or expensive?

Both, and neither answer helps you. What you’d like to know is what a day costs *on average*, over a long time. That’s the [[amortized]] cost.`,
        columns(
          'Mo:1|Tu:1|We:1|Th:1|Fr:5|Sa:1|Su:1',
          '',
          'Steps per day. On Friday, the shelf was full.',
        ),
      ),
      page(
        'Add up the moves',
        `If the shelf doubles each time, the moves were 1, 2, 4, 8 and so on, up to the last one. Add them up, and something nice happens. All the earlier moves together are less than the last one.

With 1,000 things, the last move carried 512. All of them together: 1,023. So it’s about one move for each thing, no matter how many there are.`,
        shape(
          row('1 2 4 8 16 32 64*', '', { from: false }),
          '1 + 2 + 4 + 8 + 16 + 32 = 63, one less than 64',
        ),
      ),
    ],
    [
      page(
        'The jar on the counter',
        `There’s a lovely way to see it. Everyone who brings a thing pays *three* coins. One is for carrying it in. Two go into a jar. When the shelf is full, half of the things are new, and each has left two coins: one for itself, and one for somebody who has moved before.

The jar always has enough. So three coins are the real price, every single day.`,
        balance('3 coins each', 'every move', -1),
      ),
    ],
    [
      page(
        'The average doesn’t help whoever is waiting',
        `Amortized doesn’t mean “never slow”. A shelf with 100 million numbers moves 800 megabytes at once, and that takes a noticeable moment. In a game or a machine that has to react in time, that’s too long.

Then you need something that spreads the work, such as moving a few things with every step. You’ll see that again with the lockers.`,
        dial(
          'Things on the shelf',
          '1000|100000|*10000000|100000000',
          (n) =>
            `When a shelf with {} numbers moves, about **${n * 8 >= 1e9 ? (n * 8) / 1e9 + ' GB' : n * 8 >= 1e6 ? (n * 8) / 1e6 + ' MB' : (n * 8) / 1e3 + ' KB'}** travel. At 10 GB a second, that’s **${span((n * 8) / 10)}**.`,
          (n) => columns(`A usual day:0.01|This one:${(n * 8) / 10 / 1e6}`, 'ms'),
        ),
      ),
      page(
        'Where you’ll meet it again',
        `The idea is larger than shelves. Whenever an expensive step happens rarely, and cheap steps pay for it, you can count like this.

But watch out. It’s an average over *all* steps of this structure, and it’s guaranteed. It isn’t luck, and it has nothing to do with chance.`,
        walk(
          'Lockers=When they get too full, everybody moves. Rarely.|Two piles as a line=Turning a pile over costs a lot, and then it’s quiet for a long time.|Trees that fix themselves=A splay tree sometimes takes a long walk, and afterward everything is shorter.|Tidying at night=A database writes quickly all day, and sorts later.',
          (i) =>
            columns(
              ['Mo:1|Tu:1|We:1|Th:5', 'Mo:1|Tu:4|We:1|Th:1', 'Mo:5|Tu:2|We:1|Th:1', 'Day:1|Night:5'][i],
            ),
        ),
      ),
    ],
  ),
  2873: lesson(
    [
      page(
        'Half of the shelf is empty',
        `Summer comes, and the umbrellas go home. The shelf had room for a million, and now there are fifty left. Nothing breaks. But the empty places belong to your program, and nobody else can use them.

So a list should also get smaller at some point. The question is when.`,
        shape(row('hat key _ _ _ _ _ _', '2:the_rest_is_air')),
      ),
      page(
        'The obvious answer is a trap',
        `When it’s full, double it. When it’s half empty, halve it. That sounds fair, and it’s a disaster.

Imagine eight things on a shelf with eight places. A ninth arrives: everybody moves into a shelf of sixteen. It leaves again: half empty, so everybody moves back. And if this goes on all day, *every* step moves the whole shelf. This back and forth is called [[thrashing]].`,
        loop('8 of 8, one comes in|Move into 16|One goes out, half empty|Move into 8'),
      ),
    ],
    [
      page(
        'Leave some air in between',
        `The remedy is a gap between the two rules. Double when it’s full, but only halve when it’s down to a *quarter*. After each move, the shelf is half full, and it’s a long way to either border.

So many quiet steps pay for the next move, and the average stays small in both directions.`,
        dial(
          'Things',
          [2, 16, 9],
          (n) =>
            `With {} things on 16 places, it takes **${17 - n}** more until it grows, and **${Math.max(0, n - 4)}** fewer until it shrinks.`,
          (n) =>
            shape(
              row(
                Array.from({ length: 16 }, (_, i) => (i < n ? '✓=' : '_')).join(' '),
                '3:shrink 15:grow',
                { from: false, wide: 16 },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'You know this from your thermostat',
        `A heater that turns on below 20 degrees and off above 20 would click all night long. So it turns on at 19 and off at 21. Two borders instead of one, and peace in between.

Whenever a system flips back and forth between two states, look for the missing gap. It’s called [[hysteresis]], and it’s in autoscalers, in charging phones and in shelves.`,
        compare(
          ':x: One border=On, off, on, off. Each tiny change tips it over.',
          ':check: Two borders=It stays where it is until something has really changed.',
          lines('On or off:0 5 0 5 0 5 0 5', 'Time', ''),
          lines('On or off:0 0 5 5 5 5 0 0', 'Time', ''),
        ),
      ),
      page(
        'What real lists do about it',
        `Python’s list gives room back when it’s less than half full, but then it takes a shelf with a little extra, so the next guest still fits. Java’s \`ArrayList\` and C++’s \`vector\` never shrink by themselves. You have to ask, with \`trimToSize\` or \`shrink_to_fit\`.

That isn’t lazy. What was full once is often full again soon.`,
        choose(
          'Python|Java|C++',
          [
            'In {}, a list shrinks by itself. Delete most of it, and you’ll see it in `sys.getsizeof`.',
            'In {}, an `ArrayList` keeps its room until you call `trimToSize()`, or throw the whole list away.',
            'In {}, a `vector` keeps its room, and `shrink_to_fit()` is only a polite request.',
          ],
          (i) =>
            shape(
              row(['hat key _', 'hat key _ _ _ _ _ _', 'hat key _ _ _ _ _ _'][i], '', { from: false }),
            ),
        ),
      ),
    ],
  ),
  2874: lesson(
    [
      page(
        'One look, half of it gone',
        `You’re looking for tag 60 on a sorted shelf. Look in the middle: 35. So it can’t be on the left, and all of that is out, *without a single look*. Then the middle of what’s left, and so on.

This is [[binary search]]. Each look halves what’s left. A thousand tags take ten looks, and a million take twenty.`,
        shape([
          row('4 9 12 17 23 28 31 35* 41 46 52 60 67 73 88', '7:first', { from: false }),
          row('4- 9- 12- 17- 23- 28- 31- 35- 41 46 52 60* 67 73 88', '11:second', { from: false }),
        ]),
      ),
      page(
        'The right place for what isn’t there',
        `The search is useful even if it finds nothing. When the two borders meet, they stand exactly where the tag *would* belong. That’s how you find out where to put a new one.

And it answers much more: how many are smaller? Which is the next larger one? Is there one between 40 and 45?`,
        shape(
          row('4 9 12 17 23 28', '4:20_would_go_here'),
          'Four tags are smaller than 20, so it belongs in place 4',
        ),
      ),
    ],
    [
      page(
        'A small program with a bad reputation',
        `The idea fits on a napkin, and yet people get it wrong all the time. Does the right border count or not? Do you go on with \`middle\` or \`middle + 1\`? If the window doesn’t get smaller, the loop never ends.

So write down the promise first: everything left of \`low\` is too small, and everything from \`high\` on is large enough. Then each line has only one correct version.`,
        code(
          'low, high = 0, len(tags)\nwhile low < high:\n    middle = (low + high) // 2\n    if tags[middle] < wanted:\n        low = middle + 1\n    else:\n        high = middle',
          [4, 6],
          'The promise holds before and after each round',
        ),
      ),
    ],
    [
      page(
        'Finding is cheap, staying in order isn’t',
        `A new tag arrives. You find its place in 20 looks, and then everybody behind it moves over. So each new tag costs up to n moves, and the quick search doesn’t help with that.

It’s a good deal if you ask often and change rarely. If both happen all the time, you’ll want a tree. That’s what units 7 and 8 are for.`,
        dial(
          'Questions per new tag',
          '1|10|*100|1000',
          (n) =>
            `If there are {} questions for each new tag, and 10,000 tags, a sorted shelf takes **${fmt(5000 + n * 14)} steps**, and an unsorted one **${fmt(1 + n * 5000)}**.`,
          (n) => columns(`Sorted:${5000 + n * 14}|Unsorted:${1 + n * 5000}`),
        ),
      ),
      page(
        'Halving works on more than shelves',
        `You don’t even need a shelf. You only need a question whose answer is “no, no, no, yes, yes, yes”. In which version did this bug appear? What’s the smallest tram that carries everyone in three trips?

Try the middle, and throw half of the possibilities away. \`git bisect\` finds a broken version among a thousand in ten tries.`,
        choose(
          'a word in a dictionary|the version with the bug|the smallest box that fits',
          [
            'To find {}, you open it in the middle, and you’ve done it since school.',
            'To find {}, test the version in the middle. If it’s broken, the bug is older.',
            'To find {}, try a medium one. If everything fits, try a smaller one.',
          ],
          (i) =>
            shape(
              row(
                ['a f k* q z', 'ok ok ok* bug! bug!', 'no no no* yes= yes='][i],
                ['2:open_here', '2:test_this', '2:try_this'][i],
                { from: false },
              ),
            ),
        ),
      ),
    ],
  ),
  2875: lesson(
    [
      page(
        'Memory doesn’t know any tables',
        `The seats in a tram have rows and columns. Memory doesn’t. It’s one long street. So a table is folded flat: first the whole row 0, then row 1, then row 2, one behind the other.

To find a seat, you skip the rows above it and then take a few more steps. Again one multiplication, one addition.`,
        shape(
          [
            cells('0 1 2 3/4 5 6* 7/8 9 10 11', '0 1 2 3', '0 1 2'),
            row('0- 1- 2- 3- 4 5 6* 7 8- 9- 10- 11-', '', { from: false }),
          ],
          'Row 1, column 2: 1 × 4 + 2 = place 6',
        ),
      ),
    ],
    [
      page(
        'Back from the place to the seat',
        `The other direction works too. Place 6 with four seats in a row: how many full rows come before it? 6 divided by 4 is 1, so it’s in row 1. Two are left over, so column 2.

*Divide for the row, and take the remainder for the column.* You’ll need this for pictures, game boards and keyboards.`,
        machine('place 6|4 in a row', '÷', 'row 1|column 2'),
      ),
      page(
        'Who’s my neighbor?',
        `In the table, the seat on the right is the next place. The one below is a whole row further, so plus 4. Both are equally close to your eye, but not in memory.

At the edge, you have to be careful. Right of place 3 comes place 4, and that’s the first seat of the *next* row. Programs that forget this let snakes crawl out on the right and back in on the left.`,
        choose(
          'right of it|below it|above it',
          [
            'The seat {} is at place 6 + 1 = 7, right next door.',
            'The seat {} is at place 6 + 4 = 10, a whole row further on.',
            'The seat {} is at place 6 - 4 = 2, a whole row back.',
          ],
          (i) =>
            shape(
              cells(
                [
                  '0 1 2 3/4 5 6* 7=/8 9 10 11',
                  '0 1 2 3/4 5 6* 7/8 9 10= 11',
                  '0 1 2= 3/4 5 6* 7/8 9 10 11',
                ][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Rows first or columns first?',
        `C, Python’s NumPy and most others store row by row. Fortran, MATLAB and R store column by column. Neither is wrong, but your loop should go the same way as the memory.

If you walk along the rows, the next number is right there. If you walk down a large table, every single step is a trip to memory.`,
        compare(
          'Row by row=The next number is next door. Eight for one trip.',
          'Column by column=The next number is a whole row away.',
          shape(cells('1= 2= 3=/4 5 6/7 8 9')),
          shape(cells('1= 4 7/2= 5 8/3= 6 9')),
        ),
      ),
      page(
        'Rows that are shelves of their own',
        `There’s another way: a list of lists. Each row is its own shelf, somewhere in memory, and the outer list holds the addresses. Rows may have different lengths, and one of them can be replaced in one step.

In Python, be careful with \`[[0] * 3] * 3\`. That isn’t three rows. It’s the *same* row three times.`,
        parts(
          'grid',
          'Folded flat=One shelf. Quick, small, and all rows have the same length.|List of lists=One shelf for each row. Flexible, with an extra step for every look.|The same row, three times=`[[0] * 3] * 3`. Change one number, and it changes in all three.|Three real rows=`[[0] * 3 for _ in range(3)]`. Each row is its own shelf.',
        ),
      ),
    ],
  ),
  2876: lesson(
    [
      page(
        'Nobody cares about the order',
        `In summer, umbrellas come and go all day, and each time one leaves from the front, hundreds move over. But does it matter in which order they stand? Not at all. Nobody ever asks for “the third umbrella”.

If the order doesn’t matter, there’s no reason to pay for it.`,
        lengths('With order:500|Without:1', 'moves', 'To take one out of 1,000, on average'),
      ),
      page(
        'The last one takes the free place',
        `Take out umbrella 2, and put the *last* one into its place. Then cut off the end. One move, and there’s no hole. This is called swap-remove, and it’s *O(1)*.

Games do this with thousands of sparks and bullets, sixty times a second. The price is small: the last one now stands somewhere else.`,
        shape([
          row('a b c! d e f*', '2:leaves 5:last', { name: 'before' }),
          row('a b f+ d e', '', { name: 'after' }),
        ]),
      ),
    ],
    [
      page(
        'But how do I find mine again?',
        `Now there’s a catch. You were told, “your umbrella is in place 5”. Then somebody left, and it moved to place 2. Your slip of paper is wrong.

So give out *tickets* instead of places. A second shelf says for each ticket where its umbrella is right now. Whoever moves something also corrects this one number.`,
        flip(
          'Before=Ticket 5 points at place 5.',
          'After=Umbrella `f` has moved to place 2, and ticket 5 knows it.',
          shape([
            row('a b c d e f*', '', { name: 'umbrellas' }),
            row('0 1 2 3 4 5*', '', { name: 'ticket → place' }),
          ]),
          shape([
            row('a b f* d e', '', { name: 'umbrellas' }),
            row('0 1 x! 3 4 2*', '', { name: 'ticket → place' }),
          ]),
        ),
      ),
    ],
    [
      page(
        'An old ticket for a new umbrella',
        `Ticket 2 is free again, and the next customer gets it. But the old owner still has a slip with a 2 on it. They come back and take home an umbrella that isn’t theirs.

The cure is a small counter on each ticket, its [[generation]]. The first one was 2-0, and the new one is 2-1. Whoever shows up with 2-0 is told: this one has expired.`,
        walk(
          'First owner=Ada gets ticket 2-0. Place 2 is in its generation 0.|Given back=Ada takes the umbrella home. The counter of place 2 goes up to 1.|Second owner=Ben brings one and gets 2-1. Same place, other number.|The old slip=Somebody shows 2-0. The place says 1, so the slip has expired.',
          (i) =>
            shape([
              row(
                ['_ _ red+ _', '_ _ _ _', '_ _ blue+ _', '_ _ blue= _'][i],
                ['2:2-0', '2:free', '2:2-1', '2:2-1'][i],
                { name: 'places' },
              ),
              row(['0 0 0 0', '0 0 1* 0', '0 0 1 0', '0 0 1* 0'][i], '', {
                name: 'generation',
                from: false,
              }),
            ]),
        ),
      ),
      page(
        'What you know about arrays now',
        `One shelf, and a surprising amount of thought in it. When you choose, it usually comes down to three questions: do I know the place? Does the order matter? Where do things come and go?

And if things come and go in the middle all the time, and the order *does* matter? Then it’s time for string.`,
        cheat(
          'Arrays in one minute',
          'Go to place i: `O(1)`, one calculation|Add at the end: `O(1)` amortized|In the middle: `O(n)`, all behind it move|Without order: `O(1)`, swap with the last|Find, unsorted: `O(n)`|Find, sorted: `O(log n)`',
        ),
      ),
    ],
  ),
}
function span(ns: number) {
  return ns >= 1e6
    ? +(ns / 1e6).toFixed(1) + ' ms'
    : ns >= 1e3
      ? +(ns / 1e3).toFixed(1) + ' µs'
      : Math.round(ns) + ' ns'
}
