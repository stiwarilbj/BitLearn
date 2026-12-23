import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  161: [
    hands(
      'Two people, one counter',
      'Reading, changing and writing are three separate moments. Both functions read a 0 before either of them writes. The code runs for real, and the pause stands for a slow network.',
      js(
        `const wait = (ms) => new Promise((r) => setTimeout(r, ms))
let likes = 0

async function addLike(name) {
  const seen = likes // read
  await wait(50) // somebody else can get in here
  likes = seen + 1 // write, try likes = likes + 1
  console.log(name, 'saw', seen, 'and wrote', likes)
}

await Promise.all([addLike('Ann'), addLike('Bo')])
console.log('likes:', likes)`,
        'Don’t write back what you saw earlier. Add to the value that’s there now: `likes = likes + 1`.',
        'likes = seen + 1 // write, try likes = likes + 1 ~> likes = likes + 1',
        'likes: 2',
      ),
    ),
    hands(
      'Try again with the new value',
      'Ann’s save is refused because Bo was faster. So she reads the new value, does her change again and saves that.',
      python(
        `likes, version = 10, 1

start, start_version = likes, version  # Ann reads
likes, version = likes + 1, version + 1  # Bo is faster

if version != start_version:  # try: if False
    print("refused, someone was faster. Read again.")
    start = likes
# Now Ann saves what she has read, plus one.
likes = start + 1
print("likes:", likes)`,
        'Ignore the check: change `if version != start_version` to `if False`.',
        'if version != start_version: ~> if False:',
        'likes: 11',
      ),
    ),
  ],
  162: [
    hands(
      '“I started from version 6”',
      'Every edit says which version it started from. The store accepts it only if that’s still the current one.',
      python(
        `version = 6
edits = [("Ann", 6), ("Bo", 6)]  # who, and what they started from

for name, started_from in edits:
    if started_from == version:
        version += 1  # every save makes a new version
        print(name, "saved, version is now", version)
    else:
        print(name, "refused, started from", started_from)
print("version now:", version)`,
        'Bo reads again before saving: change Bo’s version to `7`.',
        '("Bo", 6) ~> ("Bo", 7)',
        'version now: 8',
      ),
    ),
    hands(
      'The check in SQL',
      'In a database, the check is one more condition in the update. If nothing was updated, you know that somebody was faster.',
      sql(
        `UPDATE pages
SET text = 'my new text', version = version + 1
WHERE id = 'home'
  AND version = 8; -- the version I have read, try 9

SELECT * FROM pages; -- did it work?`,
        'Use the right version: change `8` to `9`.',
        'AND version = 8 ~> AND version = 9',
        '10',
        'pages(id, text, version): home, old text, 9',
      ),
    ),
  ],
  163: [
    hands(
      'Keep both drafts',
      'Two edits started from the same page, and neither knows the other. The store keeps both and lets people decide.',
      python(
        `drafts = {"Ann": [1, 0], "Bo": [0, 1]}  # try [1, 1] for Bo

def covers(a, b):
    return a != b and all(x >= y for x, y in zip(a, b))

# Drop every draft that somebody else has already seen.
kept = [name for name, clock in drafts.items()
        if not any(covers(other, clock) for other in drafts.values())]
print("kept:", kept)`,
        'Let Bo see Ann’s edit first: change Bo’s clock to `[1, 1]`.',
        '"Bo": [0, 1] ~> "Bo": [1, 1]',
        "kept: ['Bo']",
      ),
    ),
    hands(
      'What a merge has already seen',
      'You merged two drafts, and your clock says [4, 3]. Everything up to that point is included. The store can throw it away.',
      js(
        `const merged = [4, 3] // try [4, 1]
const others = [[4, 0], [2, 3], [5, 1], [4, 3]]

for (const clock of others) {
  // Covered means: no number is larger than ours.
  const covered = clock.every((n, i) => n <= merged[i])
  const text = JSON.stringify(clock)
  console.log(text, covered ? 'can go' : 'is still separate')
}`,
        'Merge less: set `merged` to `[4, 1]`.',
        'const merged = [4, 3] ~> const merged = [4, 1]',
        '[2,3] is still separate',
      ),
    ),
  ],
  164: [
    hands(
      'A slow clock eats an edit',
      'Ben edits after Ann, but Ben’s clock runs behind. The later stamp wins, and it’s Ann’s.',
      python(
        `ben_clock_error = -5  # minutes, try 0

edits = [(600, "Ann's text"),  # minute of the day, text
         (602 + ben_clock_error, "Ben's text")]
for stamp, text in edits:
    print(stamp, text)

# The largest stamp wins, and the other text is simply gone.
print("kept:", max(edits)[1])`,
        'Set Ben’s clock right: set `ben_clock_error` to `0`.',
        'ben_clock_error = -5 ~> ben_clock_error = 0',
        "kept: Ben's text",
      ),
    ),
    hands(
      'A small push for B',
      'A has the stamp 15, and B’s clock reads 11. If they tie, A wins. Correct B’s clock just enough.',
      lab('Find the smallest correction that lets B win.'),
    ),
  ],
  165: [
    hands(
      'Merge two sets',
      'Put both sets together and drop the doubles. It doesn’t matter who starts or how often you do it. The result stays the same.',
      python(
        `a = {"red", "blue", "green"}
b = {"blue", "yellow"}  # add "pink"

# The sign | puts two sets together.
merged = a | b
print(sorted(merged))
print("colors:", len(merged))

print("other way around, same result:", b | a == merged)
print("merged twice, same result:", merged | b == merged)`,
        'Give B one more color: add `"pink"`.',
        'b = {"blue", "yellow"} ~> b = {"blue", "yellow", "pink"}',
        'colors: 5',
      ),
    ),
    hands(
      'Delete it, and it comes back',
      'A set that only grows can’t forget. You remove the milk on your phone, and the next merge brings it back from the laptop.',
      js(
        `const phone = new Set(['bread', 'milk'])
const laptop = new Set(['bread', 'milk'])

phone.delete('milk') // try laptop.delete('milk') as well
console.log('phone:', [...phone].join(', '))

// The merge only sees that one of the lists has it.
const merged = new Set([...phone, ...laptop])
console.log('after the merge:', [...merged].join(', '))`,
        'Remove it on both: also delete it from `laptop`.',
        "phone.delete('milk') ~> phone.delete('milk'); laptop.delete('milk')",
        '/merge: bread$/',
      ),
    ),
  ],
  166: [
    hands(
      'Each door counts for itself',
      'Every replica keeps one number per door. Merging takes the larger one in each place. Adding would count people twice.',
      python(
        `a = [4, 1]  # what replica A knows: [door A, door B]
b = [2, 3]  # what replica B knows

# Per door, the larger number is the newer one.
merged = [max(x, y) for x, y in zip(a, b)]  # try x + y
print("merged:", merged)
print("total:", sum(merged))`,
        'Try the wrong way: change `max(x, y)` to `x + y`.',
        '[max(x, y) for ~> [x + y for',
        'total: 10',
      ),
    ),
    hands(
      'Merge, then add up',
      'One replica knows [6, 2], the other knows [3, 5]. Merge them and set the number that visitors would see.',
      lab('Set the total after the merge.'),
    ),
  ],
  167: [
    hands(
      'Cross out only what you’ve seen',
      'Every “milk” on the list carries its own tag. Removing it crosses out the tags you can see. A new one, added at the same moment, stays.',
      python(
        `tags = {"p", "q"}  # two people added milk
seen = {"p"}  # what the remover knew about, add "q"

removed = tags & seen  # only these get crossed out
left = tags - removed
print("removed:", sorted(removed))
print("left:", sorted(left))
print("milk is on the list:", len(left) > 0)`,
        'Let the remover see both: set `seen` to `{"p", "q"}`.',
        'seen = {"p"} ~> seen = {"p", "q"}',
        'on the list: False',
      ),
    ),
    hands(
      'Merge adds and removals',
      'Both devices send two lists: tags that were added and tags that were removed. After the merge, an item is there if one of its tags survives.',
      js(
        `const a = { added: ['p', 'q'], removed: ['p'] }
const b = { added: ['r', 's'], removed: ['r', 's'] } // add 'q'

const added = new Set([...a.added, ...b.added])
const removed = new Set([...a.removed, ...b.removed])

// A removed tag never comes back. New adds get new tags.
const live = [...added].filter((tag) => !removed.has(tag))
console.log('live tags:', live.join(', ') || 'none')
console.log('tea is', live.length ? 'on the list' : 'gone')`,
        "Remove another tag on B: use `['r', 's', 'q']`.",
        "removed: ['r', 's'] ~> removed: ['r', 's', 'q']",
        'tea is gone',
      ),
    ),
  ],
  168: [
    hands(
      'Merged perfectly, sold too much',
      'Both shops count their sales and merge without any mistake. Still, there was only one item. A correct merge can’t enforce a rule.',
      python(
        `ask_first = False  # try True
stock = 1
sold = {"East": 0, "West": 0}

for shop in sold:
    already = sum(sold.values()) if ask_first else sold[shop]
    # Without asking, a shop sees only its own sales.
    if already < stock:
        sold[shop] += 1
        print(shop, "sells one")
    else:
        print(shop, "says: sold out")
print("merged:", sold, " stock:", stock - sum(sold.values()))`,
        'Ask before selling: set `ask_first` to `True`.',
        'ask_first = False ~> ask_first = True',
        'stock: 0',
      ),
    ),
    hands(
      'Give each region its share',
      'There are 12 tickets. West may sell 5, and Central may sell 3. What’s left can go to East, and then nobody has to call anyone.',
      lab('Give East as many tickets as possible.'),
    ),
  ],
} as Record<number, [Page, Page]>
