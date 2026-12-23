import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  329: [
    hands(
      'The teacher corrects right away',
      'In training, a wrong guess is noted, and the model goes on with the right word. When it writes on its own, nobody steps in.',
      python(
        `teacher = True  # try False
text = ["the", "cat", "sat", "on", "mats"]
guess = {"the": "dog", "cat": "sat", "sat": "on", "on": "mats",
         "dog": "ran", "ran": "to", "to": "mats"}

word, wrong = text[0], 0
for right in text[1:]:
    said = guess[word]
    wrong += said != right
    print("reads", word, "- says", said, "- right was", right)
    # In training, the next input comes from the text.
    word = right if teacher else said
print("wrong:", wrong)`,
        'Let it write alone: set `teacher` to `False`.',
        'teacher = True ~> teacher = False',
        'wrong: 3',
      ),
    ),
    hands(
      'One slip, two worlds',
      'The same wrong guess happens in both modes. Only in one of them does the model have to live with it.',
      lab('Pick the mode where the slip goes into the next input.'),
    ),
  ],
  330: [
    hands(
      'How surprised was it?',
      'The model said how likely each word was. The less it believed in the right one, the larger the loss.',
      python(
        `from math import log
said = {"rain": 0.1, "snow": 0.6}  # try 0.9 for rain
came = "rain"

# Bits: how often you'd have to flip a coin
loss = -log(said[came]) / log(2)
print("it gave", came, said[came])
print("loss:", round(loss, 2), "bits")

bits = [round(-log(p / 20) / log(2), 1) for p in range(1, 21)]
chart(bits, "Loss for 5%, 10%, 15% ... 100%")`,
        'Let it be almost sure of the right word: set `rain` to `0.9`.',
        '"rain": 0.1 ~> "rain": 0.9',
        'loss: 0.15 bits',
      ),
    ),
    hands(
      'Halve it and halve it again',
      'Each time you cut the chance in half, the loss grows by exactly one bit.',
      lab('Bring the chance down to 12.5% and read off the loss.'),
    ),
  ],
  331: [
    hands(
      'How many doors did it feel like?',
      'The perplexity turns the average loss into a picture: a choice between that many doors, all equally likely.',
      python(
        `losses = [1, 2, 3, 2]  # bits for each word, try 6 at the end

mean = sum(losses) / len(losses)
# One bit more means twice as many doors.
doors = 2 ** mean

chart(losses, "Loss of each word in bits")
print("average:", mean, "bits")
print("doors:", round(doors, 1))`,
        'Give the last word a loss of `6` bits.',
        'losses = [1, 2, 3, 2] ~> losses = [1, 2, 3, 6]',
        'doors: 8.0',
      ),
    ),
    hands(
      'One bad word raises the bill',
      'The other losses stay where they are. You move the last one and watch the average.',
      lab('Set the last loss so that it feels like 8 doors.'),
    ),
  ],
  332: [
    hands(
      'Who goes up, who goes down?',
      'For each word, take the chance the model gave and subtract what was true. The right word gets pushed up. The others go down by their share.',
      python(
        `said = {"tea": 0.5, "juice": 0.3, "water": 0.15, "soda": 0.05}
right = "water"  # try "tea"

for word, chance in said.items():
    truth = 1 if word == right else 0
    push = truth - chance
    # The better it was, the smaller the push.
    way = "up" if push > 0 else "down"
    print(word, way, round(abs(push), 2))`,
        'Say that the right word was `"tea"`.',
        'right = "water" ~> right = "tea"',
        'water down 0.15',
      ),
    ),
    hands(
      'Change what was true',
      'The model’s guess stays the same. You decide which word really came next, and the arrows turn.',
      lab('Pick the target that pushes the third score by −0.8.'),
    ),
  ],
  333: [
    hands(
      'Pass the blame along',
      'Start at the loss and walk back. At every step, multiply by how strongly that part reacts. The result tells you how much the first weight is to blame.',
      python(
        `# How strongly each part reacts, from the loss to the weight
steps = [-2, 3, 1.5]  # try 0 in the middle

blame = 1
for strength in steps:
    blame *= strength  # one zero, and the signal is dead
    print("times", strength, "->", blame)

print("blame:", abs(blame))
print("raise the weight" if blame < 0 else "nothing to do")`,
        'Weaken the middle part: change `3` to `0`.',
        'steps = [-2, 3, 1.5] ~> steps = [-2, 0, 1.5]',
        'blame: 0',
      ),
    ),
    hands(
      'Two roads, one weight',
      'A weight can reach the loss in two ways, and both add to its blame. They can also cancel each other out.',
      lab('Set the second road so that both together are zero.'),
    ),
  ],
  334: [
    hands(
      'One small step downhill',
      'The gradient says which way is up. So take a small step the other way, and look again.',
      python(
        `weight = 2.0
rate = 0.1
steps = 1  # try 20

path = []
for _ in range(steps):
    gradient = 2 * weight  # how steep the bowl is right here
    weight = weight - rate * gradient
    path.append(round(weight, 2))

chart(path, "The weight after each step")
print("weight:", round(weight, 2))
print("loss:", round(weight ** 2, 2))`,
        'Take more steps: set `steps` to `20`.',
        'steps = 1 ~> steps = 20',
        'loss: 0.0',
      ),
    ),
    hands(
      'Watch it learn',
      'Each update moves the chance of the right answer a little. The first steps are the largest.',
      lab('Find the first step where the chance is above 65%.'),
    ),
  ],
  335: [
    hands(
      'Too small, just right, too big',
      'The bowl is the same each time. Only the length of the steps changes, and that decides whether you arrive at all.',
      python(
        `rate = 0.1  # try 0.5, then 1.1
place = 2.0

path = [place]
for _ in range(8):
    # Each step goes toward zero, or far past it.
    place -= rate * 2 * place
    path.append(round(place, 2))

print(path)
if abs(place) > 2:
    print("it gets worse and worse")
else:
    print("it gets closer, now at", round(place, 2))`,
        'Try large steps: set `rate` to `1.1`.',
        'rate = 0.1 ~> rate = 1.1',
        'it gets worse',
      ),
    ),
    hands(
      'One perfect step',
      'Four step sizes, one starting point. One of them is too careful, one lands in the middle, and one flies out.',
      lab('Choose the rate that reaches the bottom in a single step.'),
    ),
  ],
  336: [
    hands(
      'Small pieces, one big step',
      'Only eight texts fit into memory at once. So the program adds up the gradients of several pieces and updates once at the end.',
      python(
        `pieces = 1  # try 4
fits = 8  # texts that fit into memory at once

collected, seen = 0, 0
for piece in range(pieces):
    gradient = 0.5 + 0.1 * piece  # each piece says something else
    collected += gradient
    seen += fits
    print("piece", piece + 1, "collected", round(collected, 1))

# Only now does the model change.
print("average:", round(collected / pieces, 2))
print("texts for this step:", seen)`,
        'Collect `4` pieces.',
        'pieces = 1 ~> pieces = 4',
        'texts for this step: 32',
      ),
    ),
    hands(
      'Forget to clear the notes',
      'Predict, measure, trace the blame, update. The next round has to start with an empty page. Leave that out and see what happens.',
      js(
        `const clear = true // try false
let weight = 4
let gradient = 0
const path = [weight]

for (let step = 0; step < 12; step++) {
  if (clear) gradient = 0 // an empty page for each round
  gradient += 2 * weight
  weight -= 0.3 * gradient
  path.push(+weight.toFixed(2))
}
chart(path, 'The weight after each step')
const done = Math.abs(weight) < 0.1
console.log(done ? 'it arrived at zero' : 'it ran away')`,
        'Don’t clear: set `clear` to `false`.',
        'const clear = true ~> const clear = false',
        'it ran away',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
