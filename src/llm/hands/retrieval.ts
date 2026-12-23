import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  377: [
    hands(
      'An open book on the desk',
      'Some things a model knows from training. Today’s soup isn’t one of them. So the app looks it up and puts the page into the prompt.',
      python(
        `question = "capital"  # try "soup", then "parking"
learned = {"capital": "Paris is the capital of France."}
pages = ["Soup of the day: tomato.", "We open at 9."]

# Look for a page first.
found = [p for p in pages if question in p.lower()]
if found:
    print(found[0])
    print("from: the page")
elif question in learned:
    print(learned[question])
    print("from: memory")
else:
    print("I don't know.")  # better than a guess`,
        'Ask about the `soup`.',
        'question = "capital" ~> question = "soup"',
        'from: the page',
      ),
    ),
    hands(
      'Search, paste, answer',
      'Three small steps, and the model only takes part in the last one. If the search finds nothing, the prompt has nothing to offer.',
      js(
        `const question = 'returns' // try 'parking'
const pages = [
  'returns: within 30 days',
  'delivery: two to four days',
  'returns: not for sale items',
]
// 1. search  2. paste into the prompt  3. ask the model
const found = pages.filter((page) => page.startsWith(question))
const prompt = [
  'Answer only from these pages:',
  ...found.map((page) => '- ' + page),
  'Question about ' + question,
]
console.log(prompt.join('\\n'))
console.log('the prompt has', found.length, 'pages')`,
        "Ask about something the shop doesn’t mention: `'parking'`.",
        "const question = 'returns' ~> const question = 'parking'",
        'the prompt has 0 pages',
      ),
    ),
  ],
  378: [
    hands(
      'Cut in the wrong place',
      'The rule and its exception stand next to each other. A cut between them, and the search finds only half the truth.',
      python(
        `text = ("You can return items within 30 days "
        "except sale items which are final")
size = 6  # words in each piece, try 12

words = text.split()
pieces = [" ".join(words[i:i + size])
          for i in range(0, len(words), size)]
for piece in pieces:
    print("[" + piece + "]")

# The search brings back only the best match.
best = max(pieces, key=lambda p: ("return" in p) + ("30" in p))
print("found:", best)`,
        'Make the pieces larger: set `size` to `12`.',
        'size = 6 ~> size = 12',
        '/found: .*except sale items/',
      ),
    ),
    hands(
      'Let the pieces overlap',
      'Each piece repeats a few words of the one before. That way, a sentence at the edge is whole in at least one of them.',
      lab('Use the smallest overlap that keeps words 5, 6 and 7 together.'),
    ),
  ],
  379: [
    hands(
      'Find it without the right word',
      'The question says “money back”, the page says “refund”. The words don’t match, but the arrows point the same way.',
      python(
        `from math import sqrt
pages = {"How refunds work": [0.9, 0.2],
         "When will it arrive?": [0.1, 1.0],
         "About our team": [-0.5, -0.5]}
question = [1, 0.1]  # "money back", try [0, 1]

def alike(a, b):
    dot = a[0] * b[0] + a[1] * b[1]
    # Compare directions, not lengths.
    return dot / (sqrt(a[0] ** 2 + a[1] ** 2)
                  * sqrt(b[0] ** 2 + b[1] ** 2))

scores = {p: round(alike(question, v), 2) for p, v in pages.items()}
chart(scores, "How well each page fits")
print("best:", max(scores, key=scores.get))`,
        'Ask about delivery: use `[0, 1]`.',
        'question = [1, 0.1] ~> question = [0, 1]',
        'best: When will it arrive?',
      ),
    ),
    hands(
      'Point the question somewhere else',
      'Two pages, two directions. The question is an arrow, too, and you decide where it points.',
      lab('Turn it so that A gets 1 and B gets 0.'),
    ),
  ],
  380: [
    hands(
      'Two searches, one list',
      'A meaning search understands you, and a word search takes you literally. For a part number, you want the second one.',
      python(
        `weight = 0.0  # share of the word search, try 0.7
# (points for the meaning, points for the exact word)
pages = {"Common errors": (0.9, 0.0),
         "Error E42": (0.6, 1.0),
         "Error E24": (0.7, 0.0)}

total = {}
for page, (meaning, exact) in pages.items():
    # A bit of both, on the same scale
    total[page] = round((1 - weight) * meaning + weight * exact, 2)

chart(total, "Points for the question: what is E42?")
print("first:", max(total, key=total.get))`,
        'Listen to the word search as well: set `weight` to `0.7`.',
        'weight = 0.0 ~> weight = 0.7',
        'first: Error E42',
      ),
    ),
    hands(
      'Turn up the exact words',
      'At zero, only the meaning counts. At ten, only the exact word. Somewhere in between, the order changes.',
      lab('Find the first setting that puts the exact part in front.'),
    ),
  ],
  381: [
    hands(
      'It was number three',
      'The right page was found. It came in third, and the app only passed on two. The model can’t quote what it never saw.',
      python(
        `ranked = ["Opening hours, summer", "Our history",
          "Notice: Closed on Monday", "Jobs"]
passed_on = 2  # try 3

prompt = ranked[:passed_on]
for page in prompt:
    print("in the prompt:", page)

# Look for the answer in what's left.
hits = [p for p in prompt if "Monday" in p]
print("answer:", hits[0] if hits else "nothing about Monday")`,
        'Pass on `3` pages.',
        'passed_on = 2 ~> passed_on = 3',
        'Closed on Monday',
      ),
    ),
    hands(
      'How deep do you have to look?',
      'The notice is somewhere in the list of results. Everything below your limit is thrown away.',
      lab('Get the notice in with the smallest limit.'),
    ),
  ],
  382: [
    hands(
      'A glance at everything, a close look at a few',
      'Reading a million pages carefully takes hours. Skim all of them quickly, and read only the best hundred.',
      python(
        `pages = 1_000_000
careful = 100  # pages that get a real reading, try 1000000

skim = pages * 0.00001  # milliseconds, prepared in advance
read = careful * 10

total = skim + read
print("skimming:", round(skim), "ms")
print("reading:", read, "ms")
# A search box has to answer in about a second.
print("seconds:", round(total / 1000, 1),
      "hours:", round(total / 3_600_000, 1))`,
        'Skip the skimming: set `careful` to `1000000`.',
        'careful = 100 ~> careful = 1000000',
        'hours: 2.8',
      ),
    ),
    hands(
      'The second look',
      'The quick search and the careful reader put the same pages in a different order. Compare the two lists.',
      lab('Pick the stage that puts *Notice* above *Guide*.'),
    ),
  ],
  383: [
    hands(
      'Check the order before you run it',
      'A tool call is only text that the model wrote. Your code reads it, checks it and decides. If nobody checks, the model’s mistakes become real.',
      js(
        `// this is what the model wrote
const reply = '{"tool": "refund", "order": 7, "amount": 900}'

const limit = 1000 // try 100

const call = JSON.parse(reply)
const allowed = ['refund', 'look_up']

if (!allowed.includes(call.tool)) {
  console.log('unknown tool:', call.tool)
} else if (call.amount > limit) {
  console.log('Too much. A person has to approve this.')
} else {
  console.log('refunding', call.amount, 'dollars …')
}`,
        'Lower the `limit` to `100`.',
        'limit = 1000 // try 100 ~> limit = 100',
        'A person has to approve this.',
      ),
    ),
    hands(
      'Only known tools, only real numbers',
      'A model writes a call as text. Your program reads it, checks it, and only then does the work.',
      js(
        `const tools = { multiply: (a, b) => a * b, add: (a, b) => a + b }
const call = { tool: 'multiply', numbers: [17, 24] } // try 'delete_all'

// The model only asks. This is the part that decides.
const known = Object.hasOwn(tools, call.tool)
const fine = call.numbers.every((n) => typeof n === 'number')
if (!known || !fine) {
  console.log('refused:', call.tool)
} else {
  const result = tools[call.tool](...call.numbers)
  console.log('result:', result)
  console.log('sent back to the model:', JSON.stringify({ result }))
}`,
        "Write a broken call: ask for `'delete_all'`.",
        "tool: 'multiply' ~> tool: 'delete_all'",
        'refused',
      ),
    ),
  ],
  384: [
    hands(
      'Hold each claim against the notice',
      'Three claims in one answer. One is on the notice, one contradicts it, and one isn’t mentioned at all. The third kind is the sneaky one.',
      python(
        `notice = {"Saturday": "10 to 5", "Sunday": "closed",
          "weekdays": "9 to 5"}
claims = [("Saturday", "10 to 5"),
          ("Sunday", "9 to 5"),  # try "closed"
          ("holidays", "closed")]

wrong = 0
for day, says in claims:
    if day not in notice:
        verdict = "not in the notice"  # maybe true, but no proof
    elif notice[day] == says:
        verdict = "supported"
    else:
        verdict = "wrong"
        wrong += 1
    print(day, says, "->", verdict)
print("wrong:", wrong)`,
        'Change the second claim to what the notice says: `("Sunday", "closed")`.',
        '("Sunday", "9 to 5") ~> ("Sunday", "closed")',
        'wrong: 0',
      ),
    ),
    hands(
      'Keep only what you can prove',
      'An answer is cut into sentences. The ones with a matching line in the notice stay. The rest is removed before anyone reads it.',
      js(
        `const notice = 'saturday 10 to 5. sunday closed. parking behind the house'
const sentences = [
  'Sunday closed',
  'We have free coffee',
  'Parking behind the house',
]
// Real systems ask a second model. Here, equal words are enough.
const proven = (s) => notice.includes(s.toLowerCase())

const shown = sentences.filter(proven) // try the opposite
console.log(shown.join('\\n'))
console.log(shown.length, 'of', sentences.length)`,
        'Show what was removed: change `filter(proven)` to `filter((s) => !proven(s))`.',
        'sentences.filter(proven) ~> sentences.filter((s) => !proven(s))',
        'We have free coffee',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
