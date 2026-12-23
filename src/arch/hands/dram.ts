import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  657: [
    hands(
      'Fast and tiny, slow and huge',
      'There’s no memory that’s fast, large and cheap at the same time. So you combine a small fast one with a large slow one.',
      python(
        `hits = 95  # percent found in the small one, try 0
fast, slow = 2, 80  # nanoseconds

average = (hits * fast + (100 - hits) * (fast + slow)) / 100
if hits == 0:
    average = slow  # there's no small one to look into
print("average:", average, "ns")

cost = {"all fast": 16000 * 0.5, "both": 32 * 0.5 + 16000 * 0.004}
chart(cost, "Dollars for 16 GB")
# Almost as fast as the fast one, almost as cheap as the slow one.`,
        'Leave out the fast one: `hits = 0`.',
        'hits = 95 ~> hits = 0',
        'average: 80',
      ),
    ),
    hands(
      'Small enough and fast enough',
      'Two limits at once: the area on the chip, and the average wait.',
      lab('Find the mix that meets both limits.'),
    ),
  ],
  658: [
    hands(
      'Refill it before it’s empty',
      'Every bit is a tiny charge that leaks away. Before it’s gone, somebody has to read it and write it back.',
      python(
        `every = 60  # ms, try 90

charge, history, lost = 100, [], False
for ms in range(0, 200, 10):
    if ms and ms % every == 0:
        # Too low, and you can't tell a 1 from a 0 anymore.
        lost = lost or charge < 40
        charge = 100
    history.append(round(charge))
    charge *= 0.88

chart(history, "Charge, every 10 ms")
print("forgotten" if lost else "still there")`,
        'Come back later: every `90` ms.',
        'every = 60 ~> every = 90',
        'forgotten',
      ),
    ),
    hands(
      'Just before it’s too late',
      'The charge falls with every tick. You don’t want to refresh more often than you have to.',
      lab('Refresh as late as you can, while there are still four units left.'),
    ),
  ],
  659: [
    hands(
      'Pull out the whole drawer',
      'Memory can’t get at a single byte directly. It first pulls out a whole row, and then you can take from it what you want.',
      python(
        `reads = [17, 18, 19]  # try [17, 18, 42]
row_size = 8

is_open, pulled = None, 0
for address in reads:
    row, column = address // row_size, address % row_size
    if row != is_open:
        is_open = row
        pulled += 1  # this is what takes long
        print("pull out row", row)
    print("  take byte", column)

print("drawers pulled out:", pulled)`,
        'Read from another drawer, too: `[17, 18, 42]`.',
        'reads = [17, 18, 19] ~> reads = [17, 18, 42]',
        'drawers pulled out: 2',
      ),
    ),
    hands(
      'Where’s byte eleven?',
      'Each row holds four bytes, and counting starts at zero. Divide to find it.',
      lab('Open the row that contains byte 11.'),
    ),
  ],
  660: [
    hands(
      'Is it still open?',
      'If the right row is still open, it goes fast. If another one is open, that has to be closed first, and that takes the longest.',
      python(
        `rows = [5, 9, 5]  # try [5, 5, 5]
read, open_row, close = 14, 16, 14  # ns

is_open, time = None, 0
for row in rows:
    cost = read
    if is_open != row:
        cost += open_row
        if is_open is not None:
            cost += close  # put the old one away first
    is_open = row
    time += cost
    print("row", row, "takes", cost)

print("time:", time, "ns")`,
        'Ask for the same row three times: `[5, 5, 5]`.',
        'rows = [5, 9, 5] ~> rows = [5, 5, 5]',
        'time: 58',
      ),
    ),
    hands(
      'Three ticks',
      'One row is already open. Which of the three requests can make use of that?',
      lab('Get your answer in just three ticks.'),
    ),
  ],
  661: [
    hands(
      'Several drawers at once',
      'A memory chip has several banks. While one is still pulling out its drawer, another one can already start.',
      python(
        `banks = [0, 0, 0, 0]  # try [0, 1, 2, 3]
prepare, send = 30, 5  # ns

free, bus, rows = {}, 0, []
for bank in banks:
    ready = free.get(bank, 0) + prepare
    start = max(ready, bus)  # only one can send at a time
    bus = start + send
    free[bank] = bus
    rows.append(["."] * ((ready - prepare) // 5) + ["orange"] * 6
                + ["."] * ((start - ready) // 5) + ["green"])

grid([r + ["."] * (bus // 5 - len(r)) for r in rows],
     "Orange prepares, green sends")
print("done at", bus, "ns")`,
        'Put them in different banks: `[0, 1, 2, 3]`.',
        'banks = [0, 0, 0, 0] ~> banks = [0, 1, 2, 3]',
        'done at 50',
      ),
    ),
    hands(
      'Four slots for two reads',
      'Both reads need to prepare and to send. Preparing can overlap, but sending can’t.',
      lab('Be done with both by the fourth slot.'),
    ),
  ],
  662: [
    hands(
      'Eight bytes at a time',
      'The wires carry eight bytes with every beat, and there are two beats per tick. A cache line takes a few of them.',
      python(
        `size = 64  # bytes, try 4096
width = 8  # bytes in each beat
ghz = 2.4

beats = size // width
ticks = beats / 2  # one beat up, one beat down
print("beats:", beats, " ticks:", ticks)
print("sending takes", round(ticks / ghz, 1), "ns")

# This is where the number on the package comes from.
print("per second:", round(ghz * 2 * width, 1), "GB")`,
        'Move a whole page: `4096` bytes.',
        'size = 64 ~> size = 4096',
        'beats: 512',
      ),
    ),
    hands(
      'One line, no more',
      'A cache line has 64 bytes. Each beat brings eight of them.',
      lab('Send exactly one line, without a beat too many.'),
    ),
  ],
  663: [
    hands(
      'Keep the wires busy',
      'An answer takes 60 ns, but a new one could arrive every 10 ns. If you only ask for one at a time, the wires are mostly idle.',
      python(
        `at_once = 1  # requests on their way, try 6
answer, gap = 60, 10  # ns

busy = min(1, at_once * gap / answer)
print("wires busy:", round(busy * 100), "%")
print("per second:", round(busy * 64 / gap, 1), "GB")

chart({str(n): min(100, round(100 * n * gap / answer))
       for n in range(1, 9)}, "Busy, by requests on their way")
# After six, more of them only make the line longer.`,
        'Have `6` on their way.',
        'at_once = 1 ~> at_once = 6',
        'wires busy: 100 %',
      ),
    ),
    hands(
      'No break',
      'Find out how many lines have to be on their way, so that there’s always one arriving.',
      lab('Find the smallest number that keeps the wires busy all the time.'),
    ),
  ],
  664: [
    hands(
      'Close, open, read',
      'Row A is open, but you need row B. It takes three commands, and each has to wait for the one before.',
      python(
        `is_open = "A"  # try "B"
wanted = "B"

steps = []
if is_open != wanted:
    steps.append(("close row " + is_open, 14))
    steps.append(("open row " + wanted, 14))
steps.append(("read from " + wanted, 14))

time = 0
for name, ns in steps:
    # You can't open the next one before the last one is closed.
    print(time, name)
    time += ns
print("data after", time, "ns")`,
        'Let row `"B"` be open already.',
        'is_open = "A" ~> is_open = "B"',
        'data after 14',
      ),
    ),
    hands(
      'Better sorted',
      'Six requests for two rows. The controller may change the order, as long as everyone gets an answer.',
      js(
        `const sort = false // try true
let rows = ['A', 'B', 'A', 'B', 'A', 'B']
if (sort) rows = rows.sort() // first all the A's, then all the B's

let open = null
let time = 0
for (const row of rows) {
  if (open && open !== row) time += 14 // close the old one
  if (open !== row) time += 14 // open the new one
  time += 14 // and read
  open = row
}
console.log(rows.join(' '))
console.log('time:', time, 'ns')`,
        'Let the controller sort them: set `sort` to `true`.',
        'const sort = false ~> const sort = true',
        'time: 126',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
