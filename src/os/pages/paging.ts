import { python } from '../../run/model.ts'
import {
  balance,
  choose,
  cloud,
  compare,
  dial,
  lanes,
  lengths,
  lesson,
  lines,
  page,
  runs,
  shelf,
  sim,
  stack,
  steps,
  story,
  strip,
  table,
  versus,
  walk,
} from '../../read/model.ts'

export const paging = [
  lesson(
    [
      page(
        'Something’s missing in the kitchen',
        `You need salt. It’s in the other cupboard: two steps, and you go on cooking. Or there’s none left in the house, and you have to go to the store.

*Something’s missing* can mean very different things. With [[page faults|page fault]], it’s the same. If the kernel can help right away, it’s a [[minor fault]]. If it needs the disk, it’s a [[major fault]].`,
        balance('Minor: 0.5 μs', 'Major: 100 μs', 3),
      ),
      page(
        'How big is the difference?',
        `Numbers like these are hard to picture. Side by side, they make more sense.

A program can have a million minor faults and still be quick. A few thousand major ones, and you’ll be drumming your fingers on the table.`,
        lengths(
          'Memory access:0.1|Minor fault:0.5|Major, fast disk:100|Major, old disk:8000',
          'μs',
          'With an old hard disk, a single fault takes as long as eighty thousand memory accesses.',
        ),
      ),
    ],
    [
      page(
        'Laziness as a principle',
        `You start a large program. Its file has 200 MB. Does the kernel read it all in first?

That’s called *demand paging*. It makes starting quick, and it saves memory for everything you never use.`,
        python(
          `used = 40  # pages you really touch, try 2
size = 500

loaded = set()
for page in range(used):
    # Fetched at the first touch, and not a moment earlier
    loaded.add(page)
print("loaded:", len(loaded), "of", size)`,
          'Use only `2` of its pages.',
          'used = 40 ~> used = 2',
          'loaded: 2',
        ),
      ),
      page(
        'Look at your own numbers',
        `On Linux, you can have both kinds counted. Start a program twice in a row, and compare.

The first time, the pages come from the disk. The second time, they’re still in memory, and there are only minor faults left. That’s why a program opens faster if you’ve just closed it.`,
        table('Start,Minor,Major,Time/First,2100,340,1.8 s/Second,2440,0,0.2 s'),
      ),
    ],
    [
      page(
        'When memory runs out',
        `Where do pages go that don’t fit in memory anymore? If they come from a file, they can simply be dropped, since the file is still there.

A computer without swap space isn’t faster. It just has fewer options when things get tight.`,
        compare(
          'A page from a file=It’s thrown away. If it’s needed again, it’s read from the file.',
          'A page you’ve written=There’s no original. It has to be stored somewhere first: in the **swap** area on the disk.',
        ),
      ),
    ],
    [
      '',
      'Ask for each case: is the content already somewhere in memory, or does it have to come from outside?',
    ],
    [
      'What counts isn’t whether there’s a fault, but whether the disk has to help.',
      'Only content that exists nowhere in memory has to be read from storage.',
    ],
    'It’s just an empty frame full of zeros.|It’s already in memory. Only the entry is missing.|It was moved to the disk, so it has to come back.|Nobody has loaded it so far.',
  ),
  lesson(
    [
      page(
        'You don’t read a book at random',
        `You’re on page 80. What will you read next? Probably page 81. And if you look something up, then it’s likely something from this chapter.

Programs are the same. What they’ve just used, they soon use again. And what’s right next to it, they’ll probably need as well. This habit is called [[locality]].`,
        versus('In time: The same place, again soon', 'In space: The neighbors, next'),
      ),
      page(
        'Why everything depends on it',
        `A page has 4,096 bytes. If you need just one of them, the kernel brings the other 4,095 along.

If programs jumped around at random, nothing in this course would work: no cache, no TLB, no paging.`,
        compare(
          'With locality=The other bytes were a gift. The next hundred accesses are free.',
          'Without locality=The other bytes were ballast. The next access needs a different page.',
          strip('used|used|used|used'),
          strip('used|-|-|-'),
        ),
      ),
    ],
    [
      page(
        'The same sum, twenty times slower',
        `You have a table with a thousand rows and columns, and you want to add everything up. In many languages, it’s stored row by row.

The result is the same, and so is the number of additions. It’s only the order that’s different.`,
        choose('row by row|column by column', [
          'If you go {}, you read **neighbor after neighbor**. Every page is used up completely.',
          'If you go {}, you **jump a whole row** with each step. Nearly every step lands on another page.',
        ]),
      ),
      page(
        'You can see it',
        `If you plot which address a program uses at which moment, you don’t get a cloud of random dots. You get bands and lines.

Horizontal bands are places that are used again and again. Slanted lines are lists that are gone through in order. The empty areas are the good news: this memory isn’t needed at the moment.`,
        cloud(
          '1 2 1|2 2 1|3 2 1|4 2 1|5 2 1|6 2 1|7 2 1|8 2 1|9 2 1|1 5 2|2 5.6 2|3 6.2 2|4 6.8 2|5 7.4 2|6 8 2|7 8.6 2',
          [],
          'Time',
          'Address',
        ),
      ),
    ],
    [],
    [
      'If you’ve just read one item of a list, which one will you probably need next?',
      'Four items fit on one page. How far does each step have to be so that you land on a new page every time?',
    ],
    [
      'Neighbors are on the same page, so whoever goes in order needs few pages.',
      'Large steps touch a new page each time and use hardly anything of it.',
    ],
  ),
  lesson(
    [
      page(
        'Who has to go?',
        `The reading room is full, and somebody orders another book. One has to go back to the basement. Which one?

The simplest answer: the one that’s been here the longest. That’s [[FIFO]], *first in, first out*. The page that has to leave is called the [[victim]].`,
        strip('oldest|.|.|newest', [0], 'out|||in'),
      ),
      page(
        'Watch it work',
        `There's room for three pages, and the one that came first has to leave first. It doesn't matter how often it's been used since. Tap a number to ask for that page.

A page that's needed all the time gets thrown out just like any other, as soon as it's the oldest. If a program goes around in a circle that's one page too long, [[FIFO]] always removes exactly the page that's needed next.`,
        sim(
          'paging',
          { refs: '1 2 3', frames: 3, policy: 'fifo' },
          'Outsmart the rule: make at least eight requests, and let every single one be a fault.',
          'asks>=8 hits=0 frames=3',
        ),
      ),
    ],
    [
      page(
        'Why would anyone do this?',
        `FIFO is a bad guesser. But it’s wonderfully simple: a list, with new ones at the back and old ones leaving at the front.

It takes no notes while the pages are being used. For a rule that has to be applied millions of times, *doing nothing* is a strong argument. Better rules have to justify their cost.`,
        versus(
          'For it: A simple list; No work at each access',
          'Against it: Blind to popularity; Throws out the best',
        ),
      ),
      page(
        'The perfect rule',
        `What would the *best* rule be? Suppose you knew the future.

No computer can do that. It’s still useful: you can record a program and calculate afterward how close your rule came to the optimum.`,
        python(
          `memory = ["A", "B", "C"]
future = ["B", "A", "C"]  # what comes next, try A last

# If you could see the future, this would be the best choice.
out = max(memory, key=lambda page: future.index(page))
print(out, "leaves, because it's needed last")`,
          'Change the future: let `A` come last.',
          'future = ["B", "A", "C"] ~> future = ["B", "C", "A"]',
          'A leaves',
        ),
      ),
    ],
    [],
    [
      '',
      'The first three misses fill the empty frames. After that, look for the next page that isn’t in memory yet.',
    ],
    [
      'FIFO only looks at when something arrived, not at how popular it is.',
      'Nothing has to leave until all frames are taken and something new arrives.',
    ],
  ),
  lesson(
    [
      page(
        'The pile on your desk',
        `On your desk, there’s a pile of papers. Whatever you use goes back on *top*. After a month, you need space. What do you throw out? The bottom of the pile. You haven’t touched it for ages.

This rule is called [[LRU]], *least recently used*. It assumes that the near future resembles the near past.`,
        stack('Used just now|This morning|Last week|Can’t even remember', 3),
      ),
      page(
        'FIFO against LRU',
        `Six requests, three places. When page 4 arrives, the oldest page has to go, and that's page 1. One step later, it's needed again. That makes five trips to the disk.

[[LRU]] removes the page that hasn't been used for the longest time. That's page 2. It saves one trip, only because it looks at the *last* use and not at the first.`,
        sim(
          'paging',
          { refs: '1 2 3 1 4 1', frames: 3, policy: 'fifo' },
          'Same requests, same three frames. Get by with four faults.',
          'faults<=4 asks=6 frames=3',
        ),
      ),
    ],
    [
      page(
        'The catch',
        `To know which page was used last, you’d have to note it at *every* access. That’s a billion notes per second.

So real kernels only do *something like* LRU. In computing, *almost right and quick* often beats *exactly right and slow*.`,
        python(
          `exact = False  # try True
reads = 1_000_000

# An exact order needs one note for each read.
notes = reads if exact else reads // 100_000
print("reads:", reads, " notes:", notes)`,
          'Write it down on every access: set `exact` to `True`.',
          'exact = False ~> exact = True',
          'notes: 1000000',
        ),
      ),
      page(
        'When LRU goes completely wrong',
        `Three places, and a program goes in circles through four pages: A, B, C, D, A, B, C, D.

When D arrives, LRU throws out A. Which one is next? A. Then it throws out B, and so on. *Every single* access is a miss. A rule is only as good as its guess about the future. Here, the guess is exactly wrong.`,
        runs(
          'Order:A B C D A B C D|Place 1:A A A D D D C C|Place 2:- B B B A A A D|Place 3:- - C C C B B B',
        ),
      ),
    ],
    [],
    [
      '',
      'Go through the sequence and note the *last* time that each page appears. The earliest of them is the first in line.',
    ],
    [
      'Every use makes a page young again, whatever time it arrived.',
      'Only the last visit counts, not the first and not the number of visits.',
    ],
    'Not touched since the second access.|Used at the start and then once more, in fourth place.|Used shortly before the end.|Used just now.',
  ),
  lesson(
    [
      page(
        'One question instead of a list',
        `Exact [[LRU]] is too expensive. So ask a simpler question: *has this page been used recently, yes or no?* For that, a single bit is enough.

And the best part: the hardware sets this bit by itself, each time a page is accessed. The kernel only has to look at it now and then.`,
        table('Page,Used?/A,1/B,1/C,0/D,1'),
      ),
      page(
        'The hand goes around',
        `Imagine the pages in a circle, with a clock hand. When space is needed, the hand moves on until it finds a [[victim]]. That’s the [[clock algorithm]].

Whoever’s been used in the meantime has their bit set again, and survives the next round as well.`,
        walk(
          'A=The bit is 1. The hand sets it to 0 and moves on.|B=The bit is 1. Set to 0, move on.|C=The bit is 0. Nobody has used it since the last round. It has to go.',
          (i) =>
            strip(
              'A|B|C|D',
              [i],
              [
                ['0', '1', '0', '1'],
                ['0', '0', '0', '1'],
                ['0', '0', 'out', '1'],
              ][i].join('|'),
            ),
        ),
      ),
    ],
    [
      page(
        'What if all of them were used?',
        `All the bits are 1. The hand goes around once and clears them all. Then it’s back at the start.

In that case, the rule turns into plain [[FIFO]]. It never does worse than that, and mostly a lot better.`,
        python(
          `lights = [1, 1, 1, 1]  # try [1, 1, 0, 1]

steps = 0
while lights[steps % 4]:
    lights[steps % 4] = 0
    steps += 1
# After a full round, everything is dark, also the first one.
print("page", steps % 4, "leaves after", steps, "steps")`,
          'Leave one light off: use `[1, 1, 0, 1]`.',
          '[1, 1, 1, 1] ~> [1, 1, 0, 1]',
          'after 2 steps',
        ),
      ),
      page(
        'Good enough wins',
        `Compare the three rules by what they need and what they deliver. The clock is almost as good as the exact list, for a tiny part of the price.

Linux, Windows and macOS all use relatives of this idea. When you hear *second chance*, that’s what’s meant.`,
        table('Rule,Work per access,Quality/FIFO,none,poor/Clock,one bit,good/LRU,a note,better'),
      ),
    ],
    [],
    [
      'The bit is set, so the page has been used since the last visit. Should it leave right away?',
      'The first two bits are set, and the third isn’t. Follow the hand and count its stops.',
    ],
    [
      'A page that was used gets one more round before it has to leave.',
      'The hand clears bits until it finds one that’s already clear. That one is the victim.',
    ],
  ),
  lesson(
    [
      page(
        'The borrowed book and your own notes',
        `You’re clearing your desk. The library book can go back: there’s another copy. The page with your handwritten notes can’t just be thrown away. It exists only once.

A page that was changed in memory is called a [[dirty page]]. Before its frame can be used by somebody else, it has to be written to the disk.`,
        versus('Clean: Same as on the disk; Drop it', 'Dirty: Newer than the disk; Save it first'),
      ),
      page(
        'Twice the trip',
        `A program needs a page, and memory is full. What does the kernel have to do?

So kernels like to choose clean pages as victims, if they have the choice.`,
        compare(
          'The victim is clean=Drop the old one, read the new one. **One** trip to the disk.',
          'The victim is dirty=Write the old one, read the new one. **Two** trips, and the program waits for both.',
          lanes('Kernel|Disk', '0 Drop it|0>1 Read|1>0 New page'),
          lanes('Kernel|Disk', '0>1 Write old|1>0 Done|0>1 Read|1>0 New page'),
        ),
      ),
    ],
    [
      page(
        'Cleaning up in advance',
        `A good restaurant doesn’t wash the dishes only when the last plate is gone. Somebody does it in the background, all the time.

Kernels do this, too. Every few seconds, they write changed pages to the disk, although no one needs the space yet. That’s called [[writeback]]. If a victim is needed later, there are enough clean ones.`,
        lines('Dirty pages:0 20 45 70 30 10 35 60 25 8', 'Seconds', 'Count'),
      ),
      page(
        'The other side of the coin',
        `As long as a page is dirty, the only up-to-date copy is in memory.

Writing more often means more safety and more work. The usual compromise is a few seconds to half a minute.`,
        dial(
          'Seconds',
          '1|5|*30|300',
          (n) =>
            'If dirty pages are written every {} seconds, a power cut can cost you up to **' +
            (n < 60 ? n + ' second' + (n > 1 ? 's' : '') : n / 60 + ' minutes') +
            ' of work**.',
        ),
      ),
    ],
    [],
    [
      'If there’s a perfect copy on the disk already, what would you lose by throwing the page away?',
      'The six reads are fixed. How many units are left for writing, and how many pages is that?',
    ],
    [
      'A clean page can go at once. A changed one has to be saved first.',
      'Every dirty victim costs two trips instead of one: write the old, read the new.',
    ],
  ),
  lesson(
    [
      page(
        'The desk is too small',
        `You’re working on a project and need five folders. Your desk has room for five. Perfect.

Now you start a second project that also needs five folders. For every step, you have to put one away and fetch another. You’re busy all day and get nothing done. What a program needs at the moment is its [[working set]].`,
        shelf('Folder:3|Folder:3|Folder:3|Folder:3|Folder:3'),
      ),
      page(
        'The cliff',
        `A program uses four pages, over and over. It has three frames, so it's only missing one. You'd expect that about one request in four goes wrong. Look at the result.

There's no gentle slope. Below the number of pages it needs, nearly every request is a trip to the disk, and all that's left is moving pages. That's [[thrashing]]. Give it one more frame, and the problem is gone.`,
        sim(
          'paging',
          { refs: '1 2 3 4 1 2 3 4 1 2 3 4', frames: 3, policy: 'lru' },
          'Give the program just as many frames as it needs, and not one more.',
          'faults<=4 frames=4 asks>=12',
        ),
      ),
    ],
    [
      page(
        'A vicious circle',
        `In old systems, something almost comical happened. The programs all waited for the disk, so the processor was idle. The scheduler thought: *not enough to do!* And it started another program.

Each step makes the next one worse. Only one thing helps: do less at the same time.`,
        story(
          'Tight=Memory is full. Many programs wait for their pages.|Idle=The processor has nothing to do.|Mistake=The system starts one more program to keep it busy.|Worse=The new one needs pages, too. Now even more are waiting.',
        ),
      ),
      page(
        'What can you do?',
        `You notice that your computer has nearly stopped, and the disk light is always on.

It’s odd, but true: by letting one program *wait*, you make all of them faster.`,
        python(
          `programs = 5  # try 4
needs, frames = 3, 12

# One less, and all the others can breathe again.
if programs * needs > frames:
    print("everyone waits for the disk")
else:
    print("everyone works")`,
          'Close one: `4` programs.',
          'programs = 5 ~> programs = 4',
          'everyone works',
        ),
      ),
    ],
    [
      page(
        'How do you know what a program needs?',
        `Nobody tells the kernel how large a working set is. It can only watch: which pages have been used in the last few seconds?

And the set changes. While a program is starting up, it needs other pages than later on. Between two phases, there’s a short burst of faults, and that’s perfectly normal.`,
        lines('Faults:9 3 1 1 0 8 4 1 0 0 7 2 0', 'Time', 'Per second'),
      ),
    ],
    [
      '',
      'Each job needs four frames to run properly. How many complete groups of four fit into fourteen?',
    ],
    [
      'Beyond a certain point, more programs mean less work gets done.',
      'A job with half its pages makes no progress, so only complete sets count.',
    ],
  ),
  lesson(
    [
      page(
        'More is better, isn’t it?',
        `A larger desk, more room for folders, fewer trips to the shelf. That sounds so obvious that nobody checked it for a long time.

In 1969, a researcher named László Belady did. And he found a sequence in which *more* memory led to *more* faults. Today it’s called [[Belady’s anomaly]].`,
        lines('Faults:12 9 10 5', 'Two to five frames', 'Faults'),
      ),
      page(
        'Your turn to be surprised',
        `Here's the famous sequence. With three frames and the oldest page leaving first, it causes 9 faults. More memory should make it better.

Look at the moment when page 5 comes. With four frames, page 1 has already been there for so long that it's next to leave, although it's about to be used. The larger memory remembers more, and it remembers the wrong things.`,
        sim(
          'paging',
          { refs: '1 2 3 4 1 2 5 1 2 3 4 5', frames: 3, policy: 'fifo' },
          'Find a number of frames that makes it *worse*: 10 faults for the same requests.',
          'faults>=10 frames>=4 asks=12',
        ),
      ),
    ],
    [
      page(
        'How can that be?',
        `With more frames, some early accesses become hits. That’s good. But under [[FIFO]], a hit doesn’t change anything about the order. The popular pages keep getting older.

Then, just when they’re needed most, it’s their turn to go. With fewer frames, they’d been thrown out earlier and had come back, so they were *young* again.`,
        versus(
          'Fewer frames: A left early; Came back; Is young again',
          'More frames: A stayed; Got old; Leaves at the wrong moment',
        ),
      ),
      page(
        'Not with LRU',
        `With [[LRU]], this can’t happen. The reason is easy to see: what’s in memory with three frames is always also there with four.

Rules with this property can be trusted: more memory never hurts.`,
        python(
          `small = 2  # try 4
reads = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3]

def newest(places):
    line = []
    for page in reads:
        line = [p for p in line if p != page] + [page]
    return line[-places:]

# The larger memory always holds everything the smaller one has.
print(newest(small), "is part of", newest(small + 1))
print(set(newest(small)) <= set(newest(small + 1)), "with", small)`,
          'Look at a larger one: use `4` places.',
          'small = 2 ~> small = 4',
          'True with 4',
        ),
      ),
    ],
    [
      page(
        'What you can learn from it',
        `If a system behaves strangely, people like to buy more hardware. Sometimes that works. Sometimes it makes nothing better, and in rare cases it makes things worse.

First understand the rule by which it’s working. Then you’ll know whether more helps. Measuring before and after doesn’t hurt either.`,
        steps('Understand the rule|Predict|Measure|Then buy'),
      ),
    ],
    [
      '',
      'Three frames cause nine faults. You’re looking for the setting that causes ten, so exactly one more than that.',
    ],
    [
      'With FIFO, additional memory can change the order in such a way that things get worse.',
      'The surprise doesn’t come from the memory. It comes from the rule.',
    ],
    'The base case.|One more frame, and one more fault.|Everything fits, so there are only the first visits.',
  ),
]
