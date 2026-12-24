import { hands, sim, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  1081: [
    hands(
      'Who sits next to whom?',
      'Six guests at a round table, and three pairs who’d rather not sit side by side. The program swaps two seats at random and keeps the swap if it doesn’t make things worse.',
      python(
        `import random
random.seed(4)
swaps = 0  # try 50
table = ["Ana", "Ben", "Cy", "Dee", "Eli", "Fay"]
trouble = [("Ana", "Ben"), ("Cy", "Dee"), ("Dee", "Ben"),
           ("Eli", "Fay"), ("Fay", "Ana")]

def fights(seats):  # the score: lower is better
    pairs = zip(seats, seats[1:] + seats[:1])
    return sum((a, b) in trouble or (b, a) in trouble
               for a, b in pairs)

for i in range(swaps):
    new = table[:]
    a, b = random.randrange(6), random.randrange(6)
    new[a], new[b] = new[b], new[a]
    if fights(new) <= fights(table):
        table = new

print(" - ".join(table))
print("trouble:", fights(table))`,
        'Allow `50` swaps.',
        'swaps = 0 ~> swaps = 50',
        'trouble: 0',
      ),
    ),
    hands(
      'One hill, one summit',
      'This is the friendliest landscape there is. The climber only feels the ground right next to it, and that’s enough. Tap anywhere to start from there.',
      sim(
        'peaks',
        { land: 'one', way: 'climb', at: 3, reach: 1, fog: true },
        'Climb to the summit in the fog.',
        'top=1',
      ),
    ),
  ],
  1082: [
    hands(
      'Stuck after two steps',
      'Now the ground is bumpy. The same climber stops at the very first bump, although the summit is easy to see for you.',
      sim(
        'peaks',
        { land: 'bumpy', way: 'climb', at: 6, reach: 1 },
        'Tap a starting point from which it really gets to the summit.',
        'top=1',
      ),
    ),
    hands(
      'The rule in five lines',
      'That’s all there is to climbing: look left and right, go to the higher side, and stop if there isn’t one.',
      js(
        `const heights = [10, 24, 38, 30, 22, 35, 58, 80, 92, 85]
let place = 0 // try 5

while (true) {
  const left = heights[place - 1] ?? -1
  const right = heights[place + 1] ?? -1
  if (Math.max(left, right) <= heights[place]) break // the top
  place += right > left ? 1 : -1
  console.log('up to', heights[place])
}
console.log('stuck at', heights[place])
console.log('the summit is', Math.max(...heights))`,
        'Start at place `5`.',
        'let place = 0 ~> let place = 5',
        'stuck at 92',
      ),
    ),
  ],
  1083: [
    hands(
      'Start again somewhere else',
      'The bumpy ground is still there, and the climber is no better than before. But now it’s allowed to try again.',
      sim(
        'peaks',
        { land: 'bumpy', way: 'climb', at: 6, reach: 1 },
        'Get to the summit from this start, without moving it yourself.',
        'top=1 tries>=2',
      ),
    ),
    hands(
      'Drop a few more climbers',
      'Each climber lands on a random spot and walks uphill. The chart shows where they ended up, and one good landing is enough.',
      python(
        `import random
random.seed(8)
climbers = 2  # try 12
ground = [13, 27, 38, 34, 26, 35, 53, 62, 53, 34, 23, 33,
          46, 40, 28, 51, 82, 98, 82, 50, 28, 45, 66, 57]

def climb(at):
    while True:
        near = [p for p in (at - 1, at + 1)
                if 0 <= p < len(ground)]
        best = max(near, key=lambda p: ground[p])
        if ground[best] <= ground[at]:
            return ground[at]
        at = best

tops = [climb(random.randrange(len(ground)))
        for i in range(climbers)]
chart(tops, "Where each climber ended")
print("best:", max(tops), "of", max(ground))`,
        'Send `12` climbers.',
        'climbers = 2 ~> climbers = 12',
        'best: 98 of 98',
      ),
    ),
  ],
  1084: [
    hands(
      'Cool it slowly',
      'This search takes wrong steps on purpose while it’s hot. Cooled down this fast, it hardly ever finds the summit. “Run it 100 times” shows you how often it does.',
      sim(
        'peaks',
        { land: 'bumpy', way: 'cool', at: 6, heat: 40, cooling: 10 },
        'Get at least 30 of 100 runs to the summit.',
        'rate>=30',
      ),
    ),
    hands(
      'Rolling the dice for a bad step',
      'This one line is the heart of the method. The chart shows how likely the search is to accept a step, depending on how many points it loses.',
      js(
        `const temperature = 30 // try 3

// The worse the step and the colder it is, the rarer it gets
const chance = (loss) => Math.exp(-loss / temperature)

const bars = {}
for (const loss of [1, 5, 10, 20, 40])
  bars['-' + loss] = Math.round(100 * chance(loss))

chart(bars, 'Accepts the step, in percent')
console.log('loses 10 points:', bars['-10'] + '%')`,
        'Let it cool down to `3`.',
        'const temperature = 30 ~> const temperature = 3',
        'loses 10 points: 4%',
      ),
    ),
  ],
  1085: [
    hands(
      'Untangle the trip',
      'Twelve cities in the order somebody typed them in. Every crossing is wasted distance. “Turn one piece” undoes one of them.',
      sim(
        'tour',
        { cities: 12, seed: 3, start: 'list' },
        'Get rid of all the crossings.',
        'crossings=0',
      ),
    ),
    hands(
      'Same climber, bigger steps',
      'The climber from the last lessons gets stuck on a bump. You don’t have to change the method. It’s enough if it can see a little further.',
      python(
        `reach = 1  # try 3
ground = [10, 24, 38, 30, 34, 45, 41, 58, 80, 77, 92, 85]

at = 0
way = [ground[at]]
while True:
    # Everything within reach is a neighbor.
    first = max(0, at - reach)
    near = range(first, min(len(ground), at + reach + 1))
    best = max(near, key=lambda place: ground[place])
    if best == at:
        break
    at = best
    way.append(ground[at])

chart(way, "On the way up")
print("stops at", ground[at], "of", max(ground))`,
        'Let it reach `3` places far.',
        'reach = 1 ~> reach = 3',
        'stops at 92 of 92',
      ),
    ),
  ],
  1086: [
    hands(
      'Walkers with a built-in route',
      'Each walker is born with a fixed list of steps. The best ones have children. Without any random changes, they soon all look the same, and none of them arrives.',
      sim(
        'evolve',
        { crowd: 40, mix: true, change: 0 },
        'Allow a few random changes and breed a walker that reaches the goal.',
        'solved=1',
      ),
    ),
    hands(
      'Breed a word',
      'Thirty random words, and only the score knows which letters are right. The best words have children, and `slips` says how often a letter changes by chance.',
      python(
        `import random
random.seed(3)
slips = 0  # try 0.05
goal = "ANTENNA"
letters = "AENTRSKL"

def score(word):
    return sum(a == b for a, b in zip(word, goal))
def child(mom, dad):
    cut = random.randrange(len(goal))
    mix = mom[:cut] + dad[cut:]
    return "".join(random.choice(letters)
                   if random.random() < slips else c for c in mix)

crowd = ["".join(random.choice(letters) for _ in goal)
         for _ in range(30)]
for age in range(40):
    crowd.sort(key=score, reverse=True)
    best = crowd[:8]        # these have the children
    crowd = best[:1] + [child(random.choice(best),
        random.choice(best)) for _ in range(29)]
print(crowd[0], score(crowd[0]), "of 7 letters")`,
        'Change `0.05` of the letters by chance.',
        'slips = 0 ~> slips = 0.05',
        'ANTENNA 7 of 7 letters',
      ),
    ),
  ],
  1087: [
    hands(
      'What should lemonade cost?',
      'The program doesn’t know the best price. It raises it by a cent, sees whether the profit goes up, and takes a step in that direction. With this step size, it’s far too careful.',
      python(
        `step = 0.002  # try 0.02

def profit(price):  # customers x profit per cup
    return (100 - 25 * price) * (price - 0.5)

price = 1.0
curve = []
for day in range(20):
    # Feel the slope: one cent more, what changes?
    slope = (profit(price + 0.01) - profit(price)) / 0.01
    price += step * slope
    curve.append(round(price, 2))

chart(curve, "Price each day")
print("price:", round(price, 2), "dollars")`,
        'Take bigger steps: `0.02`.',
        'step = 0.002 ~> step = 0.02',
        'price: 2.2',
      ),
    ),
    hands(
      'Too big a step',
      'Here’s the same idea with two knobs, on the way to the lowest point. If the step is too big, it jumps over the valley and lands higher up on the other side.',
      js(
        `const step = 1.05 // try 0.3

// How far from perfect are heat and time?
const error = (heat, time) => (heat - 7) ** 2 + (time - 3) ** 2

let heat = 2, time = 9
const curve = []
for (let i = 0; i < 8; i++) {
  const now = error(heat, time)
  const a = (error(heat + 0.001, time) - now) / 0.001
  const b = (error(heat, time + 0.001) - now) / 0.001
  heat -= step * a // downhill, for both knobs
  time -= step * b
  curve.push(Math.round(error(heat, time)))
}
chart({ error: curve }, 'After each step')
console.log('heat', heat.toFixed(1), ' time', time.toFixed(1))`,
        'Take smaller steps: `0.3`.',
        'const step = 1.05 ~> const step = 0.3',
        'heat 7.0  time 3.0',
      ),
    ),
  ],
  1088: [
    hands(
      'The route for van number three',
      'Thirteen stops, already in a rough order. Improve it, and see how close you get to the best possible route.',
      sim(
        'tour',
        { cities: 13, seed: 4, start: 'near' },
        'Get the route down to at most 5% above the best one.',
        'over<=5',
      ),
    ),
    hands(
      'What’s being late worth?',
      'Four stops, and the pharmacy needs its parcel within 45 minutes. The program tries every order. What it thinks is best depends on the price of being late.',
      python(
        `late_costs = 0  # per minute, try 10

at = {"depot": 0, "school": 4, "bakery": 9,
      "office": 15, "pharmacy": 40}  # minutes along the road

def orders(stops):
    if not stops: yield []
    for s in stops:
        for rest in orders([x for x in stops if x != s]):
            yield [s] + rest

def cost(order):
    clock, here, fine = 0, "depot", 0
    for s in order:
        clock += abs(at[s] - at[here]) + 5   # drive and ring
        here = s
        if s == "pharmacy" and clock > 45:
            fine = (clock - 45) * late_costs
    return clock + fine

best = min(orders(list(at)[1:]), key=cost)
print(" > ".join(best), "=", cost(best))`,
        'Each late minute costs `10`.',
        'late_costs = 0 ~> late_costs = 10',
        '/^pharmacy|> pharmacy >/',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
