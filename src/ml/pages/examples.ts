import { python, sql } from '../../run/model.ts'
import { after, before, between, first, type Examples } from '../../run/lessons.ts'

export const examples: Examples = {
  1: [
    after(
      'Watch a program find the rule',
      `Nobody tells this program how many minutes a pizza needs per slice of topping. It tries every rule from 1 to 9 and keeps the one with the smallest total mistake. That search is the "learning" in machine learning.`,
      python(
        `
toppings = [1, 2, 3, 4]
minutes  = [3, 6, 9, 12]  # try [5, 10, 15, 20]

best_rule = 0
smallest_mistake = 1000
for rule in range(1, 10):
    mistake = 0
    for t, m in zip(toppings, minutes):
        mistake += abs(rule * t - m)
    print("minutes =", rule, "x toppings, off by", mistake)
    if mistake < smallest_mistake:
        best_rule, smallest_mistake = rule, mistake

print("Learned rule: multiply by", best_rule)`,
        'Give it a slower oven: use `[5, 10, 15, 20]`. The code stays the same, but it learns something else.',
        '[3, 6, 9, 12] ~> [5, 10, 15, 20]',
        'Learned rule: multiply by 5',
      ),
    ),
  ],
  2: [
    between(
      'Which clue tells you something?',
      `A good feature looks different when the label is different. This program compares the average of each column for apartments that rented fast and for those that didn't.`,
      python(
        `
# size, door number, rented fast?
homes = [(90, 4, True), (80, 7, True), (85, 2, True),
         (40, 5, False), (35, 3, False), (45, 6, False)]

column = 1  # 1 is the door number, try 0 for the size

def average(numbers):
    return sum(numbers) / len(numbers)

fast = [home[column] for home in homes if home[2]]
slow = [home[column] for home in homes if not home[2]]
print("rented fast:", average(fast))
print("rented slowly:", average(slow))
print("gap:", abs(average(fast) - average(slow)))`,
        'The door number shows almost no gap. Look at the size instead, which is column `0`.',
        'column = 1 ~> column = 0',
        'gap: 45.0',
      ),
    ),
  ],
  3: [
    between(
      'Let the data vote rules out',
      `Four rules, and only the examples decide which of them survive. With two examples, several rules still fit. One more example can settle it.`,
      python(
        `
examples = [(2, 4), (0, 0)]  # try adding (3, 9)

rules = {
    "double it":  lambda x: x * 2,
    "square it":  lambda x: x * x,
    "add two":    lambda x: x + 2,
}

for name, rule in rules.items():
    fits = all(rule(x) == y for x, y in examples)
    print(name, "→", "still possible" if fits else "ruled out")`,
        'Two rules are left. Add the example `(3, 9)` to find out which one is right.',
        '(0, 0)] ~> (0, 0), (3, 9)]',
        'double it → ruled out',
      ),
    ),
  ],
  4: [
    between(
      'Predict something you never measured',
      `Learning took a while, but using the result is one line of arithmetic. Ask this model about any trip you like, including distances that nobody has driven yet.`,
      python(
        `
minutes_per_km = 2     # learned from old trips
minutes_to_park = 6    # learned, too

def predict(distance):
    return minutes_per_km * distance + minutes_to_park

for distance in [5, 10, 300]:  # try 20
    print(distance, "km →", predict(distance), "minutes")`,
        'Ask about `20` km instead of 300. For 300 km the model still answers, but it only ever saw city trips.',
        '300] ~> 20]',
        '20 km → 46 minutes',
      ),
    ),
  ],
  6: [
    first(
      'Run the program, then let it practice longer until its guess for 10 km is right.',
      'This is supervised learning in four steps: guess, look at the answer key, measure the mistake and adjust a little. The true rule is 3 minutes per kilometer, but the program only sees examples.',
      python(
        `
examples = [(1, 3), (2, 6), (4, 12)]  # km, minutes
rounds = 2  # try 20

pace = 0.0  # knows nothing yet
for step in range(rounds):
    for km, answer in examples:
        guess = pace * km
        mistake = answer - guess
        pace += 0.02 * mistake * km

print("learned pace:", round(pace, 2))
print("10 km takes", round(10 * pace), "minutes")`,
        'Two rounds aren’t enough. Set `rounds` to `20`.',
        'rounds = 2  ~> rounds = 20  ',
        '10 km takes 30 minutes',
      ),
      'Each round moves the pace a little closer to 3. After 20 rounds the mistakes are so small that nothing changes anymore.',
      'Learning from labeled examples means correcting yourself many times. The answers do the teaching.',
    ),
  ],
  9: [
    between(
      'Shuffle first, then cut',
      `Tables often come sorted, by date or by result. If you cut off the last rows for testing, you may test on nothing but one kind. Watch what shuffling changes.`,
      python(
        `
import random
emails = ["ok"] * 12 + ["spam"] * 4  # sorted!
shuffle = False  # try True

if shuffle:
    emails = sorted(emails, key=lambda e: random.random())

test = emails[-4:]      # the last 4 rows
train = emails[:-4]
print("spam to learn from:", train.count("spam"))
print("spam in the test:  ", test.count("spam"))
if train.count("spam"):
    print("Now it can learn what spam looks like.")`,
        'Without shuffling, the model trains on no spam at all. Set `shuffle` to `True` and run it a few times.',
        'False  # try True ~> True',
        'Now it can learn',
      ),
    ),
  ],
  11: [
    between(
      'A perfect score that means nothing',
      `One column in this table was filled in after the patient got the diagnosis. The simple model below just picks the column that agrees with the label most often. Guess which one it picks.`,
      python(
        `
# fever, cough, takes_medicine → is_sick
patients = [(1, 1, 1, 1), (0, 1, 1, 1), (1, 0, 1, 1),
            (0, 1, 0, 0), (1, 0, 0, 0), (0, 0, 0, 0)]
columns = ["fever", "cough", "takes_medicine"]

allowed = [0, 1, 2]  # try [0, 1]

best = max(allowed, key=lambda c:
           sum(p[c] == p[3] for p in patients))
right = sum(p[best] == p[3] for p in patients)
print("uses:", columns[best])
print("accuracy:", right, "of", len(patients))`,
        'Doctors prescribe the medicine because someone is sick. Leave column `2` out to see the honest score.',
        '[0, 1, 2]  # try [0, 1] ~> [0, 1]',
        'accuracy: 4 of 6',
      ),
    ),
  ],
  13: [
    after(
      'Can you beat “same as yesterday”?',
      `Before you trust a clever forecast, compare it with the laziest one there is. Here an average of the last days competes with repeating yesterday's number.`,
      python(
        `
visitors = [20, 22, 25, 27, 30, 32, 35, 38, 40, 43]
days = 5  # average over this many days, try 1

average_off = 0
lazy_off = 0
for today in range(5, len(visitors)):
    past = visitors[today - days:today]  # never the future
    forecast = sum(past) / days
    average_off += abs(forecast - visitors[today])
    lazy_off += abs(visitors[today - 1] - visitors[today])

print("average of", days, "days is off by", average_off)
print("same as yesterday is off by", lazy_off)`,
        'Visitors keep growing, so old days drag the average down. Use only `1` day and compare again.',
        'days = 5 ~> days = 1',
        'average of 1 days is off by 13',
      ),
    ),
  ],
  14: [
    between(
      'Where peeking sneaks in',
      `Scaling needs a smallest and a largest value. If they come from all the data, the test rows have already influenced the training rows. Nobody notices, because nothing crashes.`,
      python(
        `
train = [10, 20, 30, 50]
test = [40, 100]

source = train + test  # peeks! try train

low, high = min(source), max(source)
def scale(x):
    return round((x - low) / (high - low), 2)

print("learned from:", low, "to", high)
print("train:", [scale(x) for x in train])
print("test: ", [scale(x) for x in test])`,
        'Learn the limits from `train` alone. The value 100 then lands above 1, and that’s the honest result.',
        'train + test  # peeks! try train ~> train',
        'test:  [0.75, 2.25]',
      ),
    ),
  ],
  15: [
    between(
      'Fill a hole with the average or the middle?',
      `One salary is missing. The program fills it with the average of the others. Look at who else is in the list before you agree with the result.`,
      python(
        `
salaries = [30, 32, None, 35, 400]  # thousands

known = sorted(s for s in salaries if s is not None)
average = sum(known) / len(known)
middle = (known[1] + known[2]) / 2

stand_in = average  # try middle

filled = [stand_in if s is None else s for s in salaries]
print("filled in:", stand_in)
print(filled)`,
        'One boss with 400 pulls the average far up. Use the `middle` value instead.',
        'stand_in = average ~> stand_in = middle',
        'filled in: 33.5',
      ),
    ),
  ],
  17: [
    between(
      'Try every constant',
      `If you may only say one number for everyone, which one costs the least? This program tries them all and draws the price of each. The bottom of the curve is the best answer.`,
      python(
        `
waiting_times = [2, 4, 9]  # minutes, try [2, 4, 18]

costs = []
for guess in range(0, 13):
    cost = sum((guess - t) ** 2 for t in waiting_times)
    costs.append(cost)

best = costs.index(min(costs))
print("cheapest guess:", best)
print("average:", sum(waiting_times) / 3)
chart(costs, "Cost of guessing 0, 1, 2 …")`,
        'Turn the 9 into `18`. The cheapest guess moves, and it lands on the average again.',
        '9]  # minutes ~> 18]  # minutes',
        'cheapest guess: 8',
      ),
    ),
  ],
  18: [
    first(
      'Change the model so that it charges 5 per kilometer and the ride of 10 km costs 53.',
      'A line has two numbers. The intercept is what you pay before anything happens, and the slope is what every extra kilometer adds. Run the taxi meter first and look at the prices.',
      python(
        `
start_price = 3    # the intercept
per_km = 2         # the slope, try 5

prices = []
for km in [0, 1, 2, 10]:
    price = start_price + per_km * km
    prices.append(price)
    print(km, "km costs", price)

chart(prices[:3], "The first two kilometers")`,
        'Change `per_km` to `5`. The start price stays the same.',
        'per_km = 2  ~> per_km = 5  ',
        '10 km costs 53',
      ),
      'The price at 0 km is still 3, because the slope has nothing to multiply there. Every kilometer now adds 5.',
      'The intercept fixes where the line starts, and the slope fixes how fast it climbs. You can change one without the other.',
    ),
  ],
  20: [
    between(
      'Who causes the cost?',
      `Squaring makes a mistake of 10 a hundred times as expensive as a mistake of 1. The bars show how much of the total cost each row causes.`,
      python(
        `
actual    = [10, 12, 11, 13]
predicted = [11, 11, 12, 23]  # the last one is far off

power = 2  # try 1

cost = {}
for i in range(4):
    mistake = abs(predicted[i] - actual[i])
    cost["row " + str(i + 1)] = mistake ** power

chart(cost, "Cost of each row")
share = cost["row 4"] / sum(cost.values())
print("row 4 causes", round(100 * share), "percent")`,
        'With squares, row 4 is nearly the whole cost. Use the power `1` to count plain distances instead.',
        'power = 2 ~> power = 1',
        'row 4 causes 77 percent',
      ),
    ),
  ],
  21: [
    between(
      'The middle ignores the billionaire',
      `Here are five neighbors and what they earn. Squared loss leads to the average, and absolute loss leads to the middle value. Make the last neighbor much richer and see which one moves.`,
      python(
        `
incomes = [20, 30, 40, 50, 60]  # try 6000 at the end

incomes.sort()
average = sum(incomes) / len(incomes)
middle = incomes[len(incomes) // 2]

print("average:", average)
print("middle: ", middle)
if average > max(incomes[:-1]):
    print("The average describes nobody anymore.")`,
        'Replace the `60` with `6000`. One of the two numbers doesn’t care.',
        '60] ~> 6000]',
        'average: 1228.0',
      ),
    ),
  ],
  22: [
    between(
      'A prediction is a small sum',
      `With several features, every feature gets its own weight. The model multiplies each pair and adds everything up. The bars show who contributed what.`,
      python(
        `
home    = {"rooms": 3, "balcony": 1, "km to center": 4}
weights = {"rooms": 200, "balcony": 90, "km to center": -50}
base = 300

# each feature adds weight * value to the rent
parts = {}
for name in home:
    parts[name] = weights[name] * home[name]

chart(parts, "What each feature adds")
print("rent:", base + sum(parts.values()))`,
        'Move the same home to the center: set `km to center` to `0`. Only one bar should change.',
        '"km to center": 4 ~> "km to center": 0',
        'rent: 990',
      ),
    ),
  ],
  25: [
    before(
      'Draw a loss curve yourself',
      `Pick a slope, measure how wrong the line is, and write that down. Do it for many slopes and you get the curve. Its lowest point is the slope you want.`,
      python(
        `
hours = [1, 2, 3]
score = [2, 4, 6]  # two points per hour, try [3, 6, 9]

losses = []
for slope in range(0, 7):
    loss = 0
    for h, s in zip(hours, score):
        loss += (slope * h - s) ** 2
    losses.append(loss)
    print("slope", slope, "→ loss", loss)

chart(losses, "Loss for slope 0 to 6")`,
        'Change the scores to `[3, 6, 9]`. Where does the bottom of the curve go?',
        '[2, 4, 6] ~> [3, 6, 9]',
        'slope 3 → loss 0',
      ),
    ),
  ],
  27: [
    between(
      'Ten steps downhill',
      `This is gradient descent, complete. The loss is lowest at 5, and the program never gets told. It only feels the slope under its feet and steps the other way.`,
      python(
        `
position = 20.0  # try -8.0
step_size = 0.2

path = [position]
for step in range(10):
    slope = 2 * (position - 5)   # slope of (x - 5) squared
    position = position - step_size * slope
    path.append(position)
    print(round(position, 2))

chart(path, "Position after each step")`,
        'Start on the other side, at `-8.0`. The slope turns negative there, so the same line of code walks up instead of down.',
        'position = 20.0 ~> position = -8.0',
        '-2.8',
      ),
    ),
  ],
  28: [
    first(
      'Find a step size that makes the program run away from the goal instead of toward it.',
      'The learning rate decides how far one step goes. The lowest point sits at 0. With small steps the program creeps there, and with larger ones it jumps from side to side. Try a few before you decide.',
      python(
        `
learning_rate = 0.1  # try 0.4, 0.9 and 1.1

position = 10.0
path = [position]
for step in range(12):
    slope = 2 * position
    position -= learning_rate * slope
    path.append(position)

chart(path, "Distance from the goal")
print("ended at", round(position, 2))
if abs(position) > 10:
    print("It ran away!")`,
        'Go above `1`, for example `1.1`.',
        'learning_rate = 0.1 ~> learning_rate = 1.1',
        'It ran away!',
      ),
      'With 1.1, every step jumps over the goal and lands farther away than before. The mistakes grow instead of shrinking.',
      'A larger learning rate is faster only up to a point. Beyond it, each step overshoots by more than it gains.',
    ),
  ],
  29: [
    between(
      'A slope from a handful of rows',
      `Asking all 1,000 rows for every step is exact and slow. Asking a few gives a rough answer right away. Watch how the path wobbles and still arrives.`,
      python(
        `
import random
rows = [50 + random.uniform(-20, 20) for i in range(1000)]
batch = 2  # rows per step, try 200

guess = 0.0
path = []
for step in range(60):
    few = [random.choice(rows) for i in range(batch)]
    slope = guess - sum(few) / batch
    guess -= 0.2 * slope
    path.append(guess)

chart(path, "The guess after each step")
print("rows read:", 60 * batch)`,
        'Read `200` rows per step. The path gets smooth, but look at how many rows you had to read.',
        'batch = 2 ~> batch = 200',
        'rows read: 12000',
      ),
    ),
  ],
  31: [
    between(
      'Stop when it stops helping',
      `The validation loss falls, wobbles and rises. Patience is the number of bad rounds you accept before you stop. The model you keep is the best one so far.`,
      python(
        `
validation_loss = [9, 7, 6, 6.5, 5, 4, 4.4, 4.8, 5.5, 6]
patience = 1  # try 2

best_loss, best_round, bad_rounds = 99, 0, 0
for number, loss in enumerate(validation_loss):
    if loss < best_loss:
        best_loss, best_round, bad_rounds = loss, number, 0
    else:
        bad_rounds += 1
    if bad_rounds == patience:
        print("stopped in round", number)
        break
print("keep the model from round", best_round, "with", best_loss)
chart(validation_loss, "Validation loss")`,
        'It stopped at the first small bump and missed the best model. Give it a patience of `2`.',
        'patience = 1 ~> patience = 2',
        'keep the model from round 5 with 4',
      ),
    ),
  ],
  33: [
    between(
      'The same scores, a different decision',
      `The model only delivers scores. The line where "maybe" turns into "yes" is a second choice, and it takes one number in the code.`,
      python(
        `
scores = {"Ann": 0.91, "Bo": 0.55, "Cy": 0.48, "Di": 0.12}
cutoff = 0.5  # try 0.4

called = []
for name, score in scores.items():
    decision = "call" if score >= cutoff else "skip"
    print(name, score, "→", decision)
    if decision == "call":
        called.append(name)

print("People to call:", len(called))`,
        'You have time for one more call. Lower the cutoff to `0.4` and see who joins.',
        'cutoff = 0.5 ~> cutoff = 0.4',
        'People to call: 3',
      ),
    ),
  ],
  35: [
    between(
      'Squeeze any number into 0 to 1',
      `The sigmoid is one line of code. It takes points of any size and returns something you can read as a percentage. The chart runs from -6 to 6 points.`,
      python(
        `
import math
steepness = 1  # try 3

def sigmoid(points):
    return 1 / (1 + math.exp(-steepness * points))

for points in [-6, -1, 0, 1, 6]:
    print(points, "points →", round(100 * sigmoid(points)), "%")

chart([sigmoid(p / 2) for p in range(-12, 13)], "Sigmoid")`,
        'Set the steepness to `3`. The curve turns into a sharper switch, but 0 points still means 50%.',
        'steepness = 1 ~> steepness = 3',
        '1 points → 95 %',
      ),
    ),
  ],
  36: [
    between(
      'Turn points into shares',
      `Softmax lets every class grow with its points and then divides by the total. The shares always add up to 1, so one class can only win what the others lose.`,
      python(
        `
import math
points = {"cat": 2.0, "dog": 1.0, "fox": 0.1}  # try dog 4.0

grown = {name: math.exp(p) for name, p in points.items()}
total = sum(grown.values())
shares = {name: g / total for name, g in grown.items()}

chart(shares, "Share of each class")
print("answer:", max(shares, key=shares.get))
print("sum of all shares:", round(sum(shares.values()), 2))`,
        'Give the dog `4.0` points. You changed one number, but all three bars move.',
        '"dog": 1.0 ~> "dog": 4.0',
        'answer: dog',
      ),
    ),
  ],
  37: [
    between(
      'The price of being surprised',
      `Log loss asks one thing: how much did you believe in what really happened? Rain fell. The program charges each forecaster for it.`,
      python(
        `
import math
chance_of_rain = {"Ann": 0.9, "Bo": 0.6, "Cy": 0.2}

# it did rain, so a low chance costs a lot
def surprise(p):
    return -math.log(p)

cost = {}
for name, p in chance_of_rain.items():
    cost[name] = surprise(p)
    print(name, "said", p, "and pays", round(cost[name], 2))

chart(cost, "What each one pays")
print("highest price:", round(max(cost.values()), 1))`,
        'Cy was fairly sure it would stay dry. Make Cy almost certain with `0.01` and see what the mistake costs.',
        '"Cy": 0.2 ~> "Cy": 0.01',
        'highest price: 4.6',
      ),
    ),
  ],
  39: [
    after(
      'Let the prices choose the cutoff',
      `A missed illness costs more than a needless test. Write both prices down, add them up for every cutoff, and take the cheapest. No discussion about "0.5" needed.`,
      python(
        `
# score from the model, is really sick?
people = [(0.1, 0), (0.2, 0), (0.3, 1), (0.4, 0),
          (0.6, 1), (0.65, 0), (0.7, 0), (0.8, 1), (0.9, 1)]
price_missed = 1       # try 10
price_false_alarm = 1

cost = {}
for cutoff in [0.15, 0.25, 0.5, 0.75]:
    missed = sum(1 for s, sick in people
                 if sick and s < cutoff)
    alarms = sum(1 for s, sick in people
                 if not sick and s >= cutoff)
    cost[cutoff] = (missed * price_missed
                    + alarms * price_false_alarm)

chart({str(c): v for c, v in cost.items()}, "Cost per cutoff")
print("cheapest cutoff:", min(cost, key=cost.get))`,
        'Make a missed illness cost `10`. The best cutoff drops, so more people get tested.',
        'price_missed = 1  ~> price_missed = 10  ',
        'cheapest cutoff: 0.25',
      ),
    ),
  ],
  43: [
    between(
      'The model that only memorizes',
      `This "model" is a notebook. It repeats what it has seen, so its training score is perfect. For anything new, it can only shrug and say 0.`,
      python(
        `
def truth(x):
    return 3 * x + 1

train = [1, 2, 3, 4]
notebook = {x: truth(x) for x in train}

def memorizer(x):
    return notebook.get(x, 0)

def simple_rule(x):
    return 3 * x + 1

model = memorizer  # try simple_rule
for name, xs in [("train", train), ("new", [5, 6, 7])]:
    right = sum(model(x) == truth(x) for x in xs)
    print(name, "data:", right, "of", len(xs), "right")`,
        'Use `simple_rule` instead. Both are perfect on the training data, so only new data can tell them apart.',
        'model = memorizer ~> model = simple_rule',
        'new data: 3 of 3 right',
      ),
    ),
  ],
  45: [
    between(
      'A leash for large weights',
      `One odd row makes this slope steeper than it should be. The penalty adds a price for large weights, and it takes just one extra term in the formula.`,
      python(
        `
hours = [1, 2, 3]
score = [2, 4, 12]   # the last one was lucky
penalty = 0          # try 6

top = sum(h * s for h, s in zip(hours, score))
bottom = sum(h * h for h in hours) + penalty
slope = top / bottom

print("slope:", round(slope, 2))
chart([slope * h for h in range(6)], "Prediction per hour")`,
        'Add a penalty of `6`. The line gets flatter and follows the lucky row less.',
        'penalty = 0  ~> penalty = 6  ',
        'slope: 2.3',
      ),
    ),
  ],
  46: [
    between(
      'Small weights fall to zero',
      `L1 takes the same amount from every weight and stops at zero. Weights that were tiny to begin with disappear, and the model no longer needs those columns.`,
      python(
        `
weights = {"size": 5.0, "floor": 1.2,
           "door color": 0.3, "age": -2.5}
penalty = 0.5  # try 1.5

kept = {}
for name, w in weights.items():
    smaller = max(0, abs(w) - penalty)
    kept[name] = smaller if w > 0 else -smaller

chart(kept, "Weights after the penalty")
used = [name for name, w in kept.items() if w != 0]
print(len(used), "columns left:", used)`,
        'Raise the penalty to `1.5`. Which columns does the model give up?',
        'penalty = 0.5 ~> penalty = 1.5',
        '2 columns left',
      ),
    ),
  ],
  47: [
    between(
      'Everyone sits in the exam once',
      `Five folds, five rounds. In each round another fold is the test, and the rest is for training. The average is steadier than any single round.`,
      python(
        `
folds = 5  # try 10
rows = list(range(1, 21))

size = len(rows) // folds
for number in range(folds):
    test = rows[number * size:(number + 1) * size]
    train = [r for r in rows if r not in test]
    print("round", number + 1, "tests on", test)

print("each model trains on", len(train), "rows")
print("models to train:", folds)`,
        'Use `10` folds. Every model gets more rows to train on, but you have to train twice as many models.',
        'folds = 5 ~> folds = 10',
        'each model trains on 18 rows',
      ),
    ),
  ],
  48: [
    between(
      'A hundred models that know nothing',
      `Each "model" here answers by tossing a coin. The more of them you try on the same 20 questions, the better the winner looks. It's still a coin.`,
      python(
        `
import random
models = 1  # try 100

best = 0
for model in range(models):
    right = sum(random.random() < 0.5 for q in range(20))
    best = max(best, right)

print("tried", models, "coin models")
print("best score:", best, "of 20")

again = sum(random.random() < 0.5 for q in range(20))
print("the winner on new questions:", again, "of 20")`,
        'Try `100` models and run it several times. Compare the best score with the one on new questions.',
        'models = 1  ~> models = 100  ',
        'tried 100 coin models',
      ),
    ),
  ],
  49: [
    between(
      'A tree is a few nested questions',
      `Take away the fancy name and a decision tree is code you could write by hand. Learning only decides which questions to ask and in which order.`,
      python(
        `
def will_it_sell(price, has_photo, days_online):
    if price < 50:
        if has_photo:
            return "yes"
        return "maybe"
    if days_online > 30:
        return "no"
    return "maybe"

answer = will_it_sell(
    price=80, has_photo=True, days_online=40)  # try price=45
print("Will it sell?", answer)`,
        'Lower the price to `45`. A different first answer sends the item down another branch.',
        'price=80 ~> price=45',
        'Will it sell? yes',
      ),
    ),
  ],
  51: [
    first(
      'Fill the basket so that its Gini impurity becomes 0.',
      'Gini impurity answers a small question: if you draw two fruits, how likely are they to be different? A tidy basket scores 0. Run the program, then change what is inside.',
      python(
        `
basket = ["apple", "apple", "pear", "pear"]  # change me

def gini(items):
    impurity = 1.0
    for kind in set(items):
        share = items.count(kind) / len(items)
        impurity -= share * share
    return impurity

print("impurity:", round(gini(basket), 2))
if gini(basket) == 0:
    print("Perfectly tidy")`,
        'Two draws can only always match if there is just one kind of fruit.',
        '"pear", "pear"] ~> "apple", "apple"]',
        'Perfectly tidy',
      ),
      'With one kind of fruit, two draws always match. The share is 1, and 1 minus 1 squared leaves 0.',
      'Gini measures how mixed a group is. It’s highest for an even mix and 0 for a pure group.',
    ),
  ],
  52: [
    between(
      'Try every cut and keep the best',
      `This is how a tree learns its first question. It tests each possible cut, measures how mixed both sides are, and weighs large groups more.`,
      python(
        `
# age of a car, did it break down?
cars = [(1, 0), (2, 0), (3, 0), (6, 1), (8, 1), (9, 1)]
# try (3, 1) instead of (3, 0)

def gini(group):
    broken = sum(b for age, b in group) / len(group)
    return 1 - broken ** 2 - (1 - broken) ** 2

mixed = {}
for cut in [2, 3, 6, 8]:
    young = [c for c in cars if c[0] < cut]
    old = [c for c in cars if c[0] >= cut]
    mixed[cut] = (len(young) * gini(young)
                  + len(old) * gini(old)) / len(cars)
    print("age <", cut, "→ still mixed:", round(mixed[cut], 2))
print("best question: age <", min(mixed, key=mixed.get), "?")`,
        'Let the three-year-old car break down: `(3, 1)`. The tree now asks something else.',
        '(3, 0), (6 ~> (3, 1), (6',
        'best question: age < 3 ?',
      ),
    ),
  ],
  54: [
    between(
      'Ask one tree, or ask a crowd',
      `Every tree here is right 65% of the time and makes its own mistakes. Let them vote and count how often the majority gets it right.`,
      python(
        `
import random
trees = 1  # try 51
chance = 0.65  # each tree is right this often

right = 0
for question in range(2000):
    votes = sum(random.random() < chance for t in range(trees))
    if votes > trees / 2:
        right += 1

accuracy = right / 2000
print(trees, "tree(s) →", round(100 * accuracy), "% right")
if accuracy > 0.9:
    print("The crowd beats every single tree.")`,
        'Ask `51` trees. None of them got any smarter, but the vote did.',
        'trees = 1  ~> trees = 51  ',
        'The crowd beats',
      ),
    ),
  ],
  55: [
    between(
      'Each tree fixes what is left',
      `Boosting starts with a rough guess. Every new tree looks only at the remaining mistake and removes part of it. The chart shows what's still wrong after each one.`,
      python(
        `
target = 100
learning_rate = 0.1  # part of the mistake to fix, try 0.5
trees = 10

prediction = 0
left_over = []
for tree in range(trees):
    mistake = target - prediction
    prediction += learning_rate * mistake
    left_over.append(target - prediction)

chart(left_over, "Mistake after each tree")
print("prediction:", round(prediction, 1))`,
        'Let every tree fix half of the mistake with `0.5`. That’s fast here, but on real data it also copies noise faster.',
        'learning_rate = 0.1 ~> learning_rate = 0.5',
        'prediction: 99.9',
      ),
    ),
  ],
  57: [
    between(
      'A model without any training',
      `Nearest neighbors keeps all the examples and does the work when you ask. Sort by distance, take the closest few, and let them vote.`,
      python(
        `
# weight in grams, fruit
examples = [(118, "banana"), (125, "banana"),
            (150, "apple"), (160, "apple"), (170, "apple")]
mystery = 130
k = 1  # try 5

by_distance = sorted(examples, key=lambda e: abs(e[0] - mystery))
nearest = [name for weight, name in by_distance[:k]]

print("nearest:", nearest)
winner = max(set(nearest), key=nearest.count)
print("prediction:", winner)`,
        'Ask all `5` neighbors. The closest ones get outvoted by fruits that are far away.',
        'k = 1  ~> k = 5  ',
        'prediction: apple',
      ),
    ),
  ],
  59: [
    between(
      'Distance in any number of directions',
      `Square the differences, add them, take the root. The same function works for two columns or for two hundred, because it just loops over the pairs.`,
      python(
        `
import math

def distance(a, b):
    total = 0
    for x, y in zip(a, b):
        total += (x - y) ** 2
    return math.sqrt(total)

you    = [0, 0]
friend = [3, 4]  # try [3, 4, 12] and give yourself a third 0
print("distance:", distance(you, friend))`,
        'Add a third direction to both points: `[0, 0, 0]` and `[3, 4, 12]`.',
        '[0, 0] ~> [0, 0, 0]\n[3, 4]  ~> [3, 4, 12]  ',
        'distance: 13.0',
      ),
    ),
  ],
  60: [
    first(
      'Find out who the most similar person is once both columns count equally.',
      'Income is in dollars and age is in years, so a small gap in income drowns out a huge gap in age. The program looks for the person most like you. Run it before you change anything.',
      python(
        `
you = (30, 50000)  # age, income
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
      'Without scaling, 100 dollars beat 45 years. Divided by their usual range, the 45 years become the larger gap.',
      'Distances add up whatever units you feed them. Scaling makes sure that the unit doesn’t decide who is similar.',
    ),
  ],
  66: [
    between(
      'Everyone joins the closest truck',
      `Two ice cream trucks stand on a beach that's 100 meters long. Each person walks to the nearer one. That's all the assignment step does.`,
      python(
        `
people = [5, 12, 20, 45, 60, 88, 95]  # meters
trucks = [10, 50]  # try [10, 90]

groups = {t: [] for t in trucks}
walking = 0
for person in people:
    closest = min(trucks, key=lambda t: abs(t - person))
    groups[closest].append(person)
    walking += abs(closest - person)

print(groups)
print("total walk:", walking, "meters")`,
        'Park the second truck at `90`. Who changes sides, and does the total walk get shorter?',
        'trucks = [10, 50] ~> trucks = [10, 90]',
        'total walk: 89 meters',
      ),
    ),
  ],
  67: [
    after(
      'The whole of k-means in one loop',
      `Assign everyone to the closest center, then move each center to the middle of its people. Repeat until nothing changes. Follow the centers line by line.`,
      python(
        `
people = [1, 2, 3, 20, 21, 25]
centers = [1, 2]  # try [1, 25]

for step in range(1, 9):
    groups = [[], []]
    for p in people:
        to_first = abs(p - centers[0])
        to_second = abs(p - centers[1])
        groups[0 if to_first <= to_second else 1].append(p)
    moved = [sum(g) / len(g) for g in groups]
    print("step", step, "centers", centers, "→", moved)
    if moved == centers:
        break
    centers = moved
print("done after", step, "steps:", groups)`,
        'Start with one center on each side: `[1, 25]`. It needs fewer steps for the same groups.',
        'centers = [1, 2]  ~> centers = [1, 25]  ',
        'done after 2 steps',
      ),
    ),
  ],
  69: [
    between(
      'More groups always look better',
      `The total distance shrinks with every group you add, down to 0 when everyone is alone. So don't look for the smallest number. Look for the point where it stops helping much.`,
      python(
        `
people = sorted([1, 2, 3, 20, 21, 22, 50, 51, 52])
# try [1, 2, 3, 4, 5, 50, 51, 52, 53]

costs = []
for k in range(1, 7):
    # cut at the largest gaps between neighbors
    gaps = sorted(range(1, len(people)),
                  key=lambda i: people[i - 1] - people[i])
    cuts = [0] + sorted(gaps[:k - 1]) + [len(people)]
    cost = 0
    for a, b in zip(cuts, cuts[1:]):
        group = people[a:b]
        middle = sum(group) / len(group)
        cost += sum(abs(p - middle) for p in group)
    costs.append(cost)
    print(k, "groups → total distance", round(cost, 1))
chart(costs, "The bend shows a good number")`,
        'Use the people from the comment, who stand in two crowds. The bend moves from 3 groups to 2.',
        '[1, 2, 3, 20, 21, 22, 50, 51, 52] ~> [1, 2, 3, 4, 5, 50, 51, 52, 53]',
        '2 groups → total distance 10',
      ),
    ),
  ],
  71: [
    between(
      'Turn the view until it is widest',
      `Each angle gives a different shadow of the same six points. The program measures how wide every shadow is. The widest one is the first principal component.`,
      python(
        `
import math
points = [(1, 1), (2, 2), (3, 3), (4, 4), (2, 1), (3, 4)]
# try y values of 0 for all of them

widths = {}
for angle in range(0, 180, 15):
    a = math.radians(angle)
    shadow = [x * math.cos(a) + y * math.sin(a)
              for x, y in points]
    widths[angle] = max(shadow) - min(shadow)

best = max(widths, key=widths.get)
chart(list(widths.values()), "Width of the shadow, every 15°")
print("widest at", best, "degrees")`,
        'Flatten the points onto the floor, with every y at `0`. The widest view is then straight ahead.',
        '[(1, 1), (2, 2), (3, 3), (4, 4), (2, 1), (3, 4)] ~> [(1, 0), (2, 0), (3, 0), (4, 0), (2, 0), (3, 0)]',
        'widest at 0 degrees',
      ),
    ),
  ],
  73: [
    between(
      'Count the four cells',
      `Compare each prediction with the truth and add 1 to the right cell. Every number you'll meet in this unit comes from these four counts.`,
      python(
        `
truth      = ["spam", "ok", "spam", "ok", "ok", "spam"]
prediction = ["spam", "ok", "ok", "ok", "spam", "spam"]
# try "spam" for the third prediction

cells = {"caught": 0, "missed": 0,
         "false alarm": 0, "left alone": 0}
for t, p in zip(truth, prediction):
    if t == "spam":
        cells["caught" if p == "spam" else "missed"] += 1
    else:
        cells["false alarm" if p == "spam" else "left alone"] += 1

chart(cells, "Four things can happen")
print("missed:", cells["missed"])`,
        'Correct the third prediction to `spam`. One bar loses exactly what another one gains.',
        '["spam", "ok", "ok", "ok" ~> ["spam", "ok", "spam", "ok"',
        'missed: 0',
      ),
    ),
  ],
  74: [
    between(
      'A model that is lazy and 99% right',
      `One machine in a hundred is broken. This "model" never looks at anything and always says it's fine. Check both numbers before you applaud.`,
      python(
        `
machines = ["fine"] * 99 + ["broken"] * 1
# try 50 fine and 50 broken

predictions = ["fine" for m in machines]  # never looks

right = sum(m == p for m, p in zip(machines, predictions))
found = sum(m == p == "broken"
            for m, p in zip(machines, predictions))

print("accuracy:", 100 * right / len(machines), "%")
print("broken machines found:", found)`,
        'Make it `50` and `50`. The model is as useless as before, but now the accuracy shows it.',
        '["fine"] * 99 + ["broken"] * 1 ~> ["fine"] * 50 + ["broken"] * 50',
        'accuracy: 50.0 %',
      ),
    ),
  ],
  76: [
    first(
      'Choose a cutoff that finds every sick person.',
      'Recall asks how many of the sick people you found. Precision asks how many of your alarms were right. Both come from the same cutoff. Move it and watch what the second number does.',
      python(
        `
scores = [0.9, 0.8, 0.6, 0.5, 0.3, 0.2]
sick   = [1,   1,   0,   1,   0,   0]
cutoff = 0.7  # try other values

alarms = [s for score, s in zip(scores, sick) if score >= cutoff]
found = sum(alarms)

print("recall:   ", found, "of", sum(sick), "sick people")
print("precision:", found, "of", len(alarms), "alarms")`,
        'The third sick person has a score of 0.5, so the cutoff can’t be higher than that.',
        'cutoff = 0.7 ~> cutoff = 0.5',
        'recall:    3 of 3',
      ),
      'At 0.5 all three are found, but a healthy person with 0.6 now gets an alarm as well.',
      'Finding everyone costs some false alarms. Lowering the cutoff raises recall and usually lowers precision.',
    ),
  ],
  77: [
    between(
      'An average that can’t be fooled',
      `A model that shouts "yes" all the time finds everything and is almost always wrong. The normal average still gives it a decent grade. F1 doesn't.`,
      python(
        `
precision = 0.02
recall = 1.0  # finds all, but almost every alarm is wrong
# try 0.6 for both

normal_average = (precision + recall) / 2
f1 = 2 * precision * recall / (precision + recall)

chart({"normal average": normal_average, "F1": f1})
print("F1:", round(f1, 2))`,
        'Compare it with a balanced model: set both to `0.6`. Now the two averages agree.',
        'precision = 0.02 ~> precision = 0.6\nrecall = 1.0 ~> recall = 0.6',
        'F1: 0.6',
      ),
    ),
  ],
  79: [
    between(
      'Did it rain on 70% of the 70% days?',
      `You can't check one forecast, but you can check a hundred. Collect all days with the same forecast and count how often it really rained.`,
      python(
        `
import random
forecast = 0.7
bragging = 0.2  # how much it exaggerates, try 0

rainy = 0
days = 5000
for day in range(days):
    true_chance = forecast - bragging
    if random.random() < true_chance:
        rainy += 1

happened = round(rainy / days, 1)
print("it said:    ", forecast)
print("it happened:", happened)
print("honest" if happened == forecast else "too sure of itself")`,
        'Take the bragging out with `0`. The forecast says the same as before, but now you can believe it.',
        'bragging = 0.2 ~> bragging = 0.0',
        'honest',
      ),
    ),
  ],
  81: [
    between(
      'An alarm for a changed world',
      `The model was trained on last year's customers. A few lines are enough to compare them with this week's and to raise a flag when they look different.`,
      python(
        `
trained_on = [31, 35, 29, 40, 33, 36, 34, 30]  # ages
this_week  = [33, 30, 38, 35, 32, 36]  # try [61, 58, 66, 70]

def average(values):
    return sum(values) / len(values)

usual = average(trained_on)
spread = average([abs(a - usual) for a in trained_on])
shift = abs(average(this_week) - usual) / spread

print("shift:", round(shift, 1), "times the usual spread")
print("ALARM: look at the data" if shift > 2 else "looks normal")`,
        'Send in an older crowd: `[61, 58, 66, 70]`.',
        '[33, 30, 38, 35, 32, 36] ~> [61, 58, 66, 70]',
        'ALARM',
      ),
    ),
  ],
  83: [
    between(
      'Ask the database per group',
      `The overall average looks great. SQL can split it with one extra line, and that line is worth more than another decimal place.`,
      sql(
        `
SELECT AVG(correct) * 100 AS percent_right,
       COUNT(*) AS answers
FROM predictions
-- try GROUP BY language
;`,
        'Add `GROUP BY language` and put the language into the result. One group is served badly.',
        'SELECT AVG ~> SELECT language, AVG\n-- try GROUP BY language ~> GROUP BY language',
        'Thai | 25',
        `predictions(id, language, correct): 1, English, 1; 2, English, 1; 3, English, 1; 4, English, 1; 5, English, 1; 6, English, 1; 7, English, 1; 8, English, 1; 9, English, 1; 10, English, 1; 11, English, 1; 12, English, 1; 13, Thai, 0; 14, Thai, 1; 15, Thai, 0; 16, Thai, 0`,
      ),
    ),
  ],
  85: [
    between(
      'Pay for certainty with coverage',
      `The model may say "not sure" and hand the case to a person. The higher you set the bar, the better its remaining answers get, and the fewer there are.`,
      python(
        `
# how sure the model is, and was it right?
answers = [(0.99, 1), (0.95, 1), (0.9, 1), (0.8, 1), (0.75, 0),
           (0.7, 1), (0.6, 0), (0.55, 1), (0.52, 0), (0.5, 0)]
bar = 0.5  # try 0.8

kept = [right for sure, right in answers if sure >= bar]

print("answers itself:", len(kept), "of", len(answers))
print("right:", round(100 * sum(kept) / len(kept)), "%")
print("for a person:", len(answers) - len(kept))`,
        'Raise the bar to `0.8`. How many cases does a person have to look at now?',
        'bar = 0.5 ~> bar = 0.8',
        'right: 100 %',
      ),
    ),
  ],
  87: [
    between(
      'Send 5% of the users to the new model',
      `A rollout needs no magic. Turn the user ID into a number from 0 to 99 and compare it with the share you want. The same user always gets the same answer.`,
      python(
        `
percent_new = 5  # try 50

def bucket(user_id):
    return (user_id * 2654435761 % 2 ** 32) % 100

users = range(1, 1001)
new = [u for u in users if bucket(u) < percent_new]

print("users on the new model:", len(new), "of 1000")
for user in [7, 8, 9]:
    print("user", user, "→", "new" if user in new else "old")
if len(new) > 400:
    print("Half the traffic. Time to compare.")`,
        'Everything looks fine, so go up to `50` percent. Everyone who already had the new model keeps it.',
        'percent_new = 5  ~> percent_new = 50  ',
        'Half the traffic',
      ),
    ),
  ],
}
