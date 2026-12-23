import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  1: [
    hands(
      'Learn a line from six leaves',
      `Here are the widths of six leaves. The program looks for the gap between the two kinds and puts a line in the middle of it. That line is all it learns.

Nobody typed “4” anywhere. The number came from the examples, and new examples would move it.`,
      python(
        `willow_widths = [1, 2, 3]  # in cm
oak_widths = [5, 6, 7]
new_leaf = 2.5  # try 6

# Learning: find the middle of the gap.
line = (max(willow_widths) + min(oak_widths)) / 2
print("learned line:", line, "cm")

print("this leaf is", "a willow" if new_leaf < line else "an oak")`,
        'Set `new_leaf` to `6`. Which side of the line does it land on?',
        'new_leaf = 2.5 ~> new_leaf = 6',
        'oak',
      ),
    ),
    hands(
      'Move the line yourself',
      'You’re the learning program now. Slide the boundary and watch the examples change sides. Each one that ends up on the wrong side is a mistake.',
      lab(
        'Move the boundary until every example is on its own side.',
        'Several positions work, not only one. A new point inside the gap would tell them apart.',
      ),
    ),
  ],
  2: [
    hands(
      'The question decides',
      `A table has no built-in answer column. You choose it by asking a question, and every other column turns into a clue.

The answer column is called the label, and the clues are called features. The same column can be either.`,
      python(
        `homes = [
    {"area": 40, "rooms": 1, "price": 160},
    {"area": 75, "rooms": 3, "price": 290},
    {"area": 120, "rooms": 4, "price": 450},
]
label = "price"  # try "rooms"

# Everything that isn't the answer is a clue.
clues = [name for name in homes[0] if name != label]
print("clues:", clues, " to guess:", label)
for home in homes:
    print([home[c] for c in clues], "->", home[label])`,
        'Predict the rooms instead: set `label` to `"rooms"`.',
        'label = "price" ~> label = "rooms"',
        'to guess: rooms',
      ),
    ),
    hands(
      'Guess the rooms',
      'Now area and price are the clues, and the number of rooms is the answer. The program finds the known home that’s most alike and copies its label.',
      js(
        `const homes = [
  { area: 40, price: 160, rooms: 1 },
  { area: 75, price: 290, rooms: 3 },
  { area: 118, price: 450, rooms: 4 },
]
const mystery = { area: 45, price: 170 } // try 120 and 480

// How different are two homes? Add up the gaps in both clues.
const gap = (home) =>
  Math.abs(home.area - mystery.area) +
  Math.abs(home.price - mystery.price)

const twin = homes.toSorted((a, b) => gap(a) - gap(b))[0]
console.log('most alike:', twin)
console.log('so it probably has', twin.rooms, 'rooms')`,
        'Look for a big one: set the area to `120` and the price to `480`.',
        '{ area: 45, price: 170 } ~> { area: 120, price: 480 }',
        '4 rooms',
      ),
    ),
  ],
  3: [
    hands(
      'Try a rule on every trip',
      'A rule has to fit all the examples, not only the first one. Adding 8 looks perfect after one trip. Run it and see what happens to the others.',
      python(
        `trips = [(2, 10), (3, 15), (6, 30)]  # hours, km

def rule(hours):
    return hours + 8  # try hours * 5

for hours, km in trips:
    guess = rule(hours)
    verdict = "fits" if guess == km else "broken"
    print(hours, "hours:", guess, "km, really", km, "km", verdict)`,
        'Change the rule to `hours * 5`.',
        'return hours + 8 ~> return hours * 5',
        '6 hours: 30 km, really 30 km fits',
      ),
    ),
    hands(
      'Rules meet real life',
      `On paper, every kilometer takes 5 minutes. Real rides have red lights and tailwinds, so nothing fits exactly. The question becomes how much of a miss you accept.

Zero tolerance throws away a perfectly good rule. Too much tolerance would accept any rule at all.`,
      python(
        `rides = [(3, 15), (6, 31), (5, 24), (8, 40)]  # km, minutes
allowed_miss = 0  # try 1

broken = 0
for km, minutes in rides:
    miss = abs(5 * km - minutes)
    if miss > allowed_miss:
        broken += 1
        print(km, "km is off by", miss, "minute")

print("The rule holds" if broken == 0 else "The rule is broken")`,
        'Allow a miss of `1` minute.',
        'allowed_miss = 0 ~> allowed_miss = 1',
        'The rule holds',
      ),
    ),
  ],
  4: [
    hands(
      'Continue the line',
      `A shop sold 12, 16 and 20 umbrellas in three weeks. The program measures the average step from week to week and keeps walking.

The dots after week three aren’t data. They’re a bet that nothing changes.`,
      python(
        `sold = [12, 16, 20]
weeks_ahead = 1  # try 6

# The average step between two weeks
step = (sold[-1] - sold[0]) / (len(sold) - 1)

future = list(sold)
for week in range(weeks_ahead):
    future.append(future[-1] + step)

print("last guess:", round(future[-1]))
chart(future, "Umbrellas per week")`,
        'Look further ahead: set `weeks_ahead` to `6`.',
        'weeks_ahead = 1 ~> weeks_ahead = 6',
        '44',
      ),
    ),
    hands(
      'Tilt the line until it fits',
      'The slope says how much the answer grows with each step to the right. Change it, and the prediction at the new spot swings along.',
      lab(
        'Set the slope so that the line runs through all the dots. Then look at the prediction for the new one.',
      ),
    ),
  ],
  5: [
    hands(
      'One flat, two kinds of answer',
      `The clues are the same, but the question isn’t. “How much?” gives a number on a scale. “Which one?” gives a name from a list.

A number is called regression, a name classification. The kind of answer decides which one it is, not the clues.`,
      python(
        `flats = [(30, 600), (50, 1000), (80, 1600)]  # m2, rent
size = 45
question = "how much"  # try "which one"

rent = size * 20  # what the three flats have in common
if question == "how much":
    print("The rent is about", rent)
else:
    # Only two answers are possible here.
    print("This flat is", "cheap" if rent < 1000 else "expensive")`,
        'Ask the other question: set `question` to `"which one"`.',
        '"how much" ~> "which one"',
        'cheap',
      ),
    ),
    hands(
      'A number that isn’t a number',
      'Handwritten digits look like numbers, so why not average them? Let three helpers read the same scribble and see what averaging does.',
      python(
        `readings = [1, 1, 7]  # three helpers read one digit
treat_as = "numbers"  # try "names"

if treat_as == "numbers":
    answer = sum(readings) / len(readings)
else:
    # Pick the name that came up most often.
    answer = max(readings, key=readings.count)

print("answer:", answer)
if answer not in readings:
    print("Nobody read a", answer)`,
        'Let them vote: set `treat_as` to `"names"`.',
        'treat_as = "numbers" ~> treat_as = "names"',
        'answer: 1',
      ),
    ),
  ],
  6: [
    hands(
      'Learning is a loop',
      'This is supervised learning in four steps: guess, look at the answer key, measure the mistake and adjust a little. The true rule is 3 minutes per kilometer, but the program only sees examples.',
      python(
        `examples = [(1, 3), (2, 6), (4, 12)]  # km, minutes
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
        'rounds = 2  ~> rounds = 20',
        '10 km takes 30 minutes',
      ),
    ),
    hands(
      'No answers, no lesson',
      `A program can only learn from rows that come with an answer. It has to skip the others, however many there are.

That’s why labels are the expensive part of so many projects. Photos are free. Someone still has to say what’s in them.`,
      python(
        `photos = [
    ("photo 1", "dog"),
    ("photo 2", None),  # try "cat"
    ("photo 3", None),
    ("photo 4", "cat"),
]
usable = []
for name, label in photos:
    if label is None:
        print(name, "has no answer, skipped")
    else:
        usable.append(name)

print("can learn from", len(usable), "of", len(photos))`,
        'Label one more: replace the first `None` with `"cat"`.',
        '("photo 2", None) ~> ("photo 2", "cat")',
        'can learn from 3',
      ),
    ),
  ],
  7: [
    hands(
      'Groups without names',
      `Nobody told this program what kinds of customers there are. It only gets how many books and games each one bought, and puts similar ones together.

It prints “group A” because it has no idea what to call them. The names are up to you.`,
      python(
        `customers = {"Ann": (8, 1), "Ben": (1, 9), "Cem": (9, 1),
             "Dia": (2, 7), "Eli": (6, 2)}  # books, games
close_enough = 3  # try 1

groups = []
for name, (books, games) in customers.items():
    for group in groups:
        b, g = customers[group[0]]
        if abs(b - books) + abs(g - games) <= close_enough:
            group.append(name)
            break
    else:  # nobody is close, so start a new group
        groups.append([name])

for letter, group in zip("ABCDE", groups):
    print("group", letter, group)`,
        'Be pickier: set `close_enough` to `1`. What happens to the groups?',
        'close_enough = 3 ~> close_enough = 1',
        'group D',
      ),
    ),
    hands(
      'What does “similar” mean?',
      'Three animals, and two ways to compare them. The measurements stay the same. Only your idea of “similar” changes, and with it the pairs.',
      python(
        `size = {"bat": 10, "mouse": 9, "owl": 40}  # in cm
skills = {"bat": {"fly", "hunt"}, "mouse": {"dig"},
          "owl": {"fly", "hunt"}}
compare = "size"  # try "skills"

def difference(a, b):
    if compare == "size":
        return abs(size[a] - size[b])
    # Count the skills that only one of them has.
    return len(skills[a] ^ skills[b])

pairs = [("bat", "mouse"), ("bat", "owl"), ("mouse", "owl")]
best = min(pairs, key=lambda pair: difference(*pair))
print("most alike:", best[0], "+", best[1])`,
        'Compare what they can do: set `compare` to `"skills"`.',
        'compare = "size" ~> compare = "skills"',
        'bat + owl',
      ),
    ),
  ],
  8: [
    hands(
      'Predict a travel time',
      'A whole project in twelve lines. Old trips come with their real duration, so this is supervised. The answer is a number, so it’s regression.',
      python(
        `# km, rush hour?, minutes it really took
trips = [(5, False, 10), (10, False, 20),
         (6, True, 18), (10, True, 30)]
distance = 15
rush_hour = False  # try True

# Learn from the trips that are like the new one.
similar = [(km, m) for km, rush, m in trips if rush == rush_hour]
all_km = sum(km for km, m in similar)
all_minutes = sum(m for km, m in similar)

print("learned from", len(similar), "trips")
minutes = distance * all_minutes / all_km
print("prediction:", round(minutes), "minutes")`,
        'It’s Friday at rush hour: set `rush_hour` to `True`.',
        'rush_hour = False ~> rush_hour = True',
        '45 minutes',
      ),
    ),
    hands(
      'Only what you know at the door',
      `The table holds everything about past trips, even the moment of arrival. When you set off, that column is still empty. A model that relies on it has nothing to work with.

Before you use a column, ask when it gets filled in.`,
      js(
        `const known = {
  length: 'early',
  traffic: 'early',
  arrival: 'late',
}
const clues = ['length', 'traffic', 'arrival'] // change this list

// A clue is only useful if it exists when you need it.
const tooLate = clues.filter((clue) => known[clue] === 'late')
if (tooLate.length) console.log('Not known yet:', tooLate)
else console.log('Ready to go with', clues)`,
        "Take `'arrival'` out of the list.",
        "['length', 'traffic', 'arrival'] ~> ['length', 'traffic']",
        'Ready to go',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
