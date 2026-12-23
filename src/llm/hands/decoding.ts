import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  321: [
    hands(
      'The closest word wins',
      'The last vector is a direction. Every word in the list has one, too, and the best match gets the highest score.',
      python(
        `state = [2, 3]  # what comes out of the last block, try [3, 2]
words = {"tea": [2, 0], "milk": [0, 2], "soap": [-1, 0],
         "cup": [1, 1]}

scores = {}
for word, row in words.items():
    # The same dot product as everywhere else
    scores[word] = state[0] * row[0] + state[1] * row[1]

chart(scores, "Score of each word")
print("best:", max(scores, key=scores.get))`,
        'Turn the vector the other way: `[3, 2]`.',
        'state = [2, 3] ~> state = [3, 2]',
        'best: tea',
      ),
    ),
    hands(
      'Push it toward juice',
      'You move one number of the final vector. All the scores react, some more than others.',
      lab('Find the smallest whole number that makes *juice* the winner.'),
    ),
  ],
  322: [
    hands(
      'One point is worth 2.7 times',
      'Only the gap between two scores counts. Each extra point multiplies the odds by about 2.7.',
      python(
        `from math import exp
tea, coffee = 5, 3  # try 8 for tea

gap = tea - coffee
odds = exp(gap)
print("gap:", gap)
print("odds:", round(odds), "to 1")

# The same gap, a hundred points higher
print("again:", round(exp((tea + 100) - (coffee + 100))), "to 1")`,
        'Widen the gap: set tea to `8`.',
        'tea, coffee = 5, 3 ~> tea, coffee = 8, 3',
        'odds: 148 to 1',
      ),
    ),
    hands(
      'From even to almost certain',
      'Move the gap and watch the odds. It starts at one to one and takes off quickly.',
      lab('Find the gap where the odds are closest to 7.4 to 1.'),
    ),
  ],
  323: [
    hands(
      'Make it play safe',
      'The scores stay the same. The temperature divides them before softmax, so a low one stretches the gaps and a high one flattens them. Run it, then turn the dial in both directions.',
      python(
        `import math
scores = {"tea": 3.0, "coffee": 2.0, "soup": 1.0, "sand": -1.0}
temperature = 1.0  # try 0.2 and 5

grown = {w: math.exp(s / temperature) for w, s in scores.items()}
total = sum(grown.values())
shares = {w: 100 * g / total for w, g in grown.items()}

chart(shares, "Chance in percent")
if shares["tea"] > 95:
    print("Tea, every single time.")
if shares["sand"] > 10:
    print("Would you like a cup of sand?")`,
        'Go below 0.35, for example to `0.2`.',
        'temperature = 1.0  ~> temperature = 0.2',
        'Tea, every single time.',
      ),
    ),
    hands(
      'From careful to wild',
      'Three temperatures for the same scores. Low ones sharpen the differences, high ones flatten them.',
      lab('Flatten it until the favorite is below 50%.'),
    ),
  ],
  324: [
    hands(
      'A thousand darts',
      'The shares are painted on a board, and each dart lands somewhere at random. Ten darts tell you little. A thousand get very close.',
      python(
        `from random import random, seed
seed(5)
darts = 10  # try 1000
shares = {"tea": 0.5, "juice": 0.3, "water": 0.15, "soda": 0.05}

hits = {word: 0 for word in shares}
for _ in range(darts):
    place, edge = random(), 0
    for word, share in shares.items():
        edge += share  # the right edge of this field
        if place < edge:
            hits[word] += 1
            break
percent = {w: round(100 * n / darts) for w, n in hits.items()}
chart(percent, "Percent of the hits")
print("darts:", darts, percent)`,
        'Throw `1000` darts.',
        'darts = 10 ~> darts = 1000',
        'darts: 1000',
      ),
    ),
    hands(
      'Move the dart yourself',
      'The fields lie next to each other, from 0 to 100. Where the dart lands decides the word.',
      lab('Find the first place where the dart hits *water*.'),
    ),
  ],
  325: [
    hands(
      'Only the first few may play',
      'Sort the words, keep the best `k`, and share out the chances again. Everyone else is out, whatever their score was.',
      js(
        `const shares = { tea: 40, juice: 25, water: 20, sand: 10, moon: 5 }
const k = 3 // try 1

const ranked = Object.entries(shares).sort((a, b) => b[1] - a[1])
const kept = ranked.slice(0, k)

// What's left has to add up to 100% again.
let total = 0
for (const [, share] of kept) total += share
for (const [word, share] of kept)
  console.log(word, Math.round((100 * share) / total) + '%')
console.log('out:', ranked.slice(k).map(([word]) => word).join(', '))`,
        'Keep only `1` word.',
        'const k = 3 ~> const k = 1',
        'tea 100%',
      ),
    ),
    hands(
      'The dart stays, the board changes',
      'The dart always lands at 0.60. When you remove words, the fields grow, and the same dart can hit something else.',
      lab('Keep exactly two words and see where the dart lands.'),
    ),
  ],
  326: [
    hands(
      'Get rid of the zebra',
      'Sort the words by chance and keep them until their sum reaches the limit. The word that crosses the line still counts. Everything after it is out, and the rest shares 100% again.',
      python(
        `chances = {"blue": 0.5, "gray": 0.3, "red": 0.15, "zebra": 0.05}
limit = 1.0  # try 0.9

kept, total = {}, 0
for word in sorted(chances, key=chances.get, reverse=True):
    if total >= limit:
        print("cut off:", word)
        continue
    kept[word] = chances[word]
    total += chances[word]

shares = {w: 100 * c / total for w, c in kept.items()}
chart(shares, "New chances in percent")
print("words left:", len(kept))`,
        'Blue, gray and red add up to 0.95, so any limit up to that works. Try `0.9`.',
        'limit = 1.0  ~> limit = 0.9',
        'cut off: zebra',
      ),
    ),
    hands(
      'One word more',
      'The filter collects words until the limit is reached. Raise the limit step by step until another one gets in.',
      lab('Find the first limit that lets *water* in.'),
    ),
  ],
  327: [
    hands(
      'Follow both paths to the end',
      'Path A starts with the better word. Path B starts worse and goes on much better. Multiply along both to see which one is likelier.',
      python(
        `paths = {"A": [0.6, 0.4],  # try 0.8 at the end
         "B": [0.4, 0.9]}

totals = {}
for name, steps in paths.items():
    total = 1
    for chance in steps:
        total *= chance  # every word has to happen
    totals[name] = round(100 * total)
    print(name, "starts with", steps[0], "and ends at", totals[name], "%")

print("best path:", max(totals, key=totals.get))`,
        'Give A a better ending: `0.8`.',
        '"A": [0.6, 0.4] ~> "A": [0.6, 0.8]',
        'best path: A',
      ),
    ),
    hands(
      'First step or whole trip?',
      'Look at the two paths after one word, and then at the end. The leader changes on the way.',
      lab('Show the moment when B overtakes A.'),
    ),
  ],
  328: [
    hands(
      'Three ways to stop',
      'A reply ends when the model says so, when it hits a stop word, or when the budget is used up. The app should know which one it was.',
      python(
        `stream = ["{", "name", ":", "Ann", "}", "<end>"]
most = 4  # try 10

reply, reason = [], "out of tokens"
for token in stream:
    if token == "<end>":
        reason = "the model was done"
        break
    if len(reply) == most:
        break  # cut off in the middle
    reply.append(token)

print(" ".join(reply))
print("reason:", reason)`,
        'Allow more tokens: set `most` to `10`.',
        'most = 4 ~> most = 10',
        'reason: the model was done',
      ),
    ),
    hands(
      'Just enough to finish',
      'The reply has three words, and then the end marker. That one needs a place as well.',
      lab('Find the smallest budget that gets to the end marker.'),
    ),
  ],
} as Record<number, [Page, Page]>
