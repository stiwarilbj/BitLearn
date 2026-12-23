import { hands, lab, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  649: [
    hands(
      'Who has to go?',
      'The row is full, and a new block wants in. A good rule is to throw out the one that hasn’t been used for the longest time.',
      python(
        `used = ["C", "A", "D", "B", "A"]  # in this order, add "C"

line = []
for block in used:
    if block in line:
        line.remove(block)
    line.append(block)  # the newest is at the end

print("from oldest to newest:", line)
# Used recently usually means needed again soon.
print("goes:", line[0])`,
        'Use `C` once more at the end.',
        'used = ["C", "A", "D", "B", "A"] ~> used = ["C", "A", "D", "B", "A", "C"]',
        'goes: D',
      ),
    ),
    hands(
      'The first one who’s pushed out',
      'At the beginning, there’s still room. Go on until somebody has to leave.',
      lab('Find the first access that pushes somebody out.'),
    ),
  ],
  650: [
    hands(
      'Three reasons for a miss',
      'It’s the first time. The cache is too small. Or two blocks share a place. Each reason needs a different cure.',
      python(
        `places = 2  # try 4
reads = [0, 1, 2, 3, 0, 1, 2, 3]

seen, cache = set(), []
first, small = 0, 0
for block in reads:
    if block in cache:
        cache.remove(block)
    elif block not in seen:
        first += 1  # nobody can prevent this one
    else:
        small += 1  # it was here before, but had to leave
    seen.add(block)
    cache = (cache + [block])[-places:]

print("the first time:", first)
print("cache too small:", small)`,
        'Make the cache large enough: `4` places.',
        'places = 2 ~> places = 4',
        'too small: 0',
      ),
    ),
    hands(
      'How much still fits?',
      'You read through a few blocks and go back to the first one. Is it still there?',
      lab('Take as many blocks as possible, so that block 0 is still a hit in the end.'),
    ),
  ],
  651: [
    hands(
      'Now or later?',
      'You change the same line 20 times. You can write it to memory each time, or only once when it leaves the cache.',
      python(
        `rule = "through"  # try "back"
changes = 20

cache, memory, trips, changed = 0, 0, 0, False
for n in range(1, changes + 1):
    cache = n
    if rule == "through":
        memory, trips = cache, trips + 1
    else:
        changed = True  # remember that memory is out of date
print("before it leaves: cache", cache, "memory", memory)
if changed:
    memory, trips = cache, trips + 1

print("afterward: memory", memory)
print("trips to memory:", trips)`,
        'Write it back later: `"back"`.',
        'rule = "through" ~> rule = "back"',
        'trips to memory: 1',
      ),
    ),
    hands(
      'Just one trip',
      'Five changes and then the line has to leave. Compare how many writes get to memory.',
      lab('Get along with a single write.'),
    ),
  ],
  652: [
    hands(
      'Write something that isn’t there',
      'You want to change a number that’s not in the cache. Do you fetch its block first, or send the number straight to memory?',
      python(
        `fetch_first = True  # try False
memory = {n: 0 for n in range(8)}
cache = {}

address = 5
if fetch_first:
    # The neighbors come along, because we only know one byte.
    for n in range(4, 8):
        cache[n] = memory[n]
    cache[address] = 99
else:
    memory[address] = 99

print("cache:", cache or "empty")
print("the next read:", "hit" if address in cache else "miss")`,
        'Go straight to memory: set `fetch_first` to `False`.',
        'fetch_first = True ~> fetch_first = False',
        'the next read: miss',
      ),
    ),
    hands(
      'A read comes right after',
      'Somebody writes to an address, and then reads the same one right away.',
      lab('Choose the rule that makes the read a hit.'),
    ),
  ],
  653: [
    hands(
      'A small one, a large one, a huge one',
      'First you look in the small, fast cache, then in the larger one, and only then in memory. Few requests make it all the way down.',
      python(
        `reads = 100
hits1 = 90  # out of 100
hits2 = 40  # out of 100 that get there, try 80

to2 = reads * (100 - hits1) / 100
to_memory = to2 * (100 - hits2) / 100
chart({"first": reads, "second": to2, "memory": to_memory},
      "Reads that get this far")

time = reads * 1 + to2 * 12 + to_memory * 200
print("memory:", round(to_memory))
# Memory gets the fewest reads and still costs the most time.
print("time for all:", round(time), "ticks")`,
        'Double the hits in the second one: `80` of 100.',
        'hits2 = 40 ~> hits2 = 80',
        'memory: 2',
      ),
    ),
    hands(
      'Three out of ten',
      'Ten requests get to the second cache. Some of them don’t find anything there either.',
      lab('Let 30% of them go on to memory.'),
    ),
  ],
  654: [
    hands(
      'Along the rows or down the columns?',
      'In memory, a table lies row by row. If you read along the rows, the neighbors are already there. Going down, you jump each time.',
      python(
        `order = "columns"  # try "rows"
size, block = 8, 8  # a table of 8 x 8, 8 numbers in a block

trips, here = 0, None
board = [["green"] * size for _ in range(size)]
for a in range(size):
    for b in range(size):
        row, column = (a, b) if order == "rows" else (b, a)
        # The same 64 numbers, only in a different order
        if (row * size + column) // block != here:
            here = (row * size + column) // block
            trips += 1
            board[row][column] = "orange"

grid(board, "Orange is a trip to memory")
print("trips:", trips)`,
        'Read along the rows: `order = "rows"`.',
        'order = "columns" ~> order = "rows"',
        'trips: 8',
      ),
    ),
    hands(
      'Small steps or large ones?',
      'Eight reads, with a different step each time. The block always brings the same number of neighbors.',
      lab('Choose the step with the most hits.'),
    ),
  ],
  655: [
    hands(
      'Work on small tiles',
      'If the table is too large for the cache, you cut it into tiles. You finish one tile before you go on to the next.',
      python(
        `tile = 16  # try 4
size, room = 16, 4  # rows, and rows that fit into the cache
passes = 2  # each number is needed twice

trips = 0
for top in range(0, size, tile):
    cache = []
    for _ in range(passes):
        for row in range(top, top + tile):
            for part in range(size // 8):
                if (row, part) not in cache:
                    trips += 1  # one block of 8 numbers
                cache = (cache + [(row, part)])[-room * 2:]

# The same work, but everything is used before it leaves.
print("trips:", trips)`,
        'Use tiles of `4`.',
        'tile = 16 ~> tile = 4',
        'trips: 32',
      ),
    ),
    hands(
      'As large as possible',
      'Three tiles have to fit into the cache together. Larger ones mean fewer edges.',
      lab('Find the largest tile that fits three times.'),
    ),
  ],
  656: [
    hands(
      'Order before you run out',
      'If you know what you’ll need soon, you can order it early. Then it’s there when you get to it.',
      python(
        `ahead = 1  # steps, try 3
each = 4  # ticks of work for each step
delivery = 12  # ticks until it's here

early = ahead * each  # ordered so many ticks before
wait = max(0, delivery - early)

row = (["green"] * each + ["orange"] * wait) * 3
grid([row], "Three steps: green is work, orange is waiting")
print("ordered", early, "ticks early, it takes", delivery)
# Too early is no good either: it might get pushed out again.
print("waited:", wait, "at each step")`,
        'Order `3` steps ahead.',
        'ahead = 1 ~> ahead = 3',
        'waited: 0',
      ),
    ),
    hands(
      'Early enough',
      'The delivery takes 18 ticks. You choose how many lines ahead you order.',
      lab('Find the smallest head start that leaves no waiting.'),
    ),
  ],
} as Record<number, [Page, Page]>
