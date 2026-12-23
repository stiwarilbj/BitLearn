import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  465: [
    hands(
      'One row for every page',
      'A flat table has a row for every possible page, used or not. Each extra bit in the address doubles it.',
      python(
        `bits = 16  # try 20
page_bits = 8  # pages of 256 bytes

rows = {}
for b in range(10, bits + 1, 2):
    # The rest of the address picks the page.
    rows[b] = 2 ** (b - page_bits)

chart(rows, "Rows for each address length")
print("rows:", rows[bits])`,
        'Use addresses with `20` bits.',
        'bits = 16 ~> bits = 20',
        'rows: 4096',
      ),
    ),
    hands(
      'A table for 4 KB',
      'Each row takes four bytes. With every bit, the table gets twice as big.',
      lab('Find the largest table that fits into 4 KB.'),
    ),
  ],
  466: [
    hands(
      'Only build what’s used',
      'A list of contents comes first. It points to small tables, and those are only built where somebody really lives.',
      python(
        `used_pages = [3, 5, 90]  # try 6 instead of 90
per_table = 16  # rows in each table

tables = {}
for page in used_pages:
    # The first visitor to a region makes us build its table.
    tables.setdefault(page // per_table, []).append(page)

grid([["green" if t in tables else "." for t in range(16)]],
     "Regions that have a table")
rows = per_table * (1 + len(tables))  # plus the list of contents
print("rows:", rows)
print("flat, it would be:", per_table * per_table)`,
        'Move `90` next to the others: use `6`.',
        '[3, 5, 90] ~> [3, 5, 6]',
        'rows: 32',
      ),
    ),
    hands(
      'Four pages for all the tables',
      'The list of contents takes one page, and each region in use takes another.',
      lab('Use as many regions as four pages of tables allow.'),
    ),
  ],
  467: [
    hands(
      'First the shelf, then the book',
      'The first bits choose the table, and the last ones choose the row in it. Two short looks instead of one huge table.',
      python(
        `page = 11  # try 6, from 0 to 15
bits = "".join(str(page >> n & 1) for n in (3, 2, 1, 0))

first, second = bits[:2], bits[2:]
table, row = int(first, 2), int(second, 2)

grid([["blue" if (t, r) == (table, row) else "."
       for r in range(4)] for t in range(4)], "4 tables, 4 rows each")
# The same bits, just cut in the middle
print(page, "is", first, second)
print("table", str(table) + ", row", row)`,
        'Look for page `6`.',
        'page = 11 ~> page = 6',
        'table 1, row 2',
      ),
    ),
    hands(
      'Find the way there',
      'Choose a page, and watch which way it takes through the two levels.',
      lab('Go through table 3 to row 1.'),
    ),
  ],
  468: [
    hands(
      'Read in a friendlier order',
      'The notebook has room for only four pages. Reading one number after another stays on a page for a long time. Jumping from page to page always needs a new entry.',
      python(
        `jump = 1000  # try 10
page_size = 1000
notebook = []  # the 4 latest pages

hits = 0
address = 0
for i in range(200):
    page = address // page_size
    if page in notebook:
        hits += 1
        notebook.remove(page)
    notebook.append(page)
    notebook = notebook[-4:]
    address = (address + jump) % 50000

print("hits:", hits, "of 200")
if hits >= 180:
    print("The notebook does its job.")`,
        'A jump of `10` stays on the same page for 100 steps.',
        'jump = 1000  ~> jump = 10',
        'The notebook does its job.',
      ),
    ),
    hands(
      'Three ways to an address',
      'If the note is there, it goes fast. If not, the way through the table is longer, and sometimes the page isn’t even in memory.',
      lab('Choose the read that walks through both tables, but finds its page.'),
    ),
  ],
  469: [
    hands(
      'How far do 32 notes reach?',
      'The notebook has room for only a few entries. If each one covers a larger page, the same notebook covers a lot more memory.',
      python(
        `page_kb = 4  # try 2048
notes = 32
program_mb = 50

covers = notes * page_kb / 1024
# Whatever isn't covered needs the long way.
print("the notebook covers", round(covers, 2), "MB")
print("your program uses", program_mb, "MB")
share = min(1, covers / program_mb)
print("part of it covered:", round(share * 100), "%")`,
        'Use pages of `2048` KB.',
        'page_kb = 4 ~> page_kb = 2048',
        'covers 64.0 MB',
      ),
    ),
    hands(
      'Make the pages larger',
      'Sixteen notes have to cover 256 KB. Each step doubles the size of a page.',
      lab('Find the smallest page size that covers everything.'),
    ),
  ],
  470: [
    hands(
      'Nine quick ones and one slow one',
      'Most looks take 10 nanoseconds, and a few take 50. The average is closer to the quick ones, but every miss pulls it up.',
      python(
        `hits = 90  # percent, try 99
quick, slow = 10, 50  # nanoseconds

# Pretend it's 100 reads, and add up the time.
time = hits * quick + (100 - hits) * slow
print("average:", time / 100)

chart({str(h): (h * quick + (100 - h) * slow) / 100
       for h in (50, 70, 90, 99)}, "Average for each share of hits")`,
        'Raise the hits to `99` percent.',
        'hits = 90 ~> hits = 99',
        'average: 10.4',
      ),
    ),
    hands(
      'No more than 18',
      'Ten reads in a row. You decide how many of them hit and how many take the long way.',
      lab('Find the smallest number of hits that keeps the average at 18.'),
    ),
  ],
  471: [
    hands(
      'A note nobody crossed out',
      'The page has moved, but core 1 still has the old note. It doesn’t ask anyone, because it thinks it knows.',
      python(
        `tell_all = False  # try True
table = {4: 7}  # page 4 lies in frame 7
notes = {"core 0": {4: 7}, "core 1": {4: 7}}
frames = {7: "your photo", 2: "nothing"}

table[4] = 2  # core 0 moves the page
frames[2], frames[7] = frames[7], "someone's password"
notes["core 0"].clear()
if tell_all:
    notes["core 1"].clear()  # "cross out your old notes!"

# A note wins over the table, even if it's old.
frame = notes["core 1"].get(4, table[4])
print("core 1 reads:", frames[frame])`,
        'Tell the other core: set `tell_all` to `True`.',
        'tell_all = False ~> tell_all = True',
        'core 1 reads: your photo',
      ),
    ),
    hands(
      'When may someone else move in?',
      'The frame can only be given away once every core has crossed out its note. Until then, somebody might still walk in.',
      js(
        `const cores = 3
const answered = 2 // cores that crossed out the note, try 3
const steps = []

steps.push('remove the row from the table')
steps.push('ask all the cores to cross out their notes')
// Too early would be dangerous, too late only wastes a moment.
if (answered === cores) {
  steps.push('the frame is given to someone else')
} else {
  steps.push('wait for ' + (cores - answered) + ' more')
}
steps.forEach((step, i) => console.log(i + 1 + '.', step))`,
        'Wait for core 2 as well: set `answered` to `3`.',
        'const answered = 2 ~> const answered = 3',
        'given to someone else',
      ),
    ),
  ],
  472: [
    hands(
      'Share it until someone writes',
      'After a fork, both use the same pages, and nobody notices. The first one who writes gets a copy of that one page.',
      python(
        `writes = [1]  # pages that the child changes, try [1, 2, 3]
pages = 8

parent = list(range(pages))  # frame of each page
child = list(parent)  # the same frames, nothing copied
frames = pages

for page in writes:
    if child[page] == parent[page]:
        # The write trips the wire, and now it needs its own.
        child[page] = frames
        frames += 1

print("parent:", parent)
print("child: ", child)
print("frames in use:", frames)`,
        'Let the child write to `3` pages.',
        'writes = [1] ~> writes = [1, 2, 3]',
        'frames in use: 11',
      ),
    ),
    hands(
      'At most nine frames',
      'Each page that the child writes to for the first time costs one more frame.',
      lab('Write to as many pages as nine frames allow.'),
    ),
  ],
} as Record<number, [Page, Page]>
