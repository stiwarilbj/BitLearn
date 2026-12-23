import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  57: [
    hands(
      'Who’s closest?',
      `You stand at 5 on a street. Five neighbors live at other numbers. Sort them by distance, and the first few are the ones you’d ask.

That’s all there is to it. The method keeps the examples and looks up the nearest ones when a question comes in.`,
      python(
        `houses = {"Ann": 1, "Ben": 4, "Cem": 7, "Dia": 12, "Eli": 10}
you = 5  # try 9

def distance(name):
    return abs(houses[name] - you)

nearest_first = sorted(houses, key=distance)
for name in nearest_first:
    print(name, "is", distance(name), "away")
print("nearest:", nearest_first[0])`,
        'Move to number `9`. Who is next door now?',
        'you = 5 ~> you = 9',
        'nearest: Eli',
      ),
    ),
    hands(
      'Ask more people',
      'The nearest neighbor doesn’t agree with the ones a little further out. Each step adds the next closest voice to the vote.',
      lab('Ask just enough neighbors for blue to win the vote.'),
    ),
  ],
  58: [
    hands(
      'One wrong label next door',
      'The closest example was labeled by mistake. If you ask only that one, you repeat the mistake. A few more voices correct it.',
      python(
        `# Labels from nearest to farthest. The first one is a mistake.
labels = ["red", "blue", "blue", "blue", "red", "blue"]
k = 1  # try 3

asked = labels[:k]
answer = max(["red", "blue"], key=asked.count)

print("asked", k, ":", asked)
print("answer:", answer)`,
        'Ask three: set `k` to `3`.',
        'k = 1 ~> k = 3',
        'answer: blue',
      ),
    ),
    hands(
      'Watch the vote flip',
      'Ask more neighbors and the result can flip. That isn’t a bug. A larger circle reaches into other territory.',
      lab('Find the smallest odd number of voices that turns the vote red.'),
    ),
  ],
  59: [
    hands(
      'The straight way',
      'From one corner to another, go 3 across and 4 up. The direct line is shorter than walking both sides. Pythagoras tells you how long it is.',
      js(
        `const start = [1, 2]
const end = [4, 6] // try [7, 10]

const across = end[0] - start[0]
const up = end[1] - start[1]

// Square both sides, add them, take the root.
const straight = Math.sqrt(across ** 2 + up ** 2)
console.log('walking the streets:', across + up)
console.log('straight:', straight)`,
        'Go further: move `end` to `[7, 10]`.',
        'end = [4, 6] ~> end = [7, 10]',
        'straight: 10',
      ),
    ),
    hands(
      'A circle on squared paper',
      `All points at the same distance make a circle. The program checks every cell of a grid and marks those within reach.

Count the steps instead, as a taxi has to, and the circle turns into a diamond.`,
      python(
        `way = "straight"  # try "streets"
reach = 4

def distance(x, y):
    if way == "straight":
        return (x ** 2 + y ** 2) ** 0.5
    return abs(x) + abs(y)

rows = [["near" if distance(x, y) <= reach else "."
         for x in range(-5, 6)] for y in range(-5, 6)]
print("cells in reach:", sum(row.count("near") for row in rows))
grid(rows, "Everything within 4")`,
        'Drive a taxi: set `way` to `"streets"`.',
        'way = "straight" ~> way = "streets"',
        'cells in reach: 41',
      ),
    ),
  ],
  60: [
    hands(
      'Put both columns on the same scale',
      'Income is in dollars and age is in years, so a small gap in income drowns out a huge gap in age. The program looks for the person most like you. Run it before you change anything.',
      python(
        `you = (30, 50000)  # age, income
people = {"Ann": (31, 52000), "Bo": (75, 50100)}

scale_columns = False  # try True

def gap(a, b):
    age_gap = a[0] - b[0]
    income_gap = a[1] - b[1]
    if scale_columns:
        age_gap /= 50         # typical range of ages
        income_gap /= 100000  # typical range of incomes
    return (age_gap ** 2 + income_gap ** 2) ** 0.5

closest = min(people, key=lambda name: gap(you, people[name]))
print("most like you:", closest)`,
        'Set `scale_columns` to `True`.',
        'scale_columns = False ~> scale_columns = True',
        'most like you: Ann',
      ),
    ),
    hands(
      'The same people in other units',
      'Nobody changed. Only the unit of one column did, from meters to millimeters. Suddenly that column decides everything.',
      python(
        `# height in meters, age in years
people = {"Ben": (1.90, 31), "Cy": (1.71, 60)}
ann = (1.70, 30)
per_meter = 1  # 1 = meters, try 1000 = millimeters

def distance(person):
    height = (person[0] - ann[0]) * per_meter
    age = person[1] - ann[1]
    return (height ** 2 + age ** 2) ** 0.5

for name, person in people.items():
    print(name, "is", round(distance(person), 1), "away")
closest = min(people, key=lambda name: distance(people[name]))
print("closest to Ann:", closest)`,
        'Switch the unit: set `per_meter` to `1000`.',
        'per_meter = 1 ~> per_meter = 1000',
        'closest to Ann: Cy',
      ),
    ),
  ],
  61: [
    hands(
      'The widest street',
      `Any line between the two groups works on the known points. The best one keeps the most distance from both sides.

The gap to the nearest point is called the margin. A wide margin leaves room for new points that are a little off.`,
      python(
        `blue = [1, 2, 3]
red = [9, 11, 14]  # try 13 instead of 9

best_line, best_margin = None, 0
for step in range(0, 31):
    line = step / 2
    if max(blue) < line < min(red):
        # The closest point on either side sets the margin.
        margin = min(line - max(blue), min(red) - line)
        if margin > best_margin:
            best_line, best_margin = line, margin

print("best line:", best_line, " margin:", best_margin)`,
        'Move the red group: change `9` to `13`.',
        'red = [9, 11, 14] ~> red = [13, 11, 14]',
        'best line: 7',
      ),
    ),
    hands(
      'Park the line in the middle',
      'Slide the line between the two closest points. Every bit you gain on one side, you lose on the other.',
      lab('Make the smaller of the two gaps as large as possible.'),
    ),
  ],
  62: [
    hands(
      'Who holds the line?',
      'Remove one point at a time and compute the best line again. For most points, nothing happens. Two of them hold everything in place.',
      python(
        `blue = [1, 2, 3]
red = [9, 11, 14]
remove = 1  # try 3

def best_line(blue, red):
    # Halfway between the two closest points
    return (max(blue) + min(red)) / 2

before = best_line(blue, red)
blue.remove(remove)
after = best_line(blue, red)
print("line", "stayed at" if after == before else "moved to", after)`,
        'Remove the blue point at `3` instead of the one at 1.',
        'remove = 1 ~> remove = 3',
        'line moved to 5.5',
      ),
    ),
    hands(
      'Balance between two poles',
      'Only two points matter here, one from each side. Put the line where it’s equally far from both.',
      lab('Find the line with the largest gap to both points.'),
    ),
  ],
  63: [
    hands(
      'An island in a sea',
      'Blue sits in the middle, red all around it. No straight line can separate them. A single new column can: the distance from the center.',
      python(
        `blue = [(0, 1), (1, 0), (-1, -1)]
red = [(4, 0), (-3, 3), (0, -4), (3, 3)]
column = "x"  # try "distance"

def value(point):
    x, y = point
    return x if column == "x" else round((x * x + y * y) ** 0.5, 1)

blues, reds = [value(p) for p in blue], [value(p) for p in red]
print("blue:", sorted(blues), " red:", sorted(reds))
works = max(blues) < min(reds) or max(reds) < min(blues)
print("one cut is enough" if works else "no single cut works")`,
        'Use the new column: set `column` to `"distance"`.',
        'column = "x" ~> column = "distance"',
        'one cut is enough',
      ),
    ),
    hands(
      'Draw the border in a circle',
      'With the distance as a column, the rule is a single number again. On the map, that number is a circle.',
      js(
        `const radius = 4 // try 2

const rows = []
let blue = 0
for (let y = -5; y <= 5; y++) {
  const row = []
  for (let x = -5; x <= 5; x++) {
    // One question decides: how far from the center?
    const inside = Math.sqrt(x * x + y * y) <= radius
    row.push(inside ? 'blue' : 'red')
    if (inside) blue++
  }
  rows.push(row)
}
console.log('blue cells:', blue)
grid(rows, 'One rule, a round border')`,
        'Shrink the island: set `radius` to `2`.',
        'const radius = 4 ~> const radius = 2',
        'blue cells: 13',
      ),
    ),
  ],
  64: [
    hands(
      'It worked yesterday',
      `A column switched from meters to centimeters overnight. Nothing crashed. But the distances exploded, and only one column has a say now.

When a distance model fails out of nowhere, compare the typical size of each column with last week. It’s a one-minute check.`,
      python(
        `fix_units = False  # try True
# arm length, weight. New data comes in centimeters.
known = {"Bo": (0.95, 79), "Cy": (0.71, 79.1)}  # meters, kg
new = (71, 79)  # centimeters, kg

if fix_units:
    new = (new[0] / 100, new[1])

def distance(name):
    arm, weight = known[name]
    return abs(arm - new[0]) + abs(weight - new[1])

print("distances:", {n: round(distance(n), 1) for n in known})
print("nearest:", min(known, key=distance))`,
        'Convert it back: set `fix_units` to `True`.',
        'fix_units = False ~> fix_units = True',
        'nearest: Cy',
      ),
    ),
    hands(
      'One more wide street',
      'The columns are on the same scale again. Now place the line between the two closest points.',
      lab('Find the spot with the same distance to both sides.'),
    ),
  ],
} as Record<number, [Page, Page]>
