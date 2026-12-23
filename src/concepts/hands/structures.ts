import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  721: [
    hands(
      'Who’s faster when it gets large?',
      'One method takes n² steps, the other 40 × n. For small lists the first one wins, and then it turns around.',
      python(
        `sizes = [10, 20, 30]  # try [10, 100, 1000]

for n in sizes:
    square, line = n * n, 40 * n
    if square < line:
        print(str(n) + ": n² is", round(line / square, 1),
              "times faster")
    else:
        # The 40 doesn't matter anymore, only the growth.
        print(str(n) + ": 40n is", round(square / line, 1),
              "times faster")`,
        'Look at larger lists: `[10, 100, 1000]`.',
        'sizes = [10, 20, 30] ~> sizes = [10, 100, 1000]',
        '1000: 40n is 25.0 times faster',
      ),
    ),
    hands(
      'When does sorting pay off?',
      'You can look through a list again and again, or sort it once and then search quickly. It depends on how often you search.',
      lab('Find the first exponent at which sorting costs less.'),
    ),
  ],
  722: [
    hands(
      'When does it have to move?',
      'A list has a fixed amount of room. If it’s full, it gets twice as much, and everything has to be carried over once.',
      python(
        `appends = 10  # try 17
room, size, carried = 1, 0, 0

row = []
for n in range(1, appends + 1):
    if size == room:
        carried += size  # everyone moves
        room *= 2
        row.append("orange")
    else:
        row.append("green")
    size += 1

grid([row], "Orange means moving, green is just putting it in")
# Moving gets rarer and rarer, so on average it's cheap.
print("carried:", carried)
print("per append:", round(carried / appends, 2))`,
        'Append `17` things.',
        'appends = 10 ~> appends = 17',
        'carried: 31',
      ),
    ),
    hands(
      'Eight pieces to carry',
      'Most appends are cheap. Some of them have to carry everything that’s already there.',
      lab('Find the append that carries eight things.'),
    ),
  ],
  723: [
    hands(
      'Which hook does it go on?',
      'A hash table calculates the place from the name. If two names get the same place, they share it.',
      python(
        `words = ["ant", "bee", "cat", "dog"]
hooks = 5

def place(word):
    # Only the length counts here, so these are all the same.
    return len(word) % hooks

table = [[] for _ in range(hooks)]
for word in words:
    table[place(word)].append(word)

for n, coats in enumerate(table):
    print("hook", n, coats)
print("longest line:", max(len(c) for c in table))`,
        'Use the whole word: `sum(ord(c) for c in word)`.',
        'return len(word) % hooks ~> return sum(ord(c) for c in word) % hooks',
        'longest line: 1',
      ),
    ),
    hands(
      'The longest way',
      'Several keys hang on the same hook. The last one takes the longest to find.',
      lab('Find the key that takes the most comparisons.'),
    ),
  ],
  724: [
    hands(
      'In order, or just quick?',
      'A hash table finds one name right away, but it knows nothing about order. A sorted list can also answer “from B to D”.',
      python(
        `import bisect
names = ["Ann", "Bo", "Cleo", "Dan", "Eve", "Finn", "Gus", "Hal"]
wanted = "Cleo"  # try ("B", "E")

if isinstance(wanted, tuple):
    # Find the start, then just read on.
    start = bisect.bisect_left(names, wanted[0])
    end = bisect.bisect_left(names, wanted[1])
    print(names[start:end])
    print("sorted list:", end - start, "looks and the search")
    print("hash table:", len(names), "looks, it has to check all")
else:
    print("found:", wanted in names)
    print("sorted list: about 3 looks")
    print("hash table: 1 look")`,
        'Look for a range: `wanted = ("B", "E")`.',
        'wanted = "Cleo" ~> wanted = ("B", "E")',
        'sorted list: 3 looks',
      ),
    ),
    hands(
      'From here to there',
      'A database keeps the keys sorted in its index. So it can jump to the start and stop at the end, without touching the rest.',
      sql(
        `-- Jump to 10, read on, stop after 20.
SELECT price, name
FROM things
WHERE price BETWEEN 10 AND 20 -- try 20 AND 40
ORDER BY price;`,
        'Search from `20` to `40`.',
        'BETWEEN 10 AND 20 ~> BETWEEN 20 AND 40',
        '35 | tent',
        'things(price, name): 5, cup; 12, book; 18, lamp; 20, bag; 35, tent; 60, bike',
      ),
    ),
  ],
  725: [
    hands(
      'Keep only the best three',
      'A million scores fly by, and you only want the top three. You just remember three, and the smallest of them guards the door.',
      python(
        `import heapq
scores = [5, 3, 9, 7, 2, 8, 6]  # try 99 at the end

best = []
for score in scores:
    if len(best) < 3:
        heapq.heappush(best, score)
    elif score > best[0]:
        # best[0] is always the smallest of the three.
        out = heapq.heapreplace(best, score)
        print(score, "comes in,", out, "goes")
    else:
        print(score, "isn't enough")

print("top three:", sorted(best, reverse=True))`,
        'Send a higher one at the end: `99`.',
        'scores = [5, 3, 9, 7, 2, 8, 6] ~> scores = [5, 3, 9, 7, 2, 8, 99]',
        'top three: [99, 9, 8]',
      ),
    ),
    hands(
      'Who gets past the door?',
      'Three scores are in. A new one only gets in if it beats the smallest of them.',
      lab('Find the smallest score that changes something.'),
    ),
  ],
  726: [
    hands(
      'All directions, or one all the way?',
      'If you want the shortest way, you go through everything one step away, then two steps. If you take the newest one first, you go deep instead.',
      python(
        `roads = {"A": ["B", "C"], "B": ["D"], "C": ["E"],
         "D": [], "E": ["F"], "F": []}

seen, todo, order = {"A"}, ["A"], []
while todo:
    place = todo.pop(0)  # the oldest one, try pop()
    order.append(place)
    for next_ in roads[place]:
        if next_ not in seen:
            seen.add(next_)
            todo.append(next_)

# Only one line decides which kind of search this is.
print(" ".join(order))`,
        'Take the newest one first: use `todo.pop()`.',
        'todo.pop(0) ~> todo.pop()',
        'A C E F B D',
      ),
    ),
    hands(
      'The way through a maze',
      'The same search with a line, on a small map. The numbers show after how many steps it gets there.',
      js(
        `const maze = [
  '..#.',
  '.##.', // try '....'
  '....',
]
const steps = maze.map((r) => [...r].map((c) => (c === '#' ? '#' : '.')))
const todo = [[0, 0, 0]]

while (todo.length) {
  const [r, c, n] = todo.shift() // always the oldest one
  if (steps[r]?.[c] !== '.') continue // wall, outside or been here
  steps[r][c] = n
  todo.push([r + 1, c, n + 1], [r, c + 1, n + 1])
  todo.push([r - 1, c, n + 1], [r, c - 1, n + 1])
}
grid(steps, 'Steps from the top left')
console.log('steps to the exit:', steps[1][3])`,
        "Open the wall: write `'....'` in the second row.",
        "'.##.', ~> '....',",
        'steps to the exit: 4',
      ),
    ),
  ],
  727: [
    hands(
      'Move it to the front',
      'An LRU cache throws out what hasn’t been used for the longest time. So each use puts a thing back to the front.',
      python(
        `from collections import OrderedDict
uses = ["a", "b", "c", "d"]  # try "a" once more before "d"
room = 3

cache = OrderedDict()
for key in uses:
    if key in cache:
        del cache[key]  # take it out, to put it back at the end
    cache[key] = True
    if len(cache) > room:
        gone = list(cache)[0]  # the one that waited longest
        del cache[gone]
        print("goes:", gone)

print("cache, oldest first:", list(cache))`,
        'Use `"a"` once more before `"d"` comes.',
        'uses = ["a", "b", "c", "d"] ~> uses = ["a", "b", "c", "a", "d"]',
        'goes: b',
      ),
    ),
    hands(
      'Change the order',
      'Three things are in the cache. Reading one of them changes the order.',
      lab('Read one so that A stays the oldest and C is in the middle.'),
    ),
  ],
  728: [
    hands(
      'The last 60 seconds',
      'A sign says how many people came in during the last minute. New ones join at the back, and old ones drop off at the front.',
      python(
        `from collections import deque
now = 65  # seconds, try 110
events = deque([2, 5, 30, 48, 60])

while events and events[0] <= now - 60:
    # They come in order, so the oldest is always in front.
    print("too old:", events.popleft())

print("last minute:", len(events), list(events))`,
        'Look `50` seconds later: `now = 110`.',
        'now = 65 ~> now = 110',
        'last minute: 1',
      ),
    ),
    hands(
      'When does the first one drop off?',
      'An event happened at second 5. It counts for exactly sixty seconds.',
      lab('Find the first second at which it doesn’t count anymore.'),
    ),
  ],
} as Record<number, [Page, Page]>
