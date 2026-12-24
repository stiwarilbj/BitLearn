import { hands, sim, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  1137: [
    hands(
      'Two people, the same offer',
      'Both of them have a house for $300,000 and could insure it. The only difference is what they have besides that. The program weighs it by utility, not by dollars.',
      python(
        `savings = 20000000  # try 20000
house = 300000
insurance = 450
fire = 0.001        # 1 in 1,000 each year

def worth(money):   # each dollar is worth a bit less
    return money ** 0.5

everything = savings + house
insured = worth(everything - insurance)
# Without it: almost always fine, and once a disaster
without = (1 - fire) * worth(everything) + fire * worth(savings)

print("average loss without it: $", round(fire * house))
print("insurance costs:         $", insurance)
print("insured ", round(insured, 3), " not", round(without, 3))
print("take it" if insured > without else "not worth it")`,
        'Try somebody with savings of just `20000`.',
        'savings = 20000000 ~> savings = 20000',
        'take it',
      ),
    ),
    hands(
      'Work out the concert',
      'Outdoors or in the hall? The program works from the end back to the beginning, just like on the page before. The forecast decides.',
      js(
        `const rain = 0.3 // try 0.5
const tree = {
  hall: [{ chance: 1, dollars: 6000 }],
  outdoors: [
    { chance: 1 - rain, dollars: 12000 },
    { chance: rain, dollars: -4000 },
  ],
}
// Where chance decides, take the average.
const average = (ends) =>
  ends.reduce((sum, e) => sum + e.chance * e.dollars, 0)

const result = {}
for (const way in tree) result[way] = Math.round(average(tree[way]))
chart(result, 'Average in dollars')

// Where you decide, take the best.
const best = Object.keys(result).sort((a, b) => result[b] - result[a])[0]
console.log(result)
console.log('better:', best)`,
        'The forecast gets worse: rain at `0.5`.',
        'const rain = 0.3 ~> const rain = 0.5',
        'better: hall',
      ),
    ),
  ],
  1138: [
    hands(
      'Is the mechanic worth the money?',
      'First the best decision without any advice, and then the best one with it. The difference is what the advice is worth, down to the dollar.',
      python(
        `bad = 0.2          # chance that the car is bad
price = 5000
worth_good, worth_bad = 6000, 2000
mechanic_right = 0.6  # how often they're right, try 1.0

gain_good, gain_bad = worth_good - price, worth_bad - price
# Without advice: buy it or leave it
without = max(0, (1 - bad) * gain_good + bad * gain_bad)

def after(says_bad):  # decide again after each answer
    p_bad = bad * (mechanic_right if says_bad else 1 - mechanic_right)
    p_good = (1 - bad) * (1 - mechanic_right if says_bad else
                          mechanic_right)
    return max(0, p_good * gain_good + p_bad * gain_bad)

with_advice = after(True) + after(False)
print("without advice: $", round(without))
print("with advice:    $", round(with_advice))
print("worth: $", round(with_advice - without), "- costs $ 100")`,
        'Find a mechanic who’s always right: `1.0`.',
        'mechanic_right = 0.6 ~> mechanic_right = 1.0',
        'worth: $ 600',
      ),
    ),
    hands(
      'Would another test change anything?',
      'A second positive test in a row changes the numbers a lot. The question from this lesson: does it change what you’d *do*? Set how rare the disease is, and compare one test with two.',
      sim(
        'screen',
        { rare: 20, catches: 90, alarms: 9, tests: 1 },
        'Get so sure that nobody would argue anymore: at least 90%.',
        'chance>=90',
      ),
    ),
  ],
  1139: [
    hands(
      'Make the floor slippery',
      'Black squares are drops, and the arrows show the best direction from each place. On dry ground, the way runs right along the edge. Then make it slippery and let it calculate again.',
      sim(
        'worth',
        { plot: 'cliff', slip: 0, price: 4, later: 95 },
        'Get it to walk past fewer than three of the drops.',
        'settled=1 home=1 pits<3 slip>0',
      ),
    ),
    hands(
      'Along the edge, a thousand times',
      'A robot takes the short way along the drop, and each step may slip. The program lets it walk 2,000 times and compares the short way with the long one.',
      python(
        `import random
random.seed(5)
slip = 0.02   # chance of sliding down, try 0.10

def trip(steps, by_the_edge):
    points = 0
    for step in range(steps):
        points -= 4                      # each step costs
        if step < by_the_edge and random.random() < slip:
            return points - 100          # down it goes
    return points + 100                  # made it

short = [trip(5, 4) for _ in range(2000)]
long = [trip(11, 1) for _ in range(2000)]
a, b = sum(short) / 2000, sum(long) / 2000

chart({"short way": round(a), "long way": round(b)}, "Points")
print("better:", "short way" if a > b else "long way")`,
        'Make it icier: `0.10`.',
        'slip = 0.02 ~> slip = 0.10',
        'better: long way',
      ),
    ),
  ],
  1140: [
    hands(
      'The smell of bread',
      'Press the button once per round and watch the numbers spread from the gold into the whole map. When nothing changes anymore, the arrows are right.',
      sim(
        'worth',
        { plot: 'rooms', slip: 0, price: 4, later: 95 },
        'Let the values settle until the arrows lead home.',
        'settled=1 home=1',
      ),
    ),
    hands(
      'Five squares in a row',
      'The whole method for a tiny world: five squares, with the goal on the right. In each round, every square asks its neighbors. The table shows round by round how far the news has come.',
      js(
        `const rounds = 2 // try 5
const later = 0.9
let worth = [0, 0, 0, 0, 100] // the goal is on the right

const table = [worth]
for (let round = 0; round < rounds; round++) {
  worth = worth.map((v, i) => {
    if (i === 4) return 100
    const left = worth[i - 1] ?? 0
    const right = worth[i + 1]
    // The best neighbor, a bit less because it's later
    return Math.round(later * Math.max(left, right))
  })
  table.push(worth)
}
grid(table, 'One line per round')
console.log('first square:', worth[0])`,
        'Give it `5` rounds.',
        'const rounds = 2 ~> const rounds = 5',
        '/first square: 6\\d/',
      ),
    ),
  ],
  1141: [
    hands(
      'A table that learns',
      'The robot starts without knowing anything. After each round, the arrows show what it currently thinks is best. At first, that’s complete nonsense.',
      sim(
        'learner',
        { plot: 'cliff', explore: 20, rate: 50 },
        'Let it practice until its best way leads to the gold.',
        'best=1 rounds>=50',
      ),
    ),
    hands(
      'Q-learning in one line',
      'A hallway with six squares and gold at the right end. The line with the arrow is the whole method. Everything else just moves the robot around.',
      python(
        `import random
random.seed(1)
rounds = 3  # try 200
table = [[0, 0] for _ in range(6)]   # [left, right] per square

for r in range(rounds):
    here = 0
    while here != 5:
        go = random.choice([0, 1])   # just try something
        there = max(0, here - 1) if go == 0 else here + 1
        points = 100 if there == 5 else -1
        best_next = 0 if there == 5 else max(table[there])
        should_be = points + 0.9 * best_next
        # <-- move the old number a bit toward the new one
        table[here][go] += 0.5 * (should_be - table[here][go])
        here = there

for square in range(5):
    left, right = table[square]
    print(square, "->" if right > left else "<-", round(right))`,
        'Let it practice for `200` rounds.',
        'rounds = 3 ~> rounds = 200',
        '0 -> 62',
      ),
    ),
  ],
  1142: [
    hands(
      'Four slot machines',
      'Each machine pays with a different chance, and nobody tells you which. Try it yourself first. Then let one of the methods play, and look at how many coins it missed.',
      sim(
        'slots',
        { style: 'favorite' },
        'Play at least 200 times and miss fewer than 30 coins.',
        'pulls>=200 lost<30',
      ),
    ),
    hands(
      'Curiosity as a number',
      'Two headlines for a story. The program always shows the one with the higher rate, plus a bonus for the one it knows little about. Without the bonus, bad luck at the start can last forever.',
      python(
        `import random
random.seed(8)
curious = 0  # try 1
clicks = {"plain": 0.05, "bold": 0.09}   # nobody knows these

shown = {"plain": 1, "bold": 1}
hits = {"plain": 1, "bold": 0}    # bad luck for "bold"
for reader in range(3000):
    def score(h):
        # The less it was shown, the bigger the bonus
        bonus = curious / shown[h] ** 0.5
        return hits[h] / shown[h] + bonus
    pick = max(clicks, key=score)
    shown[pick] += 1
    hits[pick] += random.random() < clicks[pick]

chart(shown, "How often each one was shown")
print("clicks:", sum(hits.values()), shown)`,
        'Make it curious: `1`.',
        'curious = 0 ~> curious = 1',
        '/clicks: 2\\d\\d /',
      ),
    ),
  ],
  1143: [
    hands(
      'It collects the coin forever',
      'There’s gold at the bottom right, worth 100 points. But on the way, there’s a coin that pays 6 points *every time*. Let it practice 100 rounds, and look at where it ends up. Then fix the reward.',
      sim(
        'learner',
        { plot: 'coin', explore: 20, rate: 50, coin: true },
        'Change the reward so that it really goes for the gold.',
        'best=1 rounds>=100',
      ),
    ),
    hands(
      'Points for getting closer',
      'The robot gets a point for each step toward the goal. Two behaviors are compared: one walks straight there, and the other one dances back and forth forever.',
      js(
        `const back = 0 // points for a step away from the goal, try -1
const straight = '>>>>>>>>>>'
const dance = '>>>' + '<>'.repeat(20)

function points(moves) {
  let place = 0, sum = 0
  for (const m of moves) {
    place += m === '>' ? 1 : -1
    sum += m === '>' ? 1 : back
  }
  // The goal is 10 steps away.
  return { sum, reached: place >= 10 }
}

const a = points(straight), b = points(dance)
chart({ straight: a.sum, dance: b.sum }, 'Points')
console.log('straight:', a.sum, 'at the goal:', a.reached)
console.log('dance:', b.sum, 'at the goal:', b.reached)
console.log('it learns to', a.sum > b.sum ? 'walk there' : 'dance')`,
        'A step back costs a point: `-1`.',
        'const back = 0 // ~> const back = -1 //',
        'it learns to walk there',
      ),
    ),
  ],
  1144: [
    hands(
      'Will floor 27 be forgotten?',
      'New groups keep turning up on the lower floors, and one person is waiting all the way up on 27. The elevator always goes where the most waiting time is saved. The exponent decides how much a long wait counts.',
      python(
        `import random
random.seed(7)
power = 1  # try 2
waiting = [(27, 1, 0), (3, 4, 0), (5, 4, 0)]  # floor, people, since
clock = 0

while clock < 30:
    # Every time, a new group turns up on a lower floor.
    waiting.append((random.randint(1, 6), 4, clock))

    def gain(group):
        floor, people, since = group
        waited = clock - since + 1
        return people * waited ** power / (1 + floor * 0.1)

    next_group = max(waiting, key=gain)
    waiting.remove(next_group)
    clock += 0.5 + next_group[0] * 0.1
    if next_group[0] == 27:
        break
print("floor 27 waited", round(clock, 1), "minutes")`,
        'Square the waiting time: `2`.',
        'power = 1 ~> power = 2',
        '/waited (\\d|1\\d)\\.\\d minutes/',
      ),
    ),
    hands(
      'Patience, risk and price',
      'The control of an elevator is a policy, too. Here you can see again in small how three numbers change the behavior of a whole machine. Find a setting that hurries and accepts the risk.',
      sim(
        'worth',
        { plot: 'cliff', slip: 20, price: 4, later: 95 },
        'Same slippery floor: get it to take the short way past the drops anyway.',
        'settled=1 home=1 pits>=3 slip>=20',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
