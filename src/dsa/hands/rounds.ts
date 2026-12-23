import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  265: [
    hands(
      'Too soon, or fine?',
      'Someone keeps pressing the bell. The notebook holds the time of the last ring that counted. If the new one is less than ten seconds later, ignore it.',
      python(
        `rings = [0, 4, 20, 25]  # try 11 in third place
limit = 10

last = {}
counted = 0
for second in rings:
    if second - last.get("K", -limit) < limit:
        print("at", second, "ignored")
        continue  # an ignored ring doesn't restart the clock
    last["K"] = second
    counted += 1
    print("at", second, "ding dong")
print("counted:", counted)`,
        'Let the third ring come at `11`.',
        'rings = [0, 4, 20, 25] ~> rings = [0, 4, 11, 25]',
        'counted: 3',
      ),
    ),
    hands(
      'Equal keys close together',
      'Forget the clock and count positions. Flag every letter that already appeared at most three places earlier. One look into a map is enough.',
      js(
        `const keys = [...'ABCACDD']
const reach = 3 // try 1

const last = {}
const marks = keys.map((key, i) => {
  // How long ago was the same key here?
  const close = i - (last[key] ?? -Infinity) <= reach
  last[key] = i
  return close ? 'orange' : '.'
})
grid([keys, marks], 'Orange came too soon after its twin')
console.log('flagged:', marks.filter((m) => m !== '.').length)`,
        'Make it stricter: set `reach` to `1`.',
        'const reach = 3 ~> const reach = 1',
        'flagged: 1',
      ),
    ),
  ],
  266: [
    hands(
      'At most two scratches',
      'A window over the recording may contain up to two bad samples. One more, and the left edge moves until it’s fine again.',
      python(
        `samples = [1, 1, 0, 1, 0, 1, 0, 0, 1]  # 0 is a scratch
repairs = 2  # try 1

left = bad = longest = 0
best = (0, 0)
for right, sample in enumerate(samples):
    bad += sample == 0
    while bad > repairs:
        bad -= samples[left] == 0  # did a scratch just leave?
        left += 1
    if right - left + 1 > longest:
        longest = right - left + 1
        best = (left, right)
grid([[str(s) for s in samples],
      ["green" if best[0] <= i <= best[1] else "."
       for i in range(len(samples))]], "The longest clean stretch")
print("longest:", longest)`,
        'Repair only `1` sample.',
        'repairs = 2 ~> repairs = 1',
        'longest: 4',
      ),
    ),
    hands(
      'What does another repair bring?',
      'The program runs the same search for 0, 1, 2 repairs and so on. The first few help a lot. Later ones hardly do.',
      js(
        `const samples = [...'1101011001'] // try '1010101010'

function longest(repairs) {
  let [left, bad, best] = [0, 0, 0]
  samples.forEach((s, right) => {
    if (s === '0') bad++
    while (bad > repairs) if (samples[left++] === '0') bad--
    best = Math.max(best, right - left + 1)
  })
  return best
}
const curve = [0, 1, 2, 3, 4, 5].map(longest)
chart(curve, 'Longest stretch for 0 to 5 repairs')
console.log('no repairs:', curve[0])`,
        "Put more scratches in: use `'1010101010'`.",
        "'1101011001' ~> '1010101010'",
        'no repairs: 1',
      ),
    ),
  ],
  267: [
    hands(
      'Fill the shuttle in order',
      'Groups wait in a line and nobody is split up. For each size, the program counts how many trips it takes. One size is the first that works.',
      python(
        `groups = [4, 3, 5, 2]
trips_allowed = 2  # try 4

def trips(size):
    count, free = 1, size
    for group in groups:
        if group > free:  # doesn't fit, so the next trip begins
            count += 1
            free = size
        free -= group
    return count

for size in range(max(groups), sum(groups) + 1):
    print("size", size, "needs", trips(size), "trips")
    if trips(size) <= trips_allowed:
        print("smallest:", size)
        break`,
        'Allow `4` trips.',
        'trips_allowed = 2 ~> trips_allowed = 4',
        'smallest: 5',
      ),
    ),
    hands(
      'Two trips, no more',
      'Move the size of the shuttle yourself. Too small, and you need a third trip.',
      lab('Find the smallest shuttle that does it in two trips.'),
    ),
  ],
  268: [
    hands(
      'Which studio is free first?',
      'A small heap knows when each room gets free. Look at the earliest one. If it’s free by the time you start, take it. If not, open a new room.',
      python(
        `from heapq import heappop, heappush
bookings = [(1, 5), (2, 8), (6, 9)]  # try (4, 9)

free_at = []  # one entry for every room
for start, end in bookings:
    if free_at and free_at[0] <= start:
        print((start, end), "takes the room that was free at",
              heappop(free_at))
    else:
        print((start, end), "needs a new room")
    heappush(free_at, end)
print("rooms:", len(free_at))`,
        'Start the last booking earlier: change `(6, 9)` to `(4, 9)`.',
        '(6, 9)] ~> (4, 9)]',
        'rooms: 3',
      ),
    ),
    hands(
      'The plan for the evening',
      'Now the heap also remembers the name of each room, so you can draw the plan. Every row is a room, and every letter a booking.',
      js(
        `const bookings = [[1, 5], [2, 6], [5, 8], [7, 9]] // add [2, 4]
const rooms = [] // { free, row }

bookings.forEach(([start, end], i) => {
  // The room that has been free for the longest time
  rooms.sort((a, b) => a.free - b.free)
  let room = rooms[0]
  if (!room || room.free > start) {
    room = { free: 0, row: Array(9).fill('.') }
    rooms.push(room)
  }
  room.row.fill('ABCDE'[i], start, end)
  room.free = end
})
grid(rooms.map((r) => r.row), 'One row for each room')
console.log('rooms:', rooms.length)`,
        'Add one more booking, `[2, 4]`, right after the first.',
        '[[1, 5], [2, 6], ~> [[1, 5], [2, 4], [2, 6],',
        'rooms: 3',
      ),
    ),
  ],
  269: [
    hands(
      'Bread crumbs lead back',
      'Every cell remembers where the search came from. At the goal, follow the crumbs back to the start and turn the list around.',
      python(
        `from collections import deque
hall = ["S...", "##.#", "G..."]  # try "####"

came_from, line = {(0, 0): None}, deque([(0, 0)])
while line:
    r, c = line.popleft()
    for cell in ((r, c + 1), (r + 1, c), (r, c - 1), (r - 1, c)):
        y, x = cell
        inside = 0 <= y < 3 and 0 <= x < 4
        if inside and hall[y][x] != "#" and cell not in came_from:
            came_from[cell] = (r, c)  # a crumb
            line.append(cell)
if (2, 0) not in came_from:
    print("no way through")
else:
    cell, path = (2, 0), []
    while cell:
        path.append(cell)
        cell = came_from[cell]
    print("steps:", len(path) - 1, path[::-1])`,
        'Block the way: change the `.` in the second row to `#`.',
        '"##.#" ~> "####"',
        'no way through',
      ),
    ),
    hands(
      'Arrows on the floor',
      'Here the crumbs are drawn as arrows. Each one points to where you came from, so from any cell, they lead you home.',
      js(
        `const hall = ['...', '.#.', '..#'] // try '...' in the middle
const arrows = hall.map((row) => [...row])
arrows[0][0] = 'S'

const line = [[0, 0]]
const moves = [[0, 1, '←'], [1, 0, '↑'], [0, -1, '→'], [-1, 0, '↓']]
for (const [r, c] of line) {
  for (const [dr, dc, back] of moves) {
    if (arrows[r + dr]?.[c + dc] !== '.') continue
    // The arrow points back to the cell we came from.
    arrows[r + dr][c + dc] = back
    line.push([r + dr, c + dc])
  }
}
grid(arrows, 'Follow the arrows home')
console.log('arrows:', line.length - 1)`,
        "Remove the wall: change `'.#.'` to `'...'`.",
        "['...', '.#.', '..#'] ~> ['...', '...', '..#']",
        'arrows: 7',
      ),
    ),
  ],
  270: [
    hands(
      'Dinner starts when the last one is there',
      'Two tasks run side by side. The third needs both, so it has to wait for the slower one. The faster one doesn’t matter.',
      python(
        `days = {"A": 2, "B": 5, "C": 3}  # try 1 for B
needs = {"A": [], "B": [], "C": ["A", "B"]}

done = {}
for task in "ABC":
    # Start when the last of the others is finished.
    start = max([done[n] for n in needs[task]] + [0])
    done[task] = start + days[task]
    print(task, "starts on day", start, "and takes", days[task])

print("C is done on day", done["C"])`,
        'Speed up the slow task: set B to `1`.',
        '"B": 5 ~> "B": 1',
        'C is done on day 5',
      ),
    ),
    hands(
      'Find the critical path',
      'The chart shows who works when. The orange tasks form the longest chain. If one of them is late, everything is late.',
      js(
        `const tasks = {
  text: [2, []], // try 6
  design: [4, []],
  layout: [1, ['text', 'design']],
  print: [3, ['layout']],
}
const end = {}
for (const [name, [days, needs]] of Object.entries(tasks))
  end[name] = Math.max(0, ...needs.map((n) => end[n])) + days

// Walk back from the last task, always to the one we waited for.
const chain = []
for (let task = 'print'; task; ) {
  chain.push(task)
  task = tasks[task][1].sort((a, b) => end[b] - end[a])[0]
}
grid(Object.keys(tasks).map((name) => {
  const color = chain.includes(name) ? 'orange' : 'gray'
  const start = end[name] - tasks[name][0]
  return Array(11).fill('.').fill(color, start, end[name])
}))
console.log('critical:', chain.join(' < '))`,
        'Make the text take longer: set its days to `6`.',
        'text: [2, []] ~> text: [6, []]',
        'critical: print < layout < text',
      ),
    ),
  ],
  271: [
    hands(
      'Cut after one digit or two',
      'A letter is a number from 1 to 26. Walk through the message and count the ways to get to each place, just like on the stairs.',
      python(
        `message = "12"  # try "226"

ways = [1]  # one way to have read nothing yet
for i in range(1, len(message) + 1):
    count = 0
    if message[i - 1] != "0":  # one digit, and not a zero
        count += ways[i - 1]
    if i > 1 and "10" <= message[i - 2:i] <= "26":  # two digits
        count += ways[i - 2]
    ways.append(count)
    print("up to", message[:i], "->", count)
print("ways:", ways[-1])`,
        'Decode `"226"`.',
        'message = "12" ~> message = "226"',
        'ways: 3',
      ),
    ),
    hands(
      'Read all the versions',
      'A is 1, B is 2, and Z is 26. The program cuts the message in every legal way and prints the words. A zero can only follow a 1 or a 2.',
      js(
        `const message = '1110' // try '1011'
const words = []

function read(rest, word) {
  if (!rest) return words.push(word)
  for (const size of [1, 2]) {
    const part = rest.slice(0, size)
    // No leading zero, no more than 26, and enough digits left
    if (part[0] === '0' || part > 26 || part.length < size) continue
    const letter = String.fromCharCode(64 + Number(part))
    read(rest.slice(size), word + letter)
  }
}
read(message, '')
console.log(words.join('\\n'))
console.log('ways:', words.length)`,
        "Move the zero: use `'1011'`.",
        "'1110' ~> '1011'",
        'JAA',
      ),
    ),
  ],
  272: [
    hands(
      'When the money differs',
      'The old rule takes the job that ends first. It’s perfect for counting jobs, and it fails as soon as one of them pays much more.',
      python(
        `jobs = [(1, 3, 20), (2, 9, 90), (4, 8, 20)]  # start, end, pay

free, rule = 0, 0
for start, end, pay in sorted(jobs, key=lambda j: j[1]):
    if start >= free:  # ends first and still fits
        rule += pay
        free = end

best = {0: 0}  # the most you can have by each day
for day in range(1, 10):
    best[day] = best[day - 1]  # do nothing today
    for start, end, pay in jobs:
        if end == day:
            best[day] = max(best[day], best[start] + pay)
print("the rule earns", rule, "best is", best[9])`,
        'Pay the same for all of them: set the `90` to `20`.',
        '(2, 9, 90) ~> (2, 9, 20)',
        'the rule earns 40 best is 40',
      ),
    ),
    hands(
      'The best calendar',
      'Take a job, or leave it. To take it, look up the best total at the moment it starts. The calendar shows the jobs that made it.',
      js(
        `const jobs = {
  A: [0, 4, 50],
  B: [3, 8, 90],
  C: [5, 7, 30], // start, end, pay. Try 70
}
const best = [{ sum: 0, plan: [] }]
for (let day = 1; day <= 8; day++) {
  best[day] = best[day - 1]
  for (const [name, [start, end, pay]] of Object.entries(jobs)) {
    if (end !== day) continue // only jobs that end today
    const sum = best[start].sum + pay
    if (sum > best[day].sum) {
      best[day] = { sum, plan: [...best[start].plan, name] }
    }
  }
}
const { sum, plan } = best[8]
grid(Object.entries(jobs).map(([name, [start, end]]) => {
  const color = plan.includes(name) ? 'green' : 'gray'
  return Array(8).fill('.').fill(color, start, end)
}))
console.log('best:', sum, 'with', plan.join(' '))`,
        'Raise the pay of the short job C to `70`.',
        'C: [5, 7, 30] ~> C: [5, 7, 70]',
        'best: 120 with A C',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
