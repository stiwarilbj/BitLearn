import { hands, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  81: [
    hands(
      'From Arizona to Norway',
      'A camera learned from sunny photos. In winter, the brightness of the pictures lands far outside of what it knows. The program compares old and new.',
      python(
        `training = [170, 185, 192, 178, 200]  # brightness of the photos
new = [60, 72, 55]  # Norway, try 180, 195, 188

average = sum(training) / len(training)
spread = max(training) - min(training)
new_average = sum(new) / len(new)

print("training:", round(average), " new:", round(new_average))
# More than one full spread away is a different world.
moved = abs(new_average - average) > spread
print("a different world" if moved else "looks familiar")`,
        'Move to Spain: use the photos `[180, 195, 188]`.',
        'new = [60, 72, 55] ~> new = [180, 195, 188]',
        'looks familiar',
      ),
    ),
    hands(
      'Split the errors by weather',
      'The overall error went up. Before you change anything, group the errors by what might have caused it. A table answers that in one line.',
      sql(
        `-- wrong is 1 for a mistake, so the average is the error rate.
SELECT weather, 100 * AVG(wrong) AS error_percent
FROM photos
GROUP BY weather; -- try camera in both places`,
        'Group by camera instead of weather. Is there a pattern, too?',
        `SELECT weather ~> SELECT camera
GROUP BY weather ~> GROUP BY camera`,
        'left | 50',
        'photos(weather, camera, wrong): sun, left, 0; sun, right, 0; snow, left, 1; snow, right, 1; sun, left, 0; sun, right, 0; snow, left, 1; snow, right, 1',
      ),
    ),
  ],
  82: [
    hands(
      'The rule changed, not the data',
      'Last year, “free” meant spam. Then a shop started to send free tickets to its customers. The emails look the same. The right answers don’t.',
      python(
        `# text, was it spam in 2025, was it spam in 2026?
emails = [("free pills", 1, 1), ("free tickets", 1, 0),
          ("free coffee", 1, 0), ("free entry", 1, 0)]
year = 2025  # try 2026

right = 0
for text, spam_2025, spam_2026 in emails:
    guess = 1 if "free" in text else 0  # learned in 2025
    truth = spam_2025 if year == 2025 else spam_2026
    right += guess == truth
print("in", year, "the old rule is right on", right, "of 4")`,
        'Check the new year: set `year` to `2026`.',
        'year = 2025 ~> year = 2026',
        'right on 1 of 4',
      ),
    ),
    hands(
      'Forget the old days',
      'When the world keeps changing, old rows teach old habits. Give the model a shorter memory and it follows the change.',
      js(
        `const remember = 40 // days, try 5

// Demand grows by 1 every day.
const demand = Array.from({ length: 60 }, (_, day) => 100 + day)

let missed = 0
for (let day = 40; day < 60; day++) {
  const known = demand.slice(day - remember, day)
  const guess = known.reduce((a, b) => a + b) / known.length
  missed += Math.abs(demand[day] - guess)
}
console.log('average miss:', missed / 20)`,
        'Remember only the last `5` days.',
        'remember = 40 ~> remember = 5',
        'average miss: 3',
      ),
    ),
  ],
  83: [
    hands(
      'A good average with a bad corner',
      '95% for a large group, 50% for a small one. Put them together and the total still looks fine.',
      python(
        `large = 900
small = 100  # people in the small group, try 900

right = 0.95 * large + 0.50 * small
print("overall:", round(100 * right / (large + small)), "%")

# The total hides who pays for the mistakes.
print("wrong, large group:", round(0.05 * large), "of", large)
print("wrong, small group:", round(0.50 * small), "of", small)`,
        'Give the small group a voice: set `small` to `900`.',
        'small = 100 ~> small = 900',
        'overall: 72',
      ),
    ),
    hands(
      'A gap or bad luck?',
      'A small group gives shaky numbers. Before you sound the alarm, ask how much the score would wobble by chance.',
      python(
        `people = 20  # in the small group, try 400
score, others = 0.70, 0.85

# With few people, a score can be off by this much.
wobble = 2 * (score * (1 - score) / people) ** 0.5
low, high = score - wobble, score + wobble

print("really between", round(low, 2), "and", round(high, 2))
print("the gap is real" if high < others else "could be bad luck")`,
        'Collect more: set `people` to `400`.',
        'people = 20 ~> people = 400',
        'the gap is real',
      ),
    ),
  ],
  84: [
    hands(
      'Two programs, one recipe',
      'In training, text was made lowercase. Online, someone forgot. The model has never seen a capital letter, and it shrugs.',
      js(
        `const learned = { winner: 'spam', invoice: 'ok' }

// Used in training
const prepare = (text) => text.trim().toLowerCase()

// Written again for the website, a little differently
const prepareOnline = (text) => text.trim()

const email = ' WINNER '
const word = prepareOnline(email)
console.log('looks up:', word)
console.log(learned[word] ?? 'unknown word, let it through')`,
        'Do the same online: add `.toLowerCase()`.',
        '(text) => text.trim()\\n\\nconst ~> (text) => text.trim().toLowerCase()\\n\\nconst',
        'looks up: winner',
      ),
    ),
    hands(
      'Replay a known row',
      `Save a few raw inputs together with what training made of them. Then run them through the live code. Any difference is a bug.

It takes minutes to write and catches the mistakes that never show up as an error message.`,
      python(
        `# raw miles -> kilometers, as computed in training
saved = {10: 16.1, 26.2: 42.2, 3.1: 5.0}

def live_code(miles):
    return round(miles * 1.6, 1)  # try 1.609

broken = 0
for raw, expected in saved.items():
    if live_code(raw) != expected:
        broken += 1
        print(raw, "gives", live_code(raw), "not", expected)
print("all the same" if broken == 0 else "don't ship this")`,
        'Repair the live code: replace `1.6` with `1.609`.',
        'miles * 1.6 ~> miles * 1.609',
        'all the same',
      ),
    ),
  ],
  85: [
    hands(
      'Pass on the hard ones',
      'The model answers when it’s sure and hands the rest to a person. The bar decides how much each of them has to do.',
      python(
        `cases = {"A": 0.97, "B": 0.85, "C": 0.62, "D": 0.91, "E": 0.79}
bar = 0.8  # try 0.9

for_a_person = []
for name, confidence in cases.items():
    if confidence >= bar:
        print(name, "answered by the model")
    else:
        for_a_person.append(name)

print("for a person:", len(for_a_person), for_a_person)`,
        'Raise the bar to `0.9`. How many cases go to a person?',
        'bar = 0.8 ~> bar = 0.9',
        'for a person: 3',
      ),
    ),
    hands(
      'What does caution buy?',
      'Every step up the bar makes the automatic answers better and leaves more work. Draw both, and you can pick a point you can live with.',
      python(
        `honest = True  # does confidence match the mistakes? try False

kept, quality = [], []
for bar in range(50, 100, 5):
    kept.append(100 - 2 * (bar - 50))  # fewer cases remain
    # The average confidence of what remains is its accuracy.
    quality.append((bar + 100) / 2 if honest else 75)

better = quality[-1] > quality[0]
print("caution", "pays off" if better else "buys nothing")
chart({"kept": kept, "accuracy": quality}, "Raising the bar")`,
        'Give it a badly calibrated model: set `honest` to `False`.',
        'honest = True ~> honest = False',
        'caution buys nothing',
      ),
    ),
  ],
  86: [
    hands(
      'Which weeks can you grade?',
      'It takes 30 days until you know who paid back. Today is day 60. Some batches are ready for their grade, and others only look ready.',
      python(
        `today = 60  # try 90
wait = 30  # days until the truth is known

for day in (10, 25, 40, 50, 70):
    if day > today:
        continue  # hasn't happened yet
    age = today - day
    # Too early means some answers are still missing.
    state = "can be graded" if age >= wait else "too early"
    print("batch from day", day, state)`,
        'A month passes: set `today` to `90`.',
        'today = 60 ~> today = 90',
        'day 50 can be graded',
      ),
    ),
    hands(
      'What you can see right away',
      'Some numbers need the truth and arrive a month late. Others you can watch from the first minute.',
      sql(
        `SELECT signal, days_needed
FROM signals
WHERE days_needed = 0 -- try > 0
ORDER BY signal;`,
        'List the slow ones: change `=` to `>`.',
        'days_needed = 0 ~> days_needed > 0',
        'recall',
        'signals(signal, days_needed): response time, 0; recall, 30; share of "yes" answers, 0; accuracy, 30; average input, 0',
      ),
    ),
  ],
  87: [
    hands(
      'First the limits, then the best',
      'Your app needs 90% accuracy and an answer within 50 ms. A model that misses one limit is out, however good the other number is.',
      python(
        `models = {"tiny": (86, 5), "small": (91, 20),
          "medium": (93, 45), "large": (96, 110)}  # accuracy, ms
max_ms = 50  # try 120
min_accuracy = 90

allowed = {}
for name, (accuracy, ms) in models.items():
    if accuracy >= min_accuracy and ms <= max_ms:
        allowed[name] = accuracy

print("within the limits:", list(allowed))
print("ship:", max(allowed, key=allowed.get))`,
        'Buy faster servers: raise `max_ms` to `120`.',
        'max_ms = 50 ~> max_ms = 120',
        'ship: large',
      ),
    ),
    hands(
      'Turn it up slowly',
      'Start with a few users, look at the errors, then double. If something goes wrong, almost nobody has noticed yet.',
      js(
        `const errorRate = 0.01 // of the new model, try 0.09
const limit = 0.03
let share = 1

while (share < 100) {
  if (errorRate > limit) {
    // The old model is still running, so going back is easy.
    console.log('at', share, '%: too many errors')
    console.log('back to the old model')
    break
  }
  console.log('at', share, '%: fine')
  share = Math.min(100, share * 4)
}
if (share === 100) console.log('everyone has the new model')`,
        'Ship a broken model: set `errorRate` to `0.09`.',
        'errorRate = 0.01 ~> errorRate = 0.09',
        'back to the old model',
      ),
    ),
  ],
  88: [
    hands(
      'Choose a rule for a rare event',
      'At least 90% of the real cases must be found. Among the rules that manage it, take the one that bothers the fewest people.',
      python(
        `rules = {"A": {"recall": 97, "false alarms": 240},
         "B": {"recall": 92, "false alarms": 110},
         "C": {"recall": 84, "false alarms": 35}}
min_recall = 90  # try 80

good = [n for n, r in rules.items() if r["recall"] >= min_recall]
print("find enough:", good)

# A limit comes first, a preference second.
print("ship", min(good, key=lambda n: rules[n]["false alarms"]))`,
        'Loosen the rule: set `min_recall` to `80`.',
        'min_recall = 90 ~> min_recall = 80',
        'ship C',
      ),
    ),
    hands(
      'A check for every night',
      `The inputs have moved and the labels aren’t in yet. This check runs every night and tells the team what it can already say.

Everything from this course is in here: a comparison with training, a mature batch and a limit you set in advance.`,
      js(
        `const drift = 0.4 // how far the inputs have moved
const matureRecall = 93 // last batch with all labels, try 81
const goal = 90

if (drift > 0.3) console.log('the inputs have moved')

// Only a batch with all its labels can prove a problem.
if (matureRecall < goal) console.log('retrain the model')
else console.log('still fine, check the next batch')`,
        'The old batch gets worse: set `matureRecall` to `81`.',
        'matureRecall = 93 ~> matureRecall = 81',
        'retrain the model',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
