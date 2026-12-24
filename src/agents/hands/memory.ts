import { hands, lab, sim, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  905: [
    hands(
      'Only what this question needs',
      'The archive is full of notes. The model only sees what you put in front of it, so you pick what fits the question.',
      python(
        `question = "fare today"  # try "last trip"
archive = ["the fare today is 120", "last trip went to Rome",
           "got a discount in May", "wants a window seat"]

def fits(note):
    # Every word of the question has to be in there.
    return all(word in note for word in question.split())

picked = [note for note in archive if fits(note)]
print("question:", question)
print("goes to the model:", ", ".join(picked))
print("stays in the archive:", len(archive) - len(picked))`,
        'Ask about the `"last trip"`.',
        'question = "fare today" ~> question = "last trip"',
        'goes to the model: last trip',
      ),
    ),
    hands(
      'Pack lightly',
      'The question is only about today’s fare. Everything else can stay in the archive.',
      lab('Take only the fare and leave 40 tokens unused.'),
    ),
  ],
  906: [
    hands(
      'The best match is out of date',
      'This little search counts the words that match. The old page has nearly the same wording as the question, so it wins, even though it’s wrong.',
      python(
        `only_new = False  # try True
question = "is my discount fare refundable"
pages = [("old", "is my discount fare refundable no"),
         ("new", "discount fare refundable for 24 hours"),
         ("new", "parking at the airport")]

def score(text):
    # How many words do they have in common?
    return len(set(question.split()) & set(text.split()))

hits = [(score(text), age, text) for age, text in pages
        if age == "new" or not only_new]
hits.sort(reverse=True)
for points, age, text in hits:
    print(points, age, "-", text)
print("goes to the model:", hits[0][2])`,
        'Leave out old pages: set `only_new` to `True`.',
        'only_new = False ~> only_new = True',
        'goes to the model: discount',
      ),
    ),
    hands(
      'Looking for a number',
      'Meaning is a great way to search, until somebody types in an error code. Then two different numbers look nearly the same, or nothing turns up at all. Try the other way.',
      sim(
        'search',
        { query: 'E-417', want: 'E-417', how: 'meaning' },
        'Get the entry for E-417 into first place.',
        'place=1',
      ),
    ),
  ],
  907: [
    hands(
      'Cut in the wrong place',
      'Long texts get cut into pieces before you search them. If the cut goes between the rule and its exception, the model only reads half the truth.',
      python(
        `size = 1  # sentences per piece, try 2
text = ["Tickets can be refunded.",
        "Except for discount tickets.",
        "One bag is free."]

pieces = [" ".join(text[i:i + size])
          for i in range(0, len(text), size)]
for n, piece in enumerate(pieces):
    print("piece", n, "-", piece)

# The search finds one piece, and the model sees nothing else.
found = [p for p in pieces if "refunded" in p][0]
print("the model reads:", found)
print("the exception is there:", "Except" in found)`,
        'Take two sentences per piece: `size = 2`.',
        'size = 1 ~> size = 2',
        'exception is there: True',
      ),
    ),
    hands(
      'Just enough on the desk',
      'The right passage is on top, but three others come along that have nothing to do with it. Every one of them costs tokens and can distract the model.',
      sim(
        'search',
        { query: 'my package is cracked', want: 'Damage', how: 'meaning', top: 4 },
        'Hand over the right passage and nothing else.',
        'found=1 noise=0',
      ),
    ),
  ],
  908: [
    hands(
      'Leave room for the answer',
      'Question, notes and answer share the same space. If you plan too much for the answer, the facts don’t fit anymore.',
      js(
        `const answer = 60 // tokens kept free, try 25
const space = 100
const question = 20
const notes = { fare: 30, rule: 25, 'old chat': 40 }

let left = space - question - answer
const packed = []
for (const [name, size] of Object.entries(notes)) {
  // Whatever doesn't fit has to stay out.
  if (size > left) continue
  packed.push(name)
  left -= size
}

console.log('packed:', packed.join(', ') || 'nothing')
console.log('the answer may take', answer)
console.log('unused:', left)`,
        'Plan less for the answer: `25`.',
        'answer = 60 ~> answer = 25',
        'packed: fare, rule',
      ),
    ),
    hands(
      'As much room as possible',
      'Both facts have to go in. What’s left belongs to the answer.',
      lab('Pack both facts with the largest answer that still fits.'),
    ),
  ],
  909: [
    hands(
      'Two memories, two prices',
      'A chat summary from yesterday says 90. The fare service says 120, but its entry is a day older. The newest isn’t automatically the right one.',
      sql(
        `-- What does the flight to Oslo cost?
SELECT price, source, day
FROM memory
WHERE route = 'Oslo'
ORDER BY day DESC -- the newest one first
LIMIT 1;`,
        "Trust the service first: sort by `source = 'fare service' DESC`.",
        "ORDER BY day DESC ~> ORDER BY source = 'fare service' DESC, day DESC",
        '120 | fare service',
        'memory(route, price, source, day): Oslo, 90, chat summary, 9; Oslo, 120, fare service, 8; Rome, 75, fare service, 8',
      ),
    ),
    hands(
      'The current one, please',
      'There’s an old fare and a new one. Only one of them should reach the model.',
      lab('Take only the current fare, keep 40 for the answer and leave 10 unused.'),
    ),
  ],
  910: [
    hands(
      'Forgetting is more than deleting',
      'The trip is deleted. But the agent has made a note from it, and that one is still there. So you have to know where each note comes from.',
      python(
        `follow = False  # try True
memory = {
    "m1": {"text": "trip to Rome in May", "from": None},
    "m2": {"text": "loves Italy", "from": "m1"},  # a conclusion
    "m3": {"text": "travels with one bag", "from": None},
}

def forget(key):
    del memory[key]
    if follow:
        # What was made from it has to go as well.
        for other in list(memory):
            if other in memory and memory[other]["from"] == key:
                forget(other)

forget("m1")
for key in sorted(memory):
    print(key, "-", memory[key]["text"])
print("still knows about Italy:", "m2" in memory)`,
        'Delete what was made from it, too: `follow = True`.',
        'follow = False ~> follow = True',
        'still knows about Italy: False',
      ),
    ),
    hands(
      'An empty suitcase',
      'The user has asked you to forget everything. Then the next question starts without any notes.',
      lab('Take nothing but the question, and keep 30 for the answer.'),
    ),
  ],
  911: [
    hands(
      'Shorter, but not wrong',
      'The conversation gets too long, so you shorten it. If you simply cut it off, you may lose the one detail that matters.',
      python(
        `keep_facts = False  # try True
chat = ["hi there", "how can I help", "flight OSL-17",
        "one moment", "price 120", "no refund", "thanks"]
facts = ["OSL-17", "120", "no refund"]

if keep_facts:
    # What changes the answer stays, word for word.
    short = [c for c in chat if any(f in c for f in facts)]
else:
    short = chat[:3]  # simply the beginning

print("from", len(chat), "to", len(short), "lines:")
print(" / ".join(short))
lost = [f for f in facts if f not in " ".join(short)]
print("lost:", ", ".join(lost) or "nothing that matters")`,
        'Keep the important facts: set `keep_facts` to `True`.',
        'keep_facts = False ~> keep_facts = True',
        'lost: nothing',
      ),
    ),
    hands(
      'What gets lost on the way',
      'This window is medium-sized, and old tool results get dropped. The run goes well until the end, but two facts are missing. The agent could have written them down.',
      sim(
        'window',
        { limit: 16000, keep: 'trim', notes: false },
        'Finish all 12 turns and still know all five facts.',
        'finished=1 lost=0',
      ),
    ),
  ],
  912: [
    hands(
      'Every claim with its source',
      'First, sort out what this person may see at all. Then look for each part of the answer. If something is missing, say so.',
      python(
        `user = "ann"  # try "ben"
store = [
    {"id": "f1", "for": "all", "kind": "fare", "text": "120 dollars"},
    {"id": "r1", "for": "ann", "kind": "rule",
     "text": "free to cancel for 24 hours"},
    {"id": "n1", "for": "cy", "kind": "note", "text": "private"},
]

# What may this person see at all?
mine = [d for d in store if d["for"] in ("all", user)]
found = {d["kind"]: d for d in mine}

for kind in ("fare", "rule"):
    if kind in found:
        d = found[kind]
        print(kind + ":", d["text"], "[" + d["id"] + "]")
    else:
        # A gap that you admit is better than an invented rule.
        print(kind + ": I don't have that, please check first")`,
        'Ask as somebody else: `user = "ben"`.',
        'user = "ann" ~> user = "ben"',
        "rule: I don't have that",
      ),
    ),
    hands(
      'A complete answer',
      'Price and rule, nothing old, nothing private, and enough room to explain it.',
      lab('Pack both facts so that exactly 5 tokens stay unused.'),
    ),
  ],
} as Record<number, [Page, Page]>
