import { python } from '../../run/model.ts'
import { fmt } from '../../llm/model.ts'
import {
  branch,
  choose,
  compare,
  dial,
  labels,
  lesson,
  lines,
  links,
  loop,
  note,
  page,
  runs,
  shelf,
  sim,
  strip,
  table,
  tiles,
  versus,
} from '../../read/model.ts'

export const allocation = [
  lesson(
    [
      page(
        'Four friends at the movies',
        `You want to go to the movies with three friends. There are still ten seats free. Great! But they’re spread over the whole room, one here, two there. Four *next to each other* aren’t available, only gaps like these.

In memory, this happens all the time. It’s called [[external fragmentation]]: there’s enough free space, and still you can’t use it.`,
        runs('Row 5:X - X - - X - X - X|Row 6:- X - - X X - X - X', [], true),
      ),
      page(
        'How do holes appear?',
        `At first, everything's neat. Eight programs share a strip of 64 cells, and there's no gap between them. Tap a block, and that program is finished and gives its cells back.

Nobody did anything wrong. Holes appear all by themselves, like in a parking lot without lines. In the end, a lot of memory is free, and still a request is turned down, because it needs one piece and not many.`,
        sim(
          'heap',
          { fit: 'first', blocks: '8 8 8 8 8 8 8 8' },
          'Free at least 24 cells, and do it so badly that a request for 16 fails.',
          'free>=24 largest<16 failed>=1',
        ),
      ),
    ],
    [
      page(
        'Did you notice?',
        `Look at the last step once more. A and B were neighbors. So there’s one gap of *four* now, not two gaps of two.

What happens to neighbors isn’t a detail. It gets its own lesson soon.`,
        python(
          `merge = False  # try True
gaps = [2, 2]  # side by side, with nothing between them

if merge:
    gaps = [sum(gaps)]
# Two notes saying "2 free" don't add up by themselves.
print("a block of 4:", "yes" if max(gaps) >= 4 else "no")`,
          'Merge the gaps: set `merge` to `True`.',
          'merge = False ~> merge = True',
          'a block of 4: yes',
        ),
      ),
      page(
        'Just push everything together?',
        `Couldn’t you simply move everything to the left? It works, and it’s called *compacting*. But it costs time, and there’s a catch.

Every program that remembered an address would now point to the wrong place. Languages such as Java or C# can correct all the addresses. In C, nobody can. So the holes remain.`,
        compare(
          'Before=Five cells are free, in three holes.',
          'After=Five cells are free, in one piece. But everything has a new address.',
          strip('A|-|-|B|-|C|-|-'),
          strip('A|B|C|-|-|-|-|-'),
        ),
      ),
    ],
    [
      page(
        'How paging helps',
        `Remember the pages: small pieces of equal size, which may lie anywhere. For the memory of whole programs, the problem was solved with that.

But *within* a program, things are still of different sizes: a text with 20 letters, a list with 3,000 numbers. There, somebody has to deal with holes. That’s the job of the *allocator*, and it’s what this unit is about.`,
        versus(
          'Between programs: Pages of equal size; No holes',
          'Within a program: All sizes; Holes everywhere',
        ),
      ),
    ],
    [
      'Free memory in many small pieces isn’t the same as one big piece. Look for the largest hole, not for the sum.',
      'Look for the longest unbroken run of free cells. The total number of free cells doesn’t help you here.',
    ],
    [
      'It’s the largest hole that decides, not the sum of all the holes.',
      'Cells that aren’t next to each other can’t be used together.',
    ],
    'It fits into every hole.|It fits exactly into the middle one.|No single hole is that large.|Even further away.',
  ),
  lesson(
    [
      page(
        'Which box for the gift?',
        `You have a small gift and three empty boxes: medium, small and huge. It fits in all of them. Which one do you take?

You could take the first one within reach. Or the tightest, to save the big ones for later. Or the huge one, so that what’s left over is still useful. Each of these has a name.`,
        shelf('Medium:6|Small:4|Huge:10'),
      ),
      page(
        'Three strategies',
        `There are three holes, with 14, 7 and 12 cells. Requests for 7, 12 and 14 come in, one after the other. Which hole do you use for the first one? The rules have names that say it all: [[first fit]], [[best fit]] and worst fit.

Here, the tightest hole wins, because the large ones stay whole. Don't conclude too much from one example, though. Best fit also leaves lots of tiny crumbs that nobody can use.`,
        sim(
          'heap',
          { fit: 'first', blocks: '14 4 7 4 12 4 19 -1 -3 -5' },
          'Choose a rule and serve the three requests in this order, so that nothing is left over.',
          'free=0 failed=0',
        ),
      ),
    ],
    [
      page(
        'Doesn’t the best one win?',
        `With a name like *best fit*, you’d expect it to be the best. It’s been tested with many programs.

Never judge a method by its name.`,
        python(
          `rule = "first"  # try "best"
gaps = [n % 9 + 1 for n in range(1000)]
needs = 6

looks = 0
for gap in gaps:
    looks += 1
    if rule == "first" and gap >= needs:
        break  # good enough
print("looked at", looks, "gaps")`,
          'Look at every gap: set `rule` to `"best"`.',
          'rule = "first" ~> rule = "best"',
          'looked at 1000',
        ),
      ),
      page(
        'The bookkeeping',
        `How does an allocator even know where the holes are? It writes a small note into each hole: *this many bytes are free, and the next hole is over there*.

That’s clever. The list costs no additional memory, since it’s made of the free space itself. If a program writes past the end of its block, though, it destroys these notes. Then the crash comes much later, in a completely different place.`,
        links(
          'Hole of 7|Hole of 4',
          'next: hole of 4|next: hole of 10',
          '0>0|1>1',
          'In the hole|What’s written there',
        ),
      ),
    ],
    [],
    [
      'Several holes are big enough. Which one should you use? Each strategy has its own idea, and its name says what it is.',
      'One plan leaves the smallest scrap and doesn’t touch the large hole. Calculate the remainder for each hole.',
    ],
    [
      'The same request goes to different holes, depending on what you’d like to save.',
      'The tightest hole keeps the large ones free for later.',
    ],
    'The first one is large enough, so you stop searching.|5 is just one more than you need.|The largest hole.',
  ),
  lesson(
    [
      page(
        'Take out the wall',
        `Two small rooms, and both are empty. If you take out the wall between them, you get a big one. Nothing has to be carried. You only change the floor plan.

In memory, this is called [[coalescing]]. When a block is freed, the allocator checks whether the pieces next to it are free as well. Without that, the holes would get smaller and smaller, although more and more is free.`,
        sim(
          'heap',
          { fit: 'first', blocks: '16 8 8 16 8 8' },
          'Make a single hole of at least 24 cells, and let four of the six blocks stay.',
          'largest>=24 blocks>=4',
        ),
      ),
      page(
        'Three cases',
        `A block is freed. What happens depends on its neighbors.

In each case, there’s one hole at the end. Afterward, there are never two free pieces next to each other.`,
        tiles(
          'Both neighbors are in use=It becomes a hole of its own.|One neighbor is free=The hole next to it grows.|Both neighbors are free=Three pieces turn into **one**.',
        ),
      ),
    ],
    [
      page(
        'How do you find the neighbor?',
        `The one on the right is easy: my address plus my size, and I’m there. But how do you find out how large the one on the *left* is, and where it begins?

The idea is from the 1960s, and it’s still used. Two small notes at the edges save you from searching the whole list.`,
        labels(
          'row',
          'Size=At the beginning of the block: “I’m 48 bytes long, in use.”|Contents=The data of the program.|Size again=At the end: the same note once more. The block to the right looks at it and knows where I begin.',
        ),
      ),
      page(
        'Now or later?',
        `You could merge at every opportunity. Or you wait. Many programs free a block of 32 bytes and ask for one of 32 bytes right afterward.

If you’ve merged everything in the meantime, you now have to cut it up again. So some allocators keep small blocks for a while, just in case. It’s like not folding up the guest bed, if the next guest arrives tomorrow.`,
        loop('Free|Merge|Split|Use'),
      ),
    ],
    [],
    [
      'Two free pieces lie side by side, with nothing in between. Is there a reason to keep treating them as two?',
      'Try each block: what’s free to its left and to its right, and how large is it itself?',
    ],
    [
      'Neighboring gaps can be merged without moving a single byte.',
      'If a block between two gaps is freed, three pieces turn into one.',
    ],
  ),
  lesson(
    [
      page(
        'Halving, and halving again',
        `You have a large sheet of paper, and somebody needs a small one. You fold it in the middle and tear it. If it’s still too large, you do it again.

A [[buddy allocator]] works like that. It only knows sizes such as 1, 2, 4, 8, 16. Each half is the *buddy* of the other one.`,
        branch('16{8{4;4};8}'),
      ),
      page(
        'A request for 3',
        `Memory is only handed out in sizes like 4, 8 and 16. For a request, a free block gets halved until the next half would be too small. The two halves are called buddies.

What's left over are blocks in neat sizes, ready for the next request. The price is hidden inside. A request for 9 gets 16, and the other 7 cells belong to somebody who doesn't need them.`,
        sim(
          'heap',
          { fit: 'buddy' },
          'Ask for three blocks that waste as much as possible: at least 11 cells in total.',
          'wasted>=11 blocks<=3',
        ),
      ),
    ],
    [
      page(
        'Finding your buddy at once',
        `When a block is returned, the allocator checks: is its buddy free, too? If so, both become one again. And perhaps the next larger pair as well.

That’s the reward for the rigid sizes: no searching, no lists of neighbors.`,
        python(
          `start = 8  # try 12
size = 4

# Flip the one bit that stands for the size.
buddy = start ^ size
print("start: ", bin(start))
print("buddy starts at", buddy, bin(buddy))`,
          'Look for the buddy of `12`.',
          'start = 8 ~> start = 12',
          'buddy starts at 8',
        ),
      ),
      page(
        'What does it cost?',
        `Everything has its price. Watch how much is wasted, depending on the request.

On average, about a quarter is lost. For the kernel, that’s acceptable, because it mostly deals in whole pages anyway.`,
        dial(
          'Request',
          [1, 16, 9],
          (n) =>
            'A request for {} gets a block of ' +
            2 ** Math.ceil(Math.log2(n)) +
            '. **' +
            (2 ** Math.ceil(Math.log2(n)) - n) +
            ' unit' +
            (2 ** Math.ceil(Math.log2(n)) - n === 1 ? '' : 's') +
            '** stay empty.',
        ),
      ),
    ],
    [],
    [
      '',
      'Eight still fits into a block of eight. What’s the first number that doesn’t fit in there anymore?',
    ],
    [
      'Each request is rounded up to the next power of two.',
      'Just above a power of two, almost half of the block is wasted.',
    ],
    'The next power of two is 4.|It fits exactly.|More than 4, so it takes 8.|It fits exactly.|One too many for 8, so it takes 16.',
  ),
  lesson(
    [
      page(
        'Seven eggs, please',
        `You need seven eggs. They’re sold in boxes of six. So you buy two boxes, and five eggs are left over. They’re in your fridge, not at the store. Nobody else can use them.

That’s [[internal fragmentation]]: wasted space *inside* what you were given. Before, we had holes *between* the pieces. Now the hole is in your own.`,
        runs('Box 1:egg egg egg egg egg egg|Box 2:egg - - - - -', [], true),
      ),
      page(
        'Inside or outside?',
        `The two kinds sound alike and are easy to confuse. Ask who the empty space belongs to.

If you make the pieces fixed, you get waste inside. If you make them flexible, you get it outside. You can choose where the waste is, but not that there’s none.`,
        tiles(
          'External=The space belongs to **nobody**. It’s free, but in pieces that are too small.|Internal=The space belongs to **someone** who doesn’t need it.',
        ),
      ),
    ],
    [
      page(
        'How much on average?',
        `Suppose you store many files, all of different lengths. On average, the last page is half full.

Large pages are good for the TLB and bad for small files. Here’s that old friend again: the compromise.`,
        dial(
          'Page size in KiB',
          '4|*16|64|2048',
          (n) =>
            'With pages of {} KiB, each file wastes about ' +
            n / 2 +
            ' KiB. For a thousand files, that’s **' +
            fmt((n * 500) / 1024) +
            ' MiB**.',
        ),
      ),
      page(
        'You can see it on your own computer',
        `Look at the properties of a tiny file. There are often two numbers: *size: 12 bytes* and *size on disk: 4,096 bytes*.

It’s the same effect. The disk is divided into blocks as well, and the smallest unit is one block. A folder with ten thousand tiny files takes up far more room than their content.`,
        note('hello.txt', 'Size: 12 bytes|On disk: 4,096 bytes|Unused: 4,084 bytes'),
      ),
    ],
    [],
    [
      'If memory comes in fixed portions, the last portion is rarely full. Count the pages first, then compare with what you need.',
      'Four pages are 16 KiB. How much do you use if 3 KiB are left over?',
    ],
    [
      'The last page is rarely full, and the rest of it belongs to nobody else.',
      'Only the last page can have leftovers. All the others are completely full.',
    ],
  ),
  lesson(
    [
      page(
        'The egg tray',
        `In an egg tray, every hollow has the same size. If you take out an egg, the next one fits right in. Nobody ever has to look for a suitable gap.

The kernel constantly needs the same things: records for tasks, for files, for connections. For each kind, it keeps such a tray. It’s called a [[slab]].`,
        strip('task|task|-|task|-|task|task|-', [2, 4, 7]),
      ),
      page(
        'What do you save?',
        `Compare it with an ordinary allocator, which has to be prepared for any size.

It’s not a trick, just specialization. If you know exactly what you need, you can do without everything else.`,
        compare(
          'Any size=Search for a hole, cut it, remember the size, and look for neighbors later.',
          'One size=Take the first free slot from the list. When it’s returned, put it back in the list. Done.',
        ),
      ),
    ],
    [
      page(
        'Ready to use',
        `There’s another benefit. A new record has to be set up first: set the locks to *open*, make the lists empty. That often takes longer than getting the memory.

If a slot comes back and you leave these parts as they are, the next one can use them right away. Like a hotel room in which the bed is already made.`,
        versus(
          'Fresh memory: Get space; Set up everything; Use it',
          'From the slab: Take a slot; Use it',
        ),
      ),
      page(
        'Which size for what?',
        `For your own programs, the library does something similar. It has trays for 16, 32, 48, 64 bytes and so on.

Nearly all allocators today work with such *size classes*. Most requests are small, and this makes them very fast.`,
        dial(
          'Bytes',
          '1|*20|33|64|100',
          (n) =>
            'A request for {} byte' +
            (n > 1 ? 's' : '') +
            ' gets a slot of **' +
            Math.ceil(n / 16) * 16 +
            '**.',
        ),
      ),
    ],
    [],
    [
      'If all the objects have the same size, what do you never have to do again when one is returned?',
      'There are twelve slots, and four of them should always stay free. What’s left for the live objects?',
    ],
    [
      'With equal slots, any free slot fits. There’s nothing to search and nothing to merge.',
      'A small reserve makes sure that the next request can be served at once.',
    ],
  ),
  lesson(
    [
      page(
        'A reservation isn’t a visit',
        `You reserve a table for twenty. The restaurant writes it down. It doesn’t cook anything yet. Only when somebody sits down does it start to cost something.

If a program asks for 1 GB, the kernel writes it down. It doesn’t give away a single [[frame]]. Those come one at a time, when somebody touches a page. Then the page is [[resident]].`,
        links(
          'Page 1|Page 2|Page 3|Page 4',
          'Frame 6|Nothing yet',
          '0>0|1>1|2>1|3>1',
          'Promised|Behind it',
        ),
      ),
      page(
        'Two numbers for one program',
        `In your task manager, there are often two columns for memory, and they’re miles apart.

If you want to know whether a program is eating up your computer, look at the second one.`,
        tiles(
          'Virtual, 12 GB=Everything it has ever been **promised**. It’s often huge, and it doesn’t matter.|Resident, 300 MB=What’s really in **memory** at the moment. That’s the number that counts.',
        ),
      ),
    ],
    [
      page(
        'Promising more than you have',
        `Airlines sell more tickets than there are seats, because somebody always stays home. The kernel does the same with memory. It’s called [[overcommit]].

Without this, a large program couldn’t even fork: for a moment, twice the memory would be promised.`,
        python(
          `used = 30  # percent of its promise that each one uses, try 100
have, promised = 16, [8, 8, 8]  # GB

needed = sum(promised) * used / 100
print("needed:", needed, "of", have)
# It only works as long as they don't all come at once.
print("fine" if needed <= have else "one has to go")`,
          'Let everyone show up: set `used` to `100` percent.',
          'used = 30 ~> used = 100',
          'one has to go',
        ),
      ),
      page(
        'Growing leak, or just growing?',
        `A program’s memory grows and grows. Is that a leak? Not necessarily. Perhaps it’s filling a cache, and it’ll stop on its own.

Watch the *resident* number over several rounds of the same work. If it levels off, all is well. If it climbs by the same amount in each round, something is being forgotten.`,
        lines('Leak:100 140 180 220 260 300|Cache:100 180 220 230 232 232', 'Rounds', 'MB resident'),
      ),
    ],
    [],
    ['', 'A frame of 4 KiB is needed for each page you touch. How many of them make 12 KiB?'],
    [
      'A promise costs nothing. You only pay for the pages you really touch.',
      'Resident memory grows with the pages touched, not with the size of the reservation.',
    ],
    'What was asked for, in full.|Three pages, 4 KiB each.|All the other pages of the gigabyte.',
  ),
  lesson(
    [
      page(
        'The designer’s table',
        `You’re building an allocator. You’ve got four ideas on the table, and each is good at something else.

The right choice depends on what your programs ask for: many small things or a few large ones, always the same or all different, quickly returned or kept forever.`,
        table(
          'Idea,Good at,Weak at/List of holes,All sizes,Searching/Buddies,Quick merging,Waste inside/Slabs,Same sizes,Anything else/Pages,Large amounts,Tiny amounts',
        ),
      ),
      page(
        'Who gets what?',
        `Match the ideas with some real requests.

Real allocators combine them. Small things go to slabs, medium ones to a list, and large ones directly to the kernel.`,
        tiles(
          'A thousand records of 96 bytes=A **slab** with slots of 96. Nothing wasted, nothing to search.|One image of 30 MB=Straight **pages** from the kernel. When it’s returned, everything is really gone.|A text of an unknown length=A **size class** a little larger than needed.',
        ),
      ),
    ],
    [
      page(
        'Count the waste',
        `You have to store 100 objects of 40 bytes each. Which slot size do you choose?

It’s not a question of taste. You can calculate it, if you know what’s coming.`,
        choose('40|48|64', [
          'Slots of {} bytes: 4,000 bytes. **Nothing is wasted**, but you need a tray just for this size.',
          'Slots of {} bytes: 4,800 bytes. **17% wasted**, and other sizes fit in as well.',
          'Slots of {} bytes: 6,400 bytes. **38% wasted.**',
        ]),
      ),
      page(
        'Don’t forget the threads',
        `Eight [[threads|thread]] want memory at the same time. If there’s a single list with a single [[lock]], they stand in line, for every little text.

So modern allocators give each thread its own small supply. Only when it’s empty does the thread go to the common store. You know this idea from counting: don’t share what you don’t have to share.`,
        links('Thread 1|Thread 2', 'Own supply 1|Own supply 2|Common store', '0>0|1>1'),
      ),
    ],
    [
      page(
        'And in your language?',
        `In Python, Java or JavaScript, you never ask for memory yourself, and you never give it back.

Now you know what’s going on underneath. If a program is slow because it creates millions of tiny objects, you know where the time goes.`,
        python(
          `import gc

box = {"text": "a long letter"}
second = box  # another name for the same thing
box = None
second = None

# Python cleans up what has no name left.
print("cleaned up" if second is None else "still needed: " + str(second))`,
          'Keep a second name for it: remove `second = None`.',
          'second = None ~>',
          'still needed',
        ),
      ),
    ],
    [
      'Forget the slots for a moment. How much do the three objects need by themselves, without anything around them?',
      'Three objects, each in its own slot. Which slot size gives a total of at most twenty?',
    ],
    [
      'The payload is what the program asked for. Everything else is packaging.',
      'If the slot fits the object exactly, nothing is wasted.',
    ],
  ),
]
