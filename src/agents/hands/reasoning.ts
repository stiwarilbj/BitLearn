import { hands, sim, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1025: [
    hands(
      'Five numbers, no paper',
      'This little “mind” can only hold two numbers at once. Without paper, the first ones have slipped away by the time it answers. Give it something to write on.',
      python(
        `numbers = [7, 5, 8, 6, 9]
paper = False  # try True
memory = 2     # it can only hold two numbers

if paper:
    total = 0
    for n in numbers:
        total += n  # one small step, written down
        print("so far:", total)
else:
    total = sum(numbers[-memory:])  # the rest is forgotten

print("answer:", total, "right:", total == sum(numbers))`,
        'Hand it the paper: set `paper` to `True`.',
        'paper = False ~> paper = True',
        'answer: 35 right: True',
      ),
    ),
    hands(
      'A chain with ten links',
      'Each step goes right 97 times out of 100. Ten of them in a row are a different story. A check in the middle catches most of the slips.',
      js(
        `const stepIsRight = 0.97
const steps = 10
const checkEvery = 10 // try 2
const checkFinds = 0.9 // it notices 9 of 10 mistakes

// A mistake that gets noticed is repaired on the spot.
const block = stepIsRight ** checkEvery
const checked = checkEvery < steps
const afterCheck = checked ? block + (1 - block) * checkFinds : block

const whole = afterCheck ** (steps / checkEvery)
console.log('right in the end:', Math.round(whole * 100) + '%')`,
        'Check after every second step: `checkEvery = 2`.',
        'checkEvery = 10 ~> checkEvery = 2',
        '97%',
      ),
    ),
  ],
  1026: [
    hands(
      'One idea isn’t enough here',
      'Make 24 from 4, 9, 10 and 13. The idea that looks best at first leads to 16. Keep one more, and look at the branch that wins.',
      sim('ideas', { numbers: [4, 9, 10, 13], width: 1 }, 'Get to 24.', 'solved=1'),
    ),
    hands(
      'It looked so good',
      'Three ideas for a trip. The first one makes the best impression, but it turns out badly. You only find that out if the second one is still in the race.',
      python(
        `keep = 1  # try 2
# name, how good it looks, how good it really is
ideas = [("Beach", 9, 3), ("City", 7, 8), ("Camping", 4, 6)]

# Only the best-looking ideas are thought through to the end.
ideas.sort(key=lambda idea: -idea[1])
finished = [(real, name) for name, looks, real in ideas[:keep]]
print("thought through:", [name for real, name in finished])

real, name = max(finished)
print("choice:", name, "worth", real)`,
        'Keep `2` ideas.',
        'keep = 1 ~> keep = 2',
        'choice: City worth 8',
      ),
    ),
  ],
  1027: [
    hands(
      'Five hundred questions, put to a vote',
      'A single try gets six out of ten right. This program really plays it through with chance, for 500 questions. See what a few more tries per question do.',
      python(
        `import random
random.seed(3)
tries = 1  # try 9

def ask():
    # Right six times out of ten. Mistakes scatter.
    return "right" if random.random() < 0.6 else random.choice("ABC")

won = 0
for question in range(500):
    answers = [ask() for _ in range(tries)]
    best = max(set(answers), key=answers.count)
    won += best == "right"

print("right:", won // 5, "%")`,
        'Ask `9` times per question.',
        'tries = 1 ~> tries = 9',
        '/right: (8|9)\\d %/',
      ),
    ),
    hands(
      'The vote that backfires',
      'A trick question: most tries fall for it. Now the majority makes things worse, because the wrong answer is the popular one.',
      js(
        `const right = 0.4 // one try, try 0.7
const tries = [1, 3, 9]

const choose = (n, k) => (k ? (choose(n - 1, k - 1) * n) / k : 1)

for (const n of tries) {
  // How often are more than half of the tries right?
  let chance = 0
  for (let k = (n + 1) / 2; k <= n; k++)
    chance += choose(n, k) * right ** k * (1 - right) ** (n - k)
  console.log(n, 'tries:', Math.round(chance * 100) + '%')
}`,
        'Explain the question better, so that one try is right in 70% of cases: `right = 0.7`.',
        'right = 0.4 ~> right = 0.7',
        '9 tries: 90%',
      ),
    ),
  ],
  1028: [
    hands(
      'A box in the way',
      'This robot follows a route that was written in advance, the dotted line. It works until somebody puts a box on it. Put one in its way, watch, and then let it look around at every step.',
      sim(
        'robot',
        { fixed: true, low: 7 },
        'Put a box on the dotted line, and still get all four parcels delivered.',
        'inway>=1 done=1',
      ),
    ),
    hands(
      'Plan again, but only if you have to',
      'The plan has five steps, and step 3 brings a surprise. Going back to the model after every step would cost five calls. Here, it’s only asked when something doesn’t fit.',
      python(
        `results = ["ok", "ok", "surprise", "ok", "ok"]
style = "look first"  # try "plan first"

calls = 1  # the first thought
for number, result in enumerate(results, 1):
    if style == "look first":
        calls += 1  # think after every step
    elif result == "surprise":
        calls += 1  # think only when it doesn't fit
        print("step", number, "was a surprise, new plan")

print(style, "->", calls, "calls to the model")`,
        'Switch to `"plan first"`.',
        'style = "look first" ~> style = "plan first"',
        'plan first -> 2 calls',
      ),
    ),
  ],
  1029: [
    hands(
      'How many r’s are in strawberry?',
      'Models used to be famous for getting this wrong, because they read words in chunks and not letter by letter. A program has no trouble with it.',
      python(
        `word = "strawberry"
letter = "r"

# What the model sees: chunks, not letters (one possible split)
print("chunks:", ["str", "aw", "berry"])

# What the program sees
spots = [i for i, c in enumerate(word, 1) if c == letter]
print("letters:", len(word))
print(letter, "appears", len(spots), "times, at", spots)`,
        'Try another word: `"mississippi"` and the letter `"s"`.',
        'word = "strawberry" ~> word = "mississippi"\nletter = "r" ~> letter = "s"',
        's appears 4 times',
      ),
    ),
    hands(
      'Ask the table, don’t read it',
      'The model never sees these rows. It only knows the names of the columns and writes a query. But the question was about sales, and canceled orders aren’t sales.',
      sql(
        `-- What did we sell in May?
SELECT count(*) AS orders, sum(amount) AS dollars
FROM orders
WHERE month = 5;`,
        'Leave out what was canceled: add `AND state <> ’canceled’`.',
        "WHERE month = 5; ~> WHERE month = 5 AND state <> 'canceled';",
        '3 | 150',
        'orders(id, month, amount, state): 1, 5, 40, paid; 2, 5, 90, canceled; 3, 5, 60, paid; 4, 4, 30, paid; 5, 5, 50, paid',
      ),
    ),
  ],
  1030: [
    hands(
      'Asking nicely, or running a test',
      'Eighty of a hundred answers are right. “Are you sure?” shakes all of them equally. A test only sends back the ones that are really wrong.',
      python(
        `check = "ask"  # try "test"
right, wrong = 80, 20

if check == "ask":
    # A quarter gives in, no matter whether it was right.
    spoiled = right // 4
    repaired = wrong // 8  # half of those get it right
else:
    # The test only complains about real mistakes,
    # and half of those can be repaired.
    spoiled = 0
    repaired = wrong // 2

print("spoiled:", spoiled, "repaired:", repaired)
print("right now:", right - spoiled + repaired, "of 100")`,
        'Use a real test: `check = "test"`.',
        'check = "ask" ~> check = "test"',
        'right now: 90 of 100',
      ),
    ),
    hands(
      'Is the quote really there?',
      'The report quotes its source, and one of the quotes is made up. You don’t need a second opinion for that. A plain text search will do.',
      js(
        `const source = 'The pump runs quietly. It needs service every two years.'
const quotes = [
  'The pump runs quietly.',
  'It needs service every five years.',
]

for (const quote of quotes) {
  // Word for word, or it doesn't count
  const found = source.includes(quote)
  console.log(found ? 'FOUND  ' : 'MISSING', quote)
}`,
        'Correct the second quote: it’s `two` years.',
        "'It needs service every five years.' ~> 'It needs service every two years.'",
        '/FOUND[^\\n]*\\n+FOUND/',
      ),
    ),
  ],
  1031: [
    hands(
      'As little as possible, as much as needed',
      'Make 24 from 3, 5, 7 and 11. One idea doesn’t get there. Find out how many it takes, and don’t pay for more than that.',
      sim(
        'ideas',
        { numbers: [3, 5, 7, 11], width: 1 },
        'Solve it with at most four ideas per step.',
        'solved=1 width<=4',
      ),
    ),
    hands(
      'Stop when they agree',
      'Five tries per question are planned. If the first three already say the same thing, the other two can’t change the result. So why pay for them?',
      python(
        `answers = {"easy": "AAAAA", "hard": "ABABB"}
stop_early = False  # try True

paid = 0
for question, tries in answers.items():
    for n in range(1, 6):
        paid += 1
        seen = tries[:n]
        lead = max(seen.count("A"), seen.count("B"))
        if stop_early and lead == 3:  # 3 of 5 can't be beaten
            break
    print(question, "-> asked", n, "times")

print("paid for", paid, "answers")`,
        'Set `stop_early` to `True`.',
        'stop_early = False ~> stop_early = True',
        'paid for 8 answers',
      ),
    ),
  ],
  1032: [
    hands(
      'No claim without a note',
      'The writer has added something that isn’t in any note. It may even be true. But nobody can check it, so it has to go or get a source.',
      js(
        `const notes = [
  { id: 1, says: 'runs at -10 degrees' },
  { id: 2, says: 'costs 9,000 dollars' },
]
const report = [
  { claim: 'It works in cold winters.', note: 1 },
  { claim: 'It costs about 9,000 dollars.', note: 2 },
  { claim: 'It lasts for 25 years.', note: null },
]

for (const { claim, note } of report) {
  const source = notes.find((n) => n.id === note)
  // Every claim has to point to a note.
  console.log(source ? 'ok ' : 'NO SOURCE', claim)
}`,
        'Leave out the last claim: turn its line into a comment with `//`.',
        "  { claim: 'It lasts for 25 years.', note: null }, ~>   // { claim: 'It lasts for 25 years.', note: null },",
        '/^(?![^]*NO SOURCE)[^]*9,000 dollars/',
      ),
    ),
    hands(
      'Nothing new, twice in a row',
      'Each search brings facts, and more and more of them are already known. The agent stops when it has learned nothing new for a while. How patient should it be?',
      python(
        `found = [9, 6, 0, 4, 1, 0, 0, 0]  # new facts per search
patience = 1  # try 2

facts, empty = 0, 0
for number, new in enumerate(found, 1):
    facts += new
    empty = 0 if new else empty + 1
    if empty == patience:
        break  # nothing new for a while

print("stopped after search", number)
print("facts:", facts, "of", sum(found))`,
        'One empty search can be bad luck. Set `patience` to `2`.',
        'patience = 1 ~> patience = 2',
        'facts: 20 of 20',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
