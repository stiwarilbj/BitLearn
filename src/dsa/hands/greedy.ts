import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  233: [
    hands(
      'The new boss sinks',
      'The top of the heap was replaced by a number that’s too large for it. It swaps with its smaller child, again and again, until it fits.',
      python(
        `heap = [10, 3, 5, 7, 4, 9]  # try 4 at the top

i = 0
while 2 * i + 1 < len(heap):
    kids = [2 * i + 1, 2 * i + 2]
    # The smaller child may stand above the other one.
    child = min((k for k in kids if k < len(heap)),
                key=lambda k: heap[k])
    if heap[i] <= heap[child]:
        break
    print(heap[i], "swaps with", heap[child])
    heap[i], heap[child] = heap[child], heap[i]
    i = child
print(heap)`,
        'Put a `4` at the top instead of 10.',
        'heap = [10, 3, 5, 7, 4, 9] ~> heap = [4, 3, 5, 7, 4, 9]',
        '[3, 4, 5, 7, 4, 9]',
      ),
    ),
    hands(
      'Take the smallest, again and again',
      'A heap only promises who’s first. But if you keep taking the first one, you get everything in order. Python has the functions ready.',
      python(
        `from heapq import heapify, heappop, heappush
waiting = [7, 2, 9, 4, 1, 5]  # a low number is urgent

heapify(waiting)
print("as a list:", waiting)  # not sorted, and that's fine
# heappush(waiting, 0)

order = []
while waiting:
    order.append(heappop(waiting))
print("served:", *order)`,
        'Somebody urgent arrives: push a `0` before the loop.',
        '# heappush(waiting, 0) ~> heappush(waiting, 0)',
        'served: 0 1 2',
      ),
    ),
  ],
  234: [
    hands(
      'A bigger podium',
      'The podium is a small heap with the weakest winner on top. A new score only has to beat that one. If it does, the weakest leaves, and nobody else has to move.',
      python(
        `import heapq
scores = [50, 80, 20, 95, 60, 70, 99, 40, 85]
places = 3  # try 5

podium = []
for score in scores:
    heapq.heappush(podium, score)
    if len(podium) > places:
        out = heapq.heappop(podium)  # the weakest leaves
        print(score, "comes in,", out, "goes out")

print("best:", sorted(podium, reverse=True))`,
        'Change `places` to `5`.',
        'places = 3  ~> places = 5',
        'best: [99, 95, 85, 80, 70]',
      ),
    ),
    hands(
      'The podium in motion',
      'Each row is the podium after one more score. The weakest of the three is always the one who has to go.',
      python(
        `from heapq import heappop, heappush
scores = [4, 8, 3, 9, 7, 5]  # try 99 at the end

podium, rows = [], []
for score in scores:
    heappush(podium, score)
    if len(podium) > 3:
        heappop(podium)  # the smallest one is on top
    rows.append([str(score), "->"] + sorted(podium))

grid(rows, "New score, then the podium")
print("podium:", sorted(podium))`,
        'Let a star arrive: change the last score from `5` to `99`.',
        '[4, 8, 3, 9, 7, 5] ~> [4, 8, 3, 9, 7, 99]',
        'podium: [8, 9, 99]',
      ),
    ),
  ],
  235: [
    hands(
      'Third place, with and without ties',
      'Two people share the gold medal. Is the next one second or third? Both ways are common, so the program does both.',
      python(
        `distinct = False  # try True
scores = [9, 7, 9, 5, 7, 2]

if distinct:
    ranking = sorted(set(scores), reverse=True)
else:
    ranking = sorted(scores, reverse=True)

print(ranking)
print("rank 3 is", ranking[2])  # we start counting at 0`,
        'Count each value once: set `distinct` to `True`.',
        'distinct = False ~> distinct = True',
        'rank 3 is 5',
      ),
    ),
    hands(
      'The fourth largest',
      'Here every occurrence counts. Walk down from the top, one item at a time.',
      lab('Set the value that’s in fourth place.'),
    ),
  ],
  236: [
    hands(
      'Only the fronts compete',
      'Three sorted rows, and only their first items can be the smallest. Take one out, and the next one from the same row moves up.',
      python(
        `from heapq import heapify, heappop, heappush
rows = [[1, 5], [2, 4, 9], [3, 6]]
steps = 3  # try 7

heap = [(row[0], r, 0) for r, row in enumerate(rows)]
heapify(heap)
taken = []
for _ in range(steps):
    value, r, i = heappop(heap)
    taken.append(value)
    if i + 1 < len(rows[r]):
        # The next one in this row takes the free place.
        heappush(heap, (rows[r][i + 1], r, i + 1))
    print("took", value, "- waiting:", sorted(v for v, _, _ in heap))
print("taken:", taken)`,
        'Watch longer: set `steps` to `7`.',
        'steps = 3 ~> steps = 7',
        'taken: [1, 2, 3, 4, 5, 6, 9]',
      ),
    ),
    hands(
      'Merge two log files',
      'Real log files are merged this way. Both are sorted by time, so one look at each front is enough to know which line comes next.',
      js(
        `const web = ['09:01 click', '09:05 page sent']
const data = ['09:02 query', '09:04 saved'] // try 09:09

const merged = []
let w = 0
let d = 0
while (w < web.length || d < data.length) {
  // An empty file never has the earlier line.
  const fromWeb = d >= data.length || (w < web.length && web[w] < data[d])
  merged.push(fromWeb ? web[w++] : data[d++])
}
console.log(merged.join('\\n'))`,
        "The database is slow: change `'09:04 saved'` to `'09:09 saved'`.",
        "'09:04 saved' ~> '09:09 saved'",
        '/09:05 page sent\\n09:09 saved/',
      ),
    ),
  ],
  237: [
    hands(
      'Join it or start a new one',
      'Sorted by their start, each range either touches the last block or begins a new one. You never have to look further back than that.',
      python(
        `ranges = [[1, 4], [3, 7], [5, 6], [9, 10]]  # try [7, 10]

blocks = [list(ranges[0])]
for start, end in ranges[1:]:
    last = blocks[-1]
    if start <= last[1]:
        # Take the later end. [5, 6] must not shorten the block.
        last[1] = max(last[1], end)
        print([start, end], "joins", last)
    else:
        blocks.append([start, end])
        print([start, end], "starts a new block")
print("blocks:", blocks)`,
        'Close the gap: change `[9, 10]` to `[7, 10]`.',
        '[9, 10]] ~> [7, 10]]',
        'blocks: [[1, 10]]',
      ),
    ),
    hands(
      'See the calendar',
      'Each row is one range, and the last row shows the merged blocks. Touching ends count as connected here.',
      python(
        `ranges = [[0, 3], [2, 5], [5, 6], [8, 10]]  # try [6, 10]
hours = 10

rows = [["blue" if start <= h < end else "."
         for h in range(hours)] for start, end in ranges]

merged = []
for h in range(hours):
    # Is anybody home in this hour?
    busy = any(start <= h < end for start, end in ranges)
    merged.append("green" if busy else ".")

grid(rows + [merged], "Hours, with the merged row at the bottom")
print("free hours:", merged.count("."))`,
        'Let the last one start earlier: `[6, 10]`.',
        '[8, 10]] ~> [6, 10]]',
        'free hours: 0',
      ),
    ),
  ],
  238: [
    hands(
      'One line per hour',
      'For every hour, count the meetings that are running. The highest number tells you how many rooms you need.',
      python(
        `meetings = [(1, 4), (2, 6), (3, 5), (7, 8)]  # try (3, 8)

running = []
for hour in range(9):
    # The end isn't included: at 4, the first room is free again.
    running.append(sum(start <= hour < end
                       for start, end in meetings))

chart(running, "Meetings running in each hour")
print("rooms:", max(running))`,
        'Move the last meeting: change `(7, 8)` to `(3, 8)`.',
        '(7, 8)] ~> (3, 8)]',
        'rooms: 4',
      ),
    ),
    hands(
      'Who’s in a room at five?',
      'A table and a condition with two sides are enough. A meeting is running if it has started and hasn’t ended yet.',
      sql(
        `SELECT meeting, starts, ends
FROM meetings
-- An end at exactly 5 doesn't count anymore.
WHERE starts <= 5 AND ends > 5 -- try 3
ORDER BY starts;`,
        'Ask at `3` o’clock instead.',
        'starts <= 5 AND ends > 5 ~> starts <= 3 AND ends > 3',
        'budget',
        'meetings(meeting, starts, ends): budget, 1, 4; design, 2, 6; planning, 5, 9; review, 3, 5; lunch, 7, 8',
      ),
    ),
  ],
  239: [
    hands(
      'Which rule sees the most shows?',
      'Three rules sound reasonable. The program goes through the festival with each of them and counts how many shows it could see.',
      python(
        `shows = [(0, 9), (1, 4), (3, 5), (4, 7), (7, 9)]  # try (0, 1)
rules = {"earliest start": lambda s: s[0],
         "shortest": lambda s: s[1] - s[0],
         "earliest end": lambda s: s[1]}

for name, rule in rules.items():
    seen = []
    for start, end in sorted(shows, key=rule):
        # Go only if you're free the whole time.
        if all(end <= a or start >= b for a, b in seen):
            seen.append((start, end))
    print(name + ":", len(seen))`,
        'Shorten the long show: change `(0, 9)` to `(0, 1)`. Which rules agree now?',
        '(0, 9) ~> (0, 1)',
        'earliest start: 4',
      ),
    ),
    hands(
      'Leave early, see more',
      'Always take the show that ends first and still fits. The green rows are the ones you see.',
      js(
        `const shows = [[0, 5], [1, 3], [3, 6], [5, 9], [7, 9]] // try [1, 6]
shows.sort((a, b) => a[1] - b[1]) // the earliest end first

let free = 0
let count = 0
const rows = shows.map(([start, end]) => {
  const go = start >= free
  if (go) {
    free = end
    count++
  }
  return Array.from({ length: 9 }, (_, h) =>
    h >= start && h < end ? (go ? 'green' : 'gray') : '.',
  )
})
grid(rows, 'Green is seen, gray is missed')
console.log('shows:', count)`,
        'Make the second show longer: change `[1, 3]` to `[1, 6]`.',
        '[1, 3] ~> [1, 6]',
        'shows: 2',
      ),
    ),
  ],
  240: [
    hands(
      'Push the border forward',
      'Every stone tells you how far you can jump from it. Keep one number: the farthest place you could reach so far.',
      python(
        `stones = [2, 0, 3, 0, 0, 1]  # try 1 in third place

border = 0
for place, power in enumerate(stones):
    if place > border:
        print("stuck at", place, "- the border was", border)
        break
    # From here, I could get this far.
    border = max(border, place + power)
    print("on", place, "the border is", border)
else:
    print("made it across")`,
        'Weaken a stone: change the `3` to `1`.',
        '[2, 0, 3, 0, 0, 1] ~> [2, 0, 1, 0, 0, 1]',
        'stuck at 4',
      ),
    ),
    hands(
      'Fewest jumps',
      'You don’t have to decide where to land. Look at everything one jump can reach, and take the farthest border among them. That’s one jump done.',
      js(
        `const stones = [2, 3, 1, 1, 4] // try 4 in front

let jumps = 0
let border = 0 // what the current number of jumps can reach
let next = 0 // what one more jump could reach
for (let i = 0; i < stones.length - 1; i++) {
  next = Math.max(next, i + stones[i])
  if (i === border) {
    jumps++
    border = next
    console.log('with', jumps, 'jumps you reach', border)
  }
}
console.log('jumps:', jumps)`,
        'Boost the first stone: change `2` to `4`.',
        '[2, 3, 1, 1, 4] ~> [4, 3, 1, 1, 4]',
        'jumps: 1',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
