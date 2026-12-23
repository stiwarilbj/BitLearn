import { hands, lab, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  289: [
    hands(
      'Does 6 mean almost 7?',
      'Two words have neighboring numbers. Two others mean nearly the same. The rows of the table know the difference, but the numbers don’t.',
      python(
        `row = {"cat": 6, "tax": 7, "kitten": 90}
table = {6: [0.9, 0.1], 7: [-0.8, 0.5], 90: [0.8, 0.2]}
word, other = "cat", "tax"  # try "kitten"

a, b = table[row[word]], table[row[other]]
print("ids:", row[word], "and", row[other])
print("rows:", a, "and", b)
# How far apart are the meanings?
gap = sum(abs(x - y) for x, y in zip(a, b))
print("very close" if gap < 0.5 else "far apart")`,
        'Compare `cat` with `kitten` instead of `tax`.',
        'word, other = "cat", "tax" ~> word, other = "cat", "kitten"',
        'very close',
      ),
    ),
    hands(
      'Which row does it read?',
      'An ID is like a coat check ticket. You hand it over and get back whatever hangs there.',
      lab('Find the ID that brings back [0.8, 0.2].'),
    ),
  ],
  290: [
    hands(
      'One switch out of a thousand',
      'A one-hot vector has a place for every word, and only one of them is on. The rest is a long row of zeros.',
      python(
        `words = 12  # try 50000
chosen = 4

one_hot = [0] * words
one_hot[chosen] = 1  # the only switch that's on

grid([[str(n) for n in one_hot[:12]]], "The first twelve places")
print("zeros:", one_hot.count(0))
print("numbers in a dense vector instead: 768")`,
        'Use a real vocabulary with `50000` words.',
        'words = 12 ~> words = 50000',
        'zeros: 49999',
      ),
    ),
    hands(
      'Switch on another row',
      'Multiplying a one-hot vector with the table picks out one row. Move the switch and see which row lights up.',
      lab('Get the vector for *engine*: [−0.6, 0.7].'),
    ),
  ],
  291: [
    hands(
      'Which movie does Ann like?',
      'Each list has one number per topic. Multiply the numbers that belong together and add the results. A high total means that the two lists agree.',
      python(
        `#        action, jokes, romance
ann =    [3,     1,     0]  # change me
movies = {"thriller": [3, 0, 1], "comedy": [0, 3, 1]}

def dot(a, b):
    total = 0
    for x, y in zip(a, b):
        total += x * y
    return total

scores = {name: dot(ann, movie) for name, movie in movies.items()}
chart(scores, "How well it fits Ann")
print("watch the", max(scores, key=scores.get))`,
        'The second number stands for jokes. Raise it above the first one.',
        '[3,     1,     0]  # change me ~> [1,     3,     0]',
        'watch the comedy',
      ),
    ),
    hands(
      'Turn one number up',
      'The first numbers are multiplied, then the second ones, and then the two results are added. You control one of them.',
      lab('Get the dot product to exactly 5.'),
    ),
  ],
  292: [
    hands(
      'Longer, but not more similar',
      'Stretch one arrow. It still points the same way. The dot product grows along with it, and the cosine doesn’t care.',
      python(
        `from math import sqrt
a = [2, 1]
stretch = 1  # try 10
b = [4 * stretch, 2 * stretch]

def length(v):
    return sqrt(sum(x * x for x in v))

dot = sum(x * y for x, y in zip(a, b))
print("dot product:", dot)
# Divide by both lengths, and only the direction is left.
print("cosine:", round(dot / (length(a) * length(b)), 3))`,
        'Make the second arrow `10` times as long.',
        'stretch = 1 ~> stretch = 10',
        'dot product: 100',
      ),
    ),
    hands(
      'Same direction, more volume',
      'The key keeps its direction while you make it longer. Watch the two numbers. Only one of them moves.',
      lab('Raise the dot product to 4 without turning the arrow.'),
    ),
  ],
  293: [
    hands(
      'The nearest neighbor',
      'Every word has a place on the map. Measure the distance from “cat” to each of the others and sort them.',
      python(
        `from math import sqrt
places = {"cat": (1, 0), "kitten": (0.9, 0.3), "dog": (0.7, -0.2),
          "engine": (-0.6, 0.7), "truck": (-0.8, 0.5)}
home = "cat"  # try "engine"

def distance(a, b):
    # Straight across the map, as in geometry class
    return sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)

others = [w for w in places if w != home]
others.sort(key=lambda w: distance(places[home], places[w]))
for word in others:
    print(word, round(distance(places[home], places[word]), 2))
print("nearest:", others[0])`,
        'Start from `"engine"` instead.',
        'home = "cat" ~> home = "engine"',
        'nearest: truck',
      ),
    ),
    hands(
      'Measure from another spot',
      'Pick a starting point on the map. The distances to all the others change with it.',
      lab('Find the word that’s about 0.28 away from cat.'),
    ),
  ],
  294: [
    hands(
      'Two questions for one word',
      'Each row of the matrix asks its own question. The first one adds both numbers. The second one asks how different they are.',
      python(
        `word = [2, 1]  # try [2, 2]
matrix = [
    [1, 1],   # how much is there together?
    [1, -1],  # how different are the two?
]

out = []
for row in matrix:
    # Every row gives one new number.
    total = sum(w * x for w, x in zip(row, word))
    print(row, "->", total)
    out.append(total)
print("out:", out)`,
        'Send in two equal numbers: `[2, 2]`.',
        'word = [2, 1] ~> word = [2, 2]',
        'out: [4, 0]',
      ),
    ),
    hands(
      'Silence one of the outputs',
      'The second output is a difference. When both inputs are the same, it has nothing to report.',
      lab('Make the second output exactly zero.'),
    ),
  ],
  295: [
    hands(
      'Same row, different result',
      '“Bank” starts with the same numbers in both sentences. Then its neighbors pull on it, and it ends up in two different places.',
      python(
        `table = {"bank": [0.5, 0.5], "river": [0.0, 1.0],
         "central": [1.0, 0.0]}  # the first number means money
before = "central"  # try "river"

start = table["bank"]
print("from the table:", start)

# Attention mixes in some of the word before it.
mixed = [round(0.4 * s + 0.6 * b, 1)
         for s, b in zip(start, table[before])]
print("bank is now", mixed)`,
        'Put a river in front: use `"river"`.',
        'before = "central" ~> before = "river"',
        'bank is now [0.2, 0.8]',
      ),
    ),
    hands(
      'Push the point around',
      'Choose what comes before “bank”. The dot is where the word ends up after the context has pulled on it.',
      lab('Find the words that pull it to the right and down.'),
    ),
  ],
  296: [
    hands(
      'Do the shapes fit?',
      'Two tables can only be multiplied if the inner numbers match. The outer two are what you get.',
      python(
        `a = (4, 3)  # 4 tokens with 3 numbers each
b = (2, 5)  # try (3, 5)

print(a, "times", b)
if a[1] == b[0]:
    # The matching numbers disappear.
    print("result:", (a[0], b[1]))
else:
    print("doesn't fit:", a[1], "is not", b[0])`,
        'Repair the second table: change its first number to `3`.',
        'b = (2, 5) ~> b = (3, 5)',
        'result: (4, 5)',
      ),
    ),
    hands(
      'A wider result',
      'Four tokens go in, and each of them comes out with as many numbers as you choose. Together they have to fit into 20 places.',
      lab('Choose the widest result that uses exactly 20 places.'),
    ),
  ],
} as Record<number, [Page, Page]>
