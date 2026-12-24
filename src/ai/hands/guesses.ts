import { hands, sim, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  1073: [
    hands(
      'Always toward the goal',
      'Each town has a position on a map, so the distance by air is quickly worked out. The program always drives to the neighbor that looks closest. Sometimes that isn’t clever.',
      python(
        `places = {"Oak": (0, 0), "Bay": (4, 1), "Elm": (3, 5),
          "Fox": (8, 2), "Ivy": (9, 9)}
roads = {"Oak": ["Bay", "Elm"], "Bay": ["Oak", "Fox"],
         "Fox": ["Bay"], "Elm": ["Oak", "Ivy"], "Ivy": ["Elm"]}
goal = "Fox"  # try "Ivy"

def guess(town):  # the straight line to the goal
    x, y = places[town]
    gx, gy = places[goal]
    return round(((gx - x) ** 2 + (gy - y) ** 2) ** 0.5, 1)

town, way = "Oak", ["Oak"]
while town != goal:
    for n in roads[town]:
        print("  from", town, "to", n, "->", guess(n), "left")
    town = min(roads[town], key=guess)
    way.append(town)
print(" > ".join(way))`,
        'Drive to `"Ivy"` in the north.',
        'goal = "Fox" ~> goal = "Ivy"',
        'Oak > Elm > Ivy',
      ),
    ),
    hands(
      'Fast, but not the shortest',
      'This search only looks at the straight line to the goal. It opens few towns, and often the way is fine. But not always.',
      sim(
        'atlas',
        { from: 3, to: 11, way: 0, factor: 1 },
        'Move the goal or the start until it brings home a way that’s longer than necessary.',
        'found=1 extra>=1',
      ),
    ),
  ],
  1074: [
    hands(
      'Way so far plus guess',
      'From Dell to Moor, the ring opens twelve towns. Let the search continue where *way + guess* is smallest, and compare.',
      sim(
        'atlas',
        { from: 3, to: 11, way: 1, factor: 0 },
        'Find the shortest way and open six towns or fewer.',
        'found=1 best=1 opened<=6',
      ),
    ),
    hands(
      'A* in twenty lines',
      'The program looks for the way through an open field with a wall in it. `trust` says how much the guess counts. With 0, it doesn’t count at all.',
      python(
        `trust = 0  # try 1
size, wall = 15, {(7, y) for y in range(3, 15)}
start, goal = (2, 7), (12, 7)

def guess(p):  # steps to the goal without the wall
    return abs(goal[0] - p[0]) + abs(goal[1] - p[1])

far, waiting, opened = {start: 0}, [(0, start)], 0
while waiting:
    waiting.sort()
    _, here = waiting.pop(0)
    opened += 1
    if here == goal:
        break
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        p = here[0] + dx, here[1] + dy
        free = p not in wall and 0 <= min(p) and max(p) < size
        if free and p not in far:
            far[p] = far[here] + 1
            waiting.append((far[p] + trust * guess(p), p))
print("steps:", far[goal], " squares opened:", opened)`,
        'Let the guess count: set `trust` to `1`.',
        'trust = 0 ~> trust = 1',
        'steps: 20  squares opened: 102',
      ),
    ),
  ],
  1075: [
    hands(
      'The guess that hid the best way',
      'There are two ways to the lake: 70 through Valley, and 50 through Oak. Oak’s guess is far too high, so the search never gets there.',
      python(
        `guess = {"Home": 40, "Valley": 20, "Oak": 90, "Lake": 0}
# really, it's 30 from Oak to the lake
roads = {"Home": {"Valley": 50, "Oak": 20},
         "Valley": {"Lake": 20}, "Oak": {"Lake": 30}}

waiting = [(guess["Home"], 0, ["Home"])]
while waiting:
    waiting.sort()              # smallest sum first
    total, driven, way = waiting.pop(0)
    town = way[-1]
    print("open", town, "with", driven, "+", guess[town])
    if town == "Lake":
        break
    for n, km in roads[town].items():
        d = driven + km
        waiting.append((d + guess[n], d, way + [n]))

print(" > ".join(way), "=", driven, "km")`,
        'Give Oak an honest guess of `30`.',
        '"Oak": 90 ~> "Oak": 30',
        'Home > Oak > Lake = 50 km',
      ),
    ),
    hands(
      'Three optimists',
      'All three guesses are safe here, so they all find the shortest solution. They just don’t work equally hard for it.',
      sim(
        'slide',
        { steps: 20, hint: 'none' },
        'Solve the puzzle and look at 200 boards or fewer.',
        'solved=1 opened<=200',
      ),
    ),
  ],
  1076: [
    hands(
      'Cross out a rule',
      'The same puzzle, with two guesses. `wrong` only counts the tiles that aren’t at home. `far` adds up how many squares each of them has to walk.',
      python(
        `board = [1, 2, 3,
         4, 6, 8,
         7, 5, 0]  # 0 is the gap

wrong = far = 0
for place, tile in enumerate(board):
    if tile == 0:
        continue
    home = tile - 1
    # Rows and columns between here and home
    rows = abs(place // 3 - home // 3)
    columns = abs(place % 3 - home % 3)
    wrong += place != home
    far += rows + columns

print("tiles in the wrong place:", wrong)
print("squares to walk:", far)`,
        'Swap the `1` and the `8`, so that more tiles have a long way to go.',
        '[1, 2, 3, ~> [8, 2, 3,\n         4, 6, 8, ~>          4, 6, 1,',
        'squares to walk: 8',
      ),
    ),
    hands(
      'From COLD to WARM',
      'You may change one letter at a time, and each step has to be a word. The guess: count the letters that are still wrong. In reality, it can take longer, but never less.',
      js(
        `const words = ['COLD', 'CORD', 'CARD', 'WARD', 'WARM', 'WORD',
  'WORM', 'HOLD', 'BOLD', 'BALD', 'CORM']
const goal = 'WARM' // try 'BALD'

// Letters that are still wrong
const guess = (w) => [...w].filter((c, i) => c !== goal[i]).length
const near = (a, b) => [...a].filter((c, i) => c !== b[i]).length === 1

let waiting = [['COLD']]
let opened = 0
while (waiting.length) {
  const sum = (way) => way.length + guess(way.at(-1))
  waiting.sort((a, b) => sum(a) - sum(b))
  const way = waiting.shift()
  opened++
  if (way.at(-1) === goal) { console.log(way.join(' > ')); break }
  for (const w of words)
    if (near(w, way.at(-1)) && !way.includes(w)) waiting.push([...way, w])
}
console.log('guess:', guess('COLD'), ' opened:', opened)`,
        "Go to `'BALD'` instead.",
        "const goal = 'WARM' ~> const goal = 'BALD'",
        'COLD > BOLD > BALD',
      ),
    ),
  ],
  1077: [
    hands(
      'More than one lighthouse',
      'All distances from the landmarks are known beforehand. The guess for a trip is the difference of two numbers, and the more landmarks there are, the better the best one.',
      js(
        `// Kilometers from each landmark, measured in advance
const from = {
  Bay: { Oak: 30, Fox: 60 },
  Top: { Oak: 95, Fox: 25 },
  Rim: { Oak: 50, Fox: 48 },
}
const use = ['Bay'] // try adding 'Top'

const real = 78
let guess = 0
for (const mark of use) {
  const d = Math.abs(from[mark].Oak - from[mark].Fox)
  console.log(mark + ' says: at least ' + d)
  guess = Math.max(guess, d) // the higher one is still safe
}
console.log('guess ' + guess + ', really ' + real)`,
        "Ask `'Top'` as well.",
        "['Bay'] ~> ['Bay', 'Top']",
        'guess 70, really 78',
      ),
    ),
    hands(
      'Every ending in a table',
      'A puzzle with five tiles has just 360 boards. The program walks backward from the solution once and writes down every distance. After that, an answer is a single lookup.',
      python(
        `question = "123450"  # try "054321"

# Start at the solution and spread out, ring by ring.
table = {"123450": 0}
line = ["123450"]
for board in line:
    gap = board.index("0")
    for to in (gap - 3, gap + 3, gap - 1, gap + 1):
        sideways = abs(to - gap) == 1
        if not 0 <= to < 6 or sideways and to // 3 != gap // 3:
            continue
        cells = list(board)
        cells[gap], cells[to] = cells[to], "0"
        new = "".join(cells)
        if new not in table:
            table[new] = table[board] + 1
            line.append(new)

print("boards in the table:", len(table))
print(question, "takes", table.get(question), "moves")`,
        'Look up `"054321"`.',
        'question = "123450" ~> question = "054321"',
        '/054321 takes \\d+ moves/',
      ),
    ),
  ],
  1078: [
    hands(
      'A bit longer, much less work',
      'From Ash to Pine, the exact search opens 13 towns. Let the guess count more, and see what you pay for it.',
      sim(
        'atlas',
        { from: 0, to: 13, way: 1, factor: 1 },
        'Get there with at most eight towns, on a way that’s less than 20% longer.',
        'found=1 opened<=8 extra<=19',
      ),
    ),
    hands(
      'Tune the weight',
      'A hilly field with 1,600 squares, where every square takes 1 to 5 minutes. The search is folded away above the program. Here, you only turn its dial.',
      js(
        `const weights = [1, 1.5, 2] // try adding 3
const opened = {}

for (const weight of weights) {
  // Continue where "minutes so far + weight x guess" is smallest
  const trip = search(weight)
  opened[weight] = trip.opened
  console.log('weight ' + weight + ': ' + trip.minutes + ' minutes')
}
chart(opened, 'Squares it had to open')`,
        'Add a weight of `3` to the list.',
        '[1, 1.5, 2] ~> [1, 1.5, 2, 3]',
        'weight 3: 100 minutes',
        `const size = 40
let seed = 11
const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const cost = Array.from({ length: size }, () =>
  Array.from({ length: size }, () => 1 + Math.floor(roll() * 5)))
const search = (weight) => {
  const far = { '2,20': 0 }, waiting = [[0, 2, 20]], done = new Set()
  while (true) {
    waiting.sort((a, b) => a[0] - b[0])
    const [, x, y] = waiting.shift(), here = x + ',' + y
    if (done.has(here)) continue
    done.add(here)
    if (here === '37,20') return { opened: done.size, minutes: far[here] }
    for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      const there = a + ',' + b, way = far[here] + (cost[a]?.[b] ?? Infinity)
      if (!(way < (far[there] ?? Infinity))) continue
      far[there] = way
      waiting.push([way + weight * (Math.abs(37 - a) + Math.abs(20 - b)), a, b])
    }
  }
}`,
      ),
    ),
  ],
  1079: [
    hands(
      'A narrow beam misses the treasure',
      'Go from the top to the bottom and collect as much as possible. In each row, only the best few trails survive. With just one, the 99 stays out of sight.',
      python(
        `keep = 1  # try 4
rows = [[5],
        [9, 2],
        [8, 1, 3],
        [7, 2, 4, 6],
        [1, 3, 2, 99, 5]]

trails = [(rows[0][0], 0, "5")]
for row in rows[1:]:
    new = []
    for points, at, way in trails:
        for step in (at, at + 1):   # down left, down right
            p = row[step]
            new.append((points + p, step, way + " " + str(p)))
    new.sort(reverse=True)
    trails = new[:keep]             # the rest is forgotten

print("best trail:", trails[0][2])
print("points:", trails[0][0])`,
        'Keep `4` trails in each row.',
        'keep = 1 ~> keep = 4',
        'points: 1',
      ),
    ),
    hands(
      'Shuffle it properly',
      'With 60 random moves, the puzzle gets hard. A search that’s only allowed to look at 1,000 boards needs a good guess.',
      sim(
        'slide',
        { steps: 60, hint: 'wrong' },
        'Solve it with at most 1,000 boards.',
        'solved=1 opened<=1000',
      ),
    ),
  ],
  1080: [
    hands(
      'A traffic jam on the route',
      'The usual way from Dell to Moor runs through Knox. Put a jam on one of its roads, so that it takes three times as long, and let the search react.',
      sim(
        'atlas',
        { from: 3, to: 11, way: 1, factor: 1, jams: [] },
        'Pick “Traffic jam”, tap a road on the route, and search again until the trip gets longer.',
        'jams>=1 found=1 cost>=302',
      ),
    ),
    hands(
      'Why not store every answer?',
      'The laziest idea: work out each possible trip once and look it up from then on. The program calculates how big this table would be.',
      js(
        `const places = 1000 // try 18_000_000
const bytesPerTrip = 4

// Every place to every other one
const trips = places * places
let size = trips * bytesPerTrip

const units = ['bytes', 'KB', 'MB', 'GB', 'TB', 'PB']
let unit = 0
while (size >= 1000 && unit < 5) {
  size /= 1000
  unit++
}
console.log('trips:', trips.toLocaleString())
console.log('table:', Math.round(size), units[unit])`,
        'Take Western Europe with its `18_000_000` places.',
        'const places = 1000 ~> const places = 18_000_000',
        'table: 1 PB',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
