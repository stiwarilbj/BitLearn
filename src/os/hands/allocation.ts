import { hands, lab, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  481: [
    hands(
      'Ten free, but not in a row',
      'There are ten free cells, but they lie in pieces. A block has to fit into one single gap, however much is free elsewhere.',
      python(
        `needs = 3  # cells in a row, try 4
memory = "...##....###..."  # a dot is a free cell

grid([list(memory)], "A dot is free, a wall is taken")
gaps = [len(piece) for piece in memory.replace("##", "#").split("#")
        if piece]
print("free cells:", sum(gaps), "in gaps of", gaps)
# The sum doesn't help. Only the single gap counts.
print("fits into gaps:", len([g for g in gaps if g >= needs]))`,
        'Look for a gap of `4`.',
        'needs = 3 ~> needs = 4',
        'fits into gaps: 1',
      ),
    ),
    hands(
      'The largest piece',
      'Each free cell is one KB. The request grows from left to right until it doesn’t fit anywhere anymore.',
      lab('Find the largest request that still fits into one gap.'),
    ),
  ],
  482: [
    hands(
      'Which gap should it take?',
      'Three gaps are large enough. You can take the first one, the tightest one, or the largest one. Each choice leaves a different rest.',
      python(
        `gaps = [6, 5, 9]
needs = 4

fitting = [g for g in gaps if g >= needs]
choice = min(fitting)  # the tightest, try max or fitting[0]

gaps[gaps.index(choice)] -= needs
# A tiny rest is hardly good for anything anymore.
print("took the gap of", choice)
print("left over:", choice - needs)
print("gaps now:", gaps)`,
        'Take the largest one: use `max(fitting)`.',
        'choice = min(fitting) ~> choice = max(fitting)',
        'left over: 5',
      ),
    ),
    hands(
      'Keep the big gap free',
      'A large request might come later. Try the three rules and look at what’s left.',
      lab('Keep the gap of eight free, and leave as little as possible in the other one.'),
    ),
  ],
  483: [
    hands(
      'Merge it with the neighbor',
      'Next to the block that you give back, there’s already a gap. If you merge them, you get one gap that’s good for something.',
      python(
        `merge = True  # try False
memory = [["free", 3], ["used", 2], ["free", 2], ["used", 4]]

memory[1][0] = "free"  # give the second block back

if merge:
    joined = [memory[0]]
    for state, size in memory[1:]:
        # Two free neighbors turn into one.
        if state == "free" and joined[-1][0] == "free":
            joined[-1][1] += size
        else:
            joined.append([state, size])
    memory = joined

print(memory)
print("largest gap:", max(s for state, s in memory if state == "free"))`,
        'Don’t merge: set `merge` to `False`.',
        'merge = True ~> merge = False',
        'largest gap: 3',
      ),
    ),
    hands(
      'Which one opens up the space?',
      'Three blocks could go. Their neighbors decide how large the gap gets.',
      lab('Give back the block that creates a gap of six cells.'),
    ),
  ],
  484: [
    hands(
      'Cut in half until it fits',
      'Memory comes in sizes of 1, 2, 4, 8 and so on. A large block is cut in half until the piece is just big enough.',
      python(
        `needs = 3  # try 9
block = 16

row = [str(block)]
while block // 2 >= needs:
    block //= 2  # one half for you, the other stays free
    row.append(str(block))

print(" -> ".join(row))
print("you get", block, "and need", needs)
print("unused:", block - needs)`,
        'Ask for `9`.',
        'needs = 3 ~> needs = 9',
        'you get 16',
      ),
    ),
    hands(
      'Just over the edge',
      'Up to eight, a block of eight is enough. Move the size and watch when the block doubles.',
      lab('Find the smallest request that takes the whole block of sixteen.'),
    ),
  ],
  485: [
    hands(
      'Four boxes for ten eggs',
      'You only get whole pages. The rest of the last page is yours, but nobody uses it.',
      python(
        `needs = 10  # KB, try 12
page = 4

pages = (needs + page - 1) // page  # rounded up
cells = ["green"] * needs + ["orange"] * (pages * page - needs)

grid([cells[i:i + page] for i in range(0, len(cells), page)],
     "One row for each page, orange is unused")
print("pages:", pages)
# It only ever happens in the last page.
print("unused:", pages * page - needs, "KB")`,
        'Ask for `12` KB.',
        'needs = 10 ~> needs = 12',
        'unused: 0',
      ),
    ),
    hands(
      'Three KB for nothing',
      'A page has four KB. Move the size and watch the last one.',
      lab('Take four pages, and leave three KB of them unused.'),
    ),
  ],
  486: [
    hands(
      'A tray for equal cups',
      'If the same small thing is needed over and over, keep a tray with places in just that size. Whoever gives one back leaves the place ready for the next.',
      python(
        `tray = True  # try False
free = []
built = 0

for turn in range(6):
    if tray and free:
        cup = free.pop()  # ready to use, no searching
    else:
        built += 1
        cup = "cup " + str(built)
    print("turn", turn + 1, "uses", cup)
    free.append(cup)  # and put back again
print("built from scratch:", built)`,
        'Turn off the tray: set `tray` to `False`.',
        'tray = True ~> tray = False',
        'built from scratch: 6',
      ),
    ),
    hands(
      'Always four places left',
      'The tray is supposed to be ready for a rush, so a few places stay empty.',
      lab('Fill it as much as you can, but keep four places free.'),
    ),
  ],
  487: [
    hands(
      'Promised isn’t used yet',
      'A program may ask for a gigabyte. Real memory is only needed once it touches the pages.',
      python(
        `promised_mb = 1024
touched = 3  # pages, try 300
page_kb = 4

used = {}
for page in range(touched):
    # Only the first touch costs a real frame.
    used[page] = "zeros"

print("promised:", promised_mb * 1024, "KB")
print("really used:", len(used) * page_kb, "KB")`,
        'Touch `300` pages.',
        'touched = 3 ~> touched = 300',
        'really used: 1200 KB',
      ),
    ),
    hands(
      'Touch a few pages',
      'The promise stays the same. Only the pages you touch become real, and each has four KB.',
      lab('Get exactly 12 KB of real memory.'),
    ),
  ],
  488: [
    hands(
      'Payload and packaging',
      'Three objects, six units each. What they take up in memory depends on the size of the boxes.',
      python(
        `box = 8  # try 6, then 10
objects = [6, 6, 6]

rows = []
for size in objects:
    rows.append(["green"] * size + ["orange"] * (box - size))

grid(rows, "Green is the object, orange is unused")
payload = sum(objects)
taken = box * len(objects)
# The fitting size is only perfect until another one comes along.
print("object:", payload, "taken:", taken)
print("used:", round(100 * payload / taken), "%")`,
        'Use boxes of `6`.',
        'box = 8 ~> box = 6',
        'used: 100 %',
      ),
    ),
    hands(
      'All three into twenty',
      'The objects are the same in each setting. Only the size of the boxes changes.',
      lab('Fit all three objects into twenty units.'),
    ),
  ],
} as Record<number, [Page, Page]>
