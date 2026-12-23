import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  313: [
    hands(
      'Two heads, two opinions',
      'Both heads read the same three words. Their tables differ, so one looks for the animal and the other for what comes just before.',
      python(
        `# For each word: is it an animal? is it close by?
words = {"fox": [1, 0], "in": [0, 0.3], "fields": [0, 1]}
head_a = [3, 0]
head_b = [0, 3]  # try [3, 0]

def favorite(head):
    scores = {w: head[0] * f[0] + head[1] * f[1]
              for w, f in words.items()}
    # The highest score gets most of the attention.
    return max(scores, key=scores.get)

print("A looks at", favorite(head_a))
print("B looks at", favorite(head_b))`,
        'Give the second head the table of the first: `[3, 0]`.',
        'head_b = [0, 3] ~> head_b = [3, 0]',
        'B looks at fox',
      ),
    ),
    hands(
      'Switch between the heads',
      'Three heads, one sentence. Each of them has learned to look for something else, and nobody told them what.',
      lab('Find the head that looks back at the distant *fox*.'),
    ),
  ],
  314: [
    hands(
      'Put the notes side by side',
      'Every head hands in a short list. The lists are placed next to each other, and that makes one long list again.',
      python(
        `heads = 4  # try 12
size = 64  # numbers from each head

joined = []
for head in range(heads):
    notes = [head] * size  # its own number, to keep them apart
    joined += notes

print("joined:", len(joined), "numbers")
grid([[str(n) for n in joined[i:i + 64:8]]
      for i in range(0, min(len(joined), 384), 64)],
     "The first heads, one row each")`,
        'Use `12` heads.',
        'heads = 4 ~> heads = 12',
        'joined: 768 numbers',
      ),
    ),
    hands(
      'Fill the row',
      'Each head brings three numbers. Add heads until the row is as wide as the rest of the network needs it.',
      lab('Get exactly 18 numbers in a row.'),
    ),
  ],
  315: [
    hands(
      'What if the layer learns nothing?',
      'A layer that returns zeros would wipe out the word. With a shortcut around it, the word simply passes through.',
      python(
        `def layer(word):
    change = 0.0 * word  # an untrained layer does nothing useful
    return change  # try word + change

word = 5.0
for n in range(10):
    word = layer(word)

# With the shortcut, a useless layer does no harm.
print("after 10 layers:", word)`,
        'Add the input back: change the last line of the function to `return word + change`.',
        'return change ~> return word + change',
        'after 10 layers: 5.0',
      ),
    ),
    hands(
      'Small pushes add up',
      'Each layer adds a small push in some direction. You control how many of them are added.',
      lab('Land exactly on [−1, 4].'),
    ),
  ],
  316: [
    hands(
      'Loud words and quiet words',
      'Two words with the same pattern, one a thousand times as loud. After normalizing, they’re the same.',
      python(
        `from math import sqrt
quiet = [1, 2, 3]  # try [1, 2, 6]
loud = [1000, 2000, 3000]

def normalize(v):
    mean = sum(v) / len(v)
    spread = sqrt(sum((x - mean) ** 2 for x in v) / len(v))
    # Center it at zero, then shrink it to a normal size.
    return [round((x - mean) / spread, 2) for x in v]

print("quiet:", normalize(quiet))
print("loud: ", normalize(loud))
print("same:", normalize(quiet) == normalize(loud))`,
        'Change the pattern of the quiet one: `[1, 2, 6]`.',
        'quiet = [1, 2, 3] ~> quiet = [1, 2, 6]',
        'same: False',
      ),
    ),
    hands(
      'Two recipes and the raw numbers',
      'One recipe centers the numbers and scales them. The other one only scales. Compare what they do with 1, 2 and 3.',
      lab('Pick the one that puts the middle at exactly zero.'),
    ),
  ],
  317: [
    hands(
      'Facts in, facts out',
      'After attention has gathered the clues, each word goes through a small network of its own. Hidden units wake up for certain patterns.',
      python(
        `signs = {"Paris": [1, 0, 1], "Rome": [0, 1, 1], "tea": [0, 0, 0]}
word = "Paris"  # try "Rome", then "tea"

units = {  # what wakes it up, and what it adds
    "France": [2, -1, 0],
    "Italy": [-1, 2, 0],
    "city": [0, 0, 1],
}
added = []
for fact, weights in units.items():
    signal = sum(w * s for w, s in zip(weights, signs[word]))
    if signal > 0:  # below zero, the unit stays asleep
        added.append(fact)
print(word, "adds:", ", ".join(sorted(added)) or "nothing")`,
        'Ask about `"Rome"`.',
        'word = "Paris" ~> word = "Rome"',
        'Rome adds: Italy, city',
      ),
    ),
    hands(
      'Set the kink',
      'A unit stays at zero until the signal passes its threshold. After that, the output grows with it.',
      lab('Move the threshold so that C gives 1 and D gives 3.'),
    ),
  ],
  318: [
    hands(
      'A dimmer for every signal',
      'A gate is a number between 0 and 1. It’s multiplied with the signal, so it can let everything pass, half of it, or nothing.',
      python(
        `from math import exp
signal = 8
gates = [-6, 0, 6]  # before squashing, try 0 for the first one

out = []
for g in gates:
    # Squash any number into the range from 0 to 1.
    gate = 1 / (1 + exp(-g))
    print("gate", round(gate, 2), "lets", round(signal * gate, 1), "pass")
    out.append(round(signal * gate, 1))
print("out:", out)`,
        'Open the first gate halfway: change `-6` to `0`.',
        'gates = [-6, 0, 6] ~> gates = [0, 0, 6]',
        'out: [4.0, 4.0, 8.0]',
      ),
    ),
    hands(
      'Close it completely',
      'Move the input of the gate. The curve goes below zero, touches it, and rises.',
      lab('Find the point where nothing gets through at all.'),
    ),
  ],
  319: [
    hands(
      'Before the work or after it?',
      'Pre-norm calms the numbers on the side road only. Post-norm does it on the main road, again and again, and the original word fades.',
      python(
        `where = "pre"  # try "post"

def calm(x):
    return x / max(abs(x), 1)  # never larger than 1

word = 5.0
for layer in range(6):
    if where == "pre":
        word = word + 0.1 * calm(word)
    else:
        # Here, the word itself gets squeezed every time.
        word = calm(word + 0.1 * word)
    print("layer", layer + 1, round(word, 2))
print("the word is still there" if word >= 5 else "the word is gone")`,
        'Switch to `"post"` and look at the size of the word.',
        'where = "pre" ~> where = "post"',
        'the word is gone',
      ),
    ),
    hands(
      'One update, read as code',
      'Normalize, work, add. The variable `x` is the main road. Look which lines touch it.',
      js(
        `const norm = (v) => v / Math.abs(v)
const attention = (v) => 0.5 * v // a stand-in for the real work

let x = 4
const calm = norm(x) // a copy, x stays as it is
const change = attention(calm)
x = x + change // the only line that changes the road

console.log('on the side road:', calm.toFixed(2))
console.log('change:', change.toFixed(2))
console.log('on the main road:', x.toFixed(2))`,
        'Put the norm on the main road: change the last line to `x = norm(x + change)`.',
        'x = x + change ~> x = norm(x + change)',
        'on the main road: 1.00',
      ),
    ),
  ],
  320: [
    hands(
      'A whole block in a few lines',
      'First the words talk to each other, then each one thinks for itself. Both results are added, and the shape never changes.',
      python(
        `words = [[1, 0], [0, 1], [1, 1]]  # add [3, 1]

def listen(i):
    # The average of itself and everything before it
    past = words[:i + 1]
    return [sum(c) / len(past) for c in zip(*past)]

def think(v):
    return [max(0, 2 * x - 1) for x in v]  # asleep below 0.5

out = []
for i, word in enumerate(words):
    word = [a + b for a, b in zip(word, listen(i))]
    word = [a + b for a, b in zip(word, think(word))]
    out.append([round(x, 1) for x in word])
for row in out:
    print(row)
print("rows:", len(out), "numbers in each:", len(out[0]))`,
        'Send in `4` words by adding one more pair, `[3, 1]`.',
        '[[1, 0], [0, 1], [1, 1]] ~> [[1, 0], [0, 1], [1, 1], [3, 1]]',
        'rows: 4 numbers in each: 2',
      ),
    ),
    hands(
      'Stack them up',
      'What comes out of one block has the same shape as what went in. So you can put another one on top, and another.',
      js(
        `const blocks = 2 // try 12
const width = 768

// What one block has to learn: four tables for attention,
// and two larger ones for the thinking part
const attention = 4 * width * width
const network = 2 * width * (4 * width)

const total = blocks * (attention + network)
const millions = (total / 1e6).toFixed(1)
console.log('in: 3 words with 768 numbers')
for (let b = 1; b <= blocks; b++) console.log('block', b, 'gives 3 x 768')
console.log('weights:', millions, 'million')`,
        'Stack `12` blocks.',
        'const blocks = 2 ~> const blocks = 12',
        'weights: 84.9 million',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
