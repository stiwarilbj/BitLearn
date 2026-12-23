import { hands, lab, sim, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  65: [
    hands(
      'Similar in what?',
      'Three shoppers, two columns. By the number of purchases, one pair looks like twins. By what they spend, another pair does.',
      python(
        `shoppers = {"Ann": {"purchases": 4, "spent": 300},
            "Ben": {"purchases": 5, "spent": 40},
            "Cem": {"purchases": 19, "spent": 310}}
column = "purchases"  # try "spent"

def gap(pair):
    a, b = pair
    return abs(shoppers[a][column] - shoppers[b][column])

pairs = [("Ann", "Ben"), ("Ann", "Cem"), ("Ben", "Cem")]
for pair in pairs:
    print(pair, "differ by", gap(pair))
print("closest:", " + ".join(min(pairs, key=gap)))`,
        'Compare what they spend: set `column` to `"spent"`.',
        'column = "purchases" ~> column = "spent"',
        'closest: Ann + Cem',
      ),
    ),
    hands(
      'List every close pair',
      'You have to say where “close” ends. The query lists every pair within that limit. Make it larger and strangers become friends.',
      sql(
        `-- Pair every shopper with every other one, once.
SELECT a.name AS one, b.name AS other,
       ABS(a.purchases - b.purchases) AS gap
FROM shoppers a
JOIN shoppers b ON a.name < b.name
WHERE gap <= 2 -- try 15
ORDER BY gap;`,
        'Be more generous: change the limit to `15`.',
        '<= 2 ~> <= 15',
        'Ben | Dia',
        'shoppers(name, purchases): Ann, 4; Ben, 5; Cem, 20; Dia, 19',
      ),
    ),
  ],
  66: [
    hands(
      'Everyone walks to the nearest truck',
      'Two ice cream trucks on a beach. Each person measures both distances and picks the shorter one. That’s the first half of k-means.',
      python(
        `trucks = {"A": 2, "B": 9}  # try 5 for B
people = [1, 3, 4, 7, 10]

for person in people:
    nearest = min(trucks, key=lambda t: abs(trucks[t] - person))
    print(person, "goes to", nearest)`,
        'Move truck B to `5`. Who changes their mind?',
        '"B": 9 ~> "B": 5',
        '4 goes to B',
      ),
    ),
    hands(
      'Where does the border run?',
      'Between two trucks there’s a spot where both are equally far away. One step to either side decides where you go.',
      lab('Put the border exactly between the two centers.'),
    ),
  ],
  67: [
    hands(
      'Move to the middle',
      'The second half of k-means: each truck drives to the average of its customers. Someone far away pulls it along.',
      js(
        `const customers = [2, 3, 10] // try 4 at the end

const total = customers.reduce((sum, c) => sum + c, 0)
const spot = total / customers.length

console.log('new spot:', spot)
for (const c of customers) {
  console.log('customer at', c, 'walks', Math.abs(c - spot))
}`,
        'Move the last customer closer: change the `10` to `4`.',
        '[2, 3, 10] ~> [2, 3, 4]',
        'new spot: 3',
      ),
    ),
    hands(
      'Find the best parking spot',
      'Three customers, and far walks count much more than short ones. Slide the truck and watch the total.',
      lab('Move the center to where the total is smallest.'),
    ),
  ],
  68: [
    hands(
      'Lucky and unlucky starts',
      `The same dots, the same method, two different starts. One ends with tight groups. The other gets stuck.

That’s why real programs start several times and keep the cheapest result.`,
      python(
        `dots = [0, 1, 10, 11, 20, 21]
start = [0, 1, 10]  # try 0, 10, 20

centers = list(start)
for step in range(10):
    groups = [[] for _ in centers]
    for dot in dots:
        gaps = [abs(dot - c) for c in centers]
        groups[gaps.index(min(gaps))].append(dot)
    # Every center moves to the middle of its group.
    centers = [sum(g) / len(g) for g in groups]

cost = sum((dot - c) ** 2 for g, c in zip(groups, centers)
           for dot in g)
print("groups:", groups)
print("cost:", round(cost))`,
        'Try the other start: `[0, 10, 20]`.',
        'start = [0, 1, 10] ~> start = [0, 10, 20]',
        'cost: 2',
      ),
    ),
    hands(
      'Do the groups come back?',
      'Run it with different starts and compare. If two people end up together every time, that’s worth something. If it changes, be careful.',
      python(
        `# Four runs. The numbers are only names, they mean nothing.
runs = [
    {"Ann": 1, "Bo": 1, "Cy": 2},
    {"Ann": 2, "Bo": 2, "Cy": 1},
    {"Ann": 1, "Bo": 1, "Cy": 1},
    {"Ann": 3, "Bo": 3, "Cy": 2},
]
pair = ("Ann", "Bo")  # try ("Bo", "Cy")

a, b = pair
together = sum(run[a] == run[b] for run in runs)
print(a, "and", b, "together in", together, "of 4 runs")`,
        'Compare the two who differ: set `pair` to `("Bo", "Cy")`.',
        'pair = ("Ann", "Bo") ~> pair = ("Bo", "Cy")',
        'together in 1 of 4',
      ),
    ),
  ],
  69: [
    hands(
      'The curve with an elbow',
      'Every extra group lowers the cost, because the walks get shorter. The question is by how much. At some point it stops being worth it.',
      python(
        `dots = [1, 2, 3, 21, 22, 23]  # try 1, 2, 11, 12, 21, 22

def cost(group):
    middle = sum(group) / len(group)
    return sum((dot - middle) ** 2 for dot in group)

# The widest gaps come first. That's where we cut.
gaps = sorted(range(1, 6), key=lambda i: dots[i - 1] - dots[i])

costs = []
for k in range(1, 6):
    ends = [0] + sorted(gaps[:k - 1]) + [6]
    groups = [dots[a:b] for a, b in zip(ends, ends[1:])]
    costs.append(sum(cost(group) for group in groups))
    print(k, "groups cost", round(costs[-1]))
chart(costs, "Cost for 1 to 5 groups")`,
        'Make three crowds: use `[1, 2, 11, 12, 21, 22]`.',
        '[1, 2, 3, 21, 22, 23] ~> [1, 2, 11, 12, 21, 22]',
        '2 groups cost 102',
      ),
    ),
    hands(
      'Tiny groups are shaky',
      'With many groups, some hold only a handful of people. The average of three people can change a lot when one of them leaves.',
      js(
        `const people = 200
const groups = 40 // try 4

const each = people / groups
console.log(each, 'people each')

// How far one unusual person can pull the group's average
const pull = 100 / each
console.log('one person can move it by', pull.toFixed(1), '%')`,
        'Use fewer groups: set `groups` to `4`.',
        'const groups = 40 ~> const groups = 4',
        '50 people each',
      ),
    ),
  ],
  70: [
    hands(
      'Look at the shadow',
      'Drop the y value of every point, and only its shadow on the x axis is left. Some points that were far apart now lie on top of each other.',
      python(
        `points = {"A": (2, 1), "B": (2, 6), "C": (8, 1)}
keep = "x"  # try "y"

shadow = {}
for name, (x, y) in points.items():
    shadow[name] = x if keep == "x" else y
print("shadows:", shadow)

for a, b in ("AB", "AC"):
    print(a, "and", b + ":", abs(shadow[a] - shadow[b]), "apart")`,
        'Keep the other one: set `keep` to `"y"`.',
        'keep = "x" ~> keep = "y"',
        'A and B: 5 apart',
      ),
    ),
    hands(
      'Turn the wall',
      'You choose the direction the light comes from. A good one keeps the points apart. A bad one piles them up.',
      sim(
        'shadow',
        { angle: 150 },
        'Turn the line until the shadow keeps at least 90% of the spread.',
        'kept>=90',
      ),
    ),
  ],
  71: [
    hands(
      'Which direction is the longest?',
      'Measure how spread out the points are along every direction. The widest one is the first principal component.',
      python(
        `import math
points = [(3, 3), (1, 0), (-1, 0), (-3, -3)]

spreads = []
for degrees in range(0, 180, 5):
    a = math.radians(degrees)
    # How far along this direction does each point lie?
    along = [x * math.cos(a) + y * math.sin(a) for x, y in points]
    spreads.append(sum(v * v for v in along))

best = spreads.index(max(spreads)) * 5
print("widest at", best, "degrees")
chart(spreads, "Spread for each direction from 0 to 175")`,
        'Lean the points the other way: change `(3, 3)` to `(3, -3)` and `(-3, -3)` to `(-3, 3)`.',
        `(3, 3), ~> (3, -3),
(-3, -3)] ~> (-3, 3)]`,
        'widest at 135',
      ),
    ),
    hands(
      'Two numbers become one',
      `Height and arm length nearly say the same. One number along the diagonal keeps almost everything, and you can go back from it.

The rebuilt values are close, not exact. What’s missing is the part you threw away.`,
      js(
        `const person = [180, 178] // height, arm span. Try 180, 150

// One number: how far along the diagonal?
const size = (person[0] + person[1]) / 2
const rebuilt = [size, size]
console.log('kept:', size, '-> rebuilt:', rebuilt)

const lost = Math.hypot(person[0] - size, person[1] - size)
console.log('lost:', Math.round(lost))`,
        'Try someone unusual: change `[180, 178]` to `[180, 150]`.',
        '[180, 178] ~> [180, 150]',
        'lost: 21',
      ),
    ),
  ],
  72: [
    hands(
      'Average or middle?',
      'The cluster holds 2, 3 and 100. Which center is better? That depends on what a long walk costs.',
      python(
        `cluster = [2, 3, 100]
power = 1  # 1 = plain distance, try 2 = squared

costs = {}
for center in (3, 35):  # the middle value and the average
    costs[center] = sum(abs(v - center) ** power for v in cluster)
    print("center", center, "costs", costs[center])
print("better:", min(costs, key=costs.get))`,
        'Count squared walks: set `power` to `2`.',
        'power = 1 ~> power = 2',
        'better: 35',
      ),
    ),
    hands(
      'A center that ignores the crowd’s edge',
      'Here plain distances count. Slide the center and see that the far point on the right has no more say than the one on the left.',
      lab('Find the center with the smallest total distance.'),
    ),
  ],
} as Record<number, [Page, Page]>
