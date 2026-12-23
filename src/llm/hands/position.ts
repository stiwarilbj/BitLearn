import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  297: [
    hands(
      'Add them up, and the order is gone',
      'A model that only adds its word vectors gets the same sum for both sentences. Three words in, one blurry number out.',
      python(
        `vectors = {"dog": [1, 3], "man": [4, 1], "bites": [2, 2],
           "cat": [0, 5]}
one = "dog bites man"
two = "man bites dog"  # try "dog bites cat"

def add_up(text):
    rows = [vectors[w] for w in text.split()]
    # Adding doesn't care who came first.
    return [sum(column) for column in zip(*rows)]

print(one, add_up(one))
print(two, add_up(two))
same = add_up(one) == add_up(two)
print("the same to the model" if same else "it can tell them apart")`,
        'Compare with other words: `"dog bites cat"`.',
        'two = "man bites dog" ~> two = "dog bites cat"',
        'it can tell them apart',
      ),
    ),
    hands(
      'Who is chasing whom?',
      'Change the order of the words and keep an eye on the average. It’s all the model would get without positions.',
      lab('Turn the story around while the average stays the same.'),
    ),
  ],
  298: [
    hands(
      'A number tag for each seat',
      'The model learns one row for every position and adds it to the word. Same word, different seat, different numbers.',
      python(
        `fox = [2, 1]
seats = [[0, 0], [1, 0], [0, 2], [-1, 3]]  # learned in training
seat = 0  # try 3, then 4

if seat < len(seats):
    tagged = [w + s for w, s in zip(fox, seats[seat])]
    print("fox in seat", seat, end=": ")
    print(tagged)
else:
    # Nobody ever trained this seat.
    print("there is no tag for seat", seat)`,
        'Let the word sit further back: set `seat` to `3`.',
        'seat = 0 ~> seat = 3',
        'fox in seat 3: [1, 4]',
      ),
    ),
    hands(
      'Move the word along',
      'The word stays the same while you change its seat. What the model sees is the sum of both.',
      lab('Move the word to the seat where the sum is [4, 2].'),
    ),
  ],
  299: [
    hands(
      'One hand of the clock repeats itself',
      'A hand that turns once every four places looks the same at 1, 5 and 9. On its own, it can’t tell them apart.',
      python(
        `hands = [4]  # places for one full turn, try [4, 12]

seen = set()
rows = []
for place in range(12):
    # Where does each hand point at this place?
    angles = [360 * (place % turn) // turn for turn in hands]
    seen.add(tuple(angles))
    rows.append(angles)

grid(zip(*rows), "One row for each hand, in degrees")
print("different places:", len(seen))`,
        'Add a slower hand: use `[4, 12]`.',
        'hands = [4] ~> hands = [4, 12]',
        'different places: 12',
      ),
    ),
    hands(
      'Set both hands',
      'A fast hand and a slow hand turn together as you move along the text. Each place has its own pair of directions.',
      lab('Find the first place where the fast hand points right again and the slow one points left.'),
    ),
  ],
  300: [
    hands(
      'Turn one arrow all the way around',
      'Two arrows start in the same direction. Then one of them turns. The score falls, goes below zero and comes back.',
      python(
        `from math import cos, pi
steps = 4  # stops on the way around, try 12

scores = []
for n in range(steps + 1):
    angle = 2 * pi * n / steps
    # Both arrows have length one, so the score is the cosine.
    scores.append(round(cos(angle), 2))

chart(scores, "Score during one full turn")
print("scores:", len(scores), " lowest:", min(scores))`,
        'Turn in smaller steps: set `steps` to `12`.',
        'steps = 4 ~> steps = 12',
        'scores: 13',
      ),
    ),
    hands(
      'Look the other way',
      'The key turns in quarter steps. The question arrow stays where it is, pointing to the right.',
      lab('Turn the key until the score is −1.'),
    ),
  ],
  301: [
    hands(
      'Only the distance matters',
      'Both words are turned by their place in the text. Move them together, and the angle between them stays what it was.',
      python(
        `from math import cos
first, second = 5, 2  # try 105, 102
speed = 0.3  # how far a word turns for each place

angle_1 = first * speed
angle_2 = second * speed
print("angles:", round(angle_1, 1), "and", round(angle_2, 1))

# The score looks at the difference between the two.
score = cos(angle_1 - angle_2)
print("places apart:", first - second, "score:", round(score, 2))`,
        'Move both by 100: use places `105` and `102`.',
        'first, second = 5, 2 ~> first, second = 105, 102',
        'angles: 31.5 and 30.6',
      ),
    ),
    hands(
      'Shift the whole pair',
      'Both words move by the same number of places. Their vectors turn, and one number refuses to change.',
      lab('Move the key to place 3 without changing the score.'),
    ),
  ],
  302: [
    hands(
      'Cover what comes later',
      'Rows are the words that look. Columns are what they look at. A gray cell is forbidden, because it would give away the answer.',
      python(
        `words = ["the", "cat", "sat", "down", "."]
hidden = 0
rows = []
for row in range(5):
    line = [words[row]]
    for column in range(5):
        allowed = column <= row  # only itself and what's before
        line.append("green" if allowed else "gray")
        hidden += not allowed
    rows.append(line)

grid(rows, "Green may be read")
print("hidden:", hidden)`,
        'Allow a peek at the next word: change `<= row` to `<= row + 1`.',
        'column <= row ~> column <= row + 1',
        'hidden: 6',
      ),
    ),
    hands(
      'Which words may C read?',
      'Ask for one row of that grid. The answer is a list, and it ends at the word that’s asking.',
      js(
        `const words = ['A', 'B', 'C', 'D', 'E']
const asking = 'C' // try 'E'

const place = words.indexOf(asking)
// Everything up to its own place, and nothing after it
const open = words.slice(0, place + 1)
const closed = words.slice(place + 1)
grid([words, words.map((w) => (open.includes(w) ? 'green' : 'gray'))])
console.log('may read:', open.join(' '))
console.log('hidden:', closed.join(' ') || 'nothing')`,
        "Ask for the last word: set `asking` to `'E'`.",
        "const asking = 'C' ~> const asking = 'E'",
        'may read: A B C D E',
      ),
    ),
  ],
  303: [
    hands(
      'Each word sees its neighbors',
      'A sliding window shows each word only its nearest neighbors on the left. That saves work, and it cuts off the rest.',
      python(
        `words = list("ABCDEFGH")
slot = 3  # the word itself is included, try 5

rows = []
for i in range(len(words)):
    first = max(0, i - slot + 1)  # nothing before the beginning
    rows.append(["green" if first <= j <= i else "."
                 for j in range(len(words))])

grid(rows, "Each row is one word and what it can read")
print("F reads:", *words[max(0, 6 - slot):6])`,
        'Make the slot wider: set `slot` to `5`.',
        'slot = 3 ~> slot = 5',
        'F reads: B C D E F',
      ),
    ),
    hands(
      'Just wide enough',
      'E needs something that C knows. A window that’s too narrow leaves C outside.',
      lab('Find the smallest window that lets E read C directly.'),
    ),
  ],
  304: [
    hands(
      'Whisper it down the line',
      'In every layer, a clue moves a few places to the right. More layers carry it further, even if each window is small.',
      python(
        `window = 5  # the word itself and four before it
layers = 3  # try 2
distance = 10  # how far the clue has to travel

reach = 0
for layer in range(layers):
    reach += window - 1  # the word itself is no progress
    print("after layer", layer + 1, "it came", reach, "places")

print("it arrived" if reach >= distance else "the clue got lost")`,
        'Use fewer layers: set `layers` to `2`. Does the clue still arrive?',
        'layers = 3 ~> layers = 2',
        'the clue got lost',
      ),
    ),
    hands(
      'Stack until it arrives',
      'With a window of three, a clue moves two places per layer. A and I are eight places apart.',
      lab('Use the fewest layers that let I hear from A.'),
    ),
  ],
} as Record<number, [Page, Page]>
