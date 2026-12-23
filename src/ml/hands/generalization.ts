import { hands, lab, sim, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  41: [
    hands(
      'What do two numbers tell you?',
      'Training error and validation error are like two thermometers. One alone says little. Together they name the problem.',
      python(
        `errors = {"A": (31, 33), "B": (4, 6), "C": (2, 24)}  # try 2, 3

for model, (training, validation) in errors.items():
    gap = validation - training
    if training > 15:
        verdict = "too simple, bad even on known rows"
    elif gap > 10:
        verdict = "learned by heart, bad on new rows"
    else:
        verdict = "fine"
    print(model + ":", verdict)`,
        'Model C memorizes. Change its validation error to `3`.',
        '"C": (2, 24) ~> "C": (2, 3)',
        'C: fine',
      ),
    ),
    hands(
      'Turn the complexity knob',
      'One knob makes the model more flexible. The training error only ever falls. Look for the place where the other curve is lowest.',
      lab('Set the complexity with the smallest validation error.'),
    ),
  ],
  42: [
    hands(
      'A ruler on a curve',
      `The data bends, and the model is a straight line. You can give it more rows, but the line stays a line.

When a model is too simple, more data doesn’t help. It needs more room to bend.`,
      python(
        `rows = 20  # try 500

xs = [10 * i / rows for i in range(rows)]
ys = [(x - 5) ** 2 for x in xs]  # a curve

# The best straight line through a symmetric curve is flat.
line = sum(ys) / len(ys)
miss = sum(abs(y - line) for y in ys) / len(ys)

print(rows, "rows, average miss:", round(miss, 1))`,
        'Try it: set `rows` to `500`. Then look at the miss.',
        'rows = 20 ~> rows = 500',
        '500 rows',
      ),
    ),
    hands(
      'Let it ask more questions',
      'A tree with one question splits the world in two. That’s too crude for this data. Every extra question gives it more room.',
      python(
        `# hour of the day -> is the café full?
data = {7: "empty", 8: "full", 9: "full", 11: "empty",
        12: "full", 13: "full", 15: "empty", 16: "empty"}
questions = 1  # try 3

# Each new question adds a cut where it helps the most.
cuts = {1: [7.5], 2: [7.5, 14], 3: [7.5, 10, 11.5, 14]}[questions]
mistakes = 0
for hour, real in data.items():
    side = sum(hour > cut for cut in cuts)
    guess = "full" if side % 2 else "empty"
    mistakes += guess != real
print("questions:", questions, " mistakes:", mistakes)`,
        'Allow more: set `questions` to `3`.',
        'questions = 1 ~> questions = 3',
        'mistakes: 0',
      ),
    ),
  ],
  43: [
    hands(
      'Bend until it breaks',
      `Give a curve more and more freedom. It gets closer to the dots it knows, and at some point it starts to swing wildly between them.

That’s overfitting: a perfect memory for the old dots and nonsense for the new ones.`,
      sim(
        'curve',
        { points: '0.6,2 1.8,3.1 3,2.8 4.2,4.4 5.4,4.1 6.6,5.8 7.8,5.4 9,7', degree: 1, hold: true },
        'Raise the bends until the new dots are missed badly.',
        'degree>=6',
      ),
    ),
    hands(
      'Turn it back down',
      'This model is far too flexible. Its training error is nearly zero, and the validation error shows what that cost.',
      lab('Lower the complexity to where the validation error is smallest.'),
    ),
  ],
  44: [
    hands(
      'Same method, three samples',
      `Train three times, each time on slightly different data. One method gives nearly the same answer each time. Another jumps around.

Jumping around is called variance. Being off in the same direction every time is called bias.`,
      python(
        `target = 10
results = {"A": [6, 6, 6], "B": [9, 10, 11], "C": [3, 10, 17]}

# Try 9, 10, 11 for C.
for method, answers in results.items():
    average = sum(answers) / len(answers)
    bias = round(abs(average - target))
    jumps = max(answers) - min(answers)
    print(method, "off by", bias, ", jumps by", jumps)
chart(results, "Three runs each")`,
        'Calm C down: change its results to `[9, 10, 11]`.',
        '[3, 10, 17] ~> [9, 10, 11]',
        'C off by 0 , jumps by 2',
      ),
    ),
    hands(
      'Average the nervous ones',
      'One nervous model is unreliable. Many nervous models, averaged, are surprisingly calm, because their mistakes point in different directions.',
      python(
        `import random
models = 1  # try 50

def train_one():
    return random.gauss(10, 4)  # right on average, but jumpy

answers = []
for attempt in range(8):
    votes = [train_one() for _ in range(models)]
    answers.append(sum(votes) / models)

print("averaged", models, "-> from", round(min(answers), 1),
      "to", round(max(answers), 1))
chart(answers, "Eight attempts, the target is 10")`,
        'Average `50` models and run it a few times.',
        'models = 1 ~> models = 50',
        'averaged 50',
      ),
    ),
  ],
  45: [
    hands(
      'Loss plus a fine for size',
      'L2 adds a fine to the loss: the square of each weight. A slightly worse fit with small weights can now beat a perfect fit with huge ones.',
      python(
        `strength = 1  # try 0

# loss on training rows, weight
models = {"huge": (1, 5), "medium": (4, 2), "none": (12, 0)}

totals = {}
for name, (loss, weight) in models.items():
    fine = strength * weight ** 2
    totals[name] = loss + fine
    print(name, "loss", loss, "+ fine", fine, "=", totals[name])
print("winner:", min(totals, key=totals.get))`,
        'Drop the fine: set `strength` to `0`. Who wins now?',
        'strength = 1 ~> strength = 0',
        'winner: huge',
      ),
    ),
    hands(
      'Watch a weight shrink',
      'Between two updates, L2 takes a small share off every weight. A weight that the data doesn’t keep pushing up fades away.',
      js(
        `const push = 0 // how much the data wants this weight, try 0.5
let weight = 8
const path = [weight]

for (let step = 0; step < 60; step++) {
  weight -= 0.1 * weight // the fine: 10% off, every time
  weight += push // the data pushes back
  path.push(weight)
}
console.log('settles at', Math.round(weight))
chart(path, 'One weight over 60 steps')`,
        'Make the data push: set `push` to `0.5`. Where does the weight settle?',
        'push = 0 ~> push = 0.5',
        'settles at 5',
      ),
    ),
  ],
  46: [
    hands(
      'Two ways to charge for size',
      `Both models predict equally well. L1 charges the plain size of the weights, L2 the square. They don’t agree on which model is cheaper.

L1 is happy to put everything on one weight and leave the other at zero. That’s how columns drop out.`,
      python(
        `models = {"one weight": [4, 0], "shared": [2, 2]}
power = 1  # try 2

for name, weights in models.items():
    fine = sum(abs(w) ** power for w in weights)
    zeros = weights.count(0)
    print(name + ":", fine, "and", zeros, "columns dropped")`,
        'Charge with squares: set `power` to `2`.',
        'power = 1 ~> power = 2',
        'shared: 8',
      ),
    ),
    hands(
      'Shave every weight',
      'L1 takes the same small amount off every weight, step after step. Weights that reach zero stay there. Only the strong ones survive.',
      python(
        `weights = {"size": 3.2, "rooms": 1.4, "door": 0.3, "color": -0.2}
shave = 0.1  # try 0.5

for step in range(4):
    for name, w in weights.items():
        smaller = max(abs(w) - shave, 0)  # never below zero
        weights[name] = round(smaller if w > 0 else -smaller, 2)

print(weights)
print("columns left:", sum(w != 0 for w in weights.values()))
chart(weights, "What survives")`,
        'Shave more: set `shave` to `0.5`. Who’s left?',
        'shave = 0.1 ~> shave = 0.5',
        'columns left: 1',
      ),
    ),
  ],
  47: [
    hands(
      'An average with an honest margin',
      'Three folds, three errors. The average says how good the model is. The spread says how far you can trust that average.',
      python(
        `errors = [6, 9, 15]  # percent, one per fold, try 9 at the end

average = sum(errors) / len(errors)
# How far the folds are from the average, typically
squares = [(e - average) ** 2 for e in errors]
spread = (sum(squares) / len(squares)) ** 0.5

print("error:", round(average), "% give or take", round(spread))
chart(errors, "Error of each fold")`,
        'Smooth the last fold: change the 15 to `9`.',
        '[6, 9, 15] ~> [6, 9, 9]',
        'give or take 1',
      ),
    ),
    hands(
      'Prepare inside the fold',
      `Each fold is a small rehearsal of the real thing. So everything that learns from data, even an average, has to be learned from that fold’s training rows.

Compare the numbers for the last fold. The shared average already knows about the 100.`,
      python(
        `values = [10, 20, 30, 100]
inside_fold = False  # try True

for i, test_value in enumerate(values):
    training = values[:i] + values[i + 1:]
    source = training if inside_fold else values
    average = round(sum(source) / len(source))
    print("test on", test_value, ", average", average)`,
        'Do it properly: set `inside_fold` to `True`.',
        'inside_fold = False ~> inside_fold = True',
        'test on 100 , average 20',
      ),
    ),
  ],
  48: [
    hands(
      'The luckiest coin',
      `Two hundred coins, ten flips each. None of them is special. The best one still looks amazing, until you flip it again.

A long hunt through many models does the same thing. The winning score is partly luck.`,
      python(
        `import random
coins = 200  # try 1

def flip_ten():
    return sum(random.random() < 0.5 for _ in range(10))

scores = [flip_ten() for _ in range(coins)]
print("best of", coins, "->", max(scores), "heads out of 10")
print("the same coin again ->", flip_ten())
chart(sorted(scores), "All scores")`,
        'Search less: set `coins` to `1` and run it a few times.',
        'coins = 200 ~> coins = 1',
        'best of 1',
      ),
    ),
    hands(
      'Choose before you open the envelope',
      'The final choice of the unit. Read the validation curve, set the model and only then look at the test rows.',
      lab('Choose the model with the lowest validation error.'),
    ),
  ],
} as Record<number, [Page, Page]>
