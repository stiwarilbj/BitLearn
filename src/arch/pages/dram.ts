import { python } from '../../run/model.ts'
import { bars, heat } from '../../llm/model.ts'
import {
  chips,
  compare,
  dial,
  formula,
  labels,
  lesson,
  lines,
  page,
  runs,
  stack,
  steps,
  story,
  tiles,
  versus,
  walk,
  waves,
} from '../../read/model.ts'

export const dram = [
  lesson(
    [
      page(
        'Two ways to remember a bit',
        `You know the first one: two NOTs in a circle that keep each other going. It takes six transistors, and it’s very fast. That’s [[SRAM]].

The second one is simpler: a tiny bucket for charge, with a lid. Full means 1, empty means 0. It takes just one transistor. That’s [[DRAM]], and there are billions of these buckets in your computer.`,
        versus('SRAM: 6 transistors; Fast; Caches', 'DRAM: 1 transistor, 1 bucket; Slow; Main memory'),
      ),
      page(
        'Why not only the fast one?',
        `What if a computer’s 16 gigabytes were all made of SRAM?

A bit of the best, and a lot of what’s cheap. You’ll find this pattern everywhere in computers, down to the disk.`,
        python(
          `gb = 16  # try 1

# The fast kind needs six switches for each bit, not just one.
billions = gb * 8 * 6
print(gb, "GB:", billions, "billion switches")
print("a whole processor has about 30 billion")`,
          'Take a smaller one: `1` GB.',
          'gb = 16 ~> gb = 1',
          '48 billion switches',
        ),
      ),
    ],
    [
      page(
        'From a corner to the whole city',
        `Each level holds more than the one before, and is slower.

From the top to the bottom, it’s about a million times larger and a hundred thousand times slower. And still it feels to a program like *one* large, fast memory.`,
        labels(
          'stack',
          'Registers=About 1 kilobyte. Within the core. Immediately.|Caches=Up to about 50 megabytes. On the chip. A few nanoseconds.|Main memory=16 gigabytes. Next to the chip. About 100 nanoseconds.|SSD=1 terabyte. Somewhere in the case. About 100,000 nanoseconds.',
        ),
      ),
      page(
        'Moving closer together',
        `In recent years, chips have been stacked on top of each other, memory right on the processor or directly beside it. The distances shrink from centimeters to fractions of a millimeter.

Shorter wires need less energy and allow thousands of connections instead of a few hundred. You’ll find this mostly in chips for AI. There, it’s not the calculating that’s the bottleneck, it’s getting the numbers there.`,
        stack('Memory|Memory|Memory|Processor', 3),
      ),
    ],
    [],
    [
      'There are two common kinds of memory. One is fast and takes up space, the other is compact and needs care. Which of them would you use for a few megabytes, and which for many gigabytes?',
      'Each design has an area and an average waiting time. Which one stays below both limits?',
    ],
    [
      'Fast and large at the same time isn’t available. So you take a bit of each.',
      'A little of the fast kind catches most of the requests, and the large one holds the rest.',
    ],
    'A whole circle of them.|It has to be quick there.|That’s why it needs care.|It has to be large and cheap.|Otherwise it would forget everything.',
  ),
  lesson(
    [
      page(
        'A bucket with a hole',
        `The buckets in [[DRAM]] are so small that a full one holds only some tens of thousands of electrons. And they leak. After a fraction of a second, you could no longer tell whether it was full or empty.

So someone has to go around, look into each one and fill it up again. That’s called [[refresh]], and it happens to every bucket about 16 to 30 times per second.`,
        lines('Charge:10 8.5 7 5.5 10 8.5 7 5.5 10', 'Time', 'Charge'),
      ),
      page(
        'Reading empties it',
        `And there’s another catch. To see whether a bucket’s full, you have to tip it over.

So each time you read, you also write. Refreshing is nothing but reading without anyone caring about the answer.`,
        story(
          'Open=The lid opens, and the charge flows out onto the wire.|Measure=A sensitive amplifier notices: the voltage went up a bit, so it was full.|Refill=The amplifier pushes the wire all the way up. The bucket fills again.|Close=The lid closes. Everything’s as it was.',
        ),
      ),
    ],
    [
      page(
        'Closed for refreshing',
        `While a part of the memory is being refreshed, nobody can read from it.

It’s the price for having only one transistor. With SRAM, that isn’t necessary, but you’d need six times as many.`,
        python(
          `rows = 8192  # try 16384
each = 0.35  # microseconds to refresh one row
period = 64_000  # microseconds, by then everyone had a turn

print("busy:", round(100 * rows * each / period, 1), "% of the time")`,
          'Take twice the rows: `16384`.',
          'rows = 8192 ~> rows = 16384',
          'busy: 9.0 %',
        ),
      ),
      page(
        'Cold buckets leak less',
        `Warmth makes the charge leak faster. That’s why hot memory is refreshed twice as often. In reverse, cold memory keeps its contents for longer.

Researchers have used that for a trick. They cooled the memory of a running laptop with spray, pulled it out, and put it in another computer. Minutes later, the passwords could still be read. It’s known as a *cold boot attack*.`,
        bars(
          'Hot|Normal|Very cold',
          [0.03, 0.06, 60],
          'Seconds until the charge has to be renewed or is lost, roughly',
        ),
      ),
    ],
    [],
    [
      'A DRAM cell is like a tiny leaky bucket. Before it runs dry, somebody has to top it up. So the charge falls, jumps back to full, and falls again.',
      'The charge goes down with each tick. When’s the last moment at which there are still four units?',
    ],
    [
      'It leaks all the time. That’s why someone has to come by regularly.',
      'You have to be there before it’s too low. Afterward, nobody can tell what was in it.',
    ],
  ),
  lesson(
    [
      page(
        'Like in a library stack',
        `In a large library’s basement, you don’t get a single book. A whole shelf rolls out on rails, and then you take the book you want from it.

[[DRAM]] works like that. The cells are arranged in a grid. You can’t open just one of them. You open an entire row, about 8,000 bytes at once. That’s called [[activate]].`,
        heat(
          'Row 0|Row 1|Row 2|Row 3',
          '0|1|2|3',
          [
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [1, 1, 1, 1],
            [0, 0, 0, 0],
          ],
          'Row 2 is open',
        ),
      ),
      page(
        'Why always a whole row?',
        `You only wanted 64 bytes, and 8,000 are opened. What a waste, isn’t it?

And it’s a chance. As long as the row is open, the other bytes in it are quick to get.`,
        python(
          `needed = 64  # bytes, try 8192
row = 8192

# All the cells of a row hang on the same wire.
print("used:", round(100 * needed / row, 1), "% of the open row")`,
          'Use all of it: `needed = 8192`.',
          'needed = 64 ~> needed = 8192',
          '100.0 %',
        ),
      ),
    ],
    [
      page(
        'From an address to a cell',
        `How does a number turn into one of billions of cells?

The row and the column even use the same wires, one after the other. That saves pins on the chip, and the time it costs has to be paid anyway.`,
        walk(
          'Split=The address is split into bank, row and column.|Row=The row is sent first. It’s opened, and that takes about 15 ns.|Column=Then the column. From the open row, the right piece is picked.|Data=The bytes come out.',
        ),
      ),
      page(
        'Hammering on the wall',
        `The rows are so close together that they influence each other. If you open the same row hundreds of thousands of times in a short time, some charge leaks from the row *next door*. A bit flips there, although nobody has touched it.

The attack is called *Rowhammer*, and it’s been possible to take over whole computers with it. Newer memory counts how often a row is opened and refreshes the neighbors in time.`,
        heat(
          'Row 0|Row 1|Row 2|Row 3',
          '0|1|2|3',
          [
            [0, 0, 0, 0],
            [0, 0.5, 0, 0],
            [1, 1, 1, 1],
            [0, 0, 0.5, 0],
          ],
          'Row 2 is opened again and again. Its neighbors suffer.',
        ),
      ),
    ],
    [],
    [
      'The address is split into a row and a column. Which of them comes first when a bank has nothing open?',
      'A row has four bytes. Which one is byte 11 in? Divide, and don’t forget that rows start at 0.',
    ],
    [
      'First the whole row is opened, and only then is a piece of it chosen.',
      'The row is the quotient, and the column is the remainder.',
    ],
  ),
  lesson(
    [
      page(
        'The open page',
        `You’re looking something up in an encyclopedia. If the next word’s on the same page, you’ve got it in a second. If it’s in another volume, you have to put this one back first and get the other one.

In a memory bank, exactly one row is open at a time. It’s in the [[row buffer]]. Whatever’s in there is quick to get.`,
        bars('Same row|Nothing open|Another row', [15, 30, 45], 'Nanoseconds, roughly'),
      ),
      page(
        'Three cases',
        `It depends on what the last one left behind.

Closing a row is called [[precharge]]. The wires have to be brought back to a neutral state before the next row can be read.`,
        compare(
          'The best case=The row is open: **just read**.',
          'The worst case=Another row is open: **close, open, read**.',
          steps('Read'),
          steps('Close|Open|Read'),
        ),
      ),
    ],
    [
      page(
        'Leave it open, or close it?',
        `You’ve read something. Should the row stay open, in case someone wants more from it?

Memory controllers watch what’s going on, and switch between the two. They’re gambling, too, like nearly everything in a fast computer.`,
        tiles(
          'Leave it open=Good if the next request is for the **same row**, as with one program that reads a lot in order.|Close it right away=Good if the next one is probably for **another row**, as with many programs at once.',
        ),
      ),
      page(
        'Changing the order',
        `Three requests are waiting: row 5, row 8, row 5. In this order, the bank would have to open row 5, then row 8, then row 5 again.

A clever controller takes both for row 5 first. That’s faster for everyone. But it mustn’t let the one for row 8 wait forever. So there’s a limit: whoever’s waited too long goes first, no matter what.`,
        compare(
          'In the order they came=5, 8, 5: **three** times a row is opened.',
          'Sorted=5, 5, 8: only **twice**.',
          chips('Row 5|Row 8|Row 5', [0, 1, 2]),
          chips('Row 5|Row 5|Row 8', [0, 2]),
        ),
      ),
    ],
    [],
    [
      'DRAM opens a whole row at a time. As long as you stay in that row, reading is quick. So first ask: what’s open right now?',
      'Row 5 is already open, and it stays that way until another one is needed. Which request needs neither closing nor opening?',
    ],
    [
      'The same request can be quick or slow, depending on who was here before you.',
      'If the right row is open, two of the three steps fall away.',
    ],
    'The page is already open.|First close one, then open the other.|Nothing has to be closed.',
  ),
  lesson(
    [
      page(
        'Several checkouts',
        `A supermarket has one door but eight checkouts. At each of them, someone takes their time to pack. Still, somebody comes out of the door all the time.

A memory chip has 16 or 32 [[banks|bank]] like that. Each can open a row of its own. Only the wires to the outside are shared.`,
        runs('Bank 1:open open read - -|Bank 2:- open open read -|Bank 3:- - open open read', [], true),
      ),
      page(
        'Who goes where?',
        `The addresses are dealt out like cards: the first line to bank 0, the next to bank 1, and so on.

You don’t have to do anything for this. The memory controller deals out the addresses on its own.`,
        python(
          `deal = True  # like cards, one for each bank, try False

counts = [0, 0, 0, 0]
for line in range(8):  # eight lines of a list, read in a row
    bank = line % 4 if deal else line // 1000
    counts[bank] += 1

for bank, n in enumerate(counts):
    # One bank with all the work means three that stand idle.
    print("bank", bank, "has", n, "reads")`,
          'Fill one bank after the other: set `deal` to `False`.',
          'deal = True ~> deal = False',
          'bank 0 has 8',
        ),
      ),
    ],
    [
      page(
        'How much does it bring?',
        `Opening a row takes 3 slots, and each transfer takes 1.

With four banks here, the data wire is busy all the time. More wouldn’t help, because then the wire is the bottleneck.`,
        dial(
          'Banks',
          '1|2|*4|8',
          (n) =>
            'With {} bank' +
            (n > 1 ? 's' : '') +
            ', there’s a transfer in **' +
            Math.min(4, n) +
            ' of 4** slots.',
          (n) =>
            runs(
              Array.from(
                { length: Math.min(4, n) },
                (_, i) =>
                  'Bank ' +
                  (i + 1) +
                  ':' +
                  Array.from({ length: 8 }, (_, t) =>
                    t < i ? '-' : (t - i) % 4 === 3 ? 'R' : 'o',
                  ).join(' '),
              ).join('|'),
              [],
              true,
            ),
        ),
      ),
      page(
        'When luck runs out',
        `Two programs share the memory. One reads row 5 of bank 2, and the other reads row 9 of the *same* bank. They keep closing each other’s rows.

It’s called a bank conflict. With 32 banks, it doesn’t happen all the time, but it does happen. That’s one reason why the time for a read varies so much. The same instruction can take 60 nanoseconds, or 200.`,
        runs('Bank 2:close open read close open read', [], true),
      ),
    ],
    [],
    [
      'Memory is divided into banks. While one bank opens a row, another can do the same. In which case does something have to be done twice, one after the other?',
      'Both reads should be done by the fourth slot. That works only if the second one doesn’t have to wait for the first row to be closed.',
    ],
    [
      'If the work is spread over two banks, the waiting overlaps.',
      'Only the wire for the data is shared. Everything before it can happen at the same time.',
    ],
    'The row is already open for both.|Each opens its own at the same time.|The second has to wait for the first.',
  ),
  lesson(
    [
      page(
        'The width of the pipe',
        `How much water comes out of a pipe? It depends on how thick it is and how fast the water flows.

For memory, it’s the same. *How many bytes at once*, times *how many times per second*. The result is called [[bandwidth]]. A normal connection is 8 bytes wide, no wider than a single number.`,
        formula('8:bytes|×|6.4:billion beats per second|=|51:gigabytes per second'),
      ),
      page(
        'Two beats per tick',
        `Memory is often called *DDR*, for *double data rate*. It transfers something at the rising edge of the clock and at the falling edge, too.

So if it says *6400* on the package, that’s the number of transfers. The clock itself runs at only half of it, 3,200 megahertz.`,
        compare(
          'Once per tick=Something is moved only when the clock rises.',
          'Twice per tick=Something is moved at **every** change.',
          waves('Clock:01010101|Data:01100110'),
          waves('Clock:01010101|Data:01011010'),
        ),
      ),
    ],
    [
      page(
        'One address, eight pieces',
        `The way there is long. It’d be silly to ask for each piece separately.

That’s a [[burst]], and it’s exactly as long as a cache line. That’s no accident. The two were made for each other.`,
        walk(
          'Ask=The address is sent once.|Wait=The row is opened and the column picked. About 30 ns.|1st=The first 8 bytes arrive.|Then=The other 7 pieces follow, one per beat. That’s 1 ns in total.',
        ),
      ),
      page(
        'Wide, or fast?',
        `There are two ways to get more. You can make the pipe thicker, or make the water flow faster.

Graphics cards and AI chips do it with width. Their memory sits right next to the chip, with 1,024 wires for each stack instead of 64. That gives them ten to fifty times the bandwidth of a laptop. The time until the *first* byte arrives is no better, though.`,
        bars('Laptop|Graphics card|AI chip', [100, 1000, 5000], 'Gigabytes per second, roughly'),
      ),
    ],
    [],
    [
      'Eight bytes per beat, two beats per clock. How many beats are there in four clocks?',
      'A line has 64 bytes, and each beat brings 8. How many does it take?',
    ],
    [
      'Width times beats, that’s all it is.',
      'A line comes in one go, without a new address for each piece.',
    ],
  ),
  lesson(
    [
      page(
        'The bucket chain',
        `A house is on fire, and the river is a minute’s walk away. If one person runs back and forth, there’s one bucket every two minutes. If a hundred people stand in a line, there’s one every second.

The way hasn’t gotten any shorter. There are just many buckets on it at the same time. This is how you keep a distant memory busy.`,
        runs(
          'Request 1:way way way data - -|Request 2:- way way way data -|Request 3:- - way way way data',
          [],
          true,
        ),
      ),
      page(
        'How many at once?',
        `Memory could deliver a line every 2 nanoseconds. A single request takes 80.

It’s a law from queueing theory, named after John Little: *on the way = arrivals × time on the way*. It applies to supermarkets, too.`,
        dial(
          'Under way at once',
          '1|5|10|*20|40',
          (n) =>
            'With {}, one arrives every ' +
            80 / n +
            ' ns. The memory is **' +
            Math.round((100 * n) / 40) +
            '%** busy.',
        ),
      ),
    ],
    [
      page(
        'A linked list can’t do it',
        `What if each request depends on the answer to the last one?

So a list in an array can be ten times faster than a linked list with the same contents, once it doesn’t fit in the cache any more.`,
        python(
          `kind = "list"  # try "array"
answer, items = 60, 6

# In a list, each answer tells you what to ask next.
rounds = items if kind == "list" else 1
print("about", rounds * answer, "ns for all of them")`,
          'Use an array: set `kind` to `"array"`.',
          'kind = "list" ~> kind = "array"',
          'about 60 ns',
        ),
      ),
      page(
        'Where are they noted?',
        `Someone has to remember what has been asked for and who’s waiting for it. For that, each core has a small list, with room for perhaps 16 lines.

When it’s full, even the best core can’t ask for any more. That’s why one core alone usually can’t use the full bandwidth of a server. You need several of them, even if there’s hardly anything to calculate.`,
        bars('1 core|4 cores|16 cores', [15, 55, 180], 'Gigabytes per second, as an example'),
      ),
    ],
    [],
    ['', '256 bytes have to be on their way at all times. One line has 64. How many is that?'],
    [
      'The longer the way, the more has to be on it at the same time.',
      'Distance times delivery rate: that’s how much has to be in the pipe.',
    ],
  ),
  lesson(
    [
      page(
        'The slowest case, step by step',
        `Now let’s go through the most expensive case once from start to finish: the wrong row is open.

Each of the first three steps takes about 15 nanoseconds. Together, that’s about 200 cycles for a processor.`,
        walk(
          'Close=PRECHARGE. Row A is put away, and the wires are made neutral.|Open=ACTIVATE. Row B flows into the buffer.|Pick=READ. The column is chosen.|Deliver=The data comes in eight pieces.',
        ),
      ),
      page(
        'Why does it take so long?',
        `15 nanoseconds for opening a row, and it’s been like that for 25 years. Why hasn’t it gotten better?

Bandwidth can be bought. You just build more wires. [[Latency|latency]] can’t. That’s one of the most important facts about computers.`,
        python(
          `from_ = "main memory"  # try "cache"
length = {"main memory": 512, "cache": 1}  # cells on the wire

# A tiny charge has to move a long wire, and that takes a while.
print(from_ + ":", 14 if length[from_] > 1 else 1, "ns")`,
          'Read from the small fast memory: `"cache"`.',
          'from_ = "main memory" ~> from_ = "cache"',
          '1 ns',
        ),
      ),
    ],
    [
      page(
        'Who puts it all together?',
        `Between the caches and the memory sits the *memory controller*. It’s part of the processor nowadays.

You could compare it to an air traffic controller. Everyone wants to land, there are only a few runways, and nobody may collide.`,
        labels(
          'row',
          'Queue=Requests from all the cores wait here.|Sort=Which ones fit together? Same row first.|Rules=Dozens of minimum waiting times have to be met.|Refresh=In between, the buckets have to be filled up.|Send=The commands go to the memory chips.',
        ),
      ),
      page(
        'A long way for one number',
        `Let’s add it all up. A program reads one number that isn’t in any cache. First, L1, L2 and L3 are asked in vain. Then the request goes to the controller, waits, and perhaps has to change the row. And then it all goes back.

The result: about 100 nanoseconds. In that time, a fast core could have carried out over a thousand instructions. All for *one* number.`,
        runs('One read:L1 L2 L3 wait close open read back'),
      ),
    ],
    [
      page(
        'Slow, but clever',
        `Main memory hasn’t gotten much faster. But it can do more at once.

There’s one more piece missing. The addresses that your program uses aren’t the real ones at all.`,
        tiles(
          'SRAM=Fast, large cells. For **caches**.|DRAM=Tiny buckets that **leak**.|Row buffer=The **open** page. Whatever’s on it is quick.|Banks=Several rows open **at the same time**.',
        ),
      ),
    ],
    [
      'One row at a time, that’s the rule. So what has to happen before B can be opened?',
      'It’s the same as with the encyclopedia: put it back, get the other one, find the line, read.',
    ],
    [
      'Before something new can be opened, the old one has to be put away.',
      'Every step needs the one before. That’s why this case is the slowest.',
    ],
  ),
]
