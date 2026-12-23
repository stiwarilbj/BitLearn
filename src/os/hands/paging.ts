import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  473: [
    hands(
      'A short trip or a long one',
      'A missing page doesn’t always mean a trip to the disk. Sometimes it’s already in memory and only the row in the table is missing.',
      python(
        `needed = {
    "new empty page": "nowhere",  # just fill it with zeros
    "shared library": "memory",  # somebody else uses it already
    "program code": "disk",  # try "memory"
    "page moved out earlier": "disk",
}

trips = 0
for name, where in needed.items():
    big = where == "disk"
    trips += big
    # Small ones take a microsecond, big ones a hundred or more.
    print("big  " if big else "small", name)
print("trips to the disk:", trips)`,
        'Put the program itself into memory: change its place to `"memory"`.',
        '"program code": "disk" ~> "program code": "memory"',
        'trips to the disk: 1',
      ),
    ),
    hands(
      'The second start is faster',
      'Start a program, close it, and start it again. The second time, its pages are still lying around in memory.',
      js(
        `const restart = false // try true
const pages = 20
const memory = new Set()

function start() {
  let time = 0
  for (let page = 0; page < pages; page++) {
    time += memory.has(page) ? 1 : 100 // microseconds
    memory.add(page)
  }
  return time
}
console.log('first start:', start())
if (restart) memory.clear() // memory forgets everything
console.log('second start:', start())`,
        'Restart the computer in between: set `restart` to `true`.',
        'const restart = false ~> const restart = true',
        'second start: 2000',
      ),
    ),
  ],
  474: [
    hands(
      'Neighbors come along',
      'Reading one number brings the whole block with it. If your next number is right beside it, it’s already there.',
      python(
        `step = 1  # try 8
block_size = 8

here, fetched = None, 0
row = []
for n in range(16):
    block = n * step // block_size
    if block != here:
        here = block
        fetched += 1  # a trip for a whole block
        row.append("orange")
    else:
        row.append("green")  # it came along with its neighbor

grid([row], "Green is already there, orange is a trip")
print("fetched:", fetched)`,
        'Jump further: set `step` to `8`.',
        'step = 1 ~> step = 8',
        'fetched: 16',
      ),
    ),
    hands(
      'Jump or stroll?',
      'Three ways of walking through memory. One of them touches a new page every time.',
      lab('Choose the walk that touches four different pages first.'),
    ),
  ],
  475: [
    hands(
      'First come, first to go',
      'Three places, and the one who’s been there longest has to leave. It doesn’t matter how often it was used in the meantime.',
      python(
        `wishes = ["A", "B", "C", "A", "D"]  # add "B"
places = 3

memory = []
for page in wishes:
    if page in memory:
        print(page, "is here", memory)
        continue
    # Full? Then the one at the front leaves.
    out = memory.pop(0) if len(memory) == places else "nobody"
    memory.append(page)
    print(page, "comes in,", out, "leaves", memory)`,
        'Use `B` one more time at the end.',
        '"A", "D"] ~> "A", "D", "B"]',
        'B is here',
      ),
    ),
    hands(
      'When does it get tight?',
      'The three places start out empty. Go through the reads one by one.',
      lab('Stop when D makes somebody leave for the first time.'),
    ),
  ],
  476: [
    hands(
      'Who hasn’t been used for longest?',
      'Each use moves a page to the end of the line. Whoever stands at the front hasn’t been needed for the longest time.',
      python(
        `wishes = ["A", "B", "C", "A", "D", "C"]  # add "A"
places = 3

line = []
for page in wishes:
    if page in line:
        line.remove(page)  # it moves to the end
    elif len(line) == places:
        print(line.pop(0), "leaves for", page)
    line.append(page)
    print(page, "->", line)
print("next to leave:", line[0])`,
        'Use `A` once more at the end.',
        '"D", "C"] ~> "D", "C", "A"]',
        'next to leave: D',
      ),
    ),
    hands(
      'A small cache of your own',
      'JavaScript’s `Map` remembers the order in which things were put in. That’s all you need for this rule.',
      js(
        `const places = 2 // try 3
const cache = new Map()

function use(name) {
  const known = cache.has(name)
  cache.delete(name) // take it out and put it back at the end
  cache.set(name, true)
  if (cache.size > places) {
    const oldest = cache.keys().next().value
    cache.delete(oldest)
  }
  console.log(name + ':', known ? 'still here' : 'fetched')
}
;['tea', 'milk', 'sugar', 'tea'].forEach(use)
console.log('in the cache:', [...cache.keys()].join(', '))`,
        'Make it larger: `3` places.',
        'const places = 2 ~> const places = 3',
        'tea: still here',
      ),
    ),
  ],
  477: [
    hands(
      'The hand on the clock',
      'Each page has a small light that goes on when it’s used. The hand turns lights off as it passes, and takes the first page that’s already dark.',
      python(
        `lights = {"A": 1, "B": 1, "C": 0, "D": 0}  # try 1 for C

circle = list(lights)
hand = 0
while True:
    page = circle[hand % 4]
    if lights[page]:
        lights[page] = 0  # a second chance
        print(page, "was used, light off")
    else:
        # It wasn't used since the last time around.
        print(page, "leaves")
        break
    hand += 1`,
        'Turn on C’s light: set it to `1`.',
        '"C": 0 ~> "C": 1',
        'D leaves',
      ),
    ),
    hands(
      'Turn the hand',
      'Move the hand forward, one page at a time, and watch the lights go out behind it.',
      lab('Stop at the first page whose light is already off.'),
    ),
  ],
  478: [
    hands(
      'Throw it away or write it down first?',
      'If a page looks just like its copy on the disk, you can drop it. If somebody changed it, it has to be saved first.',
      python(
        `changed = True  # try False
disk = "old text"
memory = "new text" if changed else disk

time = 0
if memory != disk:
    disk = memory  # save it, or the change is lost
    time += 100
memory = None  # the frame is free
time += 0.1
print("on disk:", disk)
print("took", time, "microseconds")`,
        'Don’t change it: set `changed` to `False`.',
        'changed = True ~> changed = False',
        '/took 0.1 /',
      ),
    ),
    hands(
      'A budget of twelve',
      'Clean pages are cheap to drop, and changed ones are expensive because they have to be saved first.',
      lab('Take as many changed pages as the budget allows.'),
    ),
  ],
  479: [
    hands(
      'The desk that’s too small',
      'Each program needs a few pages all the time. If they all fit, everything runs smoothly. One program too many, and everybody only fetches pages.',
      python(
        `programs = 4  # try 5
needs = 3  # pages each program uses all the time
frames = 12

memory, hits, reads = [], 0, 0
for round_ in range(10):
    for p in range(programs):
        for page in range(needs):
            reads += 1
            if (p, page) in memory:
                hits += 1
                memory.remove((p, page))
            elif len(memory) == frames:
                memory.pop(0)  # the least recently used
            memory.append((p, page))

print("needed:", programs * needs, "of", frames, "frames")
print("hits:", round(100 * hits / reads), "%")`,
        'Start `5` programs.',
        'programs = 4 ~> programs = 5',
        'hits: 0 %',
      ),
    ),
    hands(
      'How many can work here?',
      'Each job needs all of its pages, or it gets nothing done. There are fourteen places.',
      lab('Let in as many jobs as really fit.'),
    ),
  ],
  480: [
    hands(
      'One more place, one more trip?',
      'More memory should always help. With “first come, first to go”, there are reads for which it doesn’t.',
      python(
        `lru = False  # try True
reads = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]

for places in (2, 3, 4, 5):
    memory, trips = [], 0
    for page in reads:
        if page in memory:
            if lru:  # used again, so back to the end of the line
                memory.remove(page)
                memory.append(page)
            continue
        trips += 1
        if len(memory) == places:
            memory.pop(0)
        memory.append(page)
    print(places, "places:", trips, "trips")`,
        'Use the other rule: set `lru` to `True`.',
        'lru = False ~> lru = True',
        '4 places: 8',
      ),
    ),
    hands(
      'Find the odd one',
      'The same reads with two, three and four places. Compare the number of trips.',
      lab('Find the setting that needs exactly one trip more than three places.'),
    ),
  ],
} as Record<number, [Page, Page]>
