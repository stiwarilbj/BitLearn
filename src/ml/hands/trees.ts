import { hands, lab, sim, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  49: [
    hands(
      'A tree is just nested questions',
      'Is it small? Then it’s green. If not, is it heavy? Each answer sends you down one branch, and at the end of the branch waits the result.',
      js(
        `const size = 8
const weight = 9 // try 2

function sort(size, weight) {
  if (size < 6) return 'green'
  // Only the big ones get a second question.
  if (weight > 5) return 'red'
  return 'orange'
}
console.log('put it on the', sort(size, weight), 'pile')`,
        'Make the package lighter: set `weight` to `2`.',
        'const weight = 9 ~> const weight = 2',
        'orange',
      ),
    ),
    hands(
      'Ask the first question yourself',
      'A tree starts with one cut through the data. A good one leaves each side with only one kind.',
      lab('Find a cut that separates the two groups completely.'),
    ),
  ],
  50: [
    hands(
      'What does a leaf say?',
      `At the end of each branch, the training examples have landed in a leaf. The leaf answers with whatever is most common there, and with how common it is.

A pure leaf holds one kind only. It sounds certain, but check how many examples that certainty rests on.`,
      python(
        `leaves = {"A": "bbbbr", "B": "b", "C": "rrrrr"}  # try "rrrbb"
names = {"b": "blue", "r": "red"}

for leaf, examples in leaves.items():
    winner = max("br", key=examples.count)
    share = round(100 * examples.count(winner) / len(examples))
    note = "(only one example!)" if len(examples) == 1 else ""
    print(leaf, "says", names[winner], share, "%", note)`,
        'Mix up leaf C: change `"rrrrr"` to `"rrrbb"`.',
        '"rrrrr" ~> "rrrbb"',
        'C says red 60 %',
      ),
    ),
    hands(
      'Cut until every box is pure',
      'Keep cutting and at some point every box holds one color. Watch the score on new dots while you do it. It doesn’t follow.',
      sim(
        'cuts',
        { noisy: true, start: 0 },
        'Make at least five boxes and compare the two scores.',
        'boxes>=5',
      ),
    ),
  ],
  51: [
    hands(
      'A basket with one kind of fruit',
      'Gini impurity answers a small question: if you draw two fruits, how likely are they to be different? A tidy basket scores 0. Run the program, then change what is inside.',
      python(
        `basket = ["apple", "apple", "pear", "pear"]  # change me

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
    ),
    hands(
      'Two mirrored baskets',
      `Gini asks one thing: draw two pieces at random, how often do they differ? It doesn’t care which color is in the majority.

20% red is as mixed as 80% red. The curve has its peak in the middle, where the basket is most mixed.`,
      python(
        `share_of_red = 0.2  # try 0.8

def gini(red):
    blue = 1 - red
    return 1 - red ** 2 - blue ** 2

print("red", share_of_red, "->", round(gini(share_of_red), 2))
chart([gini(i / 20) for i in range(21)], "Gini from 0% to 100% red")`,
        'Set `share_of_red` to `0.8`. Compare the result with 0.2.',
        'share_of_red = 0.2 ~> share_of_red = 0.8',
        'red 0.8 -> 0.32',
      ),
    ),
  ],
  52: [
    hands(
      'Weigh the piles',
      'A split makes two piles. One tiny pure pile doesn’t help much if the big one is still a mess. So each pile counts by its size.',
      python(
        `# (examples in the pile, how mixed it is)
splits = {
    "A": [(5, 0.2), (5, 0.3)],
    "B": [(2, 0.0), (8, 0.5)],  # try (8, 0.1)
}
scores = {}
for name, piles in splits.items():
    total = sum(size for size, mixed in piles)
    scores[name] = sum(size * mixed for size, mixed in piles) / total
    print("split", name, "is", round(scores[name], 2), "mixed")
print("better:", min(scores, key=scores.get))`,
        'Make split B cleaner: change `(8, 0.5)` to `(8, 0.1)`.',
        '(8, 0.5) ~> (8, 0.1)',
        'better: B',
      ),
    ),
    hands(
      'Move the cut',
      'Slide the cut along the axis. The two piles change with every example that switches sides, and so does how mixed they are.',
      lab('Find a cut that makes both piles pure.'),
    ),
  ],
  53: [
    hands(
      'Cut back the branches',
      `The full tree is perfect on the rows it knows. Remove the lowest branches step by step, and check each version on rows it hasn’t seen.

You keep the version that does best on the unseen rows. Usually that’s a much smaller tree.`,
      python(
        `# depth: (error on known rows, error on new rows)
errors = {8: (0, 21), 6: (3, 17), 4: (8, 10), 2: (22, 24)}

best = None
for depth, (known, new) in errors.items():
    print("depth", depth, "known", known, "% new", new, "%")
    # Only the new rows have a vote.
    if best is None or new < errors[best][1]:
        best = depth
print("keep depth", best)`,
        'Suppose depth 6 was better on new rows: change its `17` to `9`.',
        '6: (3, 17) ~> 6: (3, 9)',
        'keep depth 6',
      ),
    ),
    hands(
      'Choose how deep it may grow',
      'Another tree, another curve. Too shallow misses the pattern, and too deep learns single rows.',
      lab('Set the depth where the validation error is smallest.'),
    ),
  ],
  54: [
    hands(
      'Let the trees vote',
      'Each tree is right about 7 times out of 10. Ask a group and go with the majority. The more trees you ask, the less a single mistake matters.',
      python(
        `import random
trees = 3  # try 41

def one_tree():
    return random.random() < 0.7  # right 7 times out of 10

right = 0
for photo in range(300):
    votes = sum(one_tree() for _ in range(trees))
    right += votes > trees / 2  # the majority wins

print(trees, "trees are right", round(100 * right / 300), "%")`,
        'Ask a bigger group: set `trees` to `41`.',
        'trees = 3 ~> trees = 41',
        '41 trees are right',
      ),
    ),
    hands(
      'A crowd of copies is one voice',
      `Voting only helps if the trees make different mistakes. Copy one tree nine times, and all nine are wrong together.

That’s why every tree gets its own random rows and columns.`,
      js(
        `const copies = true // try false
const isRight = () => Math.random() < 0.65

let right = 0
for (let photo = 0; photo < 2000; photo++) {
  const first = isRight()
  let votes = 0
  for (let tree = 0; tree < 9; tree++) {
    // A copy repeats whatever the first tree said.
    votes += copies ? first : isRight()
  }
  if (votes >= 5) right++
}
console.log('nine trees are right', Math.round(right / 20), '%')`,
        'Let them differ: set `copies` to `false`.',
        'copies = true ~> copies = false',
        '/right (7[5-9]|[89]\\d)/',
      ),
    ),
  ],
  55: [
    hands(
      'Fix half of what’s left',
      'The first guess is 7, and the target is 10. Each new tree looks at what’s missing and adds a part of it.',
      python(
        `target = 10
part = 0.5  # how much of the gap each tree fixes, try 1.0

guess = 7.0
trees = 0
while abs(target - guess) > 0.1:
    gap = target - guess
    guess += part * gap  # add one more small tree
    trees += 1
    print("tree", trees, "->", round(guess, 2))

print("close enough after", trees, "trees")`,
        'Be bolder: set `part` to `1.0`. How many trees does it need?',
        'part = 0.5 ~> part = 1.0',
        'tree 1 -> 10',
      ),
    ),
    hands(
      'Steps that are too big',
      'A correction can also be too large. It jumps past the target, the next one has to pull back, and so on.',
      python(
        `target = 10
part = 1.8  # try 0.4

guess = 7.0
path = [guess]
for tree in range(10):
    guess += part * (target - guess)
    path.append(guess)

print("gap at the end:", round(abs(target - guess), 1))
chart(path, "The guess after each tree")`,
        'Tame it: set `part` to `0.4`.',
        'part = 1.8 ~> part = 0.4',
        'gap at the end: 0.0',
      ),
    ),
  ],
  56: [
    hands(
      'A crowd works side by side',
      'In a forest, no tree waits for another. In boosting, each one needs the result of the one before. With four helpers, that makes a big difference.',
      js(
        `const trees = 100
const minutesPerTree = 1
const helpers = 4 // try 10

// The forest shares the work. Boosting has to queue.
const forest = Math.ceil(trees / helpers) * minutesPerTree
const boosting = trees * minutesPerTree

console.log('forest:', forest, 'minutes')
console.log('boosting:', boosting, 'minutes')
chart({ forest, boosting }, 'Minutes to train')`,
        'Give it more helpers: set `helpers` to `10`.',
        'helpers = 4 ~> helpers = 10',
        'forest: 10 minutes',
      ),
    ),
    hands(
      'A relay on real rows',
      `Here’s boosting on five homes. Each round finds the split that explains the leftovers best, and adds a small correction on both sides.

The first few rounds do most of the work. After that, the leftovers are mostly noise.`,
      python(
        `sizes, prices = [30, 45, 60, 80, 110], [90, 140, 170, 260, 330]
rounds = 2  # try 15
guess = [sum(prices) / 5] * 5

for r in range(rounds):
    left = [p - g for p, g in zip(prices, guess)]
    best = None
    for cut in range(1, 5):  # try every place to split
        small = sum(left[:cut]) / cut
        big = sum(left[cut:]) / (5 - cut)
        gain = cut * small ** 2 + (5 - cut) * big ** 2
        if best is None or gain > best[0]:
            best = (gain, cut, small, big)
    _, cut, small, big = best
    guess = [g + 0.5 * (small if i < cut else big)
             for i, g in enumerate(guess)]

print("after", rounds, "rounds:", [round(g) for g in guess])
print("real prices:    ", prices)`,
        'Let it run longer: set `rounds` to `15`.',
        'rounds = 2 ~> rounds = 15',
        'after 15 rounds',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
