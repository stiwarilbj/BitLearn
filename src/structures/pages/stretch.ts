import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  lesson,
  page,
  parts,
  story,
  table,
  tiles,
  venn,
  walk,
} from '../../read/model.ts'
import { cells, row, shape, tree } from '../draw.ts'

const log = (n: number) => Math.ceil(Math.log2(n))

export default {
  2942: lesson(
    [
      page(
        'How many in the rainy weeks?',
        `The city wants to know how many things were found from day 120 to day 150. Bram adds up 31 numbers. Then the phone rings again: and from day 90 to day 200? And only in May?

Each answer is a long addition, and most of it has been added up before. There must be something you can do *once*, so that every question after that is quick.`,
        shape(
          row('3 5 2* 7* 4* 6* 1 8', '', { name: 'found on each day' }),
          'Days 2 to 5: 2 + 7 + 4 + 6',
        ),
      ),
      page(
        'Write down what came before',
        `Go through the shelf a single time, and keep a running total. Below each day, write how many things were found *before* it. These are called [[prefix sums]].`,
        walk(
          'The first days=Nothing came before day 0. Before day 1, there were three things.|Halfway=Just add the next number to the last total.|Done=Eight additions, and you’ll never have to add up again.',
          (i) =>
            shape([
              row(['3* 5 2 7 4 6 1 8', '3 5 2 7* 4 6 1 8', '3 5 2 7 4 6 1 8*'][i], '', {
                from: false,
                name: 'found',
              }),
              row(['0 3+ _ _ _ _ _ _ _', '0 3 8 10 17+ _ _ _ _', '0 3 8 10 17 21 27 28 36+'][i], '', {
                from: false,
                name: 'before',
              }),
            ]),
        ),
      ),
    ],
    [
      page(
        'Two looks and a minus',
        `How many things were found on days 2 to 5? Before day 6, there were 27. Before day 2, there were 8. So in between, there were 27 − 8 = 19.

It’s like the counter in a car. Nobody adds up all the streets. You look at it when you leave, look again when you arrive, and take away.`,
        shape([
          row('3 5 2= 7= 4= 6= 1 8', '', { name: 'found' }),
          row('0 3 8! 10 17 21 27* 28 36', '2:minus 6:this', { name: 'before' }),
        ]),
      ),
      page(
        'When is it worth it?',
        `For a single question, you could have just added up. But questions rarely come alone, and a list of totals doesn’t get tired. The work for it is done after one pass.`,
        dial(
          'Questions',
          '1|10|*100|1000',
          (n) =>
            `{} questions about 100 days each: that’s **${(n * 100).toLocaleString('en-US')}** additions. With running totals, it’s 365 once, and then **${(n * 2).toLocaleString('en-US')}** looks.`,
          (n) =>
            columns(
              `Add up each time:${n * 100}|Running totals:${365 + 2 * n}`,
              '',
              'Steps for a whole year of days',
            ),
        ),
      ),
    ],
    [
      page(
        'Everything that counts upward',
        `Once you know the trick, you’ll see it everywhere. Whenever there’s a number that only ever grows, two readings tell you what happened in between.

There’s one catch, though. If somebody corrects the number of day 3, *all* totals behind it are wrong. We’ll take care of that in the lesson after next.`,
        tiles(
          ':zap: The power meter=Read it twice, and you know what you’ve used.|:clock: Two times on a clock=The film took from 8:10 to 10:25.|:letters: Page numbers=A chapter from page 80 to 112 has 32 pages.|:network: Your data plan=The phone counts up, and your provider takes away.',
        ),
      ),
    ],
  ),
  2943: lesson(
    [
      page(
        'The city in squares',
        `Odile has a map of the city with a grid on it. Each square says how many umbrellas were found there. Now someone’s drawing a rectangle around the harbor, and wants to know the sum.

A small one is easy. But on a real map, a rectangle can have a million squares. Can you do that with two looks, too? Almost: you need four.`,
        shape(
          cells('3 1 4 1 5/2 6= 0= 3 1/1 2= 7= 2 4/5 0 3 6 2'),
          'Umbrellas in each square. The harbor has 15',
        ),
      ),
    ],
    [
      page(
        'Take away, and give back',
        `For each square, write down the sum of everything above and to the left of it, including itself. Then you can cut any rectangle out of four of these corners.`,
        walk(
          'The whole corner=Everything from the top left to the last green square: 26.|Minus above=The row above doesn’t belong to it. 26 − 8 = 18.|Minus left=The column on the left doesn’t, either. 18 − 6 = 12.|Plus the corner=The 3 was taken away twice, so give it back once: 15.',
          (i) =>
            shape(
              cells(
                [
                  '3= 1= 4= 1 5/2= 6= 0= 3 1/1= 2= 7= 2 4/5 0 3 6 2',
                  '3! 1! 4! 1 5/2= 6= 0= 3 1/1= 2= 7= 2 4/5 0 3 6 2',
                  '3! 1! 4! 1 5/2! 6= 0= 3 1/1! 2= 7= 2 4/5 0 3 6 2',
                  '3* 1! 4! 1 5/2! 6= 0= 3 1/1! 2= 7= 2 4/5 0 3 6 2',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'Why the plus?',
        `The part above and the part on the left overlap in the corner. If you take both away, the corner’s gone twice. So it has to come back once.

You know this from everyday life: 12 people like tea, 9 like coffee, and 4 like both. That’s not 21 people. It’s 17, because you’ve counted four of them twice.`,
        venn('Above', 'twice', 'Left'),
      ),
    ],
    [
      page(
        'The size doesn’t matter anymore',
        `One pass over the whole map, and then four looks for any rectangle, no matter if it’s a street or half of the country.`,
        dial(
          'Side',
          '2|10|*100|1000',
          (n) =>
            `A rectangle with {} squares on each side has **${(n * n).toLocaleString('en-US')}** squares. You still need exactly **4** looks.`,
          (n) =>
            columns(`One by one:${n * n}|With corners:4`, '', 'Looks. The right one is hardly visible'),
        ),
      ),
      page(
        'Your camera does this',
        `In a photo, the squares are pixels, and the numbers say how bright they are. In 2001, two researchers used exactly this table to find faces in live video: eyes are darker than cheeks, so they compared the sums of small rectangles. Thousands of them for each picture, with four looks each.`,
        tiles(
          ':camera: Finding faces=Is this rectangle darker than the one below?|:eye: Blurring=Each pixel becomes the average of its neighborhood.|:globe: Weather maps=How much rain fell on this region?|:table: Large tables=Sales from March to May, in the north.',
        ),
      ),
    ],
  ),
  2944: lesson(
    [
      page(
        'One correction, and it all falls apart',
        `Running totals are wonderful, as long as nothing changes. But now somebody finds another glove under a seat, from day 2. The day gets one more, and so do all totals behind it.

With a million days, that’s up to a million corrections, for one glove.`,
        shape([
          row('3 5 3+ 7 4 6 1 8', '', { name: 'found' }),
          row('0 3 8 11! 18! 22! 28! 29! 37!', '', { name: 'before' }),
        ]),
      ),
      page(
        'Quick to ask, or quick to change?',
        `It looks as if you have to choose. But there’s something in the middle, and it’s one of the prettiest ideas in this course: a [[Fenwick tree|fenwick tree]]. Boris Ryabko described it in 1989, and Peter Fenwick, who gave it its name, in 1994.`,
        choose(
          'just the numbers|running totals|a Fenwick tree',
          [
            'With {}, a change is a single step, but a question may go through everything.',
            'With {}, a question is a single step, but a change may go through everything.',
            'With {}, both take at most seven steps. Nothing is ever really slow.',
          ],
          (i) =>
            columns(
              ['Ask:100|Change:1', 'Ask:1|Change:100', 'Ask:7|Change:7'][i],
              '',
              'Steps at most, with 100 days',
            ),
        ),
      ),
    ],
    [
      page(
        'The length is hidden in the number',
        `Each place remembers the sum of a few days, ending with its own. How many? Write its number in binary, and look at the *last* 1. In 12, which is \`1100\`, it stands for a 4. So place 12 knows the sum of four days: 9 to 12.

Odd places only know themselves. And place 8 knows all of the first eight.`,
        table(
          'Place|In binary|It looks after\n5|101|1 day: only 5\n6|110|2 days: 5 and 6\n8|1000|8 days: 1 to 8\n12|1100|4 days: 9 to 12',
        ),
      ),
      page(
        'From the top down to zero',
        `You want everything up to day 11. Read place 11, and then jump to where its stretch ended. To do that, take away the last 1. Repeat until you’re at zero.`,
        walk(
          'Place 11=In binary 1011. It knows one day, so go to 10.|Place 10=1010. It knows two days, 9 and 10. Go to 8.|Place 8=1000. It knows all of the first eight. 36 + 7 + 3 = 46, and that’s it.',
          (i) =>
            shape(
              row(
                ['_ _ _ _ _ _ _ _ _ _ 3*', '_ _ _ _ _ _ _ _ _ 7* 3=', '_ _ _ _ _ _ _ 36* _ 7= 3='][i],
                ['11:only_11', '10:9_to_10', '8:1_to_8'][i],
                { from: 1 },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'And for a change, up instead',
        `If day 5 gets one more, who has it in their sum? Only 5, 6 and 8. You get there by *adding* the last 1 instead of taking it away: 5 + 1 = 6, 6 + 2 = 8.

The whole thing is one plain shelf with as many numbers as there are days, and two loops of a single line each. Peter Fenwick invented it to squeeze files while they’re being read, where every letter changes the counts.`,
        code(
          '# ask: everything up to day\nwhile day > 0:\n    total += tree[day]\n    day -= day & -day\n\n# change: one more on day\nwhile day <= size:\n    tree[day] += 1\n    day += day & -day',
          [3, 8],
          'day & -day is the last 1',
        ),
      ),
    ],
  ),
  2945: lesson(
    [
      page(
        'Pieces that are already finished',
        `Put the days in pairs, and write down each sum. Then put the pairs in pairs. And so on, until there’s one number at the top. It’s like a tournament, except that everybody wins.

Now each node knows one stretch: the top knows all eight days, its left side the first four. This is called a [[segment tree]].`,
        shape(
          tree('(36* (17 (8 3= 5=) (9 2= 7=)) (19 (10 4= 6=) (9 1= 8=)))'),
          'The days are at the bottom',
        ),
      ),
    ],
    [
      page(
        'How a question walks down',
        `You want the days from 1 to 7. Start at the top, and ask each node: are you completely inside? Then give me your sum, and that’s it. Are you completely outside? Then I don’t need you. Only if it’s *half and half*, go down.`,
        walk(
          'At the top=All eight days, but you only want seven. Half and half, so ask both sides.|The right side=Days 4 to 7, all of them wanted. Take the 19, and don’t look below it.|The left side=Days 0 to 3. Half and half again. 9 is completely inside.|The last one=Only the 5 is missing. 5 + 9 + 19 = 33.',
          (i) =>
            shape(
              tree(
                [
                  '(36* (17 (8 3 5) (9 2 7)) (19 (10 4 6) (9 1 8)))',
                  '(36* (17 (8 3 5) (9 2 7)) (19= (10- 4- 6-) (9- 1- 8-)))',
                  '(36* (17* (8 3 5) (9= 2- 7-)) (19= (10- 4- 6-) (9- 1- 8-)))',
                  '(36* (17* (8* 3 5=) (9= 2- 7-)) (19= (10- 4- 6-) (9- 1- 8-)))',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'Never more than two on each floor',
        `Why is that quick? A stretch has only two ends. In the middle, everything’s completely inside, and the large pieces take care of it. Only at the two ends do you have to go down.

So on each floor, you take two pieces at most. With a million days, there are 20 floors, and a question looks at a few dozen nodes.`,
        shape(
          tree('(36 (17 (8 3 5=) (9= 2 7)) (19 (10= 4 6) (9 1= 8)))'),
          'Days 1 to 6 in four pieces: two at each end',
        ),
      ),
    ],
    [
      page(
        'Not only for sums',
        `Running totals need a minus: take away what came before. But you can’t take away from “the largest”. If you know that the record of ten days is 8, and the record of the first five is 8, what’s the record of the rest? No idea.

A segment tree never takes away. It only puts together, so it can do more.`,
        choose(
          'the sum|the largest|the smallest',
          [
            'Each node knows {} of the two below it.',
            'Each node knows {} of the two below it. At the top is the record.',
            'Each node knows {} of the two below it. At the top is the quietest day.',
          ],
          (i) =>
            shape(
              tree(
                [
                  '(36* (17 8 9) (19 10 9))',
                  '(8* (7 (5 3 5) (7 2 7)) (8* (6 4 6) (8* 1 8*)))',
                  '(1* (2 (3 3 5) (2 2 7)) (1* (4 4 6) (1* 1* 8)))',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'A tree without strings',
        `You’ve seen this in the unit about heaps. If the tree is full, you don’t need any strings. Put the nodes into a shelf, floor by floor, and below place *i* are the places 2 × *i* and 2 × *i* + 1.

The days themselves come at the very end. So day 5 is at place 8 + 5 = 13, and the way up is: cut in half, cut in half, cut in half.`,
        shape(
          row('36 17 19 8 9 10 9 3 5 2 7 4 6* 1 8', '', { from: 1, wide: 8 }),
          'Place 13 is day 5. Above it: 6, 3 and 1',
        ),
      ),
    ],
  ),
  2946: lesson(
    [
      page(
        'Who has to know?',
        `On day 5, two more things turn up. Who has to hear about it? The node above it, because it knows days 4 and 5. The one above that. And the top. That’s all.

The whole left side never finds out, and it doesn’t have to. Nothing has changed there.`,
        shape(
          tree('(38* (17 (8 3 5) (9 2 7)) (21* (12* 4 8+) (9 1 8)))'),
          'Three sums are calculated again',
        ),
      ),
    ],
    [
      page(
        'One for each floor',
        `On each floor, there’s exactly one node that has the day below it. So the work is as large as the number of floors. And you know how slowly that number grows.`,
        dial(
          'Days',
          '8|1000|*1000000|1000000000',
          (n) =>
            `With {} days, one change means calculating **${log(n)}** sums again. With running totals, it would be up to ${n.toLocaleString('en-US')}.`,
          (n) => columns(`Running totals:${n}|A tree:${log(n)}`, '', 'Sums to correct, at most'),
        ),
      ),
      page(
        'And if nothing changes, stop',
        `If each node knows the *largest* value, you can often stop much earlier. Day 2 goes from 2 to 4. The pair above it says: my record is 7, as before. So nobody above it can have changed, either.

“Is the new value the same as the old one? Then I’m done.” Spreadsheets, build tools and many websites save most of their work with this one question.`,
        story(
          'Before=The record of the left half is 7.|Day 2 gets two more=The pair still says 7. The news stops here.',
          (i) => shape(tree(['(7 (5 3 5) (7 2 7))', '(7 (5 3 5) (7= 4+ 7))'][i])),
        ),
      ),
    ],
    [
      page(
        'What can a node know?',
        `Anything that can be put together from two halves. For some questions, that takes a second number, because the answers of the two halves aren’t enough on their own. Tap the four ideas.`,
        parts(
          'row',
          'The average=Keep the sum *and* the number of days. Two averages alone can’t be put together.|The record, and when=Keep the largest value and its day. The larger of the two halves wins.|Quiet days=How many zeros are there? Just add the two numbers.|The longest quiet stretch=It could lie across the middle. So each half also has to know how long it’s quiet at its left and right end.',
        ),
      ),
      page(
        'Zooming into a year',
        `A chart of your heartbeat has 30 million points for a year, but your screen is only 2,000 dots wide. What should it draw for each dot? The smallest and the largest value of its stretch. A tree has both of them ready, on every floor.

When you zoom in, the app simply goes down one floor.`,
        tiles(
          ':wait: Long charts=Smallest and largest for each dot on the screen.|:crown: Leaderboards=How many players are ahead of me?|:clock: Free time=Where’s the next gap of one hour in this calendar?|:folder: Folder sizes=Each folder knows the sum of everything below it.',
        ),
      ),
    ],
  ),
  2947: lesson(
    [
      page(
        'Ten more for everybody',
        `The fee for lost things goes up by ten cents, for everything on places 200 to 700. That’s 501 price tags, and next week there’s another change.

A tree doesn’t help at first. Changing *one* thing is quick, but 501 things are 501 paths. Unless you don’t do it at all.`,
        columns(
          'One tag:1|501 tags:501|501 paths:5010',
          '',
          'Steps. The tree makes it worse, not better',
        ),
      ),
    ],
    [
      page(
        'A note on the door',
        `Instead of walking through the whole branch, stick a note on its door: “ten more for everybody in here”. The sum on the door gets corrected right away. But nobody goes inside.`,
        walk(
          'The order=Days 4 to 7 get ten more. They’re all below 19.|A note on the door=19 + 4 × 10 = 59. The note says “+10 each”. Nobody below has heard of it.|The top, too=36 + 40 = 76. That’s it: two nodes instead of eight.',
          (i) =>
            shape(
              tree(
                [
                  '(36 (17 8 9) (19* (10 4 6) (9 1 8)))',
                  '(36 (17 8 9) (59/+10_each* (10- 4- 6-) (9- 1- 8-)))',
                  '(76* (17 8 9) (59/+10_each (10- 4- 6-) (9- 1- 8-)))',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'Whoever comes by takes it along',
        `And if somebody wants to know about day 5? Then they come past the door, see the note, and have to pass it on. But only by *one* floor: both nodes below get the note, and it disappears from the door.

So the work is done after all, but only where somebody’s looking. This is called [[lazy propagation]].`,
        compare(
          ':lock: Before=Nobody has been inside yet.',
          ':eye: Somebody asks about day 5=Both nodes below got the note. The left one passed it on, the right one keeps it.',
          shape(tree('(59/+10_each* (10- 4- 6-) (9- 1- 8-))')),
          shape(tree('(59 (30* 14= 16=) (29/+10_each 1- 8-))')),
        ),
      ),
    ],
    [
      page(
        'What does a note save?',
        `The larger the stretch, the better the deal. The notes only depend on the number of floors, and not on how many things are below them.`,
        dial(
          'Things',
          '100|*10000|1000000',
          (n) =>
            `For {} things, you’d change ${n.toLocaleString('en-US')} tags. With notes, you touch at most about **${4 * log(n)}** nodes.`,
          (n) => columns(`Every tag:${n}|With notes:${4 * log(n)}`, '', 'Steps at most'),
        ),
      ),
      page(
        'Lazy on purpose',
        `Putting something off has a bad name. But in programs, it’s often the best plan: maybe nobody will ever ask. And if the next change comes first, two notes become one.

The rule is always the same. Write down what’s to be done, and do it as soon as somebody would *notice* the difference.`,
        tiles(
          ':copy: Copying a file=Many systems copy nothing at first. Only when somebody writes do they make a real copy.|:eye: Your screen=Ten changes in a row, and then it’s painted once.|:trash: Deleting=A mark now, the cleaning up at night.|:camera: Long pages=Pictures are loaded when you scroll to them.',
        ),
      ),
    ],
  ),
  2948: lesson(
    [
      page(
        'When counting twice doesn’t hurt',
        `How cold was the coldest day between Monday and Friday? One colleague knows about Monday to Thursday, and another one about Tuesday to Friday. Both of them looked at the three days in between. Does that matter?

Not at all! The smaller of their two answers is right. If they had *added up*, it would be wrong, because those three would be counted twice.`,
        compare(
          ':check: The smallest=4 and 4. The smallest is 4, and that’s right.',
          ':x: The sum=26 and 27 make 53, but it’s really 34.',
          shape(row('7 4= 9= 6= 8', '', { from: false })),
          shape(row('7 4! 9! 6! 8', '', { from: false })),
        ),
      ),
    ],
    [
      page(
        'Sizes 1, 2, 4, 8',
        `So let’s get a pile of stickers ready. For each place, the smallest value of two days, of four, of eight. Each one is made of two stickers of half the size. This pile is called a [[sparse table]].`,
        walk(
          'Two days=The smaller of two neighbors.|Four days=The smaller of two stickers of size two.|Eight days=The smaller of two stickers of size four. There’s only one place where it fits.',
          (i) =>
            shape([
              row(i ? '7 4 9 6 8 3 5 9' : '7* 4* 9 6 8 3 5 9', '', { from: false, name: 'each day' }),
              row(['4= 4 6 6 3 3 5', '4* 4 6* 6 3 3 5', '4 4 6 6 3 3 5'][i], '', {
                from: false,
                name: 'two days',
              }),
              ...(i
                ? [row(['', '4= 4 3 3 3', '4* 4 3 3 3*'][i], '', { from: false, name: 'four days' })]
                : []),
              ...(i > 1 ? [row('3=', '', { from: false, name: 'eight days' })] : []),
            ]),
        ),
      ),
      page(
        'Two are always enough',
        `Take the largest sticker that fits. It covers more than half of the stretch, because otherwise the next larger one would fit, too. So put one at the left end and one at the right end, and together they cover everything.

Six days: one sticker of four at the left, one of four at the right. Two days are under both of them, and nobody cares.`,
        shape(
          [
            row('4* 9* 6* 8* 3 5', '', { from: 1, name: 'the left sticker: 4' }),
            row('4 9 6* 8* 3* 5*', '', { from: 1, name: 'the right sticker: 3' }),
          ],
          'The smallest of all six is 3',
        ),
      ),
    ],
    [
      page(
        'The price of two looks',
        `Two looks, no matter how long the stretch is. You can’t get much better than that. But all the stickers need room, and they have to be made first.`,
        dial(
          'Days',
          '1000|*1000000|100000000',
          (n) =>
            `For {} days, you need about **${(n * Math.floor(Math.log2(n))).toLocaleString('en-US')}** stickers. That’s ${Math.floor(Math.log2(n))} for each day.`,
          (n) =>
            columns(
              `The days:${n}|The stickers:${n * Math.floor(Math.log2(n))}`,
              '',
              'Numbers in memory',
            ),
        ),
      ),
      page(
        'Which one, and when?',
        `And if one day changes? Then many stickers are wrong, so this is only for things that stay as they are. That’s the question you should always ask first: does it change?

Here are the four of them side by side.`,
        table(
          '|Ask|Change|Which questions?\nRunning totals|2 looks!!|everything|only sums\nFenwick tree|log n|log n|mostly sums\nSegment tree|log n|log n|nearly any!!\nSparse table|2 looks!!|everything|smallest, largest',
        ),
      ),
    ],
  ),
  2949: lesson(
    [
      page(
        'The ring from three o’clock',
        `At three in the afternoon, somebody left a gold ring on the counter and disappeared. Odile has the visitors’ book: when each of them came, and when they left. Who was here at three?

That’s a different kind of question. Up to now, you’ve asked for a stretch of days. This time, the *things themselves* are stretches, and you’re asking about a single moment.`,
        shape(
          cells(
            '• • _ _ _ _/_ • • •* • _/_ • • _ _ _/_ _ _ •* • •/_ _ _ _ • •',
            '12 1 2 3 4 5',
            'Ada Bo Cem Dee Eli',
          ),
          'Two of five were here at three',
        ),
      ),
      page(
        'Sorting only solves one half',
        `Sort the book by arrival, and you can throw away everybody who came *after* three. But what about all the others? They came earlier, and some left right away. Others stayed the whole day.`,
        flip(
          'Sorted by arrival=Whoever came after three is out. But have the other four already left?',
          'Sorted by departure=Whoever left by three is out. But had the other three come already?',
          shape(row('12 1 1 3 4!', '', { from: false, name: 'came at' })),
          shape(row('2! 3! 5 6 6', '', { from: false, name: 'left at' })),
        ),
      ),
    ],
    [
      page(
        'A small number that helps',
        `Put the visits into a search tree, sorted by arrival. And then add one more number to each node: the *latest* departure of everybody in its branch.

That’s the trick. If you’re asking about three o’clock, and a whole branch left by two at the latest, you don’t have to go in at all. This is an [[interval tree]].`,
        shape(
          tree(
            '(12–20/23 (5–9/19 (2–4/5 1–3/3 3–5/5) (8–19/19 7–9/9 11–13/13)) (17–21/23 14–18/18 20–23/23))',
          ),
          'Below each node: the latest departure in its branch',
        ),
      ),
      page(
        'Who was here at 15?',
        `Walk down from the top, and throw away branches for two reasons: everybody in there left too early, or everybody in there came too late.`,
        walk(
          'At the top=This visitor came at 12 and left at 20. Here! Now look at both sides.|On the left=The latest one left at 19, so somebody may be here. The branch below 2 is over at 5. Skip it.|Further down=The one from 8 stayed until 19. Here! The ones from 7 and 11 had left.|On the right=17 is too late, and everybody to the right of it is, too. Only look to the left: 14 until 18. Here!',
          (i) =>
            shape(
              tree(
                [
                  '(12–20/23= (5–9/19 (2–4/5 1–3/3 3–5/5) (8–19/19 7–9/9 11–13/13)) (17–21/23 14–18/18 20–23/23))',
                  '(12–20/23= (5–9/19* (2–4/5- 1–3/3- 3–5/5-) (8–19/19 7–9/9 11–13/13)) (17–21/23 14–18/18 20–23/23))',
                  '(12–20/23= (5–9/19* (2–4/5- 1–3/3- 3–5/5-) (8–19/19= 7–9/9- 11–13/13-)) (17–21/23 14–18/18 20–23/23))',
                  '(12–20/23= (5–9/19* (2–4/5- 1–3/3- 3–5/5-) (8–19/19= 7–9/9- 11–13/13-)) (17–21/23* 14–18/18= 20–23/23-))',
                ][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Stretches on a card',
        `Calendars ask the same question when they tell you that a room is already taken. So do databases, maps and video editors. Here’s the whole unit on one card.

Next, we leave the shelf behind, and take the tram. Everything you’ve seen so far had a beginning and an end. A city doesn’t.`,
        cheat(
          'Any stretch',
          'Running totals: two looks and a minus|Four corners: the same for rectangles|Fenwick tree: small, and it may change|Segment tree: anything you can put together|A note on the door: for changes of whole stretches|Sparse table: smallest and largest, in two looks|Interval tree: when the things are stretches',
        ),
      ),
    ],
  ),
}
