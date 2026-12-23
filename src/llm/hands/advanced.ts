import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  369: [
    hands(
      'Each blue cell is one comparison',
      'Each word is compared with itself and every word before it. Twice as many words means about four times as many pairs.',
      python(
        `words = 8  # try 16

rows = [["blue" if j <= i else "." for j in range(words)]
        for i in range(words)]
pairs = sum(row.count("blue") for row in rows)

grid(rows, "Each blue cell is one comparison")
print("pairs:", pairs)
# The same thing for a whole book
print("for 100,000 words:", 100_000 * 100_001 // 2)`,
        'Double the text: set `words` to `16`.',
        'words = 8 ~> words = 16',
        'pairs: 136',
      ),
    ),
    hands(
      'How far does the budget go?',
      'You can afford 21 comparisons. The first words are cheap, and each further one costs more than the last.',
      lab('Find the longest text with no more than 21 pairs.'),
    ),
  ],
  370: [
    hands(
      'A small table, cleared often',
      'The whole table of scores doesn’t have to be in memory at once. Work on a tile, keep the result, clear the table.',
      python(
        `from math import exp
keys = [0.5, 1, 2, 0, 1.5, 3, 0.2, 1]
tile = 8  # keys at a time, try 2
queries = 8

total, trips = 0, 0
for start in range(0, len(keys), tile):
    part = keys[start:start + tile]
    total += sum(exp(k) for k in part)  # only the sum is kept
    trips += 1

print("result:", round(total, 3))  # the same for every tile size
print("trips:", trips)
print("in memory:", queries * tile)`,
        'Use smaller tiles: set `tile` to `2`.',
        'tile = 8 ~> tile = 2',
        'in memory: 16',
      ),
    ),
    hands(
      'Twelve places on the counter',
      'Six questions are compared with every key. Wide tiles need more room, narrow ones need more trips.',
      lab('Stay within 12 scores at a time, with as few trips as possible.'),
    ),
  ],
  371: [
    hands(
      'A new favorite walks in',
      'The shares are worked out before everyone has been seen. When a higher score turns up, all the earlier ones shrink by the same factor.',
      python(
        `from math import exp
seen = [2, 1]
new = 4  # try 9

top = max(seen)
total = sum(exp(s - top) for s in seen)
print("so far:", round(total, 3))

if new > top:
    # One factor corrects everything that came before.
    factor = exp(top - new)
    print("old ones shrink to", round(factor, 4))
    total = total * factor + 1
print("now:", round(total, 4))`,
        'Send in an even higher score: `9` instead of 4.',
        'new = 4 ~> new = 9',
        'old ones shrink to 0.0009',
      ),
    ),
    hands(
      'How much smaller do they get?',
      'One score of 2 is already in. The next one decides how much the old sum has to shrink.',
      lab('Choose the new score that shrinks the old sum to about 0.135.'),
    ),
  ],
  372: [
    hands(
      'Neighbors and one fixed point',
      'Each word reads its neighbors, and everyone can read the first word. That way, news travels through it to everybody.',
      python(
        `words = "ABCDEFGH"
near = 2  # the word itself and one before it
anchor = True  # try False

rows, links = [], 0
for i in range(len(words)):
    row = []
    for j in range(len(words)):
        # Close by, or the first word that everyone knows
        reads = 0 <= i - j < near or (anchor and j == 0)
        row.append("green" if reads else ".")
        links += reads
    rows.append(row)

grid(rows, "One row for each word")
print("links:", links)`,
        'Take the fixed point away: set `anchor` to `False`.',
        'anchor = True ~> anchor = False',
        'links: 15',
      ),
    ),
    hands(
      'Three patterns for one row',
      'Look at the row of F. Read everything, read only the neighbors, or read the neighbors and the first word.',
      lab('Let F read A, E and F, and nothing else.'),
    ),
  ],
  373: [
    hands(
      'Who should answer this?',
      'The layer has eight experts, and a small router picks two for each word. The other six stay asleep and cost nothing.',
      python(
        `experts = ["grammar", "math", "names", "code",
           "food", "music", "law", "sports"]
scores = [3, 0, 1, 2, 0, 1, 0, 1]  # from the router
awake = 2  # try 4

order = sorted(range(8), key=lambda i: -scores[i])
chosen = order[:awake]
for i in chosen:
    print(experts[i], "with a score of", scores[i])

# All of them need space, only a few do any work.
print("in memory: 100 %")
print("at work:", 100 * awake // len(experts), "%")`,
        'Wake up `4` of them.',
        'awake = 2 ~> awake = 4',
        'at work: 50 %',
      ),
    ),
    hands(
      'Divide the work between two',
      'The router’s scores become shares. How they turn out depends on how many experts are allowed to join.',
      lab('Let exactly two experts work, with 56% and 44%.'),
    ),
  ],
  374: [
    hands(
      'Everybody goes to the same doctor',
      'Expert 1 has room for four words, and seven want to go there. The rest would be turned away, so some have to go next door.',
      python(
        `wanted = {"expert 1": 7, "expert 2": 1}
room = 4
move = 0  # try 3

wanted["expert 1"] -= move
wanted["expert 2"] += move
chart(wanted, "Words sent to each expert")

# Whoever doesn't fit isn't seen by any expert.
away = sum(max(0, n - room) for n in wanted.values())
print("turned away:", away)`,
        'Send `3` of them to the second expert.',
        'move = 0 ~> move = 3',
        'turned away: 0',
      ),
    ),
    hands(
      'Balance the two lines',
      'Moving words helps the first expert and fills up the second. Moving too many only turns the problem around.',
      lab('Move as few as you can, so that nobody is turned away.'),
    ),
  ],
  375: [
    hands(
      'The intern writes, the boss checks',
      'A small model writes four words quickly. The big one checks them all in one go and keeps everything up to the first mistake.',
      python(
        `draft = ["The", "cat", "sat", "under"]  # try "beside" at the end
boss = ["The", "cat", "sat", "beside"]

kept = 0
for said, wanted in zip(draft, boss):
    if said != wanted:
        print("not", said, "but", wanted)
        break  # the rest was built on a mistake
    kept += 1

print("kept:", kept)
# The boss adds one word of its own with every check.
print("words from one check:", kept + 1)`,
        'Give the intern a better third word: `"beside"` at the end.',
        '["The", "cat", "sat", "under"] ~> ["The", "cat", "sat", "beside"]',
        'kept: 4',
      ),
    ),
    hands(
      'Mark what can stay',
      'The draft is on top, the check below it. Everything before the first difference is safe.',
      lab('Mark exactly the part of the draft that can be kept.'),
    ),
  ],
  376: [
    hands(
      'The right tool for the complaint',
      'Two people complain about the same slow system and mean different things. Measure first. Then the tool almost picks itself.',
      python(
        `first_word = 900  # milliseconds
each_word = 30  # try 200
memory_used = 60  # percent

# How bad is each one, compared with what's fine?
trouble = {
    "first word": first_word / 1000,
    "each word": each_word / 50,
    "memory": memory_used / 90,
}
tools = {"first word": "keep notes of shared prompts",
         "each word": "let a small model write drafts",
         "memory": "share the notes, use fewer bits"}

worst = max(trouble, key=trouble.get)
print("slowest part:", worst)
print("try this:", tools[worst])`,
        'The stream is slow now: set `each_word` to `200`.',
        'each_word = 30 ~> each_word = 200',
        'slowest part: each word',
      ),
    ),
    hands(
      'Same answer or almost the same?',
      'Some tricks give exactly the same text, only faster. Others change the numbers a little. This one compares the two outputs.',
      js(
        `const trick = 'notes' // try 'fewer bits'
const weights = [0.82, -0.41, 0.17]
const word = [1, 2, 3]

const run = (w) => w.reduce((sum, x, i) => sum + x * word[i], 0)
const rounded = weights.map((w) => Math.round(w * 4) / 4)

// Notes only save work. Rounding changes what's computed.
const plain = run(weights)
const fast = trick === 'notes' ? run(weights) : run(rounded)
console.log('before:', plain.toFixed(2))
console.log('after: ', fast.toFixed(2))
console.log(plain === fast ? 'exactly the same' : 'a little different')`,
        "Round the weights: set `trick` to `'fewer bits'`.",
        "const trick = 'notes' ~> const trick = 'fewer bits'",
        'a little different',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
