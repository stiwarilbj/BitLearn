import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  73: [
    hands(
      'Name every night',
      `A smoke alarm can be right in two ways and wrong in two ways. The program gives each night its name.

The second word is what the alarm said. The first word tells you whether that was correct.`,
      python(
        `nights = [("fire", "rings"), ("fire", "quiet"),
          ("no fire", "quiet"),
          ("no fire", "rings")]  # try "quiet"

for number, (truth, alarm) in enumerate(nights, start=1):
    said = "positive" if alarm == "rings" else "negative"
    correct = (truth == "fire") == (alarm == "rings")
    print("night", number, "true" if correct else "false", said)`,
        'Change the last night: the alarm stays `"quiet"`.',
        '("no fire", "rings")] ~> ("no fire", "quiet")]',
        'night 4 true negative',
      ),
    ),
    hands(
      'Four boxes in a table',
      'Counting by hand gets old quickly. One `GROUP BY` builds the whole confusion matrix from a table of predictions.',
      sql(
        `-- Each row of the result is one of the four boxes.
SELECT actual, predicted, COUNT(*) AS emails
FROM predictions
WHERE actual = predicted -- try <>
GROUP BY actual, predicted;`,
        'Show only the mistakes: change `=` to `<>`.',
        'actual = predicted ~> actual <> predicted',
        'spam | ok',
        'predictions(actual, predicted): spam, spam; spam, ok; ok, ok; ok, ok; ok, spam; spam, spam; ok, ok',
      ),
    ),
  ],
  74: [
    hands(
      'The laziest scanner in the world',
      'Ten bags out of 1,000 are dangerous. This scanner calls every bag safe without looking. Check its accuracy, then what it finds.',
      python(
        `bags = 1000
dangerous = 10  # try 500

def scan(bag):
    return "safe"  # never looks

right = found = 0
for bag in range(bags):
    truth = "danger" if bag < dangerous else "safe"
    right += scan(bag) == truth
    found += truth == "danger" and scan(bag) == "danger"

print("accuracy:", round(100 * right / bags, 1), "%")
print("dangerous bags found:", found, "of", dangerous)`,
        'Make danger common: set `dangerous` to `500`.',
        'dangerous = 10 ~> dangerous = 500',
        'accuracy: 50.0',
      ),
    ),
    hands(
      'Grade each class on its own',
      'Give each class its own accuracy and average the two. A model that ignores one class can’t hide anymore.',
      js(
        `const foundDanger = 0 // of 10 dangerous bags, try 8
const passedSafe = 990 // of 990 safe bags

const overall = (foundDanger + passedSafe) / 1000
// Each class counts the same, however rare it is.
const fair = (foundDanger / 10 + passedSafe / 990) / 2

console.log('accuracy:', (100 * overall).toFixed(1), '%')
console.log('fair score:', 100 * fair, '%')`,
        'Give it a useful model: set `foundDanger` to `8`.',
        'foundDanger = 0 ~> foundDanger = 8',
        'fair score: 90',
      ),
    ),
  ],
  75: [
    hands(
      'Count only the alarms',
      'Precision looks only at the alarms. Of all the times it rang, how often was there a fire?',
      python(
        `# score, was it a real fire?
nights = [(0.95, True), (0.85, True), (0.7, False),
          (0.6, True), (0.55, False), (0.2, True)]
cutoff = 0.5  # try 0.8

alarms = [fire for score, fire in nights if score >= cutoff]
right = alarms.count(True)

print("it rang", len(alarms), "times, right", right, "times")
print("precision:", round(100 * right / len(alarms)), "%")`,
        'Make it more careful: set `cutoff` to `0.8`.',
        'cutoff = 0.5 ~> cutoff = 0.8',
        'precision: 100',
      ),
    ),
    hands(
      'Never cry wolf',
      'Push the cutoff up until everything it flags is real. Look at what that costs you on the other side.',
      lab('Find the lowest cutoff at which every alarm is a real one.'),
    ),
  ],
  76: [
    hands(
      'Find every sick person',
      'Recall asks how many of the sick people you found. Precision asks how many of your alarms were right. Both come from the same cutoff. Move it and watch what the second number does.',
      python(
        `scores = [0.9, 0.8, 0.6, 0.5, 0.3, 0.2]
sick   = [1,   1,   0,   1,   0,   0]
cutoff = 0.7  # try other values

alarms = [s for score, s in zip(scores, sick) if score >= cutoff]
found = sum(alarms)

print("recall:   ", found, "of", sum(sick), "sick people")
print("precision:", found, "of", len(alarms), "alarms")`,
        'The third sick person has a score of 0.5, so the cutoff can’t be higher than that.',
        'cutoff = 0.7 ~> cutoff = 0.5',
        'recall:    3 of 3',
      ),
    ),
    hands(
      'As strict as possible',
      'Now keep every real case, but don’t alarm more people than you have to. The two goals meet at one point.',
      lab('Find the highest cutoff that still finds everyone.'),
    ),
  ],
  77: [
    hands(
      'The weaker one wins',
      'Precision is perfect and recall is terrible. An ordinary average calls that decent. F1 doesn’t fall for it.',
      python(
        `precision, recall = 1.0, 0.1  # try 0.55, 0.55

average = (precision + recall) / 2
# Multiplying punishes whichever one is small.
f1 = 2 * precision * recall / (precision + recall)

print("average:", round(average, 2))
print("F1:     ", round(f1, 2))
chart({"precision": precision, "recall": recall, "F1": f1})`,
        'Balance the model: set both to `0.55`.',
        'precision, recall = 1.0, 0.1 ~> precision, recall = 0.55, 0.55',
        'F1:      0.55',
      ),
    ),
    hands(
      'A map of all F1 scores',
      'Each cell is one pair of precision and recall, in tenths. Darker means a higher F1. The dark corner needs both to be high.',
      python(
        `weight = 1  # how much more recall counts, try 3

def score(p, r):
    w = weight ** 2
    return (1 + w) * p * r / (w * p + r)

steps = [n / 10 for n in range(1, 11)]
rows = [[round(100 * score(p, r)) for p in steps]
        for r in reversed(steps)]
print("recall counts", weight, "times as much")
grid(rows, "Precision to the right, recall upward")`,
        'Care more about recall: set `weight` to `3`. Watch the map tilt.',
        'weight = 1 ~> weight = 3',
        'recall counts 3 times',
      ),
    ),
  ],
  78: [
    hands(
      'Same model, two views',
      `From the same counts you can draw two curves. One compares false alarms with all healthy people, the other with all alarms.

When sick people are rare, the first view looks great and the second one doesn’t. The second is the one the patient feels.`,
      js(
        `const sick = 100
const healthy = 9900 // try 100

const found = 0.9 * sick // finds 90%
const falseAlarms = 0.05 * healthy // bothers 5% of the healthy

const share = found / (found + falseAlarms)
console.log('false alarms:', falseAlarms)
console.log('5 % of the healthy get an alarm')
console.log(Math.round(100 * share), '% of the alarms are right')`,
        'Make the illness common: set `healthy` to `100`.',
        'healthy = 9900 ~> healthy = 100',
        '95 % of the alarms',
      ),
    ),
    hands(
      'Draw the curve yourself',
      'Go through all cutoffs, from strict to generous. Each one gives a point: how many false alarms, how many real cases found.',
      python(
        `people = [(0.9, "sick"), (0.8, "sick"), (0.7, "well"),
          (0.5, "well"), (0.3, "sick"), (0.2, "well")]  # try 0.75

found, area = 0, 0
curve = [0]
for score, truth in sorted(people, reverse=True):
    if truth == "sick":
        found += 1  # one step up
    else:
        area += found / 9  # one step to the right
    curve.append(found / 3)

print("area:", round(area, 2))
chart(curve, "Share of sick people found, cutoff by cutoff")`,
        'Improve the model: raise the sick person’s `0.3` to `0.75`.',
        '(0.3, "sick") ~> (0.75, "sick")',
        'area: 1.0',
      ),
    ),
  ],
  79: [
    hands(
      'Did 70% mean 70%?',
      'Collect all the days with the same forecast and count how often it rained. If the numbers match, you can believe the forecast.',
      python(
        `# Each model said "70% rain" on 100 days. It rained on ...
rained = {"A": 72, "B": 45, "C": 90}  # try 69 for B

for model, days in rained.items():
    off = abs(days - 70)
    # A few days off is normal luck.
    word = "believe it" if off <= 5 else "don't trust the number"
    print(model, "is off by", off, "->", word)`,
        'Repair model B: change its `45` to `69`.',
        '"B": 45 ~> "B": 69',
        'B is off by 1',
      ),
    ),
    hands(
      'Close enough or not?',
      `Even an honest 70% rarely gives exactly 70 rainy days out of 100. Let chance run and see how much is normal.

With few days, almost any result fits. With many, the truth shows.`,
      python(
        `import random
days = 20  # try 5000

results = []
for year in range(8):
    rainy = sum(random.random() < 0.7 for _ in range(days))
    results.append(round(100 * rainy / days))

print(days, "days, honest 70% forecast:")
print("it rained on", results, "percent of them")
chart(results)`,
        'Wait longer: set `days` to `5000`.',
        'days = 20 ~> days = 5000',
        '5000 days',
      ),
    ),
  ],
  80: [
    hands(
      'Pick the model by its bill',
      'One model misses more, the other bothers more people. If a miss costs ten times as much, the bill makes the choice for you.',
      python(
        `miss = 10  # price of a missed case, try 1
alarm = 1  # price of a false alarm

models = {"A": {"missed": 2, "alarms": 30},
          "B": {"missed": 9, "alarms": 4}}
bills = {name: m["missed"] * miss + m["alarms"] * alarm
         for name, m in models.items()}

print(bills)
print("take", min(bills, key=bills.get))`,
        'Make both mistakes cost the same: set `miss` to `1`.',
        'miss = 10 ~> miss = 1',
        'take B',
      ),
    ),
    hands(
      'The strictest policy',
      'The rule for this team is simple: never bother someone for nothing. Find out how far up the cutoff has to go.',
      lab('Find the lowest cutoff without any false alarms.'),
    ),
  ],
} as Record<number, [Page, Page]>
