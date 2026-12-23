import { python } from '../../run/model.ts'
import { bars, fmt } from '../../llm/model.ts'
import {
  balance,
  branch,
  choose,
  compare,
  dial,
  formula,
  labels,
  lanes,
  lesson,
  lines,
  links,
  page,
  shelf,
  sim,
  steps,
  story,
  strip,
  tiles,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

export const tables = [
  lesson(
    [
      page(
        'A phone book for everyone who might exist',
        `Suppose a phone book had a line for *every possible* number, including those nobody has. It would fill a library, and nearly all of it would be empty.

A flat [[page table]] is like that. It has one line per possible [[page]], in order. You find each entry at once, but you pay for all of them.`,
        strip('4|9|-|-|-|-|-|2', [0, 1, 7]),
      ),
      page(
        'Let’s calculate',
        `A page has 4 KiB, and an entry has 8 bytes. How big is the table for a single process?

At 32 bits, it was annoying. At 48 bits, one table would need more memory than the computer has.`,
        choose('20 bits|32 bits|48 bits', [
          'With addresses of {}, there are 256 pages. The table takes **2 KiB**.',
          'With addresses of {}, there are a million pages. The table takes **8 MiB**, for every process.',
          'With addresses of {}, there are 69 billion pages. The table takes **512 GiB**.',
        ]),
      ),
    ],
    [
      page(
        'What can you change?',
        `You could make the pages larger. Then you need fewer entries, but a program that needs only a few bytes still gets a whole large page. The better idea is to leave out the empty parts of the table.

That's a table in two levels: a short directory, and small tables only where there's something to store. If pages are scattered everywhere, it even costs a bit more. Real programs use a few areas and leave the rest empty, so it saves nearly everything.`,
        sim(
          'translate',
          { address: 0x37, levels: 1 },
          'Switch to two levels. Then take out pages until fewer than 16 entries are stored.',
          'stored<16',
        ),
      ),
      page(
        'Almost everything is empty',
        `Remember the rooms in the house: code at the bottom, the [[stack]] at the top, and nothing in between. A small program uses perhaps 500 pages out of 69 billion.

So it’s absurd to describe the gap line by line. *From here to there: nothing.* One sentence would do. That’s exactly what the next lesson is about.`,
        versus(
          'Flat table: One line for each possible page; Size is fixed',
          'What we want: Lines only for used pages; Grows with the program',
        ),
      ),
    ],
    [],
    [
      '',
      'Each additional bit doubles the number of entries. Four bytes per entry, 4,096 bytes in total: how many entries fit?',
    ],
    [
      'One more bit in the address means twice as many lines in the table.',
      'The table doesn’t grow with what you use, but with what you *could* use.',
    ],
  ),
  lesson(
    [
      page(
        'A directory of directories',
        `In a large office building, there isn’t one list with all the rooms. At the entrance, it says *Floor 3: Accounting*. On floor 3, there’s a second board with the rooms.

If floor 2 is empty, it needs no board at all. The one at the entrance just says: *nothing here*. A [[page table]] with levels works the same way.`,
        branch('Entrance{Floor 1{room 1;room 2};Floor 2 (empty);Floor 3{room 1;room 2}}'),
      ),
      page(
        'What does it save?',
        `A program uses pages in only a few regions. There are 1,024 of them, and each one would need a table page.

You pay for what you use, plus one page for the directory.`,
        dial(
          'Regions in use',
          '1|*3|10|100|1024',
          (n) =>
            'With {} region' +
            (n > 1 ? 's' : '') +
            ' in use, you need **' +
            (n + 1).toLocaleString('en-US') +
            ' table pages** instead of 1,024.',
        ),
      ),
    ],
    [
      page(
        'The worst case',
        `Look at the last setting once more: 1,025 in place of 1,024. If *everything* is in use, the levels even cost a little extra.

It’s a bet on programs being mostly empty, and the bet has been won for decades.`,
        python(
          `regions = 3  # in use, out of 512, try 512
flat = 512  # tables without a list of contents

mine = 1 + regions
print("mine:", mine, " flat:", flat)
# Real programs use a few regions, and leave the rest empty.
print("more than flat" if mine > flat else "a lot smaller")`,
          'Use every single region: `512`.',
          'regions = 3 ~> regions = 512',
          'more than flat',
        ),
      ),
      page(
        'More levels',
        `Today’s processors use four levels, and the newest five. The principle remains: each board leads only to the next one.

Every level removes another large piece of nothing. A small program gets along with a handful of table pages, for an address space of 256 terabytes.`,
        steps('Board 1: which area?|Board 2: which part?|Board 3: which table?|Board 4: which frame?'),
      ),
    ],
    [
      page(
        'Nothing is free',
        `More boards mean more stairs. To find a room, you now read four boards, one after the other.

We’ve saved space and paid with time. Next, we’ll try to get the time back.`,
        balance('Less memory', 'More steps', 0),
      ),
    ],
    [
      '',
      'One page is needed for the directory itself. What’s left can go to tables for the used areas.',
    ],
    [
      'A table is only built where there’s something to describe.',
      'The directory costs one page, and each used region costs one more.',
    ],
    'The program lives here.|Nobody uses it.|New objects live here.|Nothing to describe.|Nothing here, either.|Still nothing here.|The gap goes on.|The function calls live here.',
  ),
  lesson(
    [
      page(
        'A number is a path',
        `A phone number has an order: country, city, line. Each part leads to the next exchange. The number *is* the route.

With a page number, it’s the same. The front bits choose a line in the directory. The next bits choose a line in the table found there. Nothing needs to be searched.`,
        labels(
          'row',
          '01=The front bits: line 1 of the directory.|10=The back bits: line 2 of that table.|offset=The place on the page. It isn’t translated.',
        ),
      ),
      page(
        'Follow the path',
        `Take page 6. In binary, that’s 01 10.

Such a trip through the tables is called a [[page walk]]. Hardware does it, without any help from the kernel.`,
        story(
          'Split=01 10 means: directory line 1, table line 2.|Directory=Line 1 says: the table is in frame 30.|Table=In frame 30, line 2 says: frame 8.|Done=Page 6 is in frame 8. The offset stays the same.',
        ),
      ),
    ],
    [
      page(
        'How long is the trip?',
        `Each board is in memory, and each look costs about 80 ns. With four levels, there are four trips before the actual one.

That would be a disaster. Your computer would run five times slower, only because of the translation.`,
        dial(
          'Levels',
          [1, 5, 4],
          (n) =>
            'With {} level' +
            (n > 1 ? 's' : '') +
            ', a read takes ' +
            (n + 1) +
            ' trips to memory: **' +
            (n + 1) * 80 +
            ' ns** instead of 80.',
        ),
      ),
      page(
        'Neighbors share the way',
        `Page 6 and page 7 have the numbers 01 10 and 01 11. The front part is the same. So both lead to the same table, and only the last line differs.

Since programs often use neighboring pages, most of the walk is repeated again and again. If something’s always repeated, you can remember it. That thought saves the day.`,
        links('Page 6 (01 10)|Page 7 (01 11)|Page 8 (10 00)', 'Table 1|Table 2', '0>0|1>0|2>1'),
      ),
    ],
    [],
    [
      'Write 11 as a binary number with four digits. The first two digits belong to the directory.',
      'Two digits for the directory, two for the entry. Put them one behind the other and read the number.',
    ],
    [
      'The front digits choose the table, and the back digits choose the line in it.',
      'A page number is an address in two parts, written without a comma.',
    ],
  ),
  lesson(
    [
      page(
        'The notebook',
        `You could look up a friend’s number in the big directory each time. Or you write it in a small notebook. You need only twenty numbers most of the time anyway.

The processor has such a notebook: the [[TLB]]. It holds the latest translations, perhaps 64 of them, and answers within a nanosecond.`,
        shelf('TLB:2|Page table:9'),
      ),
      page(
        'Hit or miss',
        `Before the hardware climbs through the tables, it looks in the notebook. This one holds three pages, and it's empty at first. Press *Five further* to read one address after another.

After a miss, it writes down the answer, and the next access to the same page goes quickly. Neighboring addresses are on the same page most of the time. That's why a few lines are enough.`,
        sim(
          'translate',
          { address: 0x00, tlb: true },
          'Read on until at least four addresses have been found in the notebook, the small memory.',
          'hits>=4',
        ),
      ),
    ],
    [
      page(
        'Why so few entries are enough',
        `64 lines for millions of pages. How can that work?

It works because programs stay in one place for a while. If they jumped around at random, the notebook would be useless.`,
        dial(
          'Accesses per page',
          '1|10|*100|1000',
          (n) =>
            'If a program makes {} access' +
            (n > 1 ? 'es' : '') +
            ' per page before it moves on, **' +
            fmt(100 * (1 - 1 / n)) +
            '%** are hits.',
        ),
      ),
      page(
        'What if the process changes?',
        `The notebook says: *page 6 is in frame 8*. Then another process gets the core. Its page 6 is somewhere else entirely.

Emptying it is safe, but then every switch starts with a blank notebook. So today, there’s usually a small number next to each entry that says whose it is.`,
        python(
          `names = False  # try True
notebook = {("A", 5): "frame 9"}  # written while A was running
now = "B"

for who, page in notebook:
    # Without the name, B would take A's note for its own.
    if page == 5 and (who == now or not names):
        print("B uses", notebook[who, page], "- that's A's!")
        break
else:
    print("no note for B, so look it up")`,
          'Write a name on each note: set `names` to `True`.',
          'names = False ~> names = True',
          'look it up',
        ),
      ),
    ],
    [
      page(
        'Miss isn’t fault',
        `The two words are easily confused, even in job interviews.

Think of it like this: with a miss, you have to look it up. With a fault, the book is in the basement.`,
        tiles(
          'TLB miss=The translation isn’t in the notebook. **Hardware** looks it up. A few dozen nanoseconds.|Page fault=The table has no valid entry. The **kernel** has to help. Microseconds up to milliseconds.',
        ),
      ),
    ],
    [
      '',
      'In one case the notebook knows nothing, but the big table still does. No kernel is needed for that.',
    ],
    [
      'A miss in the notebook costs a few memory accesses. A missing page costs a trip to the disk.',
      'TLB miss and page fault are two different things. The first is everyday life.',
    ],
    'The answer is in the notebook.|The hardware has to look it up in the big table.|The kernel and the disk have to help.',
  ),
  lesson(
    [
      page(
        'How far does the notebook reach?',
        `Your notebook has 64 lines. If each line describes one house, you know 64 houses. If each line describes a whole street, you know a small town.

For the [[TLB]], a line describes one [[page]]. Lines times page size is what it can cover. This is called [[TLB reach]].`,
        formula('lines:64|×|page size:4 KiB|=|reach:256 KiB'),
      ),
      page(
        'When it isn’t enough',
        `A program works its way through a large table, again and again. How large may the table be before the notebook fails?

As long as everything’s within reach, all is well. A little more, and suddenly each access costs a walk through the tables.`,
        dial(
          'Data in KiB',
          '64|*256|1024|65536',
          (n) =>
            'For {} KiB of data, you need ' +
            (n / 4).toLocaleString('en-US') +
            ' lines. ' +
            (n <= 256 ? '**All of them fit.**' : 'Only 64 fit. **The rest has to be looked up.**'),
        ),
      ),
    ],
    [
      page(
        'Bigger pages',
        `The notebook can’t simply be made larger, because then it would be slower. So you make the pages larger. A [[huge page]] has 2 MiB, 512 times the usual size.

Databases and scientific programs gain up to a third in speed this way, without a single change in their code.`,
        compare(
          'Small pages=64 lines cover 256 KiB. For a database, that’s next to nothing.',
          'Huge pages=64 lines cover 128 MiB. Most accesses are hits.',
          waffle('Covered:1|Not covered:99'),
          waffle('Covered:100'),
        ),
      ),
      page(
        'Why not always?',
        `If large pages are so good, why don’t we use only those?

That’s how it is with all sizes in this course: no value is right for everyone.`,
        python(
          `page_kb = 2048  # try 4
needs_kb = 10

pages = (needs_kb + page_kb - 1) // page_kb  # rounded up
# You always get whole pages, even for a tiny file.
print(pages, "pages,", pages * page_kb - needs_kb, "KB wasted")`,
          'Use small pages: `4`.',
          'page_kb = 2048 ~> page_kb = 4',
          '2 KB wasted',
        ),
      ),
    ],
    [],
    [
      '',
      'Sixteen entries should cover 256 KiB. How large does each page have to be? Then write that as a power of two.',
    ],
    [
      'The same number of entries covers more if every page is larger.',
      'Reach is entries times page size, so you can choose the size you need.',
    ],
    '32 × 4 KiB.|32 × 2 MiB.|32 × 1 GiB.',
  ),
  lesson(
    [
      page(
        'The bus or the taxi',
        `Nine times out of ten, you catch the bus and pay 3 dollars. Once you miss it and take a taxi for 33. What does a trip cost you on average?

Not 3, though that’s what you usually pay. You add up: 27 plus 33 is 60, divided by ten makes 6 dollars. The one taxi costs more than all the buses together.`,
        bars('1|2|3|4|5|6|7|8|9|10', [3, 3, 3, 3, 3, 3, 3, 3, 3, 33], 'Dollars per trip'),
      ),
      page(
        'The formula behind it',
        `For memory, it’s the same. A hit costs 1 ns, and a miss costs 100. The [[hit rate]] decides how often each one occurs.

Look at the jump at the end. From 99 to 99.9 percent sounds like a small detail, and it cuts the average nearly in half.`,
        dial(
          'Hit rate',
          '50|90|*99|99.9',
          (n) => 'At {}% hits, the average is **' + fmt((n / 100) * 1 + (1 - n / 100) * 100) + ' ns**.',
        ),
      ),
    ],
    [
      page(
        'Think in misses',
        `From 98% to 99% sounds like an improvement of 1%. Turn it around: from 2 misses to 1. That’s *half* of all the misses.

Experts therefore talk about the *miss rate*. It tells you at once how much is still to be gained. This little trick helps with many numbers in life.`,
        versus('Hits: 98% → 99%; Looks tiny', 'Misses: 2% → 1%; Cut in half'),
      ),
      page(
        'What should you improve?',
        `A hit costs 1 ns, a miss costs 100, and 5% are misses. That’s 5.95 ns on average. You can improve one thing.

First find out where the time is spent. Here, almost all of it is spent on the few misses.`,
        choose('hits twice as fast|half as many misses', [
          'With {}, the average is **5.48 ns**. You hardly notice it.',
          'With {}, the average is **3.48 ns**. That’s worth it.',
        ]),
      ),
    ],
    [],
    [
      '',
      'Ten accesses at 18 ns on average make 180 ns in total. How many misses at 50 ns can you afford?',
    ],
    [
      'Weigh each case by how often it occurs. Rare but expensive cases count more than you’d think.',
      'A single additional miss per ten accesses moves the average by several nanoseconds.',
    ],
  ),
  lesson(
    [
      page(
        'The old phone number',
        `Your friend has a new number. You tell the phone company, and the directory is corrected. But in twenty notebooks, there’s still the old one. And at some point, it belongs to a stranger.

It’s the same with the [[TLB]]. Each core has its own. If the kernel changes the table, the notebooks don’t know about it.`,
        links('Core 0’s note|Core 1’s note', 'Old frame 5|New frame 9', '0>1|1>0'),
      ),
      page(
        'Why it’s dangerous',
        `Imagine that the kernel takes frame 5 away from a program and gives it to another one, which stores its passwords there.

It wouldn’t be a slow computer. It would be a security hole.`,
        python(
          `note = 5  # core 1 still remembers this frame, try None
frames = {5: "someone's password", 8: "my text"}

if note is not None:
    # The hardware has no reason to doubt its own note.
    print("reads:", frames[note])
else:
    print("asks the table, then reads:", frames[8])`,
          'Cross out the old note: use `note = None`.',
          'note = 5 ~> note = None',
          'asks the table',
        ),
      ),
    ],
    [
      page(
        'The shootdown',
        `So the kernel has to call all cores that might have an old note: *cross out page 6!* This has a rather warlike name, [[TLB shootdown]].

The waiting is the expensive part. With a hundred cores, a single change can hold up quite a few of them.`,
        lanes(
          'Core 0|Core 1|Core 2',
          '0 Remove entry|0>1 Cross it out!|1>2 You too!|2>0 Done|0 Frame is free',
        ),
        story(
          'Remove=Core 0 deletes the entry from the table. From now on, nobody can find it there.|Call=It interrupts the other cores and says which page it’s about.|Confirm=Each one crosses it out in its notebook and answers.|Reuse=Only after the last answer may the frame get a new owner.',
        ),
      ),
      page(
        'How to avoid it',
        `The best call is the one you don’t have to make. The kernel collects several changes and announces them together. And it calls only the cores on which this program has ever run.

For programmers, there’s a lesson in it: don’t constantly return memory just to ask for it again. Each return may shake up all the cores.`,
        balance('1 call for 100 pages', '100 calls', 3),
      ),
    ],
    [],
    [
      'Each core has its own notebook. If you change the big table, who tells the notebooks?',
      'First, nobody may find the old entry anymore. Then the others are told, and you wait for their answers before the frame gets a new owner.',
    ],
    [
      'A change in the table doesn’t reach the copies in the other cores by itself.',
      'A frame may be reused only when nobody can still have the old way to it.',
    ],
  ),
  lesson(
    [
      page(
        'Two students, one book',
        `Two students use the same book. As long as both are only reading, one copy is enough. When one of them wants to write in the margin, they photocopy *that one page* and write on the copy.

After a [[fork]], the kernel does exactly this. It’s called [[copy-on-write]]: copying takes place only when somebody writes.`,
        links('Parent|Child', 'Page 1|Page 2|Page 3', '0>0|0>1|0>2|1>0|1>1|1>2'),
      ),
      page(
        'The tripwire',
        `How does the kernel notice that someone’s about to write? With the stamp from the last unit.

It’s all in one unit now: page table, permissions, faults, frames. Each piece was simple. Together, they make something clever.`,
        walk(
          'Fork=Both tables lead to the same frames. All the pages are marked “read only”.|Read=Both can read as much as they like. Nothing happens.|Write=The child writes to page 2. The stamp says no: a page fault.|Copy=The kernel copies page 2 into a new frame and gives it to the child, with permission to write.|Go on=The write runs again and succeeds. The parent has noticed nothing.',
          (i) => links('Parent: page 2|Child: page 2', 'Frame 5|Frame 9', i < 3 ? '0>0|1>0' : '0>0|1>1'),
        ),
      ),
    ],
    [
      page(
        'How much does it save?',
        `A program uses 500 MB, that’s 128,000 pages. It forks, and the child immediately becomes another program.

That’s why a shell can start a command in a millisecond, no matter how large the shell itself is.`,
        python(
          `lazy = True  # try False
pages, changed = 128_000, 6

# exec throws the pages away a moment later.
print("copied:", changed if lazy else pages)`,
          'Copy everything right away: set `lazy` to `False`.',
          'lazy = True ~> lazy = False',
          'copied: 128000',
        ),
      ),
      page(
        'A snapshot for free',
        `Databases use this for backups. They fork, and the child has a frozen picture of the memory at that moment. In peace, it writes it to the disk.

Meanwhile, the parent goes on working. Each page it changes gets copied first, so the picture stays intact. If it changes a lot during the backup, the memory needed can nearly double. This has surprised many an administrator.`,
        lines('Needed:1 1.1 1.25 1.4 1.5 1.6 1', 'During the backup', 'Times the usual'),
      ),
    ],
    [
      page(
        'What you know now',
        `You’ve followed an address from the program to the chips, and you’ve seen how the way there is shortened, shared and protected.

Now comes the question of what happens when the memory is full.`,
        tiles(
          'Page table=Says **where** each page is, and what’s allowed.|TLB=Remembers the latest answers, so it’s **fast**.|Page fault=The moment when the **kernel** can step in.|Copy-on-write=Uses that moment to **put off work** that may never be needed.',
        ),
      ),
    ],
    [
      'As long as nobody changes anything, one copy is enough for both. So what’s the moment when that’s over?',
      'The six shared frames stay. Each page that the child writes to for the first time adds one more.',
    ],
    [
      'Reading can be shared forever. It’s the first write that makes a copy necessary.',
      'You pay for the pages that were changed, not for those that you have.',
    ],
  ),
]
