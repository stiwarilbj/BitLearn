import { hands, lab, sim, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  25: [
    hands(
      'Try many weights, draw the loss',
      `For each weight, the program works out how bad the model would be. Draw those numbers next to each other and you get a valley.

The bottom of the valley is the weight you want. In this case, training only means finding that spot.`,
      python(
        `target = 3  # try 7

def loss(weight):
    return (weight - target) ** 2

curve = [loss(weight) for weight in range(0, 11)]
print("lowest at weight", curve.index(min(curve)))
chart(curve, "Loss for every weight from 0 to 10")`,
        'Move the valley: set `target` to `7`.',
        'target = 3 ~> target = 7',
        'lowest at weight 7',
      ),
    ),
    hands(
      'Walk to the bottom',
      'Here’s such a valley with a ball in it. You see the whole shape. A program doesn’t. It only knows how high the ball is right now.',
      lab('Move the ball to the lowest point.'),
    ),
  ],
  26: [
    hands(
      'Which way is down?',
      `Take a tiny step to the right and check whether the loss went up or down. That’s the slope, and it’s all you need to pick a direction.

A positive slope means uphill to the right, so go left. A negative slope means go right.`,
      js(
        `const loss = (w) => (w - 3) ** 2
const weight = 7 // try 1

// Compare the loss here with the loss a tiny step away.
const tiny = 0.001
const slope = (loss(weight + tiny) - loss(weight)) / tiny

console.log('loss: ', loss(weight))
console.log('slope:', slope.toFixed(1))
console.log(slope > 0 ? 'move left' : 'move right')`,
        'Stand on the other side: set `weight` to `1`.',
        'weight = 7 ~> weight = 1',
        'move right',
      ),
    ),
    hands(
      'Follow the slope until it’s flat',
      'The arrow shows the slope under your feet. It gets shorter as the ground levels out, and at the bottom it’s gone.',
      lab('Move the ball until the slope is zero.'),
    ),
  ],
  27: [
    hands(
      'One step at a time',
      `The rule fits on one line: new weight = old weight − rate × slope. Here it runs a few times and prints every stop.

The steps shrink on their own. Near the bottom the slope is small, and a small slope means a small step.`,
      python(
        `weight = 8.0
rate = 0.2
steps = 3  # try 12
path = [weight]

for step in range(1, steps + 1):
    slope = 2 * (weight - 5)  # the bottom is at 5
    weight = weight - rate * slope
    path.append(weight)
    print("step", step, "weight", round(weight, 2))

chart(path, "Getting closer to 5")`,
        'Give it more time: set `steps` to `12`.',
        'steps = 3 ~> steps = 12',
        'step 12',
      ),
    ),
    hands(
      'One jump to the bottom',
      'You start at 8, and the bottom is at 4. The rate decides how far a step goes. For this valley, one rate gets it right in a single jump.',
      lab('Find the rate that lands exactly on the bottom.'),
    ),
  ],
  28: [
    hands(
      'Too small, just right, too big',
      'The learning rate decides how far one step goes. The lowest point sits at 0. With small steps the program creeps there, and with larger ones it jumps from side to side. Try a few before you decide.',
      python(
        `learning_rate = 0.1  # try 0.4, 0.9 and 1.1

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
    ),
    hands(
      'A steeper valley',
      'In a steeper valley, the same rate gives a much bigger jump. So a rate that worked before can throw you up the other side.',
      lab('Find the rate that lands at the bottom of this steep valley.'),
    ),
  ],
  29: [
    hands(
      'Ask one row or all of them',
      `The full slope uses every row. A single row gives a rough idea of it, and it’s a hundred times cheaper.

Rough is fine. The errors point in all directions and mostly cancel out over many steps.`,
      python(
        `import random
rows = [random.gauss(6, 2) for _ in range(200)]  # around 6
batch = 1  # try 50

weight, path = 0.0, []
for step in range(20):
    sample = random.sample(rows, batch)
    slope = 2 * (weight - sum(sample) / batch)
    weight -= 0.2 * slope
    path.append(weight)

print("rows read:", 20 * batch)
print("ended at", round(weight, 1), "(goal: about 6)")
chart(path, "Path of the weight")`,
        'Ask more rows per step: set `batch` to `50`.',
        'batch = 1 ~> batch = 50',
        'rows read: 1000',
      ),
    ),
    hands(
      'How many updates in a day’s work?',
      'One pass over all rows is an epoch. The batch size decides how many times the model gets to correct itself during that pass.',
      js(
        `const rows = 1000
const batchSize = 10 // try 250
const secondsPerRow = 0.002

const updates = Math.ceil(rows / batchSize)
console.log('updates per epoch:', updates)

// The number of rows stays the same, so reading takes as long.
console.log('time for one epoch:', rows * secondsPerRow, 's')
console.log('time per update:', batchSize * secondsPerRow, 's')`,
        'Use a batch of `250`. How many updates are left?',
        'batchSize = 10 ~> batchSize = 250',
        'updates per epoch: 4',
      ),
    ),
  ],
  30: [
    hands(
      'Keep some of your speed',
      `With momentum, every step adds to a speed that you carry along. Slopes that point the same way build it up. Slopes that keep changing sides cancel out.

That’s the whole trick: straight stretches get faster, and zigzags calm down.`,
      python(
        `slopes = [2, 2, 2, 2, 2]  # try 2, -2, 2, -2, 2
keep = 0.5  # how much of the old speed stays

speed, history = 0, []
for slope in slopes:
    speed = keep * speed + slope
    history.append(round(speed, 2))

print("speeds:", history)
print("top speed:", round(max(history), 1))
chart(history, "Speed")`,
        'Let the slope flip: use `[2, -2, 2, -2, 2]`.',
        '[2, 2, 2, 2, 2] ~> [2, -2, 2, -2, 2]',
        'top speed: 2',
      ),
    ),
    hands(
      'Roll through a long valley',
      `This valley is steep on the sides and nearly flat along the bottom. Without momentum the ball bounces from side to side. Let it carry some speed.

Too much speed has a price, too. The ball shoots past the goal and has to come back.`,
      sim(
        'hill',
        { land: 'valley', rate: 0.1, push: 0 },
        'Add momentum and reach the bottom in at most 40 steps.',
        'height<=0.05 steps<=40',
      ),
    ),
  ],
  31: [
    hands(
      'Keep the best checkpoint',
      'After each round you save the model along with its validation loss. The last one saved is rarely the best one.',
      python(
        `validation = [0.90, 0.61, 0.44, 0.41, 0.46, 0.52]  # try 0.30

best_round, best_loss = 0, 99
for round_number, loss in enumerate(validation, start=1):
    if loss < best_loss:
        # Better than anything before, so save it.
        best_round, best_loss = round_number, loss
        print("saved round", round_number)

print("keep round", best_round)`,
        'Make round 6 the best: change the last loss to `0.30`.',
        '0.52] ~> 0.30]',
        'keep round 6',
      ),
    ),
    hands(
      'Two curves on one page',
      `The training loss falls forever. The validation loss turns around. The moment they part ways is the moment the model starts to memorize.

Watch both during training. The training curve alone would tell you to go on.`,
      python(
        `memorizing = 2  # how fast it learns details, try 0.5

training, validation = [], []
for step in range(1, 21):
    training.append(100 / (step + 1))
    validation.append(100 / (step + 1) + memorizing * step / 4)

turn = validation.index(min(validation)) + 1
print("turns after round", turn)
chart({"training": training, "validation": validation}, "Loss")`,
        'Calm the model: set `memorizing` to `0.5`. Does the curve still turn?',
        'memorizing = 2 ~> memorizing = 0.5',
        'turns after round 20',
      ),
    ),
  ],
  32: [
    hands(
      'The sign does the work',
      'The whole unit in one line, with one character missing its point. With a plus, every step goes uphill. With a minus, the same line finds the bottom.',
      js(
        `let weight = 6
const rate = 0.3

for (let step = 1; step <= 10; step++) {
  const slope = 2 * (weight - 2) // the bottom is at 2
  weight = weight + rate * slope // try a minus
}
console.log('weight:', weight.toFixed(2))
console.log(Math.abs(weight - 2) < 0.1 ? 'found it' : 'lost')`,
        'Repair the update: change `+ rate` to `- rate`.',
        'weight + rate ~> weight - rate',
        'found it',
      ),
    ),
    hands(
      'The steepest valley yet',
      'Last one for this unit. The slope is ten times the distance to the bottom, so the right rate is small.',
      lab('Find the rate that gets you down in one step.'),
    ),
  ],
} as Record<number, [Page, Page]>
