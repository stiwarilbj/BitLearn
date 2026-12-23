import { hands, lab, sim, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  17: [
    hands(
      'Try every single guess',
      `One number has to stand in for all three values. The program tries every guess from 0 to 10 and adds up the squared misses, which are the misses times themselves.

The cheapest guess is 5, and that’s the average. It wins every time you count misses this way.`,
      python(
        `values = [2, 4, 9]  # try 18 at the end

costs = []
for guess in range(0, 11):
    cost = sum((value - guess) ** 2 for value in values)
    costs.append(cost)

best = costs.index(min(costs))
print("cheapest guess:", best)
print("the average:   ", sum(values) / len(values))
chart(costs, "Total cost of each guess")`,
        'Turn the 9 into `18`. Where does the cheapest guess move?',
        'values = [2, 4, 9] ~> values = [2, 4, 18]',
        'cheapest guess: 8',
      ),
    ),
    hands(
      'Slide to the cheapest guess',
      'The same idea by hand. Move your guess through the values and watch the bill. It falls, reaches a lowest point and climbs again.',
      lab('Move the guess to the spot where the bill is smallest.'),
    ),
  ],
  18: [
    hands(
      'A taxi meter in two numbers',
      'A line has two numbers. The intercept is what you pay before anything happens, and the slope is what every extra kilometer adds. Run the taxi meter first and look at the prices.',
      python(
        `start_price = 3    # the intercept
per_km = 2         # the slope, try 5

prices = []
for km in [0, 1, 2, 10]:
    price = start_price + per_km * km
    prices.append(price)
    print(km, "km costs", price)

chart(prices[:3], "The first two kilometers")`,
        'Change `per_km` to `5`. The start price stays the same.',
        'per_km = 2  ~> per_km = 5',
        '10 km costs 53',
      ),
    ),
    hands(
      'Tilt the line through the dots',
      'The starting point is fixed here. Only the slope is yours. Watch how a small change near the start becomes a big one further out.',
      lab('Set the slope so that the line touches every dot.'),
    ),
  ],
  19: [
    hands(
      'Too high or too low?',
      `The leftover is what happened minus what the model said. A plus means the model was too low. A minus means it was too high.

Look at all the leftovers before you trust a model. This one is always a bit too low, so it can be fixed.`,
      python(
        `rides = [(2, 8), (5, 14), (9, 22)]  # km, real minutes

def predict(km):
    return 2 * km + 1  # try + 4

for km, real in rides:
    leftover = real - predict(km)
    print(predict(km), "predicted,", real, "real:", leftover, "left")`,
        'Every leftover is close to 3. Add `3` to the prediction.',
        '2 * km + 1 ~> 2 * km + 4',
        '8 real: 0 left',
      ),
    ),
    hands(
      'Leftovers that cancel out',
      'Add up the leftovers of this model and you get zero. Sounds perfect. Look at the single rows and you’ll see that it’s wrong every time.',
      js(
        `const real = [10, 20, 30, 40]
const predicted = [15, 15, 35, 35]

let total = 0
for (let i = 0; i < real.length; i++) {
  const leftover = real[i] - predicted[i]
  console.log('row', i + 1, 'leftover', leftover)
  total += leftover // try Math.abs(leftover)
}
console.log('total:', total)`,
        'Drop the signs: use `Math.abs(leftover)` in the sum.',
        'total += leftover ~> total += Math.abs(leftover)',
        'total: 20',
      ),
    ),
  ],
  20: [
    hands(
      'One big miss or two small ones?',
      `Both models are off by 6 minutes in total. One spreads it out, the other gets it all wrong in one place. Squaring the misses decides which one you’d rather have.

With squares, one miss of 6 costs twice as much as two misses of 3.`,
      python(
        `misses = {"model A": [3, 3], "model B": [0, 6]}  # in minutes
power = 2  # try 1

for name, list_of_misses in misses.items():
    cost = sum(miss ** power for miss in list_of_misses)
    print(name, "costs", cost)`,
        'Stop squaring: set `power` to `1`.',
        'power = 2 ~> power = 1',
        'model B costs 6',
      ),
    ),
    hands(
      'Find the bottom of the bill',
      'Every value pulls on your guess, and far ones pull much harder. Move the guess until the pulls are even.',
      lab('Find the guess with the smallest average cost.'),
    ),
  ],
  21: [
    hands(
      'Count the plain distance',
      `Same three values, same search, but now a miss of 5 costs 5 and not 25. The winner is no longer the average.

It’s the value in the middle. Moving the largest one further away changes the bill, but not the winner.`,
      python(
        `values = [2, 3, 10]  # try 100 at the end

def cost(guess):
    # abs() drops the sign and doesn't square anything.
    return sum(abs(value - guess) for value in values)

best = min(range(0, 101), key=cost)
print("best guess:", best, " cost:", cost(best))
print("average:", sum(values) / len(values))`,
        'Turn the 10 into `100`. Does the best guess move?',
        'values = [2, 3, 10] ~> values = [2, 3, 100]',
        'average: 35.0',
      ),
    ),
    hands(
      'Park in the right spot',
      'Three houses on a street, and you want the shortest total walk to all of them. Slide the spot along the street.',
      lab('Move the guess to the lowest total distance.'),
    ),
  ],
  22: [
    hands(
      'One more bedroom',
      'A rent model with two inputs adds two parts. Change one input and keep the other, and you see what that input is worth.',
      python(
        `per_square_meter = 10
per_bedroom = 80

def rent(area, bedrooms):
    return 100 + per_square_meter * area + per_bedroom * bedrooms

before = rent(60, 2)
after = rent(60, 2)  # try 3

print("before:", before, " after:", after)
print("difference:", after - before)`,
        'Add one bedroom: change `(60, 2)` to `(60, 3)`.',
        'after = rent(60, 2) ~> after = rent(60, 3)',
        'difference: 80',
      ),
    ),
    hands(
      'Many ways to the same rent',
      `More space or more rooms? Both raise the rent, and different mixes can cost the same. A table in the database holds a few offers. The query computes the rent for each.

That’s how a trained model often runs in practice: as one line of arithmetic over a table.`,
      sql(
        `-- The model: 10 per square meter plus 80 per bedroom
SELECT name, area, bedrooms,
       10 * area + 80 * bedrooms AS rent -- try 20
FROM offers
ORDER BY rent DESC;`,
        'Bedrooms get cheaper. Change `80` to `20` and see who is on top.',
        '80 * bedrooms ~> 20 * bedrooms',
        '/rent\\nloft/',
        'offers(name, area, bedrooms): family flat, 70, 4; loft, 95, 0; standard, 60, 2; studio, 30, 1',
      ),
    ),
  ],
  23: [
    hands(
      'Give a line some help',
      'A straight line can’t follow y = x². But you may hand the model a new column that holds x times x. For that column, a line is perfect.',
      python(
        `power = 1  # try 2

xs = [0, 1, 2, 3, 4]
real = [x * x for x in xs]

column = [x ** power for x in xs]  # the new column
# The slope with the smallest squared misses
slope = (sum(c * y for c, y in zip(column, real))
         / sum(c * c for c in column))
model = [slope * c for c in column]

misses = [abs(m - y) for m, y in zip(model, real)]
print("biggest miss:", round(max(misses), 1))
chart({"real": real, "model": model}, "Can it follow the curve?")`,
        'Use the new column: change the `power` to `2`.',
        'power = 1 ~> power = 2',
        'biggest miss: 0',
      ),
    ),
    hands(
      'Bend a curve through your own dots',
      `Give the curve more freedom and it bends more. Place dots of your own, and keep an eye on the new data it hasn’t seen.

Enough bends will touch every dot. That’s not the same as being right about the next one.`,
      sim(
        'curve',
        { points: '0.5,1 1.5,2.2 2.5,4.6 3.5,6 5,6.4 6.5,4.4 8,2.6 9.2,1.2', degree: 1 },
        'Raise the bends until the curve follows the hill.',
        'known<=0.3',
      ),
    ),
  ],
  24: [
    hands(
      'Which line is cheaper?',
      'Two lines go through the same four dots. Your eye might prefer either one. The sum of squared misses gives a clear answer.',
      python(
        `dots = [(1, 2), (2, 4), (3, 7), (4, 8)]
lines = {
    "line A": (2, 1),  # slope, start
    "line B": (3, 0),  # try slope 2
}
for name, (slope, start) in lines.items():
    cost = sum((y - (slope * x + start)) ** 2 for x, y in dots)
    print(name, "costs", cost)`,
        'Improve line B: change its slope to `2`.',
        '"line B": (3, 0) ~> "line B": (2, 0)',
        'line B costs 1',
      ),
    ),
    hands(
      'Repair a sensor',
      'This sensor always reads one too much, and it also stretches the values. The start is known. Find the stretch.',
      lab('Set the slope so that the line fits the readings.'),
    ),
  ],
} as Record<number, [Page, Page]>
