import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  33: [
    hands(
      'Where do you draw the line?',
      `A model gives each email a score between 0 and 1. It doesn’t decide anything. You do, with a cutoff.

The scores stay the same, and the decision changes. Those are two separate jobs.`,
      python(
        `emails = {"You won!": 0.93, "Invoice": 0.65,
          "Lunch?": 0.08, "Cheap pills": 0.88}
cutoff = 0.6  # try 0.8

for subject, score in emails.items():
    # A score right on the cutoff counts as spam.
    decision = "spam" if score >= cutoff else "inbox"
    print(subject, score, decision)`,
        'Be more careful: set `cutoff` to `0.8`. Which email gets through now?',
        'cutoff = 0.6 ~> cutoff = 0.8',
        '0.65 inbox',
      ),
    ),
    hands(
      'Slide the cutoff',
      'Two groups on one line. Everything from the cutoff upward belongs to the second one. Move it to where nobody ends up in the wrong group.',
      lab('Put the cutoff between the two groups.'),
    ),
  ],
  34: [
    hands(
      'Add up the clues',
      'Every clue adds or removes points. At zero, the answer flips. That border, where the points for and against cancel out, is the decision boundary.',
      python(
        `income = 3  # try 5
debts = 4

points = 2 * income - 1 * debts - 4  # the last part is the start
print("points:", points)
print("approved" if points >= 0 else "declined")

# Where exactly is the border for this many debts?
print("border at income", (1 * debts + 4) / 2)`,
        'Raise the income: set it to `5`. Does the answer flip?',
        'income = 3 ~> income = 5',
        'approved',
      ),
    ),
    hands(
      'Find the first safe cutoff',
      'A line with one input is just a point on a ruler. Move it until every circle is on one side and every triangle on the other.',
      lab('Find the smallest cutoff that separates both groups.'),
    ),
  ],
  35: [
    hands(
      'From points to a chance',
      'Points can be any number. A chance has to stay between 0 and 1. The sigmoid bends the endless ruler into that range.',
      python(
        `import math
bonus = 0  # try 2

def chance(points):
    return 1 / (1 + math.exp(-(points + bonus)))

curve = [chance(points) for points in range(-6, 7)]
for points in (-3, 0, 3):
    print(points, "points ->", round(100 * chance(points)), "%")
chart(curve, "Chance from -6 to 6 points")`,
        'Give it a head start: set `bonus` to `2`. What does 0 points mean now?',
        'bonus = 0 ~> bonus = 2',
        '0 points -> 88 %',
      ),
    ),
    hands(
      'A cutoff in points',
      `You want at least a 90% chance. How many points is that? The program walks up the curve until it gets there.

Zero points are always 50%. From there, each extra point adds less and less.`,
      js(
        `const wanted = 0.9 // try 0.99
const chance = (points) => 1 / (1 + Math.exp(-points))

let points = 0
while (chance(points) < wanted) {
  points += 0.1 // one small step up the curve
}
console.log('needs', points.toFixed(1), 'points')
console.log('chance:', chance(points).toFixed(3))`,
        'Ask for `0.99`. How many more points does that take?',
        'wanted = 0.9 ~> wanted = 0.99',
        '4.6',
      ),
    ),
  ],
  36: [
    hands(
      'How sure is it, really?',
      'Three photos, three sets of chances. The winner can be the same and mean something very different each time.',
      python(
        `animals = ["cat", "dog", "fox"]
photos = {
    "photo 1": [0.96, 0.03, 0.01],
    "photo 2": [0.36, 0.33, 0.31],  # try 0.9, 0.06, 0.04
    "photo 3": [0.05, 0.48, 0.47],
}
for photo, chances in photos.items():
    first, second = sorted(chances, reverse=True)[:2]
    winner = animals[chances.index(first)]
    # A small lead means the model is torn.
    feeling = "sure" if first - second > 0.3 else "torn"
    print(photo, winner + ",", feeling)`,
        'Make photo 2 clearer: use `[0.9, 0.06, 0.04]`.',
        '[0.36, 0.33, 0.31] ~> [0.9, 0.06, 0.04]',
        'photo 2 cat, sure',
      ),
    ),
    hands(
      'Shares must add up',
      'A valid answer splits exactly 100%. No share is negative, and nothing is left over. Raw points don’t do that, so you have to divide by their total.',
      python(
        `points = {"cat": 6, "dog": 3, "fox": 1}
share_out = False  # try True

if share_out:
    total = sum(points.values())
    points = {name: p / total for name, p in points.items()}

print(points)
valid = abs(sum(points.values()) - 1) < 0.001
print("valid" if valid else "these are not chances yet")
chart(points)`,
        'Fix the raw points: set `share_out` to `True`.',
        'share_out = False ~> share_out = True',
        'valid',
      ),
    ),
  ],
  37: [
    hands(
      'The price of a bad forecast',
      `It rained. Four friends had given their chance of rain the day before. Log loss charges each of them for their surprise.

Being sure and right is nearly free. Being sure and wrong costs a fortune.`,
      python(
        `import math
forecasts = {"Ann": 0.95, "Ben": 0.7, "Cy": 0.4, "Dee": 0.05}
it_rained = True  # try False

costs = {}
for name, rain in forecasts.items():
    # The chance they gave to what really happened
    given = rain if it_rained else 1 - rain
    costs[name] = -math.log(given)
    print(name, round(costs[name], 1))
chart(costs, "Penalty")`,
        'What if it stays dry? Set `it_rained` to `False`.',
        'it_rained = True ~> it_rained = False',
        'Ann 3.0',
      ),
    ),
    hands(
      'Honest beats bold',
      `Say it rains on 7 of 10 days. What should you forecast every day? Try each number and see which one costs the least over time.

The best forecast is the true rate. This is why log loss makes models honest.`,
      js(
        `const rainy = 7 // days out of 10, try 2
const dry = 10 - rainy

const cost = (p) =>
  -(rainy * Math.log(p) + dry * Math.log(1 - p)) / 10

const costs = []
for (let percent = 5; percent <= 95; percent += 5) {
  costs.push({ percent, cost: cost(percent / 100) })
}
const best = costs.toSorted((a, b) => a.cost - b.cost)[0]
console.log('best forecast:', best.percent, '%')
chart(costs.map((c) => c.cost), 'Cost of forecasting 5% to 95%')`,
        'Make rain rarer: set `rainy` to `2`.',
        'rainy = 7 ~> rainy = 2',
        'best forecast: 20 %',
      ),
    ),
  ],
  38: [
    hands(
      'Move one number, change two others',
      'Raise the cutoff and you raise fewer alarms. You also miss more. The program counts both for every cutoff you choose.',
      python(
        `# score, was it really fraud?
payments = [(0.95, True), (0.8, True), (0.72, False),
            (0.6, True), (0.5, False), (0.45, True), (0.3, False)]
cutoff = 0.4  # try 0.7

alarms = [fraud for score, fraud in payments if score >= cutoff]
silent = [fraud for score, fraud in payments if score < cutoff]

print("false alarms:", alarms.count(False))
print("missed:", silent.count(True))`,
        'Set `cutoff` to `0.7` and compare the two counts.',
        'cutoff = 0.4 ~> cutoff = 0.7',
        'missed: 2',
      ),
    ),
    hands(
      'Catch them all, with few alarms',
      'Everything to the right of your cutoff sets off the alarm. Push it as far right as you can without letting a real case slip through.',
      lab('Find the highest cutoff that still catches every real case.'),
    ),
  ],
  39: [
    hands(
      'Add up the bill',
      'A missed illness is worse than a needless test. Put a price on both, and comparing two cutoffs becomes simple arithmetic.',
      python(
        `miss_costs = 10  # try 2
alarm_costs = 1

# missed cases, false alarms
results = {"careful": (1, 9), "strict": (3, 2)}

bills = {}
for name, (missed, alarms) in results.items():
    bills[name] = missed * miss_costs + alarms * alarm_costs
    print(name, "costs", bills[name])
print("cheaper:", min(bills, key=bills.get))`,
        'Make a miss cost only `2`. Which cutoff wins now?',
        'miss_costs = 10 ~> miss_costs = 2',
        'cheaper: strict',
      ),
    ),
    hands(
      'The bill for every cutoff',
      'A database of old cases can price every cutoff at once. Each row of the result is one possible rule, and the last column is what it would have cost.',
      sql(
        `WITH counts AS (
  SELECT cutoff,
         SUM(sick = 1 AND score < cutoff) AS missed,
         SUM(sick = 0 AND score >= cutoff) AS alarms
  FROM cases, cutoffs GROUP BY cutoff
)
SELECT *, missed * 10 + alarms * 1 AS cost -- try * 8
FROM counts
ORDER BY cost;`,
        'A false alarm gets expensive: change `alarms * 1` to `alarms * 8`.',
        'alarms * 1 ~> alarms * 8',
        '/cost\\n0.6/',
        `cases(score, sick): 0.95, 1; 0.85, 1; 0.7, 0; 0.65, 1; 0.5, 0; 0.4, 0; 0.35, 1; 0.1, 0
cutoffs(cutoff): 0.2; 0.4; 0.6; 0.8`,
      ),
    ),
  ],
  40: [
    hands(
      'Treat or wait?',
      `The model says there’s a 30% chance of illness. Each choice can go wrong in its own way, so weigh the price of each mistake with how likely it is.

With these prices you treat at 30%. “Likely” isn’t the same as “worth acting on”.`,
      python(
        `chance = 0.3  # of being sick, try 0.1
miss_costs = 4  # not treating someone who is sick
alarm_costs = 1  # treating someone who is healthy

wait = chance * miss_costs
treat = (1 - chance) * alarm_costs

print("waiting costs on average", round(wait, 2))
print("treating costs on average", round(treat, 2))
print("better:", "treat" if treat < wait else "wait")`,
        'Lower the risk: set `chance` to `0.1`.',
        'chance = 0.3 ~> chance = 0.1',
        'better: wait',
      ),
    ),
    hands(
      'No false alarms, please',
      'This time a false alarm is the thing you can’t accept. Move the cutoff up just far enough, and no further. Every extra bit costs you real cases.',
      lab('Find the lowest cutoff without a single false alarm.'),
    ),
  ],
} as Record<number, [Page, Page]>
