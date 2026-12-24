import { hands, lab, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  977: [
    hands(
      'You always get the whole page',
      'A database never reads a single row. It reads a page with many rows on it. If you need the neighbors as well, they’re already there.',
      python(
        `wanted = [1, 2, 3, 4]  # try [1, 30, 60, 90]
per_page = 25  # rows

loaded = []
for row in wanted:
    page = (row - 1) // per_page
    if page in loaded:
        print("row", row, "- already here")
    else:
        loaded.append(page)  # all 25 rows come along
        print("row", row, "- read page", page)

print("pages read:", len(loaded))
board = [["green" if n in loaded else "gray" for n in range(4)]]
grid(board, "Green pages were read")`,
        'Read rows that are far apart: `[1, 30, 60, 90]`.',
        'wanted = [1, 2, 3, 4] ~> wanted = [1, 30, 60, 90]',
        'pages read: 4',
      ),
    ),
    hands(
      'Six requests, three reads',
      'Two requests in a row for the same page only cost one read. That even works with a single frame.',
      lab('Read AABBAA with one frame and no writes, and load only three pages.'),
    ),
  ],
  978: [
    hands(
      'The second time is faster',
      'Same query, same result. The first time, the pages come from the disk. After that, they’re in memory, until somebody restarts the server.',
      python(
        `restart = True  # between the two runs, try False
pages = ["menu", "prices", "photos"]
memory = []

def query():
    ms = 0
    for page in pages:
        if page not in memory:
            ms += 10  # from the disk
            memory.append(page)
        ms += 0.1  # from memory
    return round(ms, 1)

print("first time:", query(), "ms")
if restart:
    memory.clear()  # everything in memory is gone
print("second time:", query(), "ms")`,
        'Leave the server on: `restart = False`.',
        'restart = True ~> restart = False',
        'second time: 0.3 ms',
      ),
    ),
    hands(
      'Room for both',
      'With two frames, A and B can both stay. Then every page is only read once.',
      lab('Read AABBAA with two frames and no writes, and get four hits.'),
    ),
  ],
  979: [
    hands(
      'One slot too few',
      'A loop needs the same pages again and again. As long as they all fit, it’s wonderful. If only one slot is missing, nothing works at all.',
      python(
        `loop = "ABC"  # try "ABCDE"

def hits(slots):
    memory, count = [], 0
    for page in loop * 6:
        if page in memory:
            count += 1
            memory.remove(page)
        memory.append(page)  # used last, so it's at the end
        if len(memory) > slots:
            memory.pop(0)  # not used for the longest time
    return count

result = {str(n): hits(n) for n in range(1, 7)}
chart(result, "Hits for each number of slots")
print("slots needed:", min(n for n in result if result[n]))`,
        'Let the loop use more pages: `"ABCDE"`.',
        'loop = "ABC" ~> loop = "ABCDE"',
        'slots needed: 5',
      ),
    ),
    hands(
      'Always just thrown out',
      'LRU throws out what hasn’t been used for the longest time. In this loop, that’s always the page you need next.',
      lab('Read ABCABC with two frames, LRU and no writes, and get no hits at all.'),
    ),
  ],
  980: [
    hands(
      'Who has to go?',
      'The memory is full, and a new page comes in. Should the oldest one go, or the one that nobody has used for the longest time?',
      python(
        `policy = "oldest"  # try "longest unused"
slots = 2
memory, hits = [], 0

for page in "ABACAB":
    hit = page in memory
    hits += hit
    if hit and policy == "longest unused":
        memory.remove(page)  # goes to the end again
        memory.append(page)
    if not hit:
        if len(memory) == slots:
            memory.pop(0)  # the first one has to go
        memory.append(page)
    print(page, "hit " if hit else "read", memory)

print("hits:", hits)`,
        'Throw out the one that’s `"longest unused"`.',
        'policy = "oldest" ~> policy = "longest unused"',
        'hits: 2',
      ),
    ),
    hands(
      'The oldest goes first',
      'FIFO only looks at when a page came in. It doesn’t care that A was needed just now.',
      lab('Read ABACAB with two frames, FIFO and no writes. Only one hit is left.'),
    ),
  ],
  981: [
    hands(
      'Write once instead of four times',
      'Four teas are sold, one after the other. The page can stay in memory and only be saved once. Until then, it’s called “dirty”.',
      python(
        `right_away = True  # save every change at once? try False
disk = 5  # teas in stock
memory = disk
writes = 0

for sale in range(4):
    memory -= 1
    if right_away:
        disk = memory
        writes += 1

print("memory:", memory, "- disk:", disk)
if disk != memory:
    # The page is dirty, so it can't just be thrown out.
    print("save it before the page has to go")
    disk = memory
    writes += 1

print("writes:", writes)`,
        'Save it later: `right_away = False`.',
        'right_away = True ~> right_away = False',
        'writes: 1',
      ),
    ),
    hands(
      'Save before throwing out',
      'A has been changed and has to make room for B. So it gets written back first.',
      lab('Read AABBAA with one frame and write to A. That takes four disk operations.'),
    ),
  ],
  982: [
    hands(
      'The export pushes everyone out',
      'The checkout needs the prices all the time. Then someone starts an export that reads every page once, and the prices are gone from memory each time.',
      python(
        `own_corner = False  # for the export, try True
memory, slots = [], 3
found = 0

def read(page, keep):
    global found
    if page in memory:
        found += 1
        memory.remove(page)
    if keep:
        memory.append(page)
        if len(memory) > slots:
            memory.pop(0)

for n in range(20):
    read("prices", True)  # the checkout
    for k in range(4):  # the export reads each page only once
        read("export " + str(4 * n + k), not own_corner)

print("in memory now:", ", ".join(memory))
print("prices found in memory:", found, "of 20")`,
        'Give the export its own corner: `own_corner = True`.',
        'own_corner = False ~> own_corner = True',
        'found in memory: 19',
      ),
    ),
    hands(
      'A survives the rush',
      'A gets used again just in time, so LRU keeps it while D and E pass through.',
      lab('Read ABCADE with three frames and LRU, write to A, and never have to write it back.'),
    ),
  ],
  983: [
    hands(
      'Who gets the last slot?',
      'The shop goes through five pages and the report through three. You have eight slots. Split them up in a way that works for both.',
      python(
        `for_shop = 4  # of 8 slots, try 5
for_report = 8 - for_shop

def hits(pages, slots):
    memory, count = [], 0
    for page in list(range(pages)) * 10:  # ten rounds
        if page in memory:
            count += 1
            memory.remove(page)
        memory.append(page)
        if len(memory) > slots:
            memory.pop(0)
    return count

result = {"shop": hits(5, for_shop), "report": hits(3, for_report)}
chart(result, "Hits")
print("hits:", sum(result.values()), "of 80")`,
        'Give the shop `5` slots.',
        'for_shop = 4 ~> for_shop = 5',
        'hits: 72',
      ),
    ),
    hands(
      'More doesn’t help anymore',
      'The first read of each page can’t be avoided. With three frames, everything after that is a hit.',
      lab('Read ABCABC with three frames and no writes, and get three hits.'),
    ),
  ],
  984: [
    hands(
      'Four trips to the disk',
      'The checkout changes page A all the time. If A gets thrown out, it has to be saved first. A good rule keeps A around.',
      python(
        `policy = "oldest"  # try "longest unused"
memory, dirty, trips = [], [], 0

for page in "ABACAB":
    if page in memory:
        if policy == "longest unused":
            memory.remove(page)
            memory.append(page)
    else:
        if len(memory) == 2:
            old = memory.pop(0)
            if old in dirty:
                dirty.remove(old)
                trips += 1
                print("save", old)
        memory.append(page)
        trips += 1
        print("read", page)
    if page == "A" and "A" not in dirty:
        dirty.append("A")  # the checkout changes it
print("trips to the disk:", trips)`,
        'Throw out the one that’s `"longest unused"`.',
        'policy = "oldest" ~> policy = "longest unused"',
        'trips to the disk: 4',
      ),
    ),
    hands(
      'Within the budget',
      'Two frames and a page that changes all the time. The right rule makes it work.',
      lab('Read ABACAB with two frames, write to A, and need at most four disk operations.'),
    ),
  ],
} as Record<number, [Page, Page]>
