import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  249: [
    hands(
      'Yes or no for every item',
      'Each item is either in the bag or not. So every new item doubles the number of possible bags. The program lists them all.',
      python(
        `items = ["book", "hat", "tea"]  # add "map"

bags = []
def choose(i, bag):
    if i == len(items):
        bags.append(bag)  # decided about everything
        return
    choose(i + 1, bag)  # leave it at home
    choose(i + 1, bag + [items[i]])  # or take it along

choose(0, [])
for bag in bags[:8]:
    print(bag)
print("bags:", len(bags))`,
        'Take one item more: add `"map"` to the list.',
        '["book", "hat", "tea"] ~> ["book", "hat", "tea", "map"]',
        'bags: 16',
      ),
    ),
    hands(
      'How many bags from five items?',
      'Nothing at all is a bag, too. Double once for each item, starting from one.',
      lab('Set the number of different bags for five items.'),
    ),
  ],
  250: [
    hands(
      'One seat after another',
      'For the first seat, you can pick anyone. For the second, anyone who’s left. The number of rows grows faster than doubling.',
      python(
        `people = ["A", "B", "C"]  # add "D"
rows = []

def seat(row):
    if len(row) == len(people):
        rows.append(row)
        return
    for person in people:
        if person not in row:  # nobody can sit twice
            seat(row + person)

seat("")
print(*rows[:12])
print("rows:", len(rows))`,
        'Invite one more person: add `"D"`.',
        '["A", "B", "C"] ~> ["A", "B", "C", "D"]',
        'rows: 24',
      ),
    ),
    hands(
      'The next one in the dictionary',
      'All arrangements in alphabetical order, like words in a dictionary. To get from one to the next, change as little as possible, as far right as possible.',
      js(
        `const word = 'ACB' // try 'CBA'
const letters = [...word]

// Find the last place where a letter can still grow.
let i = letters.length - 2
while (i >= 0 && letters[i] >= letters[i + 1]) i--

let next = 'nothing'
if (i >= 0) {
  let j = letters.length - 1
  while (letters[j] <= letters[i]) j-- // the next larger letter
  ;[letters[i], letters[j]] = [letters[j], letters[i]]
  const rest = letters.splice(i + 1).reverse() // smallest again
  next = [...letters, ...rest].join('')
}
console.log('after', word, 'comes', next)`,
        "Go on from `'CBA'`, the last one.",
        "const word = 'ACB' ~> const word = 'CBA'",
        'after CBA comes nothing',
      ),
    ),
  ],
  251: [
    hands(
      'Leave the notebook as you found it',
      'All branches share one notebook. Add a letter, explore, then take it away again. Forget that, and the next branch starts with somebody else’s notes.',
      python(
        `found = []
path = []

def explore():
    if len(path) >= 2:
        found.append("".join(path))
        return
    for step in "LR":
        path.append(step)
        explore()
        path.pop()  # try without this line

explore()
print(found)`,
        'Forget to clean up: comment out `path.pop()`.',
        '        path.pop() ~>         # path.pop()',
        "['LL', 'LLR', 'LLRR'",
      ),
    ),
    hands(
      'Add, explore, take back',
      'Every visit has the same three steps. The program writes them down, with one more dot for each level. Look how each “add” has its “take back”.',
      python(
        `levels = 2  # try 3
visits = 0

def explore(path):
    global visits
    if len(path) == levels:
        return
    for step in "LR":
        visits += 1
        path.append(step)
        print("." * len(path), "add", step, "-> path", "".join(path))
        explore(path)
        path.pop()
        print("." * (len(path) + 1), "take back", step)

explore([])
print("visits:", visits)`,
        'Go one level deeper: set `levels` to `3`.',
        'levels = 2 ~> levels = 3',
        'visits: 14',
      ),
    ),
  ],
  252: [
    hands(
      'Too expensive, so why look?',
      'Sort the prices first. As soon as one is over the budget, all the ones behind it are, too. You can stop right there.',
      python(
        `left = 5  # try 7
prices = [2, 3, 6, 7]

possible = []
for price in prices:
    if price > left:
        print(price, "is too much, and so is everything after it")
        break
    print(price, "fits,", left - price, "would be left")
    possible.append(price)
print("worth a try:", possible)`,
        'Raise the budget to `7`.',
        'left = 5 ~> left = 7',
        'worth a try: [2, 3, 6, 7]',
      ),
    ),
    hands(
      'All ways to spend it',
      'The program goes down one path at a time and turns around when the budget is gone. A start index makes sure that 2 + 3 doesn’t come back as 3 + 2.',
      js(
        `const keepOrder = true // try false
const prices = [2, 3, 5]
const found = []

function spend(left, from, path) {
  if (left === 0) found.push(path.join(' + '))
  for (let i = from; i < prices.length; i++) {
    if (prices[i] > left) break // the rest is even more expensive
    // Going on from i means: never look back at cheaper ones.
    spend(left - prices[i], keepOrder ? i : 0, [...path, prices[i]])
  }
}
spend(7, 0, [])
console.log(found.join('\\n'))
console.log('ways:', found.length)`,
        'Forget the start index: set `keepOrder` to `false`.',
        'const keepOrder = true ~> const keepOrder = false',
        'ways: 5',
      ),
    ),
  ],
  253: [
    hands(
      'The same cookie twice',
      'Two identical cookies lie next to each other. Starting with the second one gives you nothing new. So on the same level, skip it.',
      python(
        `skip_twins = True  # try False
cookies = [1, 1, 2]  # sorted, so twins stand side by side
bags = []

def choose(start, bag):
    bags.append(bag)
    for i in range(start, len(cookies)):
        # Not the first choice on this level, and same as before?
        if skip_twins and i > start and cookies[i] == cookies[i - 1]:
            continue
        choose(i + 1, bag + [cookies[i]])

choose(0, [])
print(*bags)
print("bags:", len(bags))`,
        'Turn off the rule: set `skip_twins` to `False`.',
        'skip_twins = True ~> skip_twins = False',
        'bags: 8',
      ),
    ),
    hands(
      'Who may go first?',
      'On the first level, only the first of each group of twins gets a turn. The others would repeat the whole branch.',
      js(
        `const numbers = [2, 2, 4, 5, 5] // try 2, 3, 4, 5, 6

// A twin on the left has already done this branch.
const first = numbers.map((n, i) => i === 0 || n !== numbers[i - 1])
grid([
  numbers.map(String),
  first.map((ok) => (ok ? 'green' : 'gray')),
])
console.log('branches:', first.filter(Boolean).length)`,
        'Make them all different: use `[2, 3, 4, 5, 6]`.',
        '[2, 2, 4, 5, 5] ~> [2, 3, 4, 5, 6]',
        'branches: 5',
      ),
    ),
  ],
  254: [
    hands(
      'Which moves are open?',
      'You may open another bracket if you haven’t used them all. You may close one only if something is open. These two rules are enough.',
      python(
        `pairs = 3
text = "(()"  # try "()"

opened = text.count("(")
closed = text.count(")")
can_open = opened < pairs
can_close = closed < opened  # there must be something to close

print("used", opened, "of", pairs, "- still open:", opened - closed)
print("open", "yes," if can_open else "no,",
      "close", "yes" if can_close else "no")`,
        'Look at a text that has nothing open: `"()"`.',
        'text = "(()" ~> text = "()"',
        'open yes, close no',
      ),
    ),
    hands(
      'Walk above the ground',
      'Every opening bracket is a step up, every closing one a step down. A text works if it never goes below zero and ends there.',
      js(
        `const text = '()(())' // try ')((())'

let height = 0
let lowest = 0
const walk = [0]
for (const sign of text) {
  height += sign === '(' ? 1 : -1
  lowest = Math.min(lowest, height)
  walk.push(height)
}
chart(walk, 'Open brackets after each character')
if (lowest < 0) console.log('it went below the ground, beyond repair')
else console.log(height === 0 ? 'balanced' : height + ' still open')`,
        "Swap the first two characters: `')(()()'`.",
        "'()(())' ~> ')((())'",
        'below the ground',
      ),
    ),
  ],
  255: [
    hands(
      'Find the word in the grid',
      'The search follows the letters from cell to cell. A cell that’s in use can’t be used again. When a path fails, all of its cells are free again.',
      python(
        `letters = ["CATS", "XOMA", "EDYL"]
word = "CODE"  # try "CAT"
marks = [["."] * 4 for _ in range(3)]

def follow(r, c, i):
    if i == len(word):
        return True
    if not (0 <= r < 3 and 0 <= c < 4) or letters[r][c] != word[i]:
        return False
    if marks[r][c] == "green":
        return False  # already part of this path
    marks[r][c] = "green"
    for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0)):
        if follow(r + dr, c + dc, i + 1):
            return True
    marks[r][c] = "."  # didn't work out, so clear the mark
    return False

print("found:", any(follow(r, c, 0) for r in range(3) for c in range(4)))
grid([list(a) + ["."] + b for a, b in zip(letters, marks)])`,
        'Look for `"CAT"` instead.',
        'word = "CODE" ~> word = "CAT"',
        'found: True',
      ),
    ),
    hands(
      'Don’t step on the same cell',
      'Without marks, a path can turn around and use a letter twice. The word “POP” shows it, because the row has only one P.',
      js(
        `const useMarks = true // try false
const row = [...'XPOX']
const word = 'POP'

function follow(at, i, used) {
  if (i === word.length) return true
  if (row[at] !== word[i]) return false
  if (useMarks && used.includes(at)) return false // it's taken
  const now = [...used, at]
  // One step to the right or one to the left
  return follow(at + 1, i + 1, now) || follow(at - 1, i + 1, now)
}
const found = row.some((_, at) => follow(at, 0, []))
console.log(row.join(' '))
console.log(word, found ? 'found' : 'is not there')`,
        'Forget the marks: set `useMarks` to `false`.',
        'const useMarks = true ~> const useMarks = false',
        'POP found',
      ),
    ),
  ],
  256: [
    hands(
      'Subtract or add, and see the lines',
      'On one kind of diagonal, row minus column stays the same. On the other, row plus column does. Look for equal numbers in the grid.',
      python(
        `size = 5
queen = (1, 2)

lines = [[r - c for c in range(size)] for r in range(size)]
grid(lines, "Equal numbers are one diagonal")  # try r + c

r, c = queen
print("queen at", r, c, "is on line", lines[r][c])`,
        'Show the other direction: change `r - c` to `r + c`.',
        '[r - c for c ~> [r + c for c',
        'queen at 1 2 is on line 3',
      ),
    ),
    hands(
      'Where is it still safe?',
      'One queen covers a row, a column and two diagonals. Green cells are free for the next one.',
      python(
        `size = 5
queens = [(0, 0)]  # try (2, 2), or add another one

def safe(r, c):
    # Same row, same column, or same diagonal?
    return all(r != a and c != b and r - c != a - b and r + c != a + b
               for a, b in queens)

board = [["Q" if (r, c) in queens else "green" if safe(r, c) else "."
          for c in range(size)] for r in range(size)]
grid(board, "Green cells are safe")
print("safe cells:", sum(row.count("green") for row in board))`,
        'Move the queen to the middle: `(2, 2)`.',
        'queens = [(0, 0)] ~> queens = [(2, 2)]',
        'safe cells: 8',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
