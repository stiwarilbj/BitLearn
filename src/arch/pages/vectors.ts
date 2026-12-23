import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  branch,
  chips,
  code,
  compare,
  dial,
  lesson,
  links,
  page,
  runs,
  shelf,
  strip,
  table,
  tiles,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

export const vectors = [
  lesson(
    [
      page(
        'One order for the whole class',
        `A teacher could say to every child, one after the other: *open your book*. Or once, to all of them: *open your books*. It takes just as long, and 25 books are open.

[[SIMD]] is the same idea. *One* instruction, and four additions happen at once. The places in which that happens are called [[lanes|lane]].`,
        runs('Lane 1:3+1|Lane 2:5+2|Lane 3:4+4|Lane 4:7+1', [], true),
      ),
      page(
        'Why is that a bargain?',
        `In a normal addition, the adding itself is the smallest part. Fetching, decoding and keeping order cost ten times as much.

That’s why nearly every processor has such wide registers, even the one in your phone.`,
        compare(
          'One at a time=8 additions: 8 × fetch, 8 × decode, 8 × add.',
          'All at once=8 additions: **1** × fetch, **1** × decode, 8 × add.',
          bars('Around it|Adding', [80, 8], 'Energy, as an example', '', 80),
          bars('Around it|Adding', [10, 8], 'Energy, as an example', '', 80),
        ),
      ),
    ],
    [
      page(
        'Smaller numbers, more seats',
        `The width is fixed. How you divide it up is your choice.

Image pixels are 8-bit numbers. That’s why photo filters are so amazingly fast: 32 pixels in one step, or 64.`,
        dial(
          'Bits per number',
          '8|16|*32|64',
          (n) => 'With {} bits each, **' + 512 / n + '** numbers fit into 512 bits.',
        ),
      ),
      page(
        'Who makes it happen?',
        `Often, it’s the compiler. It sees a simple loop and turns it into wide instructions all by itself. It’s called *auto-vectorization*.

But it has to be sure that nothing goes wrong. Could the two lists overlap? Does one round depend on the last? If it isn’t sure, it leaves it alone. In Python, you use *NumPy* for this: someone else has already written the wide version for you.`,
        code(
          'for i in range(n):        # one by one\n    c[i] = a[i] + b[i]\n\nc = a + b                 # NumPy: wide',
          [3],
        ),
      ),
    ],
    [],
    [
      'One instruction can work on several numbers at once. The width of the register is fixed, so how many fit in depends on their size.',
      'Each lane takes up 32 bits. How many of them do you need to fill 192?',
    ],
    [
      'The smaller the numbers, the more you get done in one go.',
      'Lanes times size gives the width. That’s all there is to it.',
    ],
    '4 × 64 = 256.|8 × 32 = 256.|16 × 16 = 256.|32 × 8 = 256.',
  ),
  lesson(
    [
      page(
        'The last bus',
        `45 children are going on a trip, and each bus has 20 seats. The third bus leaves with 5 children and 15 empty seats. It costs just as much as a full one.

With [[vectors|vector]], it’s like that all the time. The data almost never fits exactly, and there’s a rest at the end.`,
        bars('Bus 1|Bus 2|Bus 3', [20, 20, 5], 'Children', '', 20),
      ),
      page(
        'What to do with the rest?',
        `There are three ways to handle the last few numbers.

The third one is the most elegant. It needs only one loop, for any length.`,
        tiles(
          'One at a time=Simple. But up to seven slow extra steps, and a **second loop** in the program.|Pad it=Add zeros until it fits. Works if **nobody minds** the extra numbers.|A mask=Switch off the empty lanes. **One** step, no extra loop.',
        ),
      ),
    ],
    [
      page(
        'Bits as switches',
        `A [[mask]] is a row of bits, one for each lane. A 1 means: take part. A 0 means: sit this one out.

That’s good for more than just the end. An *if* inside a loop can be done like this, too, and you’ll see it again with graphics cards.`,
        walk(
          'Numbers=4, 9, 2, 7, 1, 8, 3, 6.|Condition=Which ones are greater than 5?|Mask=0 1 0 1 0 1 0 1.|Add 10=Only where there’s a 1: 4, **19**, 2, **17**, 1, **18**, 3, **16**.',
          (i) =>
            strip(
              ['4|9|2|7|1|8|3|6', '4|9|2|7|1|8|3|6', '0|1|0|1|0|1|0|1', '4|19|2|17|1|18|3|16'][i],
              i ? [1, 3, 5, 7] : [],
            ),
        ),
      ),
      page(
        'How much gets wasted?',
        `With 1,000 numbers and 8 lanes, the last group doesn’t matter. With 9 numbers, it’s the whole story: 2 steps, and 7 of 16 seats are empty.

So wide registers are great for long lists and nearly useless for short ones. That’s why making them wider and wider hasn’t helped everyone. Many programs simply don’t have enough numbers in a row.`,
        bars('9 numbers|20 numbers|1,000 numbers', [56, 83, 100], 'Seats taken, in percent'),
      ),
    ],
    [],
    [
      'The data rarely divides evenly. The last group has a few empty seats. How many groups of eight do you need for 18?',
      'The first five seats are taken, and the last three aren’t. How many lanes have to be switched on?',
    ],
    [
      'The last group is hardly ever full, and still it takes a whole step.',
      'With a mask, the same instruction works for a half-empty group, too.',
    ],
  ),
  lesson(
    [
      page(
        'A tennis tournament',
        `64 players, and in the end there’s one winner. How many rounds does it take? Not 63, although that’s how many matches there are. It’s 6, because all matches in a round are played at the same time.

In a computer, adding many numbers together works just like that. It’s called a [[reduction]].`,
        bars(
          'Start|Round 1|Round 2|Round 3|Round 4|Round 5|Round 6',
          [64, 32, 16, 8, 4, 2, 1],
          'Players left',
        ),
      ),
      page(
        'How quickly does it shrink?',
        `Each round cuts the number in half. The larger it gets, the more impressive this is.

There’s a catch, though. You need as many adders as there are pairs in the first round. If you have fewer, it takes longer.`,
        dial(
          'Numbers',
          '8|64|*1024|1048576',
          (n) =>
            '{} numbers take **' +
            Math.log2(n) +
            ' rounds** instead of ' +
            (n - 1).toLocaleString('en-US') +
            ' additions in a row.',
        ),
      ),
    ],
    [
      page(
        'Why isn’t it easy with SIMD?',
        `Lanes like to work side by side, each on its own. But here, they have to talk to each other.

So you put it off for as long as you can: each lane adds up its own column, and only at the very end are they combined.`,
        compare(
          'Down the columns=Each lane keeps its own sum. **Fast**, no talking.',
          'Across the lanes=The lanes have to be shuffled so that neighbors meet. **Slow.**',
          runs('Lane 1:3 4 1 2|Lane 2:5 1 0 3|Lane 3:2 2 6 1|Lane 4:1 7 2 4', [0, 1, 2, 3], true),
          chips('10|9|11|14', [0, 1, 2, 3]),
        ),
      ),
      page(
        'It works for more than sums',
        `The largest number? In pairs. The smallest? In pairs. Is there any 7 in it? In pairs, too.

It works for anything where it doesn’t matter how you group things. That’s how a thousand computers can add up a billion clicks. Each one adds up its own, and then pairs of them meet. You’ve now understood the basic idea behind a whole generation of big-data systems.`,
        branch('Largest: 9{~9{~9;~4};~7{~2;~7}}'),
      ),
    ],
    [],
    [
      'To add up many numbers in parallel, pair them off, then pair off the results, and so on. How many are left after each round?',
      'Each level cuts the number in half. At which one do you arrive at one?',
    ],
    [
      'Halving gets you there surprisingly fast, even with huge numbers.',
      'What counts isn’t how many numbers there are, but how often you can halve them.',
    ],
  ),
  lesson(
    [
      page(
        'A rowing boat',
        `In a rowing boat with eight seats, everyone pulls at the same time. It’s incredibly fast, as long as all of them do the same thing. If one of them wants to turn around, the whole boat has a problem.

A [[GPU]] consists of hundreds of such boats. Usually, 32 threads sit in one of them. That’s called a [[thread group]].`,
        versus('CPU: 8 clever cores; Each on its own', 'GPU: 5,000 simple units; In groups of 32'),
      ),
      page(
        'When the crew disagrees',
        `A shader paints pixels. Some are in the sun, others in the shade. Each case has its own formula.

It’s called [[divergence]]. Nothing breaks, it only takes longer.`,
        walk(
          'Together=All eight check: sun or shade?|Sun=Six are calculating. The two in the shade wait.|Shade=Now the two are calculating, and the six wait.|Together=Everybody goes on in step.',
          (i) =>
            strip(
              [
                '?|?|?|?|?|?|?|?',
                'sun|sun|sun|sun|sun|sun|-|-',
                '-|-|-|-|-|-|dark|dark',
                'on|on|on|on|on|on|on|on',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Does it always hurt?',
        `Not every *if* is bad.

So it isn’t about *whether* there’s a branch, but about whether the *neighbors* agree. In a picture, they usually do.`,
        python(
          `answers = [1] * 31 + [0]  # try [1] * 32

# A single one is enough to make everyone walk both ways.
print("ways:", len(set(answers)), "for", len(answers), "threads")`,
          'Let all of them say yes: `[1] * 32`.',
          '[1] * 31 + [0] ~> [1] * 32',
          'ways: 1',
        ),
      ),
      page(
        'Why built like that?',
        `A single control unit for 32 threads: that’s how you save space. In the area that a clever CPU core needs for guessing and reordering, a GPU puts dozens of adders.

It’s a bet. *If* you have a million pixels, and the same thing happens to each of them, it wins by a huge margin. If you have a program with a thousand different cases, it loses just as clearly.`,
        waffle('Calculating:60|Control:10|Memory:30'),
      ),
    ],
    [],
    [
      'GPU threads march in step. If they want to go different ways at a fork, they have to take turns. What do the others do in the meantime?',
      'Eight threads in two equal groups, so that both sides keep the same number busy. How many go each way?',
    ],
    [
      'Whoever isn’t up has to wait. In step means that everybody pays for everyone’s way.',
      'However it’s split, both ways have to be walked, and each time some are standing around.',
    ],
  ),
  lesson(
    [
      page(
        'A shopping list for eight',
        `Eight roommates each want something from the store. If each of them goes, that’s eight trips. If someone collects the wishes first, it’s one.

But it only works if everything’s available in the *same* store. A GPU does this for the requests of a whole group. It’s called [[coalescing]].`,
        links('Lane 1|Lane 2|Lane 3|Lane 4', 'Block 0|Block 1', '0>0|1>0|2>0|3>0'),
      ),
      page(
        'How far apart are they?',
        `Eight lanes read one number of 4 bytes each. A trip brings 32 bytes.

If you read every eighth number, you need eight times as many trips and use only an eighth of what arrives.`,
        dial(
          'Bytes apart',
          '*4|8|16|32',
          (n) =>
            'With {} bytes between them, it takes **' +
            Math.ceil((7 * n + 4) / 32) +
            ' trip' +
            (n > 4 ? 's' : '') +
            '**.',
          (n) => bars('Used|Brought along', [32, Math.ceil((7 * n + 4) / 32) * 32], 'Bytes', '', 256),
        ),
      ),
    ],
    [
      page(
        'Sort your data differently',
        `Each particle in a game has an x, a y and a z. You need all of the x’s.

For CPUs, that’s often a good idea. For graphics cards, it’s nearly a must.`,
        compare(
          'By particle=x y z x y z x y z: only every third number is needed.',
          'By property=x x x, y y y, z z z: **everything that’s brought along is needed**.',
          strip('x|y|z|x|y|z|x|y', [0, 3, 6]),
          strip('x|x|x|x|x|x|x|x', [0, 1, 2, 3, 4, 5, 6, 7]),
        ),
      ),
      page(
        'And if it’s all over the place?',
        `Sometimes, you can’t help it. If you follow the edges of a graph, each lane reads somewhere else, and 32 lanes mean 32 trips.

Then the group has to wait for the *slowest* one. Such programs can easily be ten times slower than what’s printed on the box. That’s why a new GPU speeds up one program by a factor of five and another not at all.`,
        bars('All neighbors|Two blocks|All over the place', [1, 2, 32], 'Trips for 32 lanes'),
      ),
    ],
    [],
    [
      'When the lanes of a GPU ask for neighboring data, a single trip can serve them all. Which blocks of 16 are touched here?',
      'Four lanes, one trip of 16 bytes. How far apart may the words be so that they’re all different and all in the block?',
    ],
    [
      'It isn’t only how close together they are. It’s also whether there’s a border in between.',
      'Words that are packed tightly make full use of each trip.',
    ],
    'All of it lies between 0 and 15.|All between 32 and 47.|Part of it before 16, part of it after.|Each in a different block.',
  ),
  lesson(
    [
      page(
        'The chess master',
        `A chess master plays against 30 people at once. They make a move at one board and go on to the next. While the opponent is thinking, the master isn’t waiting. They’re three boards further on.

A [[GPU]] does the same with memory. A group asks for something, and until it arrives, others have their turn.`,
        runs(
          'Group A:go wait wait wait go|Group B:- go wait wait wait|Group C:- - go wait wait|Group D:- - - go wait',
          [],
          true,
        ),
      ),
      page(
        'A CPU does it differently',
        `Both have the same problem: memory is slow. But they solve it in opposite ways.

One wants to finish a single task as early as possible. The other wants to get as much done as possible overall.`,
        compare(
          'CPU=Large caches, guessing ahead, reordering. **The wait should not even happen.**',
          'GPU=Small caches, thousands of threads. **The wait may happen, others will fill it.**',
        ),
      ),
    ],
    [
      page(
        'How many do you need?',
        `A read takes 400 cycles. A group can calculate for 20 cycles before it needs something new.

That’s why a graphics card needs so much to do at once. With ten threads, it’s slower than your phone.`,
        dial(
          'Groups',
          '1|5|*10|21|32',
          (n) =>
            'With {} group' +
            (n > 1 ? 's' : '') +
            ', the chip is busy **' +
            Math.min(100, Math.round((100 * 20 * n) / 420)) +
            '%** of the time.',
        ),
      ),
      page(
        'Where do they all wait?',
        `Every group that’s waiting has its values in registers. So that they can take over within a single cycle, they all have to be there at the same time.

That’s why graphics cards have gigantic register files, larger than their caches. If a program needs many registers for each thread, fewer groups fit. Then the chip runs dry more often, and nobody can see why. An invisible limit, but a very real one.`,
        shelf('8 registers:12|16 registers:6|32 registers:3'),
      ),
    ],
    [],
    [
      'One group is waiting for memory. What does the chip need so that it still has something to do?',
      'Each group takes up registers, whether it’s working or waiting, and there are only 128. How many groups fit?',
    ],
    [
      'You don’t shorten the wait. You fill it with someone else’s work.',
      'Whoever’s waiting still takes up space. That’s what sets the limit.',
    ],
  ),
  lesson(
    [
      page(
        'The receipt',
        `Three coffees at 4 dollars, two cakes at 5. You multiply, *3 × 4*, and add it to the total. Then *2 × 5*, and add that, too. In the end, it says 22.

That’s a [[dot product]]: two lists, multiplied pair by pair, and added up. One step of it is called a [[multiply-accumulate]].`,
        table('Count,Price,So far/3 coffees,$4 each,$12/2 cakes,$5 each,$22'),
      ),
      page(
        'Why is everybody talking about it?',
        `A neural network consists of almost nothing else. Each neuron multiplies its inputs by its weights and adds it all up.

In a modern language model, that’s many billions of such steps for *each word*. That’s why there are chips that can hardly do anything else.`,
        walk(
          'Inputs=2, 5 and 1.|Weights=3, 1 and 4.|Step 1=2 × 3 = 6. Total: 6.|Step 2=5 × 1 = 5. Total: 11.|Step 3=1 × 4 = 4. Total: **15**.',
          (i) => bars('Total', [[0], [0], [6], [11], [15]][i], '', '', 15),
        ),
      ),
    ],
    [
      page(
        'A grid of small calculators',
        `In an [[accelerator]], thousands of these units sit next to each other. The numbers wander from one to the next, like buckets in a chain.

Each number is fetched from memory once and used hundreds of times. That’s the real trick, more than the calculating itself.`,
        python(
          `hand_on = False  # try True
calculators = 16  # in a grid of 4 x 4

# Each value gets fetched once and then goes from one to the next.
print("trips:", 4 if hand_on else calculators, "for each group")`,
          'Hand the values on: set `hand_on` to `True`.',
          'hand_on = False ~> hand_on = True',
          'trips: 4',
        ),
      ),
      page(
        'How precise does it have to be?',
        `For the taxes, every cent counts. For a neural network, it’s enough if it’s *roughly* right.

So people use smaller and smaller numbers for them: 32 bits, then 16, then 8, and now even 4. A multiplier for 8-bit numbers takes up only about a tenth of the space of one for 32. So ten times as many of them fit on the same chip.`,
        bars('32 bits|16 bits|8 bits', [1, 4, 10], 'Multipliers in the same area, roughly'),
      ),
    ],
    [],
    [
      'One such step does two things: it multiplies, and it adds. And there are four pairs.',
      'Add up the products from left to right. After how many have you reached 12?',
    ],
    [
      'Each pair makes two operations, one for multiplying and one for adding.',
      'The sum grows with each pair. That’s why it’s called accumulating.',
    ],
  ),
  lesson(
    [
      page(
        'Ten cooks, one waiter',
        `A kitchen has ten cooks and could make 100 meals an hour. But there’s only one person who carries the ingredients in, and that’s enough for 20 meals. How many meals are there? Twenty.

An eleventh cook doesn’t change a thing. This is what happens with most AI chips. The [[bottleneck]] isn’t the calculating. It’s the carrying.`,
        bars('Cooks could make|Ingredients for', [100, 20], 'Meals per hour'),
      ),
      page(
        'How often is each byte used?',
        `You can’t always carry faster. But you can get more out of each load.

This number has a name: [[arithmetic intensity]]. The higher it is, the less the carrying matters.`,
        dial(
          'Times each byte is used',
          '1|2|*5|10|20',
          (n) =>
            'If each byte is used {} time' +
            (n > 1 ? 's' : '') +
            ', 20 bytes per second are enough for ' +
            20 * n +
            ' operations. The chip can do 100. **' +
            (20 * n < 100 ? 'It’s waiting.' : 'It’s fully busy.') +
            '**',
          (n) => bars('Carrying allows|Chip can do', [20 * n, 100], 'Operations per second', '', 400),
        ),
      ),
    ],
    [
      page(
        'How do you use a byte more often?',
        `With tiles, as you know from the caches. There are other ways, too.

All three do the same thing: they put more work into each trip.`,
        tiles(
          'Larger batches=The same weights are loaded **once** and used for 64 questions at a time.|Tiles=Stay with a small piece until **everything’s done** with it.|Smaller numbers=With 8 bits instead of 32, **four times** as many fit into the same trip.',
        ),
      ),
      page(
        'Special or general?',
        `A chip that can only multiply matrices beats any CPU at it by a factor of 50. But it can’t open a web page.

And building one takes three years and costs hundreds of millions. What if by then people are using something other than matrices? So it’s always a gamble: the more specialized, the faster, and the quicker it’s out of date.`,
        branch('How sure are you?{very~Build a chip;not very~Use a GPU}'),
      ),
    ],
    [
      page(
        'All in step',
        `CPU, GPU or special chip: they all struggle with the same thing, and they all have different answers.

You now know all the pieces. In the last unit, you’ll use them all at once.`,
        tiles(
          'SIMD=**One instruction**, many numbers.|GPU=Fills waiting time with **other groups**.|Divergence=Different ways **one after the other**.|Accelerator=Uses each byte **as often as possible**.',
        ),
      ),
    ],
    [
      'There are two limits. How many operations could the chip do, and for how many does enough data arrive?',
      'Ten bytes arrive per second. How many operations does each of them have to be good for so that the chip is fully busy?',
    ],
    [
      'The smaller of the two limits decides, no matter how good the other one is.',
      'If each byte is used more often, the same connection is enough.',
    ],
  ),
]
