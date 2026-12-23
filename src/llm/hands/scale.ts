import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  337: [
    hands(
      'Mix your own reading list',
      'The model reads a fixed number of pages. You decide the shares. More code means less of everything else.',
      python(
        `pages = 1000
mix = {"web": 0.6, "books": 0.3, "code": 0.1}  # try 0.5 for code

total = sum(mix.values())
counts = {}
for source, share in mix.items():
    # Shares only matter compared with each other.
    counts[source] = round(pages * share / total)

chart(counts, "Pages from each source")
print(counts)
print("code:", round(pages * mix["code"]), "you wanted")
print("code:", counts["code"], "it gets, since shares must add up")`,
        'Give code a share of `0.5`.',
        '"code": 0.1 ~> "code": 0.5',
        'code: 357 it gets',
      ),
    ),
    hands(
      'More code, same number of pages',
      'The total stays the same. Whatever you add to one source has to come from the others.',
      lab('Raise the pages with code from 100 to 300.'),
    ),
  ],
  338: [
    hands(
      'One page, read nine times',
      'Ten documents, but nine of them are the same page. A model that picks at random reads that page almost every time.',
      python(
        `from random import choice, seed
seed(1)
unique = False  # try True
documents = ["the famous page"] * 9 + ["a rare story"]

if unique:
    documents = sorted(set(documents))  # keep one of each

picked = [choice(documents) for _ in range(1000)]
share = 100 * picked.count("the famous page") / 1000
print("documents:", len(documents))
print("the famous page: about", round(share / 10) * 10, "%")`,
        'Remove the copies: set `unique` to `True`.',
        'unique = False ~> unique = True',
        'the famous page: about 50 %',
      ),
    ),
    hands(
      'Give every text a fingerprint',
      'Comparing every text with every other takes forever. A short fingerprint is enough: equal texts get equal ones.',
      js(
        `const simple = false // try true
const texts = ['The cat.', 'A dog ran.', 'the cat.', 'The cat.']

const seen = new Map()
let copies = 0
texts.forEach((text, i) => {
  // A small number that depends on every letter
  let print = 7
  for (const c of simple ? text.toLowerCase() : text)
    print = (print * 31 + c.charCodeAt(0)) % 99991
  const twin = seen.get(print)
  console.log(i, print, twin === undefined ? 'new' : 'copy of ' + twin)
  if (twin === undefined) seen.set(print, i)
  else copies++
})
console.log('copies:', copies)`,
        'Ignore capital letters: set `simple` to `true`.',
        'const simple = false ~> const simple = true',
        'copies: 2',
      ),
    ),
  ],
  339: [
    hands(
      'Empty seats on every row',
      'All texts in a batch get the same length, so short ones are filled up with padding. Gray cells cost work and teach nothing.',
      python(
        `lengths = [8, 3, 2]  # tokens in each text, try 4 for the first

widest = max(lengths)
rows = []
for n in lengths:
    # Everyone is stretched to the longest one.
    rows.append(["green"] * n + ["gray"] * (widest - n))

grid(rows, "Green is text, gray is padding")
wasted = sum(row.count("gray") for row in rows)
print("wasted:", wasted, "of", len(rows) * widest)`,
        'Make the longest text shorter: change `8` to `4`.',
        'lengths = [8, 3, 2] ~> lengths = [4, 3, 2]',
        'wasted: 3 of 12',
      ),
    ),
    hands(
      'Neighbors that don’t talk',
      'Two short texts can share a row and save space. But then the second one could read the first, unless you build a wall between them.',
      lab('Pack them together, but keep B from reading A.'),
    ),
  ],
  340: [
    hands(
      'What’s in one step?',
      'Many chips work at the same time, and each one does a few rounds. All of it counts toward a single update.',
      python(
        `chips = 4
texts = 2  # that fit on a chip at once
length = 128
rounds = 1  # before they share their notes, try 4

total = 0
for chip in range(chips):
    mine = rounds * texts * length
    total += mine
    print("chip", chip + 1, "adds", mine)

# All chips average their gradients, then everyone updates.
print("tokens for one update:", total)`,
        'Let every chip do `4` rounds.',
        'rounds = 1 ~> rounds = 4',
        'tokens for one update: 4096',
      ),
    ),
    hands(
      'Wait a little longer',
      'You can’t get more chips. You can let each of them do several rounds before the update.',
      lab('Reach 4,096 tokens for each update.'),
    ),
  ],
  341: [
    hands(
      'It keeps rolling',
      'The step follows a memory of the last gradients, not just the newest one. One odd gradient doesn’t turn it around.',
      python(
        `memory = 0.8  # how much of the past to keep, try 0.1
gradients = [2, 2, 2, -1]  # the last one points the other way

speed = 0
history = []
for g in gradients:
    # Mostly the old direction, plus a bit of the new one
    speed = memory * speed + (1 - memory) * g
    history.append(round(speed, 2))

chart(history, "Direction after each gradient")
print("turned around:", speed < 0)`,
        'Forget faster: set `memory` to `0.1`.',
        'memory = 0.8 ~> memory = 0.1',
        'turned around: True',
      ),
    ),
    hands(
      'Old against new',
      'The memory says +2. The new gradient says −3. You decide how much weight the old one gets.',
      lab('Set the weight so that both cancel out exactly.'),
    ),
  ],
  342: [
    hands(
      'Multiply three numbers',
      'Weights, tokens, and a factor of six. That’s a good estimate of the work in a whole training run.',
      python(
        `weights = 7e9  # try 70e9
tokens = 1e12
chip = 5e14  # useful operations per second on one chip
chips = 256

work = 6 * weights * tokens  # the rule of thumb
seconds = work / (chip * chips)
print("operations:", work)
# A day has 86,400 seconds.
print("days:", round(seconds / 86400))`,
        'Make the model `10` times as large: `70` billion.',
        'weights = 7e9 ~> weights = 70e9',
        'days: 38',
      ),
    ),
    hands(
      'Spend the whole budget',
      'The number of tokens is fixed at 20 billion. What’s left to choose is the size of the model.',
      lab('Find the largest model that fits the budget.'),
    ),
  ],
  343: [
    hands(
      'When to stop reading',
      'The training loss keeps falling. The loss on unseen text falls, too, until the model starts to learn the pages by heart.',
      python(
        `unseen = [3.0, 2.2, 1.7, 1.5, 1.6, 1.8, 2.1, 2.4]
patience = 2  # bad rounds in a row before giving up, try 9

best, bad = 0, 0
for n, loss in enumerate(unseen):
    if loss < unseen[best]:
        best, bad = n, 0
    elif n > 0:
        bad += 1
    if bad == patience:
        break  # it's only getting worse

chart(unseen[:n + 1], "Loss on text it hasn't seen")
print("stopped at:", n, "best one:", best)`,
        'Be more patient: set `patience` to `9`.',
        'patience = 2 ~> patience = 9',
        'stopped at: 7',
      ),
    ),
    hands(
      'Pick a checkpoint',
      'You saved the model at seven points. The latest one has the lowest training loss. That doesn’t make it the best.',
      lab('Choose the checkpoint that does best on unseen text.'),
    ),
  ],
  344: [
    hands(
      'Save it, crash, go on',
      'A run is more than its weights. If you only save those, it goes on with the wrong page and the wrong speed.',
      python(
        `keep = ["weights"]  # try ["weights", "page", "speed"]
run = {"weights": 0, "page": 0, "speed": 0}

def train(state, steps):
    for _ in range(steps):
        state["page"] += 1
        state["speed"] = 0.5 * state["speed"] + state["page"]
        state["weights"] += state["speed"]
    return state

saved = train(dict(run), 3)
# Whatever wasn't saved starts from zero again.
back = {k: saved[k] if k in keep else 0 for k in run}
crashed = train(back, 3)["weights"]
smooth = train(dict(run), 6)["weights"]
print("with a crash:", crashed, " without:", smooth)
print("as if nothing happened" if crashed == smooth else "different")`,
        'Save everything: set `keep` to `["weights", "page", "speed"]`.',
        'keep = ["weights"] ~> keep = ["weights", "page", "speed"]',
        'as if nothing happened',
      ),
    ),
    hands(
      'How often should you save?',
      'Saving takes time, and so does repeating lost work. With a crash now and then, there’s a good distance between two saves.',
      js(
        `const every = 5 // minutes between two saves, try 400
const day = 24 * 60
const crashes = 8 // big runs on many chips do crash
const oneSave = 2 // minutes

const saving = Math.round((day / every) * oneSave)
// A crash throws away half an interval on average.
const lost = (crashes * every) / 2

chart({ saving, 'lost to crashes': lost }, 'Minutes lost in a day')
console.log('saving:', saving)
console.log('lost to crashes:', lost)`,
        'Save far less often: every `400` minutes.',
        'const every = 5 ~> const every = 400',
        'lost to crashes: 1600',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
