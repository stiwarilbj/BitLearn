import { hands, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  193: [
    hands(
      'A tally for every letter',
      'Go through the word once. For each letter, add one to its number in the dictionary. In the end, the whole word fits into a small table.',
      python(
        `word = "banana"  # try "mississippi"

counts = {}
for letter in word:
    # get() says 0 if the letter is new.
    counts[letter] = counts.get(letter, 0) + 1

print(counts)
chart(counts, "How often each letter appears")`,
        'Count the letters of `"mississippi"`.',
        'word = "banana" ~> word = "mississippi"',
        "'s': 4",
      ),
    ),
    hands(
      'Paint the winner',
      'First the program counts, then it goes through the word a second time and marks each place where the winner stands.',
      python(
        `word = "banner"  # try "abracadabra"

counts = {}
for letter in word:
    counts[letter] = counts.get(letter, 0) + 1
winner = max(counts, key=counts.get)

# The second walk only looks things up.
places = ["green" if letter == winner else "." for letter in word]
grid([list(word), places], "Where the winner stands")
print("winner:", winner + ",", counts[winner], "times")`,
        'Look for the winner in `"abracadabra"`.',
        '"banner" ~> "abracadabra"',
        'winner: a, 5 times',
      ),
    ),
  ],
  194: [
    hands(
      'No letter stands alone',
      'The first walk counts every letter. The second walk goes through the word again, in order, and stops at the first letter with a count of 1.',
      js(
        `const word = 'stress' // change me

const count = {}
for (const letter of word) {
  count[letter] = (count[letter] ?? 0) + 1
}
console.log(count)

let answer = 'none'
for (const letter of word) {
  if (count[letter] === 1) {
    answer = letter
    break
  }
}
console.log('first unique letter:', answer)`,
        'Every letter has to appear at least twice, as in `noon`.',
        "'stress' // change me ~> 'noon'",
        'first unique letter: none',
      ),
    ),
    hands(
      'The first loner',
      'The first walk counts, the second one asks: who has a 1? The first letter that says yes is your answer.',
      python(
        `word = "aabcbd"  # try "aabcbc"

counts = {}
for letter in word:
    counts[letter] = counts.get(letter, 0) + 1

for place, letter in enumerate(word):
    print(place, letter, "appears", counts[letter], "times")
    if counts[letter] == 1:
        print("first loner:", letter)
        break
else:
    print("nobody is alone")`,
        'Hide the `c`: change the word to `"aabcbc"`.',
        '"aabcbd" ~> "aabcbc"',
        'nobody is alone',
      ),
    ),
  ],
  195: [
    hands(
      'Write down every reading',
      'Start with 0, then add one number after another and write down each total. The list ends up one longer than the input.',
      python(
        `numbers = [1, 2, 3, 4]  # try 30 in third place

totals = [0]  # before the first number, nothing is counted
for n in numbers:
    totals.append(totals[-1] + n)
    print("add", n, "->", totals)

print(len(numbers), "numbers and", len(totals), "totals")`,
        'Change the third number from `3` to `30`. Which totals notice?',
        '[1, 2, 3, 4] ~> [1, 2, 30, 4]',
        '[0, 1, 3, 33, 37]',
      ),
    ),
    hands(
      'Read the odometer',
      'Entry number 4 holds the sum of the first four values. That’s why the zero in front is so handy: the positions line up.',
      js(
        `const steps = [3, 1, 4, 2, 5, 5]
const howMany = 4 // try 6

const totals = [0]
for (const s of steps) totals.push(totals.at(-1) + s)

grid([['-', ...steps], totals], 'Numbers above, totals below')
// No loop needed. The answer is already in the table.
console.log('first', howMany, 'numbers:', totals[howMany])`,
        'Read the sum of the first `6` numbers.',
        'const howMany = 4 ~> const howMany = 6',
        'first 6 numbers: 20',
      ),
    ),
  ],
  196: [
    hands(
      'Two readings, one subtraction',
      'How far was it from stop 1 to stop 4? Take the reading at the end, subtract the one at the start, and you have it.',
      python(
        `totals = [0, 2, 5, 9, 14, 20]
start, end = 1, 4  # the end isn't included, try start = 0

# What came before the start is in both, so it cancels out.
answer = totals[end] - totals[start]
print(totals[end], "-", totals[start])
print("from", start, "to", str(end) + ":", answer)`,
        'Ask for a different stretch: set `start` to `0`.',
        'start, end = 1, 4 ~> start, end = 0, 4',
        'from 0 to 4: 14',
      ),
    ),
    hands(
      'Every stretch at once',
      'With the totals ready, each stretch costs one subtraction. So you can fill a whole table of them without adding anything twice.',
      python(
        `numbers = [3, 1, 4, 2]  # try -4
totals = [0]
for n in numbers:
    totals.append(totals[-1] + n)

table = []
for start in range(4):
    # The row is the start, the column is the end.
    table.append(["."] * start + [totals[end + 1] - totals[start]
                                  for end in range(start, 4)])
grid(table, "Sum from row to column")
print("the last two:", totals[4] - totals[2])`,
        'Put a negative number in the middle: change the `4` to `-4`.',
        '[3, 1, 4, 2] ~> [3, 1, -4, 2]',
        'the last two: -2',
      ),
    ),
  ],
  197: [
    hands(
      'Ask your notebook',
      'You’re at a total of S and want a stretch that sums to k. So you need an earlier total of S − k. The notebook knows how often it occurred.',
      python(
        `numbers = [1, 2, 3, 3, -3]
k = 3  # try 6

total, stretches = 0, 0
seen = {0: 1}  # the empty start counts, too
for n in numbers:
    total += n
    hits = seen.get(total - k, 0)
    stretches += hits
    print("total", total, "needs", total - k, "->", hits)
    seen[total] = seen.get(total, 0) + 1
print("stretches:", stretches)`,
        'Look for stretches with the sum `6`.',
        'k = 3 ~> k = 6',
        'stretches: 3',
      ),
    ),
    hands(
      'Point at the partners',
      'At the end, the total is 4. Any earlier place with the right total starts a stretch that works. There can be more than one.',
      js(
        `const totals = [0, 1, 3, 1, 4]
const target = 3 // try 4

const now = totals.at(-1)
const partner = now - target
const marks = totals.map((t, i) =>
  i < totals.length - 1 && t === partner ? 'green' : '.',
)
grid([totals, marks], \`Earlier totals of \${partner}\`)
const starts = marks.flatMap((m, i) => (m === 'green' ? [i] : []))
console.log('starts:', starts.join(' and '))`,
        'Look for a sum of `4` and see who qualifies now.',
        'const target = 3 ~> const target = 4',
        'starts: 0',
      ),
    ),
  ],
  198: [
    hands(
      'Give every word a label',
      'Sort the letters of a word, and you get its label. Anagrams have the same label, so they land in the same box.',
      python(
        `words = ["listen", "stop", "tea", "eat", "pots"]  # add "silent"

boxes = {}
for word in words:
    label = "".join(sorted(word))
    # setdefault makes an empty box if there's none yet.
    boxes.setdefault(label, []).append(word)

for label, inside in boxes.items():
    print(label, "->", ", ".join(inside))`,
        'Add the word `"silent"` and see which box it joins.',
        '"pots"] ~> "pots", "silent"]',
        'listen, silent',
      ),
    ),
    hands(
      'One question to a table',
      'A database can group by any label. Here each word already has its label, and one query collects the families.',
      sql(
        `SELECT GROUP_CONCAT(word, ', ') AS words
FROM labels
GROUP BY letters -- same letters, same group
HAVING COUNT(*) >= 1 -- try 2
ORDER BY letters DESC;`,
        'Show only real families: change `>= 1` to `>= 2`.',
        'COUNT(*) >= 1 ~> COUNT(*) >= 2',
        '/words\\nloop, pool, polo\\nnight, thing$/',
        'labels(word, letters): loop, loop; pool, loop; polo, loop; spool, loops; night, ghint; thing, ghint',
      ),
    ),
  ],
  199: [
    hands(
      'Left times right',
      'For each place, multiply everything on its left and everything on its right. The number itself is never used, so nothing has to be divided.',
      python(
        `numbers = [2, 3, 4, 5]  # try 0 in second place
n = len(numbers)

left = [1] * n  # the product of everything before
for i in range(1, n):
    left[i] = left[i - 1] * numbers[i - 1]

right = [1] * n  # the product of everything after
for i in range(n - 2, -1, -1):
    right[i] = right[i + 1] * numbers[i + 1]

print("left: ", left)
print("right:", right)
print("both: ", [a * b for a, b in zip(left, right)])`,
        'Put in a zero: change the `3` to `0`.',
        '[2, 3, 4, 5] ~> [2, 0, 4, 5]',
        '[0, 40, 0, 0]',
      ),
    ),
    hands(
      'Why not just divide?',
      'The obvious way is to multiply everything and divide by each number. It works until a zero shows up.',
      python(
        `numbers = [2, 5, 0]  # try 4

product = 1
for n in numbers:
    product *= n
print("everything:", product)

for n in numbers:
    if n == 0:
        # You can't undo a multiplication by zero.
        print("without 0: impossible to say")
    else:
        print("without", str(n) + ":", product // n)`,
        'Remove the zero: change it to `4`.',
        '[2, 5, 0] ~> [2, 5, 4]',
        'without 4: 10',
      ),
    ),
  ],
  200: [
    hands(
      'Only the first page starts a chain',
      'Pages lie on the floor. If the page before yours exists, you’re not the start, so you don’t count. That one check saves almost all of the work.',
      python(
        `pages = {1, 2, 3, 5, 6, 9}  # add 4

longest = 0
for page in sorted(pages):
    if page - 1 in pages:
        continue  # somebody else starts this chain
    length = 1
    while page + length in pages:
        length += 1
    print("chain from", page, "has", length)
    longest = max(longest, length)
print("longest:", longest)`,
        'Add the missing page `4` and see two chains become one.',
        '{1, 2, 3, 5, 6, 9} ~> {1, 2, 3, 4, 5, 6, 9}',
        'longest: 6',
      ),
    ),
    hands(
      'Count the steps with and without',
      'Without the check, each page walks to the end of its chain. With it, only the first one does. Compare the number of steps.',
      python(
        `check_start = False  # try True
pages = set(range(1, 201))  # one long chain

steps = 0
for page in pages:
    if check_start and page - 1 in pages:
        continue
    steps += 1
    while page + 1 in pages:
        page += 1  # walk along the chain
        steps += 1
print(len(pages), "pages")
print("steps:", steps)`,
        'Turn the check on: set `check_start` to `True`.',
        'check_start = False ~> check_start = True',
        'steps: 200',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
