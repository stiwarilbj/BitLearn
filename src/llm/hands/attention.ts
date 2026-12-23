import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  305: [
    hands(
      'A library with soft edges',
      'Your question is compared with every label on the shelf. Then you take something from each book, and the most from the best match.',
      python(
        `from math import exp
question = [3, 0]  # first number: volcanoes, second: cooking
books = {  # label, and how to find it
    "volcano book": [1, 0],
    "pasta book": [0, 1],
    "chili book": [0.5, 0.5],  # a bit of both
}
scores = {}
for title, label in books.items():
    scores[title] = question[0] * label[0] + question[1] * label[1]

total = sum(exp(s) for s in scores.values())
shares = {t: round(100 * exp(s) / total) for t, s in scores.items()}
chart(shares, "Percent taken from each book")
print("mostly from:", max(shares, key=shares.get))`,
        'Ask about cooking: use `[0, 3]`.',
        'question = [3, 0] ~> question = [0, 3]',
        'mostly from: pasta book',
      ),
    ),
    hands(
      'Where does the word look?',
      'Each setting asks a different question about the same sentence. The lines show how much is taken from every word.',
      lab('Find the setting that takes the most from *fox*.'),
    ),
  ],
  306: [
    hands(
      'One word, three jobs',
      'The same word goes through three small tables. One result asks, one is compared, and one is handed over.',
      python(
        `word = [2, 1]
ask = [[1, 0], [0, 2]]
label = [[0, 1], [1, 0]]
give = [[1, 0], [0, 1]]  # try [[0, 9], [9, 0]]

def through(table):
    return [sum(t * w for t, w in zip(row, word)) for row in table]

# Three tables, three views of one word
query, key, value = through(ask), through(label), through(give)
print("query:", query)
print("key:  ", key)
print("value:", value)
# Only the first two decide about the score.
print("score with itself:", query[0] * key[0] + query[1] * key[1])`,
        'Hand over something else: change the last table to `[[0, 9], [9, 0]]`.',
        'give = [[1, 0], [0, 1]] ~> give = [[0, 9], [9, 0]]',
        'value: [9, 18]',
      ),
    ),
    hands(
      'The label isn’t the content',
      'A match depends on the query and the key. What’s in the value makes no difference to it, just as the pages of a book don’t change its title.',
      js(
        `const query = 2
const words = {
  cat: { key: 3, value: 10 }, // try value 50
  mat: { key: 1, value: 20 },
}
const scores = Object.values(words).map((w) => query * w.key)
console.log('the scores:', scores.join(' '))

// Scores decide who's heard. Values are what they say.
const total = scores[0] + scores[1]
const cat = (scores[0] / total) * words.cat.value
const mat = (scores[1] / total) * words.mat.value
console.log('the output:', cat + mat)`,
        'Change what the cat hands over: value `50`. Do the scores notice?',
        'cat: { key: 3, value: 10 } ~> cat: { key: 3, value: 50 }',
        'the output: 42.5',
      ),
    ),
  ],
  307: [
    hands(
      'Rank the candidates',
      'One question, four labels. Multiply, add, and sort. The row of numbers you get is what the rest of the head works with.',
      python(
        `query = [1, 2]  # try [2, 1]
keys = {"sun": [4, 0], "sea": [1, 3], "sand": [2, 1], "sky": [0, 2]}

scores = {}
for word, key in keys.items():
    # First times first, plus second times second
    scores[word] = query[0] * key[0] + query[1] * key[1]

chart(scores, "Score of each word")
ranked = sorted(scores, key=scores.get, reverse=True)
print("best:", *ranked)`,
        'Ask the other way around: use `[2, 1]`.',
        'query = [1, 2] ~> query = [2, 1]',
        'best: sun',
      ),
    ),
    hands(
      'Turn the question',
      'You control one number of the query. Some of the scores follow it, and one of them doesn’t move at all.',
      lab('Get the third key to 5 while the second one stays at 2.'),
    ),
  ],
  308: [
    hands(
      'Longer lists, larger scores',
      'Random numbers partly cancel out. Even so, the typical size of the sum grows with the square root of the length.',
      python(
        `from math import sqrt
from random import choice, seed
seed(3)
divide = False  # try True

typical = {}
for width in [4, 16, 64, 256]:
    sizes = []
    for _ in range(60):
        # A dot product of random numbers, plus or minus one
        total = sum(choice([-1, 1]) for _ in range(width))
        sizes.append(total ** 2)
    size = sqrt(sum(sizes) / 60)
    typical[width] = round(size / sqrt(width) if divide else size, 1)

chart(typical, "Typical score for each width")
print("largest:", round(max(typical.values())))`,
        'Divide by the root: set `divide` to `True`.',
        'divide = False ~> divide = True',
        '/largest: 1$/',
      ),
    ),
    hands(
      'How much is left for the others?',
      'The scores are the same in all three settings. The number you divide by decides whether one word takes everything.',
      lab('Use the usual scaling for 64 numbers and look at what the other words get.'),
    ),
  ],
  309: [
    hands(
      'Cheating pays off, until you cover it',
      'The next word gives itself a huge score. During training that would be cheating, so the program blocks it before the shares are made.',
      python(
        `from math import exp
mask = False  # try True
words = ["a", "fox", "jumps"]
scores = [2, 3, 9]  # "jumps" is the answer it should predict

if mask:
    scores[2] = float("-inf")  # exp of that is exactly 0

total = sum(exp(s) for s in scores)
shares = [round(100 * exp(s) / total) for s in scores]
for word, share in zip(words, shares):
    print(word, share, "%")
print("next word gets", shares[2], "%")`,
        'Turn on the `mask`.',
        'mask = False ~> mask = True',
        'next word gets 0 %',
      ),
    ),
    hands(
      'Three ways to hide it',
      'Doing nothing, setting the score to zero, or setting it to minus infinity. Only one of them hides the future completely.',
      lab('Get both future words to exactly 0% while the rest still adds up to 100%.'),
    ),
  ],
  310: [
    hands(
      'Scores that are too large to handle',
      'Softmax raises e to the power of each score. For a score of 1000, the result is too large for a computer. But only the gaps between scores matter, so you may subtract the same number from all of them.',
      js(
        `const scores = [1000, 1001, 999]
const subtractMax = false // try true

const highest = subtractMax ? Math.max(...scores) : 0
const grown = scores.map((s) => Math.exp(s - highest))
console.log('grown:', grown)

const total = grown.reduce((a, b) => a + b, 0)
const shares = grown.map((g) => +(g / total).toFixed(3))
console.log('shares:', shares)
if (shares.some(Number.isNaN)) console.log('broken!')`,
        'Subtract the highest score first. The largest one becomes 0, and e to the power of 0 is just 1.',
        'subtractMax = false // try true ~> subtractMax = true',
        '[ 0.245, 0.665, 0.09 ]',
      ),
    ),
    hands(
      'Subtract the same from all',
      'Take the same number away from every score. The bars on the right stay where they are, since only the gaps count.',
      lab('Subtract until the largest score is zero.'),
    ),
  ],
  311: [
    hands(
      'Mix the two by their shares',
      'Two words offer their numbers, and the shares decide how much of each ends up in the result. All shares together make 100%.',
      python(
        `values = {"cat": 2, "mat": 10}
share = 0.25  # how much to take from the mat, try 0.5

out = 0
for word, part in (("cat", 1 - share), ("mat", share)):
    # A part of each value goes into the mix.
    out += part * values[word]
    print("takes", round(100 * part), "% of", values[word])
print("takes away:", round(out, 2))`,
        'Listen to both equally: set `share` to `0.5`.',
        'share = 0.25 ~> share = 0.5',
        'takes away: 6',
      ),
    ),
    hands(
      'Slide between two values',
      'On one end you get 2, on the other end 10. Everything in between is a mixture.',
      lab('Set the mixture so that exactly 7 comes out.'),
    ),
  ],
  312: [
    hands(
      'Keep an eye on the shapes',
      'Three words with four numbers each go through one head. The program does it for real and prints the shape after every step.',
      python(
        `words = 3  # try 5
width = 4

def times(a, b):
    return [[sum(x * y for x, y in zip(row, col))
             for col in zip(*b)] for row in a]

def shape(table):
    return (len(table), len(table[0]))

states = [[i + j for j in range(width)] for i in range(words)]
print("states:", shape(states))
columns = [list(c) for c in zip(*states)]
shares = times(states, columns)  # everyone meets everyone
print("shares:", shape(shares))
# The result is as large as the input.
print("result:", shape(times(shares, states)))`,
        'Send in `5` words.',
        'words = 3 ~> words = 5',
        'shares: (5, 5)',
      ),
    ),
    hands(
      'The steps in the right order',
      'Scores, scaling, mask, shares, mix. Leave one out, and the result is wrong without any error message. Try it.',
      js(
        `const keys = [1, 2, 9] // the last word is still in the future
const values = [10, 20, 90]
const score = () => keys.map((k) => 2 * k)
const scale = (s) => s.map((x) => x / Math.sqrt(4))
const cover = (s) => s.map((x, i) => (i < 2 ? x : -Infinity))
const share = (s) => {
  const e = s.map(Math.exp)
  const all = e.reduce((a, b) => a + b)
  return e.map((x) => x / all)
}
const mix = (p) => p.reduce((sum, x, i) => sum + x * values[i], 0)

// Each step works on what the one before it hands over.
let data
for (const step of [score, scale, cover, share, mix]) data = step(data)
console.log('result:', data.toFixed(1))
const past = data <= 20
console.log(past ? 'only the past was used' : 'wrong, it saw the future')`,
        'Forget the mask: remove `cover` from the list.',
        '[score, scale, cover, share, mix] ~> [score, scale, share, mix]',
        'wrong',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
