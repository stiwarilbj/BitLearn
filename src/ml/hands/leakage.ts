import { hands, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  9: [
    hands(
      'The student who memorized',
      `This “model” simply writes down every training question with its answer. Give it an exam with the same questions and it looks brilliant.

Only rows it has never seen show whether it understood anything. That’s why you put some aside.`,
      python(
        `practice = {"2+2": 4, "3+5": 8, "4+4": 8, "1+6": 7}
new_questions = {"2+3": 5, "5+5": 10, "3+4": 7, "4+4": 8}
exam = practice  # try new_questions

memory = dict(practice)  # "learning" by heart
right = 0
for question, answer in exam.items():
    guess = memory.get(question, "no idea")
    print(question, "->", guess)
    right += guess == answer
print(right, "of", len(exam))`,
        'Test it on new questions: set `exam` to `new_questions`.',
        'exam = practice ~> exam = new_questions',
        '1 of 4',
      ),
    ),
    hands(
      'Lock the envelope',
      `A project has an order. Fit and tune as often as you like, but the test envelope is opened once, at the very end.

Every look at the test score tempts you to change something. After that it’s practice material, too.`,
      python(
        `# change the order
plan = ["fit", "open the test", "tune", "fit again"]

seen_test = False
changed_after = []
for step in plan:
    if step == "open the test":
        seen_test = True
    elif seen_test:  # this step already knows the score
        changed_after.append(step)

if changed_after:
    print("The test influenced:", changed_after)
else:
    print("The test score is honest")`,
        'Move `"open the test"` to the end of the list.',
        '"open the test", "tune", "fit again"] ~> "tune", "fit again", "open the test"]',
        'honest',
      ),
    ),
  ],
  10: [
    hands(
      'The curve with a dip',
      `A model gets more and more freedom, from left to right. Its error on training rows keeps falling. The error on validation rows falls too, and then turns.

The lowest point of the second curve is the setting you want.`,
      python(
        `noise = 4  # try 9

training, validation = [], []
for depth in range(1, 13):
    missed_pattern = 60 / depth ** 1.5  # too simple
    learned_noise = noise * depth ** 1.5 / 8  # too flexible
    training.append(missed_pattern)
    validation.append(missed_pattern + learned_noise)

best = validation.index(min(validation)) + 1
print("best depth:", best)
chart({"training": training, "validation": validation}, "Error")`,
        'Add more noise: set `noise` to `9`. Where does the curve turn now?',
        'noise = 4 ~> noise = 9',
        'best depth: 4',
      ),
    ),
    hands(
      'Choose with one set, report with another',
      'Five settings were tried on the validation rows, and the best one wins. Part of that win is luck, so its score is a little too friendly.',
      python(
        `# Accuracy in percent for five settings of the same model
validation = [71, 78, 85, 83, 80]
test = [70, 77, 81, 82, 79]
report_from = validation  # try test

# Choosing always uses the validation rows.
winner = validation.index(max(validation))
print("setting", winner + 1, "wins")
print("reported accuracy:", str(report_from[winner]) + "%")`,
        'See what a customer would see: report the score from `test`.',
        'report_from = validation ~> report_from = test',
        '81%',
      ),
    ),
  ],
  11: [
    hands(
      'Which columns come from the future?',
      `You want to predict refunds at the checkout. Some columns are filled in days later. The database knows when, so let it tell you.

A model trained on a late column reads the answer. At the checkout, that column is empty.`,
      sql(
        `-- Day 0 is the purchase. Later days are too late.
SELECT name, day_filled
FROM columns
WHERE day_filled > 0 -- try <= 0
ORDER BY day_filled;`,
        'Show only the safe ones: change `>` to `<=`.',
        'day_filled > 0 ~> day_filled <= 0',
        'price',
        'columns(name, day_filled): price, 0; country, 0; refund_reason, 6; first_order, 0; return_label, 4',
      ),
    ),
    hands(
      'The forecast that peeked',
      'Tomorrow’s traffic is easy to predict if tomorrow’s count is in the table. The program scores very well until you ask where the number came from.',
      js(
        `const days = [120, 130, 118, 125, 140]
const use = 'tomorrow' // try 'yesterday'

let missed = 0
for (let today = 1; today < days.length; today++) {
  const real = days[today]
  // Looking at "tomorrow" means copying the answer.
  const guess = use === 'tomorrow' ? days[today] : days[today - 1]
  missed += Math.abs(real - guess)
}
console.log('average miss:', missed / (days.length - 1))`,
        "Make it honest: set `use` to `'yesterday'`.",
        "use = 'tomorrow' ~> use = 'yesterday'",
        'average miss: 11',
      ),
    ),
  ],
  12: [
    hands(
      'The same face on both sides',
      'Six photos, three people. Shuffle the photos, and pictures of one person end up in training and in the test. The model only has to recognize a face it already knows.',
      python(
        `photos = ["Ana 1", "Ana 2", "Bo 1", "Bo 2", "Cy 1", "Cy 2"]
split_by = "photo"  # try "person"

if split_by == "photo":
    test = [photos[1], photos[4]]  # any two photos
else:
    test = [p for p in photos if p.startswith("Cy")]
training = [p for p in photos if p not in test]

def people(list_of_photos):
    return {p.split()[0] for p in list_of_photos}

print("test:", test)
print("in both:", sorted(people(test) & people(training)))`,
        'Split by person: set `split_by` to `"person"`.',
        'split_by = "photo" ~> split_by = "person"',
        'in both: []',
      ),
    ),
    hands(
      'Ask the table who overlaps',
      `In a real project the photos sit in a table. One query shows every person who appears in both parts, before anything is trained.

An empty result is what you want. It takes a minute and can save you from a very embarrassing score.`,
      sql(
        `-- Repair: everyone listed here goes to training completely.
UPDATE photos SET part = 'train'
WHERE person IN ('Bo'); -- try 'Bo', 'Ana'

SELECT person, COUNT(DISTINCT part) AS parts
FROM photos
GROUP BY person
HAVING parts > 1;`,
        "Move Ana’s test photo over: change `'Bo'` to `'Bo', 'Ana'`.",
        "IN ('Bo') ~> IN ('Bo', 'Ana')",
        'no rows',
        'photos(person, place, part): Ana, shade, train; Ana, indoors, test; Bo, outdoors, train; Bo, shade, test; Cy, indoors, test',
      ),
    ),
  ],
  13: [
    hands(
      'Walk through the year',
      `A forecast for next month may only learn from the months before it. The program moves the cut forward and tests one month at a time.

Every test month plays the role of “next month” once. That’s close to how the model will really be used.`,
      python(
        `months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
first_test = 2  # try 4

for cut in range(first_test, len(months)):
    past = months[:cut]
    print("learn from", " ".join(past), "| test on", months[cut])`,
        'Start later: set `first_test` to `4`.',
        'first_test = 2 ~> first_test = 4',
        '/(?<![^])learn from Jan Feb Mar Apr/',
      ),
    ),
    hands(
      'Shuffled time',
      'Sales grow every month. Shuffle the months, and the model may learn from July to predict June. It looks better than it will ever be in real use.',
      python(
        `sales = {"Apr": 120, "May": 140, "Jun": 160, "Jul": 180}
may_use_future = True  # try False
target = "Jun"

names = list(sales)
where = names.index(target)
known = [names[where - 1]]  # the month before
if may_use_future:
    known.append(names[where + 1])  # and the month after!

guess = sum(sales[m] for m in known) / len(known)
print("learned from", known)
print("misses by", round(abs(guess - sales[target])))`,
        'Set `may_use_future` to `False` and compare the miss.',
        'may_use_future = True ~> may_use_future = False',
        'misses by 20',
      ),
    ),
  ],
  14: [
    hands(
      'Whose average?',
      'Training values are 2, 4 and 6. New values arrive later, and both have to be moved by the same amount. The amount comes from training.',
      python(
        `training = [2, 4, 6]
new = [9, 11]
learn_from = training  # try new

average = round(sum(learn_from) / len(learn_from))
print("subtract", average)
print("new, centered:", [x - average for x in new])

# Both new values are far above anything in training.
# Their own average hides that completely.`,
        'See the wrong way too: set `learn_from` to `new`.',
        'learn_from = training ~> learn_from = new',
        'new, centered: [-1, 1]',
      ),
    ),
    hands(
      'Remember the ruler',
      `Good code keeps the ruler next to the model. \`fit\` measures the training rows once, and \`apply\` uses that measurement on anything that comes later.

With this split, peeking is hard to do by accident.`,
      js(
        `class Ruler {
  fit(values) {
    this.average = values.reduce((a, b) => a + b) / values.length
    return this
  }
  apply(values) {
    // Never measures again. It only uses what it knows.
    return values.map((v) => v - this.average)
  }
}
const ruler = new Ruler().fit([2, 4, 6])
console.log('average:', ruler.average)
console.log(ruler.apply([5, 6])) // try [1, 9]`,
        'A new batch arrives: change it to `[1, 9]`.',
        'ruler.apply([5, 6]) ~> ruler.apply([1, 9])',
        '[ -3, 5 ]',
      ),
    ),
  ],
  15: [
    hands(
      'One boss in the data',
      `Five incomes, and one is missing. The program fills the hole with a typical value. But what’s typical when one person earns fifty times as much?

The middle value ignores how extreme the extreme is. The average can’t.`,
      python(
        `incomes = [5, 6, 7, 9, 400]  # try 4000 at the end

average = sum(incomes) / len(incomes)
middle = sorted(incomes)[len(incomes) // 2]

print("average:", round(average))
print("middle: ", middle)
chart({"average": average, "middle": middle}, "What to fill in")`,
        'Make the last income `4000`. Which of the two numbers moves?',
        '400] ~> 4000]',
        'average: 805',
      ),
    ),
    hands(
      'Let the gap speak',
      `People with very high incomes often skip that question. The missing value itself is a clue, and filling the hole wipes it out.

Add a column that says “was missing”. It costs one line, and the model can use it.`,
      python(
        `people = [{"income": 30}, {"income": None}, {"income": 50}]
keep_note = False  # try True

known = [p["income"] for p in people if p["income"] is not None]
stand_in = sum(known) / len(known)

for person in people:
    if keep_note:
        person["was_missing"] = person["income"] is None
    if person["income"] is None:
        person["income"] = stand_in
    print(person)`,
        'Keep the clue: set `keep_note` to `True`.',
        'keep_note = False ~> keep_note = True',
        'was_missing',
      ),
    ),
  ],
  16: [
    hands(
      'Two ways to be new',
      'Will this device fail tomorrow? In real use, the day is new and the device may be new, too. A fair test has both kinds of newness.',
      python(
        `log = [(day, device) for day in range(1, 5) for device in "ABC"]
new_devices = False  # try True

# Later days are always in the test.
test = [(day, dev) for day, dev in log if day == 4]
training = [(day, dev) for day, dev in log if day < 4]
if new_devices:
    test = [row for row in test if row[1] == "C"]
    training = [row for row in training if row[1] != "C"]

trained = {dev for day, dev in training}
known = {dev for day, dev in test if dev in trained}
print("training rows:", len(training), " test rows:", len(test))
print("known devices in the test:", len(known))`,
        'Hold out devices as well: set `new_devices` to `True`.',
        'new_devices = False ~> new_devices = True',
        'known devices in the test: 0',
      ),
    ),
    hands(
      'A leak detector',
      'Before training, a short check can go through all columns and compare two dates: when the value appears, and when the prediction is made.',
      js(
        `const columns = {
  'current temperature': 1,
  'device age': 1,
  'tomorrow’s temperature': 2,
  'repair log': 8,
}
const predictOnDay = 1 // try 8

let safe = 0
for (const [name, day] of Object.entries(columns)) {
  // Filled in after the prediction? Then it's a leak.
  const leak = day > predictOnDay
  console.log(leak ? 'LEAK ' : 'ok   ', name)
  if (!leak) safe++
}
console.log('safe:', safe)`,
        'Predict later: set `predictOnDay` to `8`. What happens to the leaks?',
        'predictOnDay = 1 ~> predictOnDay = 8',
        'safe: 4',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
