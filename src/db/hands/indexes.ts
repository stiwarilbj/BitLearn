import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  985: [
    hands(
      'Follow the signs',
      'The root is a row of signposts. One look at it tells you which leaf to open. All the others stay closed.',
      python(
        `key = 5  # try 11
signs = [4, 7, 10]  # below 4, from 4, from 7, from 10
leaves = [[1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11, 12]]

# How many signs do you pass?
way = sum(key >= sign for sign in signs)
print("open leaf", way, leaves[way])
print("found" if key in leaves[way] else "not there")

grid([["green" if n == way else "gray" for n in range(4)]],
     "Only one leaf gets opened")

# With 200 signs on each page, it stays just as quick:
for levels in (1, 2, 3):
    print(levels, "level(s) of signs reach", 200 ** levels * 200, "keys")`,
        'Look for key `11`.',
        'key = 5 ~> key = 11',
        'open leaf 3',
      ),
    ),
    hands(
      'Root, leaf, row',
      'If nothing is in memory yet, each of the three steps costs one read.',
      lab('Find key 5 with two keys per leaf, nothing cached and nothing covered.'),
    ),
  ],
  986: [
    hands(
      'Narrow entries, flat tree',
      'If each entry is wide, only a few fit on a page. Then the tree needs more levels, and every search has to go through all of them.',
      python(
        `width = 400  # bytes for each entry, try 40
page = 8000  # bytes
keys = 5_000_000

per_page = page // width
levels, reached = 0, 1
while reached < keys:
    reached *= per_page  # every level multiplies
    levels += 1
    print("level", levels, "reaches", min(reached, keys), "keys")

print("entries on each page:", per_page)
print("reads for each search:", levels)`,
        'Make the entries narrow: `width = 40`.',
        'width = 400 ~> width = 40',
        'reads for each search: 3',
      ),
    ),
    hands(
      'Read everything',
      'Twelve keys with three per leaf make four leaves. The root comes on top of that.',
      lab('Read all twelve keys with three per leaf, a covered query and no cached root.'),
    ),
  ],
  987: [
    hands(
      'Next door instead of from the top',
      'The leaves are linked, and all the keys are in order. For a range, you search once and then simply walk on to the next leaf.',
      python(
        `first, last = 3, 6  # try 2, 11
leaves = [[1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11, 12]]

n = 0
while leaves[n][-1] < first:
    n += 1  # in reality, the root leads you right there

found, read = [], 0
while n < len(leaves) and leaves[n][0] <= last:
    found += [k for k in leaves[n] if first <= k <= last]
    read += 1
    n += 1  # just go next door

print("found:", found)
print("leaves read:", read)
# Starting from the top for every single key:
print("one by one, it would be", 2 * len(found), "reads")`,
        'Take a larger range: `2, 11`.',
        'first, last = 3, 6 ~> first, last = 2, 11',
        'leaves read: 4',
      ),
    ),
    hands(
      'Four keys from two leaves',
      'Keys 3 to 6 are next to each other, but the edge of a leaf runs right through them.',
      lab('Read keys 3 to 6 with four per leaf, covered and with a cached root.'),
    ),
  ],
  988: [
    hands(
      'It’s all in the index',
      'The database looks up the buyer in the index and then goes to the table for the total. If the total is in the index as well, it can skip that trip.',
      sql(
        `CREATE TABLE orders (
  id INTEGER PRIMARY KEY, buyer INTEGER,
  total INTEGER, note TEXT
);
CREATE INDEX by_buyer ON orders (buyer); -- try (buyer, total)

-- Don't run it, just tell me how you would do it.
EXPLAIN QUERY PLAN
SELECT total FROM orders WHERE buyer = 7;`,
        'Add the total to the index: `(buyer, total)`.',
        'ON orders (buyer); ~> ON orders (buyer, total);',
        'COVERING INDEX',
      ),
    ),
    hands(
      'Not a single trip to the table',
      'Six keys would mean six extra reads, unless everything you need is already in the leaf.',
      lab('Read keys 5 to 10 with three per leaf, no cached root and no trips to the table.'),
    ),
  ],
  989: [
    hands(
      'Like a phone book',
      'A phone book is sorted by last name, then by first name. Looking for a last name is quick. Looking for a first name means reading the whole book.',
      sql(
        `CREATE TABLE orders (
  id INTEGER PRIMARY KEY, buyer INTEGER,
  day INTEGER, note TEXT
);
-- Sorted by buyer, and by day for each buyer
CREATE INDEX history ON orders (buyer, day);

-- SCAN reads everything, SEARCH goes right there.
EXPLAIN QUERY PLAN
SELECT * FROM orders WHERE day = 3; -- try buyer = 7`,
        'Look for the first column: `buyer = 7`.',
        'WHERE day = 3 ~> WHERE buyer = 7',
        'SEARCH',
      ),
    ),
    hands(
      'Everything on one page',
      'If the entries you need are next to each other, a single leaf can be enough.',
      lab('Read keys 3 to 6 from one leaf, covered and with a cached root.'),
    ),
  ],
  990: [
    hands(
      'When a leaf is full',
      'There’s no room for one more key in a full leaf. So half of its keys move to a new one. A bit of free space from the start prevents that.',
      python(
        `fill = 4  # keys in each leaf at the start, try 3
room = 4  # more than that don't fit

old = list(range(10, 130, 10))
leaves = [old[i:i + fill] for i in range(0, len(old), fill)]

splits = 0
for new in (35, 75, 115):
    n = max(i for i in range(len(leaves)) if leaves[i][0] <= new)
    leaf = sorted(leaves[n] + [new])
    if len(leaf) > room:
        half = len(leaf) // 2
        leaves.insert(n + 1, leaf[half:])  # half of it moves out
        leaf = leaf[:half]
        splits += 1
    leaves[n] = leaf

for leaf in leaves:
    print(leaf)
print("splits:", splits)`,
        'Leave some space: `fill = 3`.',
        'fill = 4 ~> fill = 3',
        'splits: 0',
      ),
    ),
    hands(
      'Tightly packed',
      'Full leaves are bad for inserting, but good for reading. Twelve keys fit into three of them.',
      lab('Read all twelve keys in three reads, with four per leaf, covered and with a cached root.'),
    ),
  ],
  991: [
    hands(
      'An index for only a few',
      'Reminders only concern open orders. So the index only contains those, and it stays small. It’s no use for any other question.',
      sql(
        `CREATE TABLE orders (
  id INTEGER PRIMARY KEY, day INTEGER,
  status TEXT, note TEXT
);
-- Paid orders aren't in there at all.
CREATE INDEX to_do ON orders (day) WHERE status = 'open';

EXPLAIN QUERY PLAN
SELECT day FROM orders
WHERE status = 'paid' -- try 'open'
ORDER BY day;`,
        "Ask about the open ones: `status = 'open'`.",
        "WHERE status = 'paid' ~> WHERE status = 'open'",
        'to_do',
      ),
    ),
    hands(
      'The trips add up',
      'The index finds six keys quickly. But then it has to go to the table for each of them.',
      lab('Read keys 5 to 10 with six per leaf and a cached root, but without covering the query.'),
    ),
  ],
  992: [
    hands(
      'A hundred thousand prices',
      'Without order, you have to look at one price after the other. With order, you open the middle and throw away half of it each time.',
      js(
        `const index = false // try true
const prices = Array.from({ length: 100_000 }, (_, i) => i * 3)
const wanted = 270_003

let steps = 0
let place = -1
if (index) {
  let low = 0, high = prices.length - 1
  while (low <= high && place < 0) {
    steps++
    const middle = (low + high) >> 1
    if (prices[middle] === wanted) place = middle
    else if (prices[middle] < wanted) low = middle + 1
    else high = middle - 1 // the upper half is out
  }
} else {
  place = prices.findIndex((price) => ++steps && price === wanted)
}

console.log('found at place', place)
console.log('steps:', steps)`,
        'Keep the prices in order: set `index` to `true`.',
        'const index = false ~> const index = true',
        '/steps: 1\\d$/',
      ),
    ),
    hands(
      'Two reads are allowed',
      'The root is already in memory. Now it depends on the leaves and on what’s in them.',
      lab('Read keys 5 to 10 in two reads, with four per leaf at most and a cached root.'),
    ),
  ],
} as Record<number, [Page, Page]>
