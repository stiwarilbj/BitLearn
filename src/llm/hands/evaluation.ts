import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  385: [
    hands(
      'Has it seen the exam?',
      'The test only measures skill if the questions are new. Remove the ones that already appear in the training text.',
      python(
        `training = ["The answer to 17 x 24 is 408."]
test = ["17 x 24", "6 x 7", "31 x 12"]

fair = []
for question in test:
    seen = any(question in text for text in training)
    print(question, "- seen before" if seen else "- new")
    if not seen:
        fair.append(question)

# Only these say something about multiplication.
print("questions left:", len(fair))`,
        'Add a question to the training text: `"What is 6 x 7?"`.',
        '"The answer to 17 x 24 is 408."] ~> "The answer to 17 x 24 is 408.", "What is 6 x 7?"]',
        'questions left: 1',
      ),
    ),
    hands(
      'How much overlap is too much?',
      'A copied question rarely looks exactly the same. So count the groups of three words that both texts share.',
      js(
        `const limit = 60 // percent of shared groups, try 20
const training = 'a train leaves at noon and goes 80 miles an hour'
const test = [
  'a train leaves at noon and goes 90 miles an hour',
  'the train leaves at noon with ten people',
  'how many apples are left',
]
const groups = (text) => {
  const w = text.split(' ')
  return w.slice(2).map((_, i) => w.slice(i, i + 3).join(' '))
}
let flagged = 0
for (const question of test) {
  const all = groups(question)
  const shared = all.filter((g) => training.includes(g)).length
  const percent = Math.round((100 * shared) / all.length)
  const close = percent > limit // too close to be a fair test
  if (close) flagged++
  console.log(percent + '%', close ? 'flagged' : 'fine', question)
}
console.log('flagged:', flagged)`,
        'Be stricter: set `limit` to `20`.',
        'const limit = 60 ~> const limit = 20',
        'flagged: 2',
      ),
    ),
  ],
  386: [
    hands(
      'Four ways to write one city',
      'Four right answers, written in different ways. A strict comparison fails most of them, and the model gets the blame.',
      python(
        `level = 1  # 1 strict, 2 ignore looks, 3 accept other names
wanted = "New York City"
other_names = ["nyc", "new york"]
replies = ["New York City", "new york city.", "NYC", "New York"]

def right(reply):
    if level == 1:
        return reply == wanted
    clean = reply.lower().strip(". ")
    if level == 3 and clean in other_names:
        return True
    return clean == wanted.lower()  # only as loose as it has to be

for reply in replies:
    print(reply, "->", "right" if right(reply) else "wrong")
print("right:", sum(right(r) for r in replies), "of", len(replies))`,
        'Accept other names: set `level` to `3`.',
        'level = 1 ~> level = 3',
        'right: 4 of 4',
      ),
    ),
    hands(
      'As strict as you can be',
      'Every rule lets more answers through. If it’s too loose, wrong ones get in as well.',
      lab('Pick the strictest rule that still accepts this short form.'),
    ),
  ],
  387: [
    hands(
      'Is it honest, or is it bragging?',
      'Collect all the answers where it was 80% sure. About eight out of ten should be right. If only five are, it’s bragging.',
      python(
        `# How sure it was -> how many of ten were right
right = {50: 5, 60: 6, 70: 6, 80: 5, 90: 7}  # try 8 for 80

gaps = {}
for sure, count in right.items():
    really = 10 * count
    gaps[sure] = sure - really  # above zero means it brags
    print("says", sure, "% - is right", really, "%")

chart(gaps, "How far off is it?")
print("brags the most at:", max(gaps, key=gaps.get))`,
        'Look at an honest model: change `5` to `8`.',
        '80: 5, ~> 80: 8,',
        'brags the most at: 90',
      ),
    ),
    hands(
      'Ten answers at 80%',
      'The model says it’s 80% sure for each of these. You decide how many turn out to be right.',
      lab('Close the gap between what it says and what’s true.'),
    ),
  ],
  388: [
    hands(
      'Set the bar for an answer',
      'The model answers only when it’s sure enough. A higher bar means fewer answers and fewer mistakes.',
      python(
        `bar = 0  # how sure it has to be, try 80
# (how sure it was, was it right?)
answers = [(95, True), (90, True), (85, True), (75, True), (70, False),
           (60, True), (55, False), (40, False), (30, True), (20, False)]

given = [right for sure, right in answers if sure >= bar]
print("answers:", 100 * len(given) // len(answers), "%")
if given:
    print("right:", round(100 * sum(given) / len(given)), "%")

# Always look at both numbers together.
print("skipped:", len(answers) - len(given))`,
        'Raise the bar to `80`.',
        'bar = 0 ~> bar = 80',
        'right: 100 %',
      ),
    ),
    hands(
      'Answer as many as you dare',
      'The questions are sorted, with the surest one first. Every further answer is a bit more of a risk.',
      lab('Answer as many as possible and stay at 85% or more.'),
    ),
  ],
  389: [
    hands(
      'Ask it in five ways',
      'The question means the same each time. A good model doesn’t care. A nervous one changes its mind with the wording.',
      python(
        `model = "nervous"  # try "steady"
wordings = ["Is it open on Sunday?", "is it open on sunday",
            "Sunday: open?", "Do you open on Sundays?"]

def answer(text):
    if model == "steady":
        return "no"
    # This one looks at details that shouldn't matter.
    return "no" if text.endswith("?") and "it" in text else "yes"

answers = [answer(w) for w in wordings]
for w, a in zip(wordings, answers):
    print(a, "<-", w)
print("flips:", len(set(answers)) - 1)`,
        'Test the steady model: set `model` to `"steady"`.',
        'model = "nervous" ~> model = "steady"',
        'flips: 0',
      ),
    ),
    hands(
      'The average hides the flips',
      'Both wordings get three out of four right. Look at the single questions, though, and you see that two of them changed.',
      sql(
        `SELECT question, first, second
FROM results
-- Right with one wording, wrong with the other
WHERE first <> second; -- try =`,
        'Look for the steady ones: change `<>` to `=`.',
        'WHERE first <> second ~> WHERE first = second',
        'opening hours',
        'results(question, first, second): capital, right, wrong; opening hours, right, right; 17 x 24, wrong, right; refund, right, right',
      ),
    ),
  ],
  390: [
    hands(
      'Hide a sentence and ask for it',
      'Hide one sentence in a long text and ask for it. Do that at many places, and you see where the model stops paying attention.',
      python(
        `place = 0  # 0 is the beginning, 10 the end, try 5

def found(p):
    # The ends are easy. The middle gets forgotten.
    return round(98 - 48 * (1 - abs(p - 5) / 5))

curve = [found(p) for p in range(11)]
chart(curve, "Found, out of 100 tries")
print("found:", found(place), "of 100")`,
        'Hide it in the middle: set `place` to `5`.',
        'place = 0 ~> place = 5',
        'found: 50 of 100',
      ),
    ),
    hands(
      'Where’s the weak spot?',
      'Seven places in the prompt, one measurement for each. Move the sentence along and read the number.',
      lab('Find the place where the model overlooks it most often.'),
    ),
  ],
  391: [
    hands(
      'Try it more than once',
      'Each try works half the time. With more tries, it gets likelier that at least one of them works.',
      python(
        `chance = 0.5
tries = 1  # try 5

all_fail = 1
for n in range(tries):
    all_fail *= 1 - chance  # this one fails, too
    print("after", n + 1, "all failed:", round(100 * all_fail), "%")

# Everything except that one bad case
print("at least one:", round(100 * (1 - all_fail)), "%")`,
        'Allow `5` tries.',
        'tries = 1 ~> tries = 5',
        'at least one: 97 %',
      ),
    ),
    hands(
      'Past ninety percent',
      'Each further try closes half of the remaining gap. You never quite get to 100%.',
      lab('Find the smallest number of tries that gets you above 90%.'),
    ),
  ],
  392: [
    hands(
      'A fair race',
      'Same questions, same rules, same number of tries. If one of them differs, you’re measuring the difference in the rules.',
      python(
        `tries_a = 1
tries_b = 5  # try 1
skill = 0.6  # both models are equally good

def score(tries):
    # The best of several tries counts, and that's a gift.
    return round(100 * (1 - (1 - skill) ** tries))

print("A:", score(tries_a), "%")
print("B:", score(tries_b), "%")
print("fair race" if tries_a == tries_b else "B had more chances")`,
        'Give both the same tries: change the `5` to `1`.',
        'tries_b = 5 ~> tries_b = 1',
        'B: 60 %',
      ),
    ),
    hands(
      'What’s wrong with this comparison?',
      'Write down how each model was tested, and let the program look for differences. Whatever differs could explain the result.',
      js(
        `const a = { questions: 'set 1', temperature: 0, tries: 1, checker: 'v2' }
const b = {
  questions: 'set 2', // try 'set 1'
  temperature: 0.7,
  tries: 1,
  checker: 'v2',
}
let differences = 0
for (const key of Object.keys(a)) {
  if (a[key] === b[key]) continue
  differences++ // this could be the reason, not the model
  console.log(key + ':', a[key], 'against', b[key])
}
console.log('differences:', differences)`,
        "Use the same questions: set them to `'set 1'` for B as well.",
        "questions: 'set 2' ~> questions: 'set 1'",
        'differences: 1',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
