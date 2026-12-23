import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  branch,
  code,
  compare,
  dial,
  lengths,
  lesson,
  lines,
  links,
  page,
  ruler,
  runs,
  sim,
  stack,
  strip,
  table,
  tiles,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

export const policies = [
  lesson(
    [
      page(
        'What do you throw out?',
        `Your closet is full, and you’ve bought a new jacket. Something has to go. Most people take whatever they haven’t worn for the longest time.

A cache does that, too. It’s called [[LRU]], *least recently used*. To [[evict]] something means to throw it out.`,
        stack('Worn yesterday|Worn last week|Worn last year: out', 2),
      ),
      page(
        'Keep the list up to date',
        `Each time something’s used, it moves to the front. Whoever’s at the back has to go when it gets tight.

B had been there longer than C. But it was *used* again in the meantime, and that’s what counts.`,
        walk(
          'Start=A, B and C have been read, in this order.|Read B=B moves to the front.|Read D=D is new. The last one, A, has to go.',
          (i) => strip(['C|B|A', 'B|C|A', 'D|B|C'][i], [0], 'newest||oldest'),
        ),
      ),
    ],
    [
      page(
        'When it goes wrong',
        `A cache has room for three. The program reads A, B, C, D, over and over.

It’s a famous weakness. The best possible rule would get two out of three. This one gets none.`,
        python(
          `memory, hits = [], 0
for page in [1, 2, 3, 4] * 3:  # four pages, three places
    if page in memory:
        hits += 1
        memory.remove(page)
    elif len(memory) == 3:
        memory.pop(0)  # the oldest, try pop() for the newest
    memory.append(page)
print("hits:", hits, "of 12")`,
          'Throw out the newest one instead: use `memory.pop()`.',
          'memory.pop(0) ~> memory.pop()',
          'hits: 6',
        ),
      ),
      page(
        'Not quite exact',
        `To know the exact order of 8 places, a cache would need a lot of bits and would have to rewrite them for each read. That’s too expensive for something that’s only a rough estimate anyway.

So most chips cheat a little. They remember only roughly which half was used last. This is right often enough. And some throw out a *random* line, and they’re astonishingly good as well.`,
        bars('Perfect|LRU|Roughly LRU|Random', [5.5, 6.9, 7.1, 7.8], 'Misses in 100 reads, typical'),
      ),
    ],
    [],
    [
      '',
      'The index starts at 0. A set has two places. Who’s the first to be thrown out because both are taken?',
    ],
    [
      'Whoever hasn’t been needed for the longest time is probably the least missed.',
      'As long as there’s an empty place, nobody has to go.',
    ],
    'It was used last of all.|It was used just a moment ago.|Nobody has asked for it since the start.|It was used after C.',
  ),
  lesson(
    [
      page(
        'Three reasons to come up short',
        `You’re looking for a book in your bookcase, and it isn’t there. Why? Perhaps you’ve never owned it. Perhaps the bookcase is too small, and it had to go. Or it’s sorted by first letter, and the shelf for *M* was full while *X* is empty.

That’s how misses are sorted, too. They’re known as the *three C’s*: compulsory, capacity, conflict.`,
        table('Kind,Reason/compulsory,the first time/capacity,too much data/conflict,the wrong place'),
      ),
      page(
        'The edge of a cliff',
        `A cache has room for 4 blocks. A loop reads the same ones over and over.

It doesn’t get worse slowly. It falls off a cliff. What the program needs at the moment is called its [[working set]], and it should fit.`,
        dial(
          'Blocks in the loop',
          [1, 8, 3],
          (n) =>
            'With {} block' +
            (n > 1 ? 's' : '') +
            ', ' +
            (n > 4
              ? '**every** read is a miss, with LRU.'
              : 'there are only hits after the first round.'),
          (n) =>
            bars(
              'Hits|Misses',
              n > 4 ? [0, 100] : [100, 0],
              'From the second round on, in percent',
              '',
              100,
            ),
        ),
      ),
    ],
    [
      page(
        'What’s the cure?',
        `A doctor doesn’t prescribe the same pill for everything.

You can’t avoid the first visit. But you can pull it forward, before anyone’s waiting for it.`,
        tiles(
          'First visit=**Fetch it early**, or use longer lines.|Not enough room=A **larger cache**, or a program that needs less at once.|Conflict=**More ways**, or move the data a little.',
        ),
      ),
      page(
        'A question of size',
        `How large does your data have to be for all of this to matter? Here’s a rough guide for a normal laptop.

A list with 4,000 numbers fits in L1. With 100,000, it goes to L2, and with a few million, to L3. Beyond that, it’s main memory. You’ll often see a program get slower at exactly these points, like steps on a staircase.`,
        ruler('4000:L1|100000:L2|3000000:L3|100000000:memory', '', true),
      ),
    ],
    [],
    [
      'Cache misses have different causes, and each has a different cure. For each one, ask: would a larger cache have helped? Would more places per set?',
      'In the end, it comes back to 0. That’s a hit only if everything read in between still fits next to it.',
    ],
    [
      'First find the cause, then look for the cure. The three need different ones.',
      'As long as everything in use fits, you come back to a hit. One more, and it’s gone.',
    ],
    'Nobody could have it yet.|There just isn’t enough space.|There’s space, but in the wrong place.',
  ),
  lesson(
    [
      page(
        'Erase and rewrite',
        `You’re writing a letter and change the same sentence twenty times. Do you mail it after every change? Of course not. You mail it once, at the end.

But as long as it’s on your desk, nobody else can read the new version. A cache has the same choice. Pass on each change right away, or only when the line has to go?`,
        versus(
          'Right away: Memory is always up to date; Many trips',
          'At the end: Memory is out of date; One trip',
        ),
      ),
      page(
        'Two strategies',
        `The first is called [[write-through]], and the second is [[write-back]].

Nearly every large cache uses write-back. The connection to memory is the bottleneck, so every trip saved counts.`,
        compare(
          'Write-through=Four changes, **four trips**.',
          'Write-back=Four changes, **one trip** at the end.',
          runs('Cache:1 2 3 4 -|Memory:1 2 3 4 -', [], true),
          runs('Cache:1 2 3 4 -|Memory:- - - - 4', [4], true),
        ),
      ),
    ],
    [
      page(
        'The mark for “changed”',
        `If a line has to go, does it have to be written to memory first? Only if it’s been changed. Someone has to remember that.

So reading is cheaper than writing, even at the end. A line that was only read can simply be dropped.`,
        walk(
          'Loaded=The line is the same as in memory. The *dirty* bit is off.|Changed=The program writes to it. The bit is turned on.|Out=The line has to go. The bit is on, so it’s written back first.|Unchanged=If the bit is off, it’s just thrown away.',
        ),
      ),
      page(
        'A question of trust',
        `Write-back means that for a while, the only correct value is in the cache. If the power goes out, it’s lost. That’s normal for a processor, since memory would be empty as well.

But what if another core reads the same address? Or a network card? They’d see the old value in memory. You’ll need a whole unit to clean up that mess. It’s the price for the trips you’ve saved.`,
        links('Core A sees|Memory holds', '4|1', '0>0|1>1', 'Who|Value'),
      ),
    ],
    [],
    ['', 'Five stores to the same line. With which policy does only the final state go to memory?'],
    [
      'Whoever collects saves trips. Only the last state has to arrive.',
      'Several changes to the same line become a single trip.',
    ],
  ),
  lesson(
    [
      page(
        'A note for someone who isn’t there',
        `You want to add something to a file, but it’s in the archive. Do you have the whole file brought up to your desk? Or do you just send a note: *please change line 3*?

If you’re going to work on it some more, you’d better have it here. If not, the note’s enough. This is what a cache has to decide on a *write miss*.`,
        branch('Write, but not here{fetch~Bring the line;send~Only a note}'),
      ),
      page(
        'Which one is better?',
        `It depends on what comes next.

Fetching first is called [[write allocate]]. It goes well with write-back, and that’s why the two are nearly always found together.`,
        tiles(
          'A counter is increased again and again=**Fetch it.** From the second time on, everything’s in the cache.|A huge file is filled with zeros=**Send a note.** Nobody will read it again soon.|A value is written, then read right away=**Fetch it.** The read is then a hit.',
        ),
      ),
    ],
    [
      page(
        'The strange detour',
        `To write 8 bytes, 64 are fetched first. Why?

If a program overwrites the entire line, though, all the fetching was for nothing. There are special instructions for that. Copy functions use them for large blocks.`,
        python(
          `changed = 8  # bytes that you write, try 64
line = 64

# If you overwrite everything, the old content doesn't matter.
left = line - changed
print("fetch the old line:", "for " + str(left) + " bytes" if left
      else "not needed")`,
          'Change the whole line: `64` bytes.',
          'changed = 8 ~> changed = 64',
          'not needed',
        ),
      ),
      page(
        'More traffic than you think',
        `You copy a gigabyte. How much goes through the connection to memory? You’d say two: one read, one written.

It’s often *three*. The target is read as well before it’s overwritten. If you’re wondering why your copy is slower than the manufacturer promised, this is one reason. The missing third went into fetching data that nobody wanted.`,
        bars('What you expect|What happens', [2, 3], 'Gigabytes moved'),
      ),
    ],
    [],
    [
      'The address isn’t in the cache, and someone’s writing to it. What’s the policy called that brings the line in?',
      'Right after the store, the same address is read. What has to have happened for that to be a hit?',
    ],
    [
      'Fetch it first, then change it: it sounds odd, but it’s often worth it.',
      'If the line is there after the store, the next read has nothing to wait for.',
    ],
  ),
  lesson(
    [
      page(
        'The kitchen, the basement, the store',
        `There’s a bit of butter in the fridge, more in the basement, and all of it at the store. You look in the fridge first. Only if there’s none left do you go down to the basement, and only if that’s empty, too, do you drive to the store.

A processor has three stops like that. They’re called [[L1|L1, L2, L3]], L2 and L3. Each is larger than the one before, and slower.`,
        lengths('L1:4|L2:15|L3:60|Memory:300', 'cycles', 'The further away, the longer it takes.'),
      ),
      page(
        'Why not one large one?',
        `You could just build a single cache with 30 megabytes. What speaks against it?

So you need several. A small one that’s fast, and larger ones behind it that catch what falls through.`,
        python(
          `levels = 1  # try 2
large = 14  # ticks for a large cache, near or far

# A small one in front answers nine out of ten.
average = large if levels == 1 else 2.1 + 0.1 * large
print("average:", round(average, 1), "ticks")`,
          'Split it: set `levels` to `2`.',
          'levels = 1 ~> levels = 2',
          'average: 3.5',
        ),
      ),
    ],
    [
      page(
        'How many get through?',
        `1,000 reads. Let’s see where they end up.

25% misses in L2 sounds terrible. But only 1 of 100 has to go to memory. Always ask: *percent of what?*`,
        walk(
          'L1=1,000 questions, and 40 aren’t there.|L2=40 questions, and 10 aren’t there. That’s 25% **of its own**.|Memory=10 of the 1,000 get this far. That’s 1% **of all**.',
        ),
      ),
      page(
        'What you share',
        `L1 and L2 usually belong to one core alone. L3 is shared by all of them.

That’s practical when several cores work on the same data. It’s annoying if a neighbor fills it with their stuff. On a rented server, you may be sharing it with strangers, and your program is slower on some days than on others, without a single line of it having changed.`,
        stack('Core: registers|L1: mine|L2: mine|L3: ours|Memory: everybody’s', 3),
      ),
    ],
    [],
    [
      'L2 is asked only when L1 has missed. How many times was it asked? And how many of those did it miss?',
      'Ten questions reach L2. 30% of those are supposed to go on to memory. How many is that?',
    ],
    [
      'A level is judged only by the questions that reach it.',
      'It looks bad from up close, but only few get through in the end.',
    ],
  ),
  lesson(
    [
      page(
        'Reading by columns',
        `Try reading this page by going down: the first letter of each line, then the second letter of each line. All the letters are there. It’s just unbearably slow, because your eyes keep jumping.

A matrix is stored row by row, just like a text. If you go along the rows, you read neighbors. If you go down the columns, you jump.`,
        code('Memory:\n [1 2 3 4] [5 6 7 8] [9 10 11 12]\n   row 0     row 1       row 2', [1]),
      ),
      page(
        'Two loops, swapped',
        `The program adds up all the numbers, column by column. Let it run and look at the hits. By the time it comes back to the first row, its line has long been thrown out.

Only the order of the two loops is different, and the sum is the same. With a matrix of 8,192 by 8,192 numbers, going by columns took *four times* as long in our test. There's hardly a cheaper way to make a program faster.`,
        sim(
          'cache',
          { size: 16, ways: 1, block: 4, walk: 'columns' },
          "Don't change the cache. Find an order that reads the same 64 numbers with 75% hits.",
          'rate>=75 size=16 ways=1 block=4',
        ),
      ),
    ],
    [
      page(
        'How far do you jump?',
        `The distance between two reads is called the [[stride]]. A line has 64 bytes, and a number has 4.

From a stride of 16 on, each read needs a line of its own. It can’t get any worse, at least not in this cache.`,
        dial(
          'Stride',
          '1|2|*4|8|16|32',
          (n) =>
            'With a stride of {}, **' + Math.max(1, 16 / n) + ' of 16** numbers in each line are used.',
          (n) =>
            waffle(
              'Used:' +
                Math.max(1, 16 / n) +
                (n > 1 ? '|Fetched for nothing:' + (16 - Math.max(1, 16 / n)) : ''),
            ),
        ),
      ),
      page(
        'Not every language does it like this',
        `C, Python and Java store row by row. Fortran, MATLAB and R store *column by column*.

If you translate a program from one to the other without swapping the loops, it’s suddenly slow, although every number is right. So whenever you have a table, the first question is: what’s next to what?`,
        versus('C, NumPy: 1 2 3; then 4 5 6', 'Fortran, R: 1 4; then 2 5; then 3 6'),
      ),
    ],
    [],
    [
      'A matrix is stored row by row. How you walk through it decides how often the cache can help. Which ways stay on the same line for a while?',
      'A line has four bytes. With which step size do you use the most of what you’ve already fetched?',
    ],
    [
      'It’s the same work and the same sum, but a different number of trips.',
      'The smaller the step, the more hits you get from each line.',
    ],
    'One neighbor after the other.|Backward works just as well.|Each step lands in a new line.|Only one of eight is used.',
  ),
  lesson(
    [
      page(
        'Clean one room at a time',
        `You want to vacuum, dust and mop the whole house. You could vacuum everywhere, then dust everywhere, then mop. You’d carry your things through all the rooms three times.

Or you finish one room completely before you go on to the next. It’s the same work with much less walking. In programs, this is called [[blocking]], or tiling.`,
        table('Order,Walks through the house/task by task,3 times/room by room,once'),
      ),
      page(
        'Why does it help?',
        `To multiply two large matrices, each row meets every column. By the time you come back to the same number, it’s long gone from the cache.

You’re doing exactly the same multiplications. Only the order is different, so that each number is used several times while it’s there.`,
        compare(
          'Without tiles=A number is needed again after 8 million others. By then, it’s **gone**.',
          'With tiles=It’s needed again after 2,000 others. It’s **still there**.',
          bars('In between|Room in L1', [8000, 4], 'Thousands of numbers'),
          bars('In between|Room in L1', [2, 4], 'Thousands of numbers'),
        ),
      ),
    ],
    [
      page(
        'How large should a tile be?',
        `Three tiles, with 8 bytes for each number, should fit into 32 kilobytes.

In practice, you go a bit below the limit. The cache also has to hold other things, and conflicts can happen, too.`,
        dial(
          'Side',
          '16|24|32|*36|48',
          (n) =>
            'With {} × ' +
            n +
            ', it’s 3 × ' +
            n * n +
            ' × 8 = ' +
            (24 * n * n).toLocaleString('en-US') +
            ' bytes. ' +
            (24 * n * n <= 32768 ? '**It fits.**' : '**Too large.**'),
          (n) =>
            bars('Three tiles|L1 cache', [Math.round((24 * n * n) / 1024), 32], 'Kilobytes', '', 54),
        ),
      ),
      page(
        'Let others do it',
        `Should you write programs like that yourself? Usually not. There are libraries on which people have worked for thirty years. They measure your caches and choose the tiles accordingly.

A simple matrix multiplication in three loops can be *a hundred times* slower than one from such a library. That’s why *numpy.dot* in Python is so much faster than anything you’d write by hand, even in C.`,
        bars(
          'Three plain loops|With tiles|A good library',
          [1, 5, 100],
          'How much faster, as an example',
        ),
      ),
    ],
    [],
    [
      'Three tiles have to be there at the same time. Each has n × n numbers, and each number has four bytes.',
      'The budget is given, and each number takes four bytes. Try larger tiles until three of them no longer fit.',
    ],
    [
      'It’s about what’s needed at the same time, not about the whole matrix.',
      'As large as possible, but not one row more: that’s where a tile is at its best.',
    ],
  ),
  lesson(
    [
      page(
        'The coffee that’s ready',
        `A good waiter sees that your cup’s nearly empty and starts a new pot. When you ask, it’s already done. The coffee doesn’t brew any faster. You just don’t notice the wait.

A cache can do that as well. It’s called [[prefetching]]: getting something before anyone has asked for it.`,
        runs('On demand:use wait wait use wait wait|Ahead:use use use use use use', [], true),
      ),
      page(
        'Who can see the future?',
        `The hardware guesses. If you read lines 10, 11 and 12, what’s next?

That’s why going through a list from front to back is so fast. It’s not only that neighbors come along. The next ones are already on their way.`,
        python(
          `kind = "list"  # try "array"
seen = [100, 104]

if kind == "array":
    print("next:", seen[1] + (seen[1] - seen[0]))
else:
    # The next address is inside the element we don't have yet.
    print("next: no idea before the last one is here")`,
          'Use an array: `"array"`.',
          'kind = "list" ~> kind = "array"',
          'next: 108',
        ),
      ),
    ],
    [
      page(
        'Too late, too early',
        `The timing has to be right.

And a wrong guess isn’t free. It takes up space on the road to memory, and it throws something useful out of the cache.`,
        tiles(
          'Too late=The data’s still on its way when it’s needed. You wait, only **a little less**.|Too early=When it’s finally needed, it’s been **thrown out** again.|Just right=It arrives **shortly before** it’s used.',
        ),
      ),
      page(
        'Thirty years of waiting',
        `In the 1980s, memory was about as fast as the processor. Then the processors ran away. Today, a trip to memory costs as much time as several hundred instructions.

Everything in this unit exists because of this gap: caches, levels, tiles, and guessing ahead. It’s also why the *order* in which you touch your data often matters more than how many calculations you do.`,
        lines('Processor:1 3 10 35 60 100|Memory:1 1.3 1.7 2.2 2.8 3.5', '1980 to 2005', 'Speed'),
      ),
    ],
    [
      page(
        'What caches like',
        `If you remember only one thing: a cache likes it when you stay close and come back soon.

But where does the data come from when it’s in none of the caches? We’ll now go out into main memory, to buckets that leak.`,
        tiles(
          'Go in order=The next one’s **right there**.|Come back soon=It’s **still there**.|Keep it small=What’s in use should **fit**.|Avoid pointers=Nobody can see **where they lead**.',
        ),
      ),
    ],
    [
      'If you know what will be needed next, you can fetch it before anybody asks. How many lines go by while one’s being fetched?',
      'A line is used every 4 cycles, and it takes 18 to get one. How many whole lines do you need as a head start?',
    ],
    [
      'Fetch it as early as the trip takes. Not later, and not much earlier either.',
      'With whole lines, you round up. Better two cycles too early than two too late.',
    ],
  ),
]
