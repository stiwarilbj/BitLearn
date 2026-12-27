import {
  cheat,
  choose,
  code,
  columns,
  compare,
  crew,
  dial,
  flip,
  formula,
  labels,
  lengths,
  lesson,
  mosaic,
  page,
  parts,
  race,
  shifts,
  steps,
  story,
  strip,
  table,
  tables,
  tiles,
  versus,
  waffle,
  walk,
  wire,
  type Told,
} from '../../read/model.ts'

export default {
  1901: lesson(
    [
      page(
        'Tove’s adding machine',
        `Tove adds up a list the way everybody learned it: take the total, add the next number, take the total, add the next one. For 1,024 numbers, that’s 1,023 steps, and every step needs the one before it.

You can’t give that to a crowd as it is. If each step waits for the one before, a thousand helpers are of no use. So the first question isn’t how to make it faster. It’s whether the order has to be like this at all.`,
        tables(
          'Numbers:1x8:=7 2 9 4 1 8 3 6|Total so far:1x8:cell 0 7:=7 9 18 22 23 31 34 40',
          '→',
          'Every total needs the one to its left',
        ),
      ),
      page(
        'Like a tennis tournament',
        `For the sum, it doesn’t matter who’s added to whom first. So let everybody play at the same time: numbers 1 and 2, numbers 3 and 4, and so on. It’s called a [[reduction]].`,
        walk(
          'Round 1=1,024 numbers, 512 pairs, all at once. Then there are 512 left.|Round 2=256 pairs. Half of the crowd has already gone home.|Round 5=Only 32 numbers are left. That’s one single crew.|Round 10=One pair, one sum. Done.',
          (i) =>
            columns(
              [
                'Numbers:1024|Left:512',
                'Numbers:512|Left:256',
                'Numbers:64|Left:32',
                'Numbers:2|Left:1',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Rounds barely grow',
        `The nice thing about halving is how slowly the number of rounds goes up. If you have twice as many numbers, you only need one more round.

A million numbers take 20 rounds, and a billion takes 30. The work is still the same: somebody has to make all these additions. But the wait is short, because most of them happen side by side.`,
        lengths(
          '1,024 numbers:10|1 million:20|1 billion:30',
          'rounds',
          'How often you have to halve until one is left',
        ),
      ),
      page(
        'For which rules does it work?',
        `You may only cut a job like this if the brackets don’t matter: (a ∘ b) ∘ c has to be the same as a ∘ (b ∘ c). Mathematicians call that [[associative]].`,
        choose(
          'the sum|the largest one|the average|the difference',
          [
            'For {}, it works. Add up in any groups you like.',
            'For {}, it works as well. So it does for the smallest one, and for “is any of them red?”.',
            'For {}, not directly: the average of two averages is wrong if the groups differ in size. Carry the sum and the count along, and divide at the end.',
            'For {}, it doesn’t work. 10 − 5 − 2 is 3, but 10 − (5 − 2) is 7.',
          ],
          (i) =>
            table(
              [
                'Way,Result/(1 + 2) + 3,gives 6/1 + (2 + 3),gives 6',
                'Way,Result/first two first,gives 9/last two first,gives 9',
                'Group,Sum and count/3 stones,12 and 3/5 stones,30 and 5/together,42 and 8!!',
                'Way,Result/(10 − 5) − 2,gives 3/10 − (5 − 2),gives 7!!',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Crew, room, hall',
        `In practice, nobody makes ten kernels for this. You climb the stairs you already know. First, each crew adds up among themselves, with five questions. Then the crews of a room meet at the shelf. Then one number per room goes to the warehouse, and a second small kernel adds those.

You’ll meet this pattern all the time: a dot product, the loss of a neural network, “is anybody still moving?”. In the libraries, it’s called \`reduce\`, and it’s one line.`,
        labels(
          'stack',
          'Crew=32 numbers become one, without the shelf.|Room=32 crews become one number on the shelf.|Hall=One number per room, and one more kernel for the rest.',
        ),
      ),
    ],
  ),
  1902: lesson(
    [
      page(
        'Where do I begin?',
        `Eight people have each cut a ribbon, and all eight should be glued to the wall as one long band. Lio is number 5. Where does Lio’s ribbon start? That depends on how long the first five are together.

Everybody has the same question, and everybody has a different answer. It sounds as if they had to go one after the other. They don’t. This is one of the loveliest tricks in parallel computing, and it’s called a [[scan]].`,
        shifts(
          'Band:0-3 0;3-4 1;4-8 2;8-10 3;10-15 4;15-16! 5;16-19 6;19-21 7',
          '',
          '',
          'Ribbon 5 starts at 15, because 3 + 1 + 4 + 2 + 5 is 15',
          21,
        ),
      ),
      page(
        'Everybody asks to the left',
        `First, ask the one next to you. Then ask the one two seats away, who by now knows two numbers. Then four seats, then eight.`,
        dial(
          'Rounds',
          [0, 4, 1],
          (n) =>
            `After {} ${n === 1 ? 'round' : 'rounds'}, person 15 knows the sum of ${n ? `the last **${2 ** n}** numbers` : 'only their **own** number'}${n === 4 ? ', and that’s all of them.' : '.'}`,
          (n) => ({
            art: 'crew' as const,
            wide: 16,
            say: 'What person 15, on the far right, has heard of',
            rows: [
              {
                name: 'Heard of',
                on: Array.from({ length: 2 ** n }, (_, i) => 15 - i),
                tone: 'leaf',
                say: '',
              },
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'What it’s good for',
        `“How much is there before me?” turns up everywhere, once you’ve learned to see it. A book has chapters of different lengths, so on which page does chapter 7 start? People want different numbers of seats, so which ones are yours?

On a GPU, it’s the way in which a crowd shares out space without talking. Everybody says how much they need. One scan later, everybody knows their place, and all of them can write at the same time.`,
        story(
          'Say what you need=3 seats, 1 seat, 4 seats, 2 seats.|Scan=0, 3, 4, 8: that’s how much is before you.|Take your place=Everybody writes at once, and nobody gets in the way.',
        ),
      ),
      page(
        'Short wait or little work?',
        `Asking to the left keeps everybody busy in every round. For 1,024 numbers, that’s about 10,000 additions, and Tove would only need 1,023. There’s a second way that adds up in a tree and then goes back down again.`,
        flip(
          'Everybody asks=Few rounds, a lot of work. Good within a crew, where everybody’s there anyway.',
          'Up and down the tree=Twice as many rounds, but only about 2,000 additions. Good for long lists.',
          columns('Rounds:10|Additions in hundreds:92'),
          columns('Rounds:20|Additions in hundreds:20'),
        ),
      ),
    ],
    [
      page(
        'Two kinds of “before me”',
        `There’s one small trap. Does “everything up to here” include my own number or not? If it does, it’s an inclusive scan, and the last place holds the total. If it doesn’t, it’s an exclusive one, and the first place holds a 0.

For “where do I begin?”, you want the exclusive one. For “how much is it in all?”, the last number of the inclusive one. Most mistakes with scans are mix-ups between these two, so say out loud which one you mean.`,
        tables(
          'Numbers:1x5:=3 1 4 2 5|With mine:1x5:=3 4 8 10 15|Without mine:1x5:=0 3 4 8 10',
          '→|and',
        ),
      ),
    ],
  ),
  1903: lesson(
    [
      page(
        'Holes in the list',
        `The supplier’s crate is a mess. About half of the stones are chipped, and the good ones lie in between. The crews can work around them: “If yours is chipped, do nothing.” But you know what that means. Half of the seats stay empty, in every call, until the end of the day.

It would be much better to put the good ones next to each other once, and then send only full crews.`,
        crew(
          'leaf# Good:0 2 3 6 9 11 12 15 18 19 22 25 27 30 31|coral# Has nothing to do:1 4 5 7 8 10 13 14 16 17 20 21 23 24 26 28 29',
          'A crew that’s only half there',
        ),
      ),
      page(
        'Mark, count, move',
        `There are only three steps, and each of them is something that everybody can do at the same time. That’s called [[compaction]].`,
        walk(
          'Mark=Everybody writes a 1 if their stone is good, or a 0.|Count=A scan over these ones and zeros. Now everybody knows how many good ones come before them.|Move=Whoever has a good one takes it to that place. No gaps, no arguments, and the order is kept.',
          (i) =>
            tables(
              [
                'Stones:1x6:=ok – ok ok – ok|Marks:1x6:=1 0 1 1 0 1',
                'Marks:1x6:=1 0 1 1 0 1|Before me:1x6:=0 1 1 2 3 3',
                'Before me:1x6:=0 1 1 2 3 3|New list:1x4:=ok ok ok ok',
              ][i],
              '→',
            ),
        ),
      ),
    ],
    [
      page(
        'Rays, rows and sparks',
        `You’ll find this step in places that don’t look alike at all. A renderer sends out a million rays, and after the first bounce, a third of them have left the picture. A database looks for all orders above 100 dollars. A game has thousands of sparks, and every second, some of them go out.

Every time, the question is the same: who’s still in, and where do they go?`,
        tiles(
          'Rays that still fly=Drop those that have left the picture.|Rows that match=A WHERE in SQL is just this.|Sparks that glow=Remove the burned-out ones.',
        ),
      ),
      page(
        'When is it worth it?',
        `Moving costs something, too: a scan, and a trip across the yard. If nearly all stones are good, you’d better leave them where they are.`,
        dial(
          'Good stones',
          '10|25|*50|75|95',
          (n) =>
            `With {}% good ones, a crew of 32 has about ${Math.round(0.32 * n)} people at work. ${n > 80 ? 'Leave it as it is. Moving them would cost more than the few empty seats.' : n > 45 ? 'It’s worth it if there are several more steps to come.' : 'Move them together before you do anything else.'}`,
          (n) => waffle(`At work:${n}|Empty seats:${100 - n}`),
        ),
      ),
    ],
    [
      page(
        'Two piles in place of one',
        `With the same trick, you can also split a list in two: good ones to the front, chipped ones to the back. For the good ones, the place comes from the scan. For the others, it’s the total of the good ones plus the number of chipped ones before them.

And if you can split by one yes-or-no question, you can sort. Split by the last digit, then by the second to last, and so on. That’s a [[radix sort]], and it’s how GPUs sort numbers when it really has to be fast.`,
        steps(
          'Split by the last bit|Split by the bit before it|And so on, 32 times for whole numbers|The list is sorted',
        ),
      ),
    ],
  ),
  1904: lesson(
    [
      page(
        'What are the others up to?',
        `Take a picture that’s a bit noisy. To smooth it, every stone takes the average of itself and its neighbors. To find edges, every stone asks how different its neighbors are. For heat, for water, for sound in a room, it’s always the same: look around you, work out your next value.

The pattern of places that you look at is called a [[stencil]]. It’s the same everywhere, and that makes it a dream for a crowd.`,
        tables('You and your neighbors:3x3:cell 1 1:=– 1 – 1 –4 1 – 1 –'),
      ),
      page(
        'Never write where others read',
        `There’s one rule that everybody breaks once. If you overwrite your own value right away, your neighbor on the right sees the new one, and the one on the left has still seen the old one.`,
        flip(
          'One wall=Some see yesterday’s wall and some see today’s. The warmth drifts to one side, or the result changes from run to run.',
          'Two walls=Everybody reads the old wall and writes to the new one. Then the two change roles. That’s called [[ping-pong]].',
          crew('sun# Sees old values:0-3 8-12 20-26|coral# Sees new ones already:4-7 13-19 27-31'),
          crew('leaf# Sees old values:all'),
        ),
      ),
    ],
    [
      page(
        'Why the big step explodes',
        `If you take a small step toward the neighbors, the values calm down. If you take a large one, you overshoot: the hot field gets colder than its neighbors, then they overshoot too, and after 40 steps, the plate is a million degrees hot.

It isn’t a bug in the program. With four neighbors, nobody may count for more than a quarter. This limit is as old as the first weather forecasts, and it’s why simulations need so many small steps.`,
        columns(
          '10 percent:17|20 percent:9|25 percent:8|27 percent:270',
          '°',
          'The hottest field after 40 steps, for different shares per neighbor',
        ),
      ),
      page(
        'At the edge of the room',
        `If a block works on a tile of the wall, the stones at the edge need neighbors that belong to somebody else. So the block brings a bit more onto its shelf than its own tile.`,
        dial(
          'Side of the tile',
          '8|16|*32|64',
          (n) =>
            `A tile of {} by ${n} needs one extra stone on each side. That’s ${(n + 2) ** 2 - n * n} more stones, or **${Math.round((100 * ((n + 2) ** 2 - n * n)) / (n * n))}%** on top.`,
          (n) => columns(`Own stones:${n * n}|Borrowed:${(n + 2) ** 2 - n * n}`),
        ),
      ),
    ],
    [
      page(
        'Small rule, big world',
        `Each stone only knows its eight neighbors, and still, something can walk across the whole wall in the end. That’s what makes these programs so fascinating. A simple rule, a few thousand rounds, and you get waves, clouds or creatures.

For the GPU, it’s a comfortable job as well: no branches, neighbors that lie on the same trolleys, and no word to anybody else until the round is over. When people show off a GPU, they like to pick a stencil.`,
        tiles(
          'Blur=Average of the neighbors.|Edges=Difference to the neighbors.|Heat=A small step toward them.|Life=Count them, then live or die.',
        ),
      ),
    ],
  ),
  1905: lesson(
    [
      page(
        'A sort that never asks “and now?”',
        `Quicksort is quick because it reacts. It looks at a number, decides on the next step, and every list takes a different path. For one person, that’s perfect. For a crew with one caller, it’s chaos: 32 people, 32 different next steps.

So people looked for the opposite: a way to sort in which it’s clear from the start who’s compared with whom, no matter which numbers are there. Ken Batcher found one in 1968, long before there were GPUs. It’s called a [[sorting network]].`,
        versus(
          'Quicksort: decides as it goes; a different path for each list; hard for a crew',
          'Sorting network: the plan is fixed; the same path for every list; made for a crew',
        ),
      ),
      page(
        'Up the hill and down again',
        `Batcher’s idea starts with a list that goes up first and then down, like a hill. Such a list is called bitonic, and it can be sorted with very few comparisons.`,
        walk(
          'A hill=The left half goes up, the right half goes down.|Compare across=Everybody compares with the one half a list away. The smaller ones go to the left.|Two small hills=Now everything on the left is smaller than everything on the right.|And again=The same with half the distance, and then half of that. Sorted.',
          (i) =>
            columns(
              [
                '0:1|1:4|2:6|3:8|4:7|5:5|6:3|7:2',
                '0:1|1:4|2:3|3:2|4:7|5:5|6:6|7:8',
                '0:1|1:2|2:3|3:4|4:6|5:5|6:7|7:8',
                '0:1|1:2|2:3|3:4|4:5|5:6|6:7|7:8',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'More work, less waiting',
        `A sorting network makes more comparisons than Quicksort. For 1,024 numbers, it’s 28,160 against roughly 11,000. Isn’t that a step back?

It would be, if you had to do them one after the other. But they come in 55 rounds of 512 each, and in each round, everybody works at the same time. With enough people, only the number of rounds counts. It’s a trade that you’ll often make on a GPU: some extra work for much less waiting.`,
        lengths(
          'One after the other:11000|In rounds:55',
          'steps',
          'Until 1,024 numbers are sorted, if there are enough people',
        ),
      ),
      page(
        'Which sort for which job?',
        `Nobody uses the same tool for ten numbers and for ten million. Libraries pick one by size, and here’s what they usually take.`,
        choose(
          '32 numbers in a crew|a few thousand in a room|a hundred million',
          [
            'For {}, a network is unbeatable. It’s short, and nobody has to branch.',
            'For {}, networks and merging work together, right on the shelf.',
            'For {}, take a radix sort. It doesn’t compare at all. It splits by digits, with a scan each time.',
          ],
          (i) =>
            table(
              [
                'Way,For 32 numbers/network,15 rounds!!/radix sort,too much setup',
                'Way,For a room/network,good!!/merging,good!!',
                'Way,For millions/network,too many rounds/radix sort,the usual choice!!',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Zeros and ones are enough',
        `How do you know that a net sorts everything? There are 40,320 orders for eight numbers, and for 16, it’s 20 trillion. You can’t try them all.

But there’s a beautiful shortcut. If a net sorts every row of zeros and ones correctly, it sorts everything. For eight lines, that’s only 256 rows. The simulator on the page before has tried all of them each time you took out a comparison.`,
        columns(
          'All orders:40320|Rows of 0 and 1:256',
          '',
          'What you have to try for a net with eight lines',
        ),
      ),
    ],
  ),
  1906: lesson(
    [
      page(
        'A hundred billion zeros',
        `Imagine a table of all people and all people, with a 1 wherever two of them know each other. For a town of 300,000, that’s 90 billion fields. At 4 bytes each, it’s 360 GB. No GPU has that much.

But how many people do you know? Maybe 200. So nearly every field is a 0. A table like this is called [[sparse]], and the web, road maps, spare parts and social networks all look like that. If you store the zeros, you pay for a warehouse full of nothing.`,
        waffle('Zeros:99|Something:1'),
      ),
      page(
        'Three lists in place of a table',
        `Only write down what’s there, and where it was. The most common way to do that is called [[CSR]], and it has three lists.`,
        parts(
          'row',
          'The numbers=Row after row, without the zeros.|Their columns=For each number, in which column it stood. Otherwise, nobody would know anymore.|Where rows start=One entry per row. If row 5 starts at 12 and row 6 at 15, row 5 has three numbers.',
        ),
      ),
    ],
    [
      page(
        'The one with the long row',
        `Now give one row to each person. Most of them have five numbers and are done in no time. But one row belongs to somebody famous and has 50,000. The whole crew waits for that one.

There are several ways out. Sort the rows by length, so that similar ones are in the same crew. Give a whole crew to a long row. Or don’t cut by rows at all, but into pieces with the same number of entries.`,
        crew(
          'leaf# Short rows, done:0-18 20-31|coral# The famous one:19',
          'Thirty-one people wait for one row',
        ),
      ),
      page(
        'When does it pay?',
        `The lists have to say where each number stood, and that takes space as well. So there’s a point from which the full table is better.`,
        dial(
          'Fields that aren’t zero',
          '1|5|10|*25|50|75',
          (n) =>
            `With {}% filled, a table of 1,000 by 1,000 takes 4 MB, and the lists take **${(n * 0.08 + 0.004).toFixed(2)} MB**. ${n > 49 ? 'The full table wins, and it’s easier to read, too.' : 'The lists win.'}`,
          (n) => columns(`Full table:4|Lists:${(n * 0.08 + 0.004).toFixed(2)}`, ' MB'),
        ),
      ),
    ],
    [
      page(
        'Less work isn’t always less time',
        `Say you’ve thrown away half of the numbers in a neural network, because they were close to zero. That’s half the sums. Is it twice as fast?

Often, it’s slower. In a full table, the next number is always the next one, and the trolleys are full. In a sparse one, everybody has to look up where their number belongs, and they fetch it from all over the warehouse. That’s why sparse pays when there’s very little left, or when the gaps follow a pattern that the hardware knows.`,
        compare(
          'Half filled=Fewer sums, but half-empty trolleys. Often slower than the full table.',
          'One percent filled=A hundred times fewer sums. Now it’s clearly worth it.',
        ),
      ),
    ],
  ),
  1907: lesson(
    [
      page(
        'The last train is canceled',
        `Somebody at the main station has news, and it should reach all other stations. They call the neighboring ones. Those call theirs. After a few minutes, everybody knows, although nobody had a list of all of them.

In the DSA course, that’s a breadth-first search with a queue: take the first one out, add its neighbors to the end. A queue has one front and one back, though, and a thousand people can’t stand there at the same time.`,
        wire(
          'Main:0:1|Oak:1:0|Park:1:1|Bay:1:2|Hill:2:0|Gate:2:2',
          '0>1 wave 1|0>2 wave 1|0>3 wave 1|1>4 wave 2|3>5 wave 2',
          [0],
        ),
      ),
      page(
        'Not one by one, but in waves',
        `The way out is to handle all stations of the same distance together. All who heard it in wave 3 pass it on at the same time. This group is called the [[frontier]].`,
        walk(
          'Wave 0=One station knows.|Wave 1=It has told its three neighbors.|Wave 2=They’ve told theirs. The frontier grows quickly now.|Wave 3=Soon, there’s hardly anybody left who doesn’t know, and the wave gets smaller again.',
          (i) =>
            columns(
              ['0:1', '0:1|1:3', '0:1|1:3|2:8', '0:1|1:3|2:8|3:5'][i],
              '',
              'How many hear it in each wave',
            ),
        ),
      ),
    ],
    [
      page(
        'Everybody asks, or only the new ones?',
        `The simplest way: in every wave, all stations look at all their tunnels. “Did a neighbor of mine hear it in the last round?” It’s regular, and there’s nothing to coordinate. But if there are only three new ones, 300,000 people have looked for nothing.

The other way keeps a list of the new ones. Then only they do something, but the list has to be built. You know how: with a scan. That’s compaction again.`,
        versus(
          'Everybody asks: no list; the same work in every wave; good for wide waves',
          'Only the new ones: a list in every wave; work only where it’s needed; good for narrow waves',
        ),
      ),
      page(
        'Which map is good for a GPU?',
        `The size of the map isn’t what counts. What counts is how many stations are in a wave, because they’re your crowd.`,
        flip(
          'Friends of friends=After three waves, you’ve reached nearly everybody. The waves are huge, and the whole hall has work.',
          'A long road=Ten thousand villages in a row, ten thousand waves, and in each of them one single village. A CPU is better at this.',
          columns('Wave 1:200|Wave 2:30000|Wave 3:250000'),
          columns('Wave 1:1|Wave 2:1|Wave 3:1'),
        ),
      ),
    ],
    [
      page(
        'Two at the same door',
        `Two stations of the frontier may have the same neighbor. Both of them tell it, at the same time. Is that a race?

Here, it’s harmless, because both write the same thing: “heard in wave 3”. But if you’re building the list of the new ones, the station would be on it twice, and in the next wave, four times. So let them ask with an atomic: “Was I the first one here?” Only the first one puts it on the list.`,
        code(
          `// The old value tells me whether I was first.
if (atomicCAS(&wave[next], NOT_YET, now + 1) == NOT_YET)
  add_to_list(next);`,
          [1],
        ),
      ),
    ],
  ),
  1908: lesson(
    [
      page(
        'Snow for the opening',
        `For the opening of the station, there should be snow on the big wall: 4,000 flakes that fall, drift, and never go through each other. Sixty pictures per second.

The simplest way is to let every flake look at every other one. That’s 16 million pairs per picture, or a billion per second. A good GPU can even do that. But then somebody says, “Couldn’t it be 400,000 flakes?” Now it’s 160 billion pairs for every single picture.`,
        columns(
          '4,000 flakes:16|8,000:64|16,000:256',
          ' M',
          'Pairs per picture. Twice the flakes, four times the work',
        ),
      ),
      page(
        'Put the sky into boxes',
        `A flake can only bump into something that’s close. So divide the sky into boxes, and only look in your own and in the ones around it.`,
        dial(
          'Boxes per side',
          '1|4|*16|50',
          (n) => {
            const each = 4000 / (n * n),
              ask = n === 1 ? 4000 : each * 9
            return `With {} by ${n} boxes, each flake looks at about **${Math.round(ask).toLocaleString('en-US')}** others. ${n === 1 ? 'That’s everybody.' : n === 50 ? 'Much smaller wouldn’t work, because a box must be at least as large as a flake.' : ''}`
          },
          (n) =>
            columns(
              `Everybody:4000|In nine boxes:${Math.round(n === 1 ? 4000 : 36000 / (n * n))}`,
              '',
              'Flakes to look at',
            ),
        ),
      ),
    ],
    [
      page(
        'All your patterns at once',
        `How does a crowd sort flakes into boxes? With everything from this unit. Each flake works out the number of its box. Then you sort by this number, so that all flakes of a box lie next to each other. Then you note where each box starts, just like the rows of a sparse table.

After that, a flake can find its neighbors in nine short lists, and since they lie next to each other, one trolley brings a whole box.`,
        steps(
          'Work out the number of my box|Sort by that number|Note where each box starts|Look at nine boxes|Move, and start over',
        ),
      ),
      page(
        'How quick is it?',
        `The boxes have to be filled anew for every picture, because the flakes move. Even so, it’s well worth it.`,
        race(
          'Everybody asks:2130|16 by 16 boxes:167',
          'µs',
          'Time for one picture with 1,024 flakes on the practice GPU. On the next page, you can change the number of boxes yourself.',
        ),
      ),
    ],
    [
      page(
        'Learn the patterns, not the programs',
        `There aren’t that many ideas in this field. Reduce, scan, compact, stencil, sort, and a frontier that moves in waves. With these six, you can build a renderer, a database or a weather forecast.

So if you have a new problem, don’t start with the kernel. Ask which of the six is in there. Then use the version from a library, because people have spent years on it. In the next unit, you’ll find out whether it’s really as fast as it should be.`,
        cheat(
          'Which pattern is it?',
          'Reduce: Many become one|Scan: How much is before me?|Compact: Keep some, close the gaps|Stencil: Look at the neighbors|Sort: Bring equal things together|Frontier: Go on in waves',
        ),
      ),
    ],
  ),
} as Record<number, Told>
