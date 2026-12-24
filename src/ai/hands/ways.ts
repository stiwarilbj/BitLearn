import { hands, sim, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1065: [
    hands(
      'Four liters without a measuring cup',
      'Two jugs, one for 5 liters and one for 3, and a tap. Nothing is marked. Every amount in the two jugs is a state, and every pour leads to another one.',
      sim(
        'jugs',
        { a: 5, b: 3, goal: 4, map: true },
        'Get exactly 4 liters into the big jug, and watch your way on the map.',
        'goal=1',
      ),
    ),
    hands(
      'Let the rules draw the map',
      'The program only knows the start and what’s forbidden. It finds all the safe states of the river crossing on its own. What changes if the wolf is on a diet?',
      python(
        `forbidden = [{"wolf", "goat"}, {"goat", "cabbage"}]
# try deleting {"wolf", "goat"}

start = frozenset(["farmer", "wolf", "goat", "cabbage"])
def safe(left):
    right = start - left
    alone = right if "farmer" in left else left
    return not any(pair <= alone for pair in forbidden)

states, line = {start}, [start]
for left in line:
    side = left if "farmer" in left else start - left
    for cargo in side:         # the farmer alone, or with cargo
        moving = {"farmer", cargo}
        new = frozenset(left ^ moving)
        if safe(new) and new not in states:
            states.add(new)
            line.append(new)
print("safe states you can reach:", len(states))`,
        'Let the wolf be a vegetarian: delete `{"wolf", "goat"}` and its comma.',
        'forbidden = [{"wolf", "goat"}, {"goat", "cabbage"}] ~> forbidden = [{"goat", "cabbage"}]',
        'safe states you can reach: 12',
      ),
    ),
  ],
  1066: [
    hands(
      'How far apart are two people?',
      'The ring starts with Ana. Everyone she knows is one step away, their friends are two, and so on. A single new friendship can bring people much closer.',
      python(
        `friends = {"Ana": ["Ben", "Cy"], "Ben": ["Ana", "Dee"],
           "Cy": ["Ana", "Dee"], "Dee": ["Ben", "Cy", "Eli"],
           "Eli": ["Dee", "Fay"], "Fay": ["Eli"]}
# try adding "Fay" to Ana's list

steps = {"Ana": 0}
line = ["Ana"]
while line:
    person = line.pop(0)        # always from the front
    for friend in friends[person]:
        if friend not in steps:
            steps[friend] = steps[person] + 1
            line.append(friend)  # always to the back
print(steps)
print("Ana to Fay:", steps["Fay"])`,
        'Let Ana know `"Fay"` directly.',
        '"Ana": ["Ben", "Cy"] ~> "Ana": ["Ben", "Cy", "Fay"]',
        'Ana to Fay: 1',
      ),
    ),
    hands(
      'Watch the ring spread',
      'Blue squares have been looked at, and green ones are waiting in line. Build walls or take them away, and see how the ring flows around them.',
      sim(
        'maze',
        { way: 'bfs' },
        'Put up walls so that the shortest way costs at least 30.',
        'found=1 cost>=30',
      ),
    ),
  ],
  1067: [
    hands(
      'A long way to a close goal',
      'The same map, but this time the search dives. Look at how far it runs, and what kind of way it brings home.',
      sim(
        'maze',
        { way: 'dfs' },
        'Let it find its way. Then switch to a search whose way costs less than 20.',
        'found=1 cost<20',
      ),
    ),
    hands(
      'One word makes the difference',
      '`pop()` takes the last entry of a list, and `pop(0)` the first one. Swap them, and a dive turns into a ring.',
      python(
        `tunnels = {"In": ["A", "B"], "A": ["A1", "A2"], "A1": ["A9"],
           "A2": [], "A9": [], "B": ["Out", "B2"],
           "B2": [], "Out": []}

waiting = [["In"]]
looked = []
while waiting:
    way = waiting.pop()    # try pop(0)
    place = way[-1]
    looked.append(place)
    if place == "Out":
        break
    # Reversed, so that the first tunnel ends up on top
    for tunnel in reversed(tunnels[place]):
        waiting.append(way + [tunnel])

print("looked at:", " ".join(looked))
print("way:", " > ".join(way))`,
        'Take the oldest entry instead: write `pop(0)`.',
        'waiting.pop() ~> waiting.pop(0)',
        'looked at: In B A B2 Out',
      ),
    ),
  ],
  1068: [
    hands(
      'Give it more leash',
      'The dog dives, but never deeper than the leash allows. You can see how much work each round repeats.',
      python(
        `goal = 13  # try 100

def dive(number, leash):
    global looked
    looked += 1
    if number == goal:
        return [number]
    if leash == 0:
        return None
    # From each number, you can double or add one.
    for new in (number * 2, number + 1):
        way = dive(new, leash - 1)
        if way:
            return [number] + way

leash, way = 0, None
while not way:
    looked = 0
    way = dive(1, leash)
    print("leash", leash, "looked at", looked)
    leash += 1
print(way)`,
        'Get to `100` instead.',
        'goal = 13 ~> goal = 100',
        '[1, 2, 3, 6, 12, 24, 25, 50, 100]',
      ),
    ),
    hands(
      'What has to fit in memory',
      'This compares the most places that a ring and a leash have to remember at the same time. The options per step decide how fast the ring explodes.',
      js(
        `const options = 2 // try 10
const depth = 6

// The ring keeps the whole outer edge.
const ring = options ** depth
// The leash keeps one way, plus the skipped options.
const leash = options * depth

console.log('ring:  ' + ring.toLocaleString() + ' places')
console.log('leash: ' + leash + ' places')
console.log('ratio: ' + Math.round(ring / leash).toLocaleString())`,
        'Allow `10` options per step.',
        'const options = 2 ~> const options = 10',
        'ring:  1,000,000 places',
      ),
    ),
  ],
  1069: [
    hands(
      'Water on a map',
      'The towns are opened in the order of their distance from the start. The number in each town tells you when it was its turn.',
      sim(
        'atlas',
        { from: 7, to: 4, way: 1, factor: 0 },
        'Search from Hill to Elm and count the towns it has to open.',
        'found=1 opened>=12',
      ),
    ),
    hands(
      'What does cheap mean?',
      'The search doesn’t care what the numbers stand for. Give it minutes, and it finds the fastest way. Give it dollars, and it finds the cheapest.',
      js(
        `// from, to, minutes, dollars
const roads = [['A', 'B', 10, 9], ['B', 'D', 10, 9],
  ['A', 'C', 30, 1], ['C', 'D', 25, 0]]
const count = 2 // 2 = minutes, try 3 = dollars

const waiting = [{ at: 'A', cost: 0, way: 'A' }]
while (waiting.length) {
  waiting.sort((a, b) => a.cost - b.cost)
  const now = waiting.shift() // the cheapest so far
  if (now.at === 'D') {
    console.log(now.way, 'costs', now.cost)
    break
  }
  for (const road of roads)
    if (road[0] === now.at)
      waiting.push({ at: road[1], cost: now.cost + road[count],
        way: now.way + ' > ' + road[1] })
}`,
        'Count dollars: use column `3`.',
        'const count = 2 ~> const count = 3',
        'A > C > D costs 1',
      ),
    ),
  ],
  1070: [
    hands(
      'With and without a list',
      'Ten steps through a grid of streets. Without a list, the program opens the same corners over and over again.',
      python(
        `remember = False  # try True

line, seen, opened = [(0, 0)], set(), 0
for step in range(7):
    next_line = []
    for x, y in line:
        if remember and (x, y) in seen:
            continue
        seen.add((x, y))
        opened += 1
        # Up, down, left and right
        next_line += [(x + 1, y), (x - 1, y),
                      (x, y + 1), (x, y - 1)]
    line = next_line

print("corners opened:", opened)
print("different ones:", len(seen))`,
        'Let it remember: set it to `True`.',
        'remember = False ~> remember = True',
        'corners opened: 85',
      ),
    ),
    hands(
      'The same hand of cards',
      'To the computer, `7,K` and `K,7` are two different texts. Sort the cards before you write them down, and it notices that they’re the same.',
      js(
        `const hands = [['K', '7'], ['7', 'K'], ['7', '7'], ['K', '7']]

// What gets written on the list
const name = (cards) => cards.join() // try [...cards].sort().join()

const seen = new Set()
for (const cards of hands) {
  const known = seen.has(name(cards))
  console.log(cards.join(), known ? 'known, skip it' : 'new')
  seen.add(name(cards))
}
console.log('different hands:', seen.size)`,
        'Sort the cards first: use `[...cards].sort().join()`.',
        '(cards) => cards.join() // ~> (cards) => [...cards].sort().join() //',
        'different hands: 2',
      ),
    ),
  ],
  1071: [
    hands(
      'Two teams dig a tunnel',
      'From the start, you can double a number or add one. From the goal, you can go the other way: halve it or subtract one. The program counts how many numbers each method looks at.',
      python(
        `both_ends = False  # try True
start, goal = 1, 700

def ahead(n): return [n * 2, n + 1]
def back(n): return [n - 1] + ([n // 2] if n % 2 == 0 else [])

left, right = {start}, {goal}
edge_l, edge_r = [start], [goal]
steps = 0
while not left & right:          # until they meet
    steps += 1
    if both_ends and len(edge_r) < len(edge_l):
        edge_r = [m for n in edge_r for m in back(n)]
        right |= set(edge_r)
    else:
        edge_l = [m for n in edge_l for m in ahead(n)]
        left |= set(edge_l)

print("met after", steps, "steps")
print("numbers looked at:", len(left) + len(right))`,
        'Let both teams dig.',
        'both_ends = False ~> both_ends = True',
        '/looked at: \\d\\d$/',
      ),
    ),
    hands(
      'Count back from the flight',
      'Working backward is just subtraction. Start with the time that’s fixed, and take off one step after the other.',
      js(
        `const flight = 9 * 60 // 9:00 in minutes
const steps = [
  ['Boarding ends', 20],
  ['Security', 45], // try 90
  ['Train', 50],
  ['Shower and coffee', 40],
]

let time = flight
const clock = (m) =>
  Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0')

for (const [what, minutes] of steps) {
  time -= minutes // one step back
  console.log(clock(time), what)
}
console.log('Alarm at ' + clock(time))`,
        'It’s the holidays: plan `90` minutes for security.',
        "['Security', 45] ~> ['Security', 90]",
        'Alarm at 5:40',
      ),
    ),
  ],
  1072: [
    hands(
      'Ride a line as far as you like',
      'One step is a whole line here, so the ring counts changes. The network has just been extended. Does that help?',
      python(
        `lines = {"red": ["Airport", "Museum", "Harbor"],
         "blue": ["Museum", "Park"],
         "green": ["Stadium", "Park", "Zoo"]}
# try adding "Zoo" to the red line

start, goal = "Airport", "Zoo"
line = [(start, [])]
seen = {start}
while line:
    place, used = line.pop(0)
    if place == goal:
        break
    for name, stops in lines.items():
        if place in stops:
            for stop in stops:   # any stop on this line
                if stop not in seen:
                    seen.add(stop)
                    line.append((stop, used + [name]))
print(" > ".join(used))
print("changes:", len(used) - 1)`,
        'Extend the red line to `"Zoo"`.',
        '"Museum", "Harbor"] ~> "Museum", "Harbor", "Zoo"]',
        'changes: 0',
      ),
    ),
    hands(
      'Rings in a database',
      'SQL can search, too. A recursive query adds one ring after another. `WHERE changes < 1` cuts it off.',
      sql(
        `-- Lines you can get to from the red one
WITH RECURSIVE ring(line, changes) AS (
  SELECT 'red', 0
  UNION
  SELECT b.line, ring.changes + 1
  FROM ring
  JOIN stops a ON a.line = ring.line
  JOIN stops b ON b.stop = a.stop
  WHERE changes < 1
)
SELECT line, MIN(changes) AS changes
FROM ring GROUP BY line ORDER BY 2, 1`,
        'Allow up to `2` changes.',
        'WHERE changes < 1 ~> WHERE changes < 2',
        '/green.*2/',
        `stops(line, stop): red, Airport; red, Museum; red, Harbor; blue, Museum; blue, Park; green, Stadium; green, Park; green, Zoo`,
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
