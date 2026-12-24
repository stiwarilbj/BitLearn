import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  993: [
    hands(
      'The database weighs its options',
      'You say what you want, not how to get it. The database estimates the cost of every way and takes the cheapest.',
      python(
        `matches = 2  # rows it expects to find, try 500
table = 1000  # rows

ways = {
    "read everything": table,
    # A few steps down, then a jump for every row
    "use the index": 10 + matches * 4,
}

chart(ways, "Estimated cost")
best = min(ways, key=ways.get)
print("plan:", best)
print("cost:", ways[best])`,
        'Expect more rows: `matches = 500`.',
        'matches = 2 ~> matches = 500',
        'plan: read everything',
      ),
    ),
    hands(
      'A good guess',
      'The database expects a single row, and that’s exactly what it finds. This is what the index was made for.',
      lab('Let Auto expect one row and find one, without a spill.'),
    ),
  ],
  994: [
    hands(
      'Expected one, got eight hundred',
      'The plan is made before anyone knows the result. If the estimate is far off, the database picks the wrong way with full confidence.',
      python(
        `expected = 1  # try 800
really = 800  # nobody knows this beforehand

def cost(way, rows):
    return 1000 if way == "scan" else 10 + 4 * rows

chosen = min(("index", "scan"), key=lambda way: cost(way, expected))
best = min(cost("index", really), cost("scan", really))

print("chosen:", chosen)
print("it expected to pay", cost(chosen, expected))
print("it really paid", cost(chosen, really))
print("wasted:", cost(chosen, really) - best)`,
        'Give it the right estimate: `800`.',
        'expected = 1 ~> expected = 800',
        'wasted: 0',
      ),
    ),
    hands(
      'An expensive mistake',
      'Auto believes in one row, takes the index, and then there are 30.',
      lab('Let Auto expect one row and find 30, without a spill.'),
    ),
  ],
  995: [
    hands(
      'Reading everything can be right',
      'If you need a large part of the table, jumping back and forth takes longer than simply reading it all. Where the line is depends on the disk.',
      python(
        `jump = 40  # cost of one jump, try 2
table = 10_000  # rows, reading one after the other costs 1 each

for percent in (0.1, 1, 10, 100):
    rows = table * percent / 100
    index = rows * jump
    better = "index" if index < table else "read everything"
    print(percent, "% of the rows ->", better)

# From this share on, the index isn't worth it anymore.
print("turning point:", 100 / jump, "%")`,
        'Take a faster disk: `jump = 2`.',
        'jump = 40 ~> jump = 2',
        '10 % of the rows -> index',
      ),
    ),
    hands(
      'The scan wins',
      'There are 30 rows, and the hash doesn’t fit into memory. So reading everything is the best you can do.',
      lab('Let Auto expect 30 rows and find 30, with a spill.'),
    ),
  ],
  996: [
    hands(
      'A hundred times through the whole list',
      'For every customer, you look through all orders. With an index, you go straight to the right ones. The result is the same.',
      python(
        `index = False  # on the buyer of each order, try True
customers = range(100)
orders = [n % 100 for n in range(1000)]  # who has bought it

shelf = {}
for place, buyer in enumerate(orders):
    shelf.setdefault(buyer, []).append(place)

pairs = steps = 0
for customer in customers:
    if index:
        hits = shelf[customer]
        steps += 1 + len(hits)  # straight to the right shelf
    else:
        hits = [b for b in orders if b == customer]
        steps += len(orders)  # past every single order
    pairs += len(hits)

print("pairs:", pairs)
print("steps:", steps)`,
        'Use an index: set `index` to `True`.',
        'index = False ~> index = True',
        'steps: 1100',
      ),
    ),
    hands(
      'Six quick lookups',
      'For six rows, the index is the best choice. Pick it yourself this time.',
      lab('Force the index for six expected and six real rows, without a spill.'),
    ),
  ],
  997: [
    hands(
      'It doesn’t fit into memory',
      'A hash join puts one table into memory as a lookup. If there’s no room for it, both tables get split up and pass through in several rounds.',
      python(
        `memory = 4  # customers that fit, try 2
customers = {1: "Ada", 2: "Bo", 3: "Cy", 4: "Dee"}
orders = [(101, 1), (102, 3), (103, 1), (104, 4)]

rounds = -(-len(customers) // memory)  # round up
to_disk = 0
for part in range(rounds):
    # The same rule for both sides, so partners stay together
    lookup = {k: v for k, v in customers.items() if k % rounds == part}
    mine = [o for o in orders if o[1] % rounds == part]
    if rounds > 1:
        to_disk += len(lookup) + len(mine)
    for number, buyer in mine:
        print(number, lookup[buyer])

print("rounds:", rounds)
print("rows that went over the disk:", to_disk)`,
        'Give it less memory: `memory = 2`.',
        'memory = 4 ~> memory = 2',
        'rounds: 2',
      ),
    ),
    hands(
      'The price of a small memory',
      'The hash is normally a good choice for 16 rows. With a spill, it becomes twice as expensive.',
      lab('Force the hash for 16 expected and 16 real rows, with a spill.'),
    ),
  ],
  998: [
    hands(
      'Like closing a zipper',
      'Both lists are sorted. So one finger on each side is enough, and the smaller number moves on. But that only works if both really are sorted.',
      js(
        `const left = [1, 3, 4, 7, 9]
const right = [2, 3, 7, 8, 9] // try [9, 3, 7, 8, 2]

let a = 0
let b = 0
let steps = 0
const both = []
while (a < left.length && b < right.length) {
  steps++
  if (left[a] === right[b]) {
    both.push(left[a])
    a++
    b++
  } else if (left[a] < right[b]) {
    a++ // the smaller one can't have a partner anymore
  } else {
    b++
  }
}
console.log('in both:', both.join(' '))
console.log('steps:', steps)`,
        'Mix up the second list: `[9, 3, 7, 8, 2]`.',
        'const right = [2, 3, 7, 8, 9] ~> const right = [9, 3, 7, 8, 2]',
        'in both: 9',
      ),
    ),
    hands(
      'The number to beat',
      'Before you try another way, you should know what the current one costs.',
      lab('Let Auto plan for 16 expected and 16 real rows, without a spill.'),
    ),
  ],
  999: [
    hands(
      'One customer isn’t like the others',
      'There are 1,000 orders and three customers, so the average is 333 for each. But nearly all of them belong to one. An average doesn’t know that.',
      python(
        `counted = False  # how often each customer occurs, try True
orders = ["Ada"] * 5 + ["Bo"] * 15 + ["Big Corp"] * 980
customer = "Big Corp"

different = len(set(orders))
if counted:
    expected = orders.count(customer)
else:
    # As if everyone had bought the same number of times
    expected = len(orders) // different

print("expected:", expected)
print("really:", orders.count(customer))
print("plan:", "use the index" if expected < 400
      else "read everything")`,
        'Give it the real numbers: `counted = True`.',
        'counted = False ~> counted = True',
        'plan: read everything',
      ),
    ),
    hands(
      'Better too much than too little?',
      'Expecting too much is also a mistake. The hash gets everything ready for 30 rows, and only one comes.',
      lab('Let Auto expect 30 rows and find only one, without a spill.'),
    ),
  ],
  1000: [
    hands(
      'It was fast last week',
      'The shop is growing, but the database still thinks it’s small. So it sticks to a plan that gets slower every day.',
      python(
        `update = False  # count the rows every day? try True
known = 100  # rows, as the database remembers it

work = []
for day in range(8):
    rows = 100 * 2 ** day  # twice as many every day
    if update:
        known = rows
    # Reading everything is great, as long as it's a small table.
    plan = "scan" if known <= 500 else "index"
    work.append(rows if plan == "scan" else 300)
    print("day", day, "-", rows, "rows ->", plan)

chart(work, "Work for the same query")
print("worst day:", max(work))`,
        'Update its numbers every day: set `update` to `True`.',
        'update = False ~> update = True',
        'worst day: 400',
      ),
    ),
    hands(
      'Find the cheapest way yourself',
      'The estimate is wrong, and the hash doesn’t fit into memory. Which way is still the best?',
      lab('With six expected and 16 real rows and a spill, choose the plan that wastes nothing.'),
    ),
  ],
} as Record<number, [Page, Page]>
