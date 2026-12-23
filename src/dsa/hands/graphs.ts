import { hands, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  241: [
    hands(
      'Two steps closer',
      'The search spreads like a ripple. First come all friends of Ann, then their friends, and so on. The first time it reaches someone, it has found the shortest way.',
      python(
        `friends = {
    "Ann": ["Bo"],  # add "Di"
    "Bo": ["Ann", "Cy"],
    "Cy": ["Bo", "Di"],
    "Di": ["Cy", "Eve"],
    "Eve": ["Di"],
}

steps = {"Ann": 0}
line = ["Ann"]
while line:
    person = line.pop(0)  # the one who waited longest
    for friend in friends[person]:
        if friend not in steps:
            steps[friend] = steps[person] + 1
            line.append(friend)
print(steps)`,
        'Di knows Eve. Introduce Ann to Di.',
        '"Ann": ["Bo"],  # add "Di" ~> "Ann": ["Bo", "Di"],',
        "'Eve': 2",
      ),
    ),
    hands(
      'Rings around the start',
      'Every cell shows how many steps it is away from the start. The search spreads like a ripple, one ring after another.',
      python(
        `from collections import deque
town = [".....", "###.#", "....."]  # try "#####"

steps = {(0, 0): 0}
line = deque([(0, 0)])
while line:
    r, c = line.popleft()
    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
        free = 0 <= nr < 3 and 0 <= nc < 5 and town[nr][nc] == "."
        if free and (nr, nc) not in steps:
            steps[nr, nc] = steps[r, c] + 1  # one ring further out
            line.append((nr, nc))

grid([[steps.get((r, c), "#" if town[r][c] == "#" else "?")
       for c in range(5)] for r in range(3)], "Steps from the corner")
print("bottom left:", steps.get((2, 0), "can't reach the bottom"))`,
        'Close the gap in the wall: change the `.` in the second row to `#`.',
        '"###.#" ~> "#####"',
        "can't reach the bottom",
      ),
    ),
  ],
  242: [
    hands(
      'One branch to the end',
      'Go to the first neighbor, then to its first neighbor, and so on. Only when you’re stuck do you go back and try the next one.',
      python(
        `roads = {"A": ["B", "C"], "B": ["D"], "C": ["E"], "D": [], "E": []}
order = []

def explore(place):
    order.append(place)
    print("  " * len(order) + "in", place)
    for neighbor in roads[place]:
        if neighbor not in order:
            explore(neighbor)
    # Coming back is what makes room for the next branch.

explore("A")
print(*order)`,
        'Visit C first: change `"A": ["B", "C"]` to `"A": ["C", "B"]`.',
        '"A": ["B", "C"] ~> "A": ["C", "B"]',
        'A C E B D',
      ),
    ),
    hands(
      'Walk through the maze',
      'The path goes as deep as it can. The numbers show in which order the cells were visited. This isn’t the shortest way, just a way.',
      js(
        `const maze = ['....', '.###', '....']
const [right, down, left, up] = [[0, 1], [1, 0], [0, -1], [-1, 0]]
const directions = [right, down, left, up] // try down first

const order = {}
let count = 0
function walk(r, c) {
  if (maze[r]?.[c] !== '.' || order[[r, c]]) return false
  order[[r, c]] = ++count
  if (r === 2 && c === 3) return true // the exit
  return directions.some(([dr, dc]) => walk(r + dr, c + dc))
}
walk(0, 0)
grid(
  maze.map((row, r) => [...row].map((s, c) => order[[r, c]] ?? s)),
  'The order of the visits',
)
console.log('visited:', count)`,
        'Try another order of directions: put `down` first.',
        'const directions = [right, down, left, up] ~> const directions = [down, right, left, up]',
        'visited: 6',
      ),
    ),
  ],
  243: [
    hands(
      'How many circles of friends?',
      'Start with anyone and mark everybody you can reach. If somebody is left over, they belong to another circle, so start again there.',
      python(
        `people = [1, 2, 3, 4, 5, 6, 7]
friendships = [(1, 2), (2, 3), (4, 5)]  # add (3, 4)

marked, circles = set(), 0
for person in people:
    if person in marked:
        continue
    circles += 1
    group = [person]
    for p in group:  # the list grows while we walk through it
        for a, b in friendships + [(b, a) for a, b in friendships]:
            if a == p and b not in group:
                group.append(b)
    marked.update(group)
    print("circle", circles, group)
print("circles:", circles)`,
        'Introduce 3 to 4: add `(3, 4)` to the friendships.',
        '(4, 5)] ~> (4, 5), (3, 4)]',
        'circles: 3',
      ),
    ),
    hands(
      'A color for every group',
      'Each island of connected computers gets its own color. Two colors never touch, or they would be the same group.',
      js(
        `const office = ['x...x', 'xx.xx', '....x', 'x....'] // try 'xxxxx'
const colors = ['blue', 'green', 'orange', 'red']
const painted = office.map((row) => [...row])

function paint(r, c, color) {
  if (painted[r]?.[c] !== 'x') return
  painted[r][c] = color
  // Hand the same color to everyone next to you.
  paint(r + 1, c, color)
  paint(r - 1, c, color)
  paint(r, c + 1, color)
  paint(r, c - 1, color)
}
let networks = 0
office.forEach((row, r) =>
  [...row].forEach((_, c) => {
    if (painted[r][c] === 'x') paint(r, c, colors[networks++])
  }),
)
grid(painted, 'Every network has its own color')
console.log('networks:', networks)`,
        'Connect the two groups: change the `.` in the middle to `x`.',
        "'xx.xx' ~> 'xxxxx'",
        'networks: 2',
      ),
    ),
  ],
  244: [
    hands(
      'Flood one island after another',
      'Find a piece of land and flood everything connected to it. That was one island. Repeat until there’s only water.',
      python(
        `world = [list(row) for row in ["xx.x",  # try "xxxx"
                               "x..x",
                               "..x."]]

def flood(r, c):
    if not (0 <= r < 3 and 0 <= c < 4) or world[r][c] != "x":
        return  # off the map, or water already
    world[r][c] = islands
    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        flood(r + dr, c + dc)

islands = 0
for r in range(3):
    for c in range(4):
        if world[r][c] == "x":
            islands += 1
            flood(r, c)
grid(world, "Every island has its number")
print("islands:", islands)`,
        'Build a bridge: change the `.` in the first row to `x`.',
        '["xx.x", ~> ["xxxx",',
        'islands: 2',
      ),
    ),
    hands(
      'Do corners count?',
      'Two pieces of land touch at a corner. Are they one island or two? One list of directions decides it.',
      js(
        `const corners = false // try true
const map = ['xx..', '..x.', 'x.xx']

const steps = [[0, 1], [1, 0], [0, -1], [-1, 0]]
if (corners) steps.push([1, 1], [1, -1], [-1, 1], [-1, -1])

const seen = new Set()
function flood(r, c) {
  const key = r + ',' + c
  if (map[r]?.[c] !== 'x' || seen.has(key)) return
  seen.add(key)
  for (const [dr, dc] of steps) flood(r + dr, c + dc)
}
flood(0, 0)
const color = (r, c) => (seen.has(r + ',' + c) ? 'green' : 'gray')
const land = [...map].map((row, r) =>
  [...row].map((s, c) => (s === 'x' ? color(r, c) : s)),
)
grid(land, 'Green belongs to the first island')
console.log('size of the first island:', seen.size)`,
        'Allow corners: set `corners` to `true`.',
        'const corners = false ~> const corners = true',
        'size of the first island: 5',
      ),
    ),
  ],
  245: [
    hands(
      'Remove the impossible rule',
      'Each step waits for others. Whoever waits for nothing may start, and finishing a step can free the next one. If steps are left over and none is free, the plan has a circle.',
      python(
        `waits_for = {
    "mix":   [],
    "bake":  ["mix", "eat"],  # eat first?
    "frost": ["bake"],
    "eat":   ["frost"],
}

done = []
while len(done) < len(waits_for):
    free = [s for s in waits_for if s not in done
            and all(w in done for w in waits_for[s])]
    if not free:
        print("stuck! nothing is free")
        break
    done.append(free[0])
print("order:", done)`,
        'You don’t have to eat the cake before you bake it. Remove `eat` from that line.',
        '["mix", "eat"],  # eat first? ~> ["mix"],',
        "order: ['mix', 'bake', 'frost', 'eat']",
      ),
    ),
    hands(
      'Who’s next?',
      'Each task counts how many others it waits for. Whoever is at zero can start. Finishing a task lowers the numbers of everyone who waited for it.',
      js(
        `const rules = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D']] // add D, A
const waits = { A: 0, B: 0, C: 0, D: 0 }
for (const [, later] of rules) waits[later]++

const ready = Object.keys(waits).filter((t) => waits[t] === 0)
const done = []
while (ready.length) {
  const task = ready.shift()
  done.push(task)
  for (const [first, later] of rules) {
    // One less to wait for. At zero, it can start.
    if (first === task && --waits[later] === 0) ready.push(later)
  }
}
console.log(done.join(' -> ') || '(nobody can start)')
const all = done.length === 4
console.log(all ? 'all done' : \`a circle! Done: \${done.length} of 4\`)`,
        "Add a rule that closes a circle: `('D', 'A')`.",
        "['C', 'D']] ~> ['C', 'D'], ['D', 'A']]",
        'a circle! Done: 0 of 4',
      ),
    ),
  ],
  246: [
    hands(
      'Two clubs become one',
      'Everyone follows somebody, and at the top stands the speaker. To join two clubs, one speaker starts to follow the other.',
      python(
        `follows = {name: name for name in ["Ana", "Ben", "Cy", "Dee", "Eli"]}

def speaker(name):
    while follows[name] != name:
        name = follows[name]  # one step up
    return name

clubs = 5
for a, b in [("Ana", "Ben"), ("Ben", "Cy"), ("Dee", "Eli")]:
    if speaker(a) == speaker(b):
        print(a, "and", b, "are in the same club already")
        continue
    follows[speaker(b)] = speaker(a)
    clubs -= 1
    print(a, "and", b, "joined, clubs left:", clubs)`,
        'Join two who are already together: use `("Ana", "Cy")` as the last pair.',
        '("Dee", "Eli")] ~> ("Ana", "Cy")]',
        'same club already',
      ),
    ),
    hands(
      'A thousand questions, one long walk',
      'Asking for the speaker can be a long walk. So everybody on the way gets a direct link to the top. The next question is quick.',
      js(
        `const shortcuts = false // try true
const follows = Array.from({ length: 101 }, (_, i) => Math.max(0, i - 1))
let steps = 0

function speaker(n) {
  if (follows[n] === n) return n
  steps++
  const top = speaker(follows[n])
  if (shortcuts) follows[n] = top // skip everybody in between
  return top
}
for (let q = 0; q < 1000; q++) speaker(100)
console.log('1000 questions:', steps, 'steps')`,
        'Turn on the shortcuts: set `shortcuts` to `true`.',
        'const shortcuts = false ~> const shortcuts = true',
        '1000 questions: 1099 steps',
      ),
    ),
  ],
  247: [
    hands(
      'The detour that’s faster',
      'The direct road from A to B is 8 km. Through C, it’s only 3. Dijkstra always continues from the closest place, so it finds the detour in time.',
      python(
        `from heapq import heappop, heappush
roads = {"A": {"B": 8, "C": 2}, "C": {"B": 1, "D": 7},  # try 9
         "B": {"D": 3}, "D": {}}

best, heap = {}, [(0, "A")]
while heap:
    km, place = heappop(heap)  # the closest one so far
    if place in best:
        continue  # an old, longer offer
    best[place] = km
    print("closest is", place, "with", km)
    for neighbor, length in roads[place].items():
        heappush(heap, (km + length, neighbor))

for place in "BD":
    print(place + ":", best[place])`,
        'Make the way to C longer: change `"C": 2` to `"C": 9`.',
        '"A": {"B": 8, "C": 2} ~> "A": {"B": 8, "C": 9}',
        'B: 8',
      ),
    ),
    hands(
      'A map with mud',
      'Every cell has a price. The numbers show how expensive it is to get there from the upper left corner. Mud is worth a detour, if it isn’t too long.',
      js(
        `const mud = 9 // try 1
const map = ['.mm.', '.mm.', '....', 'mmm.'] // m is mud
const price = (r, c) => (map[r][c] === 'm' ? mud : 1)

const cost = map.map((row) => [...row].map(() => Infinity))
const heap = [[0, 0, 0]]
while (heap.length) {
  heap.sort((a, b) => a[0] - b[0]) // a simple stand-in for a heap
  const [km, r, c] = heap.shift()
  if (km >= cost[r][c]) continue
  cost[r][c] = km
  for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]])
    if (map[y]?.[x]) heap.push([km + price(y, x), y, x])
}
grid(cost, 'Cost from the upper left corner')
console.log('to the upper right:', cost[0][3])`,
        'Dry the mud: set `mud` to `1`.',
        'const mud = 9 ~> const mud = 1',
        'to the upper right: 3',
      ),
    ),
  ],
  248: [
    hands(
      'All exits at once',
      'Don’t start one search for every room. Put all the exits into the line at the beginning, and let their ripples spread together.',
      python(
        `from collections import deque
house = ["E...", ".##.", "...."]  # try "...E" in the third row

line, steps = deque(), {}
for r in range(3):
    for c in range(4):
        if house[r][c] == "E":
            steps[r, c] = 0  # every exit starts with 0
            line.append((r, c))
while line:
    r, c = line.popleft()
    for y, x in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
        inside = 0 <= y < 3 and 0 <= x < 4
        if inside and house[y][x] != "#" and (y, x) not in steps:
            steps[y, x] = steps[r, c] + 1
            line.append((y, x))
grid([[steps.get((r, c), "#") for c in range(4)] for r in range(3)])
print("farthest:", max(steps.values()))`,
        'Open a second exit: change the last `.` of the third row to `E`.',
        '"...."] ~> "...E"]',
        'farthest: 2',
      ),
    ),
    hands(
      'One search or sixty?',
      'Asking from every room gives the same answer. It just takes many more steps. Compare the two on a larger house.',
      python(
        `size = 8  # try 20
exits = [(0, 0), (size - 1, size - 1)]
rooms = [(r, c) for r in range(size) for c in range(size)]

one_by_one = 0
for r, c in rooms:
    # A search from this room visits everything up to the exit.
    near = min(abs(r - a) + abs(c - b) for a, b in exits)
    one_by_one += sum(abs(r - y) + abs(c - x) <= near
                      for y, x in rooms)

print("one search per room:", one_by_one, "visits")
print("all exits together:", len(rooms), "visits")`,
        'Make the house larger: set `size` to `20`.',
        'size = 8 ~> size = 20',
        'together: 400 visits',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
