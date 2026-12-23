import { hands, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  201: [
    hands(
      'Rule one out for good',
      'The list is sorted. If the smallest and the largest are too little together, then the smallest is too little with anyone. So it can go.',
      python(
        `numbers = [1, 5, 8, 9, 12]
target = 17  # try 21

left, right = 0, len(numbers) - 1
while left < right:
    total = numbers[left] + numbers[right]
    if total == target:
        print("found", numbers[left], "+", numbers[right])
        break
    if total < target:
        print(total, "is too small,", numbers[left], "is out")
        left += 1
    else:
        print(total, "is too big,", numbers[right], "is out")
        right -= 1`,
        'Look for `21` instead. Which finger moves now?',
        'target = 17 ~> target = 21',
        'found 9 + 12',
      ),
    ),
    hands(
      'A map of all pairs',
      'Every cell is a pair. The green path shows which ones the two fingers really look at. The other pairs are ruled out in whole rows and columns.',
      python(
        `numbers = [1, 3, 4, 7, 9, 11, 14, 15]
target = 4  # try 13

n = len(numbers)
board = [["." if b <= a else "gray" for b in range(n)]
         for a in range(n)]
left, right, looks = 0, n - 1, 0
while left < right:
    looks += 1
    board[left][right] = "green"
    total = numbers[left] + numbers[right]
    if total == target:
        break
    if total < target:
        left += 1  # skips the rest of this row
    else:
        right -= 1  # skips the rest of this column
grid(board, "Pairs that were checked")
print("looked at", looks, "of", n * (n - 1) // 2)`,
        'Look for `13`, somewhere in the middle.',
        'target = 4 ~> target = 13',
        'looked at 6 of 28',
      ),
    ),
  ],
  202: [
    hands(
      'Compare from both ends',
      'The first letter must match the last, the second the next to last. As soon as one pair differs, you have your answer.',
      python(
        `word = "rotated"  # try "rotator"

left, right = 0, len(word) - 1
while left < right:
    same = word[left] == word[right]
    print(word[left], word[right], "match" if same else "differ")
    if not same:
        print("no mirror word")
        break
    left += 1
    right -= 1  # both move toward the middle
else:
    print("a mirror word")`,
        'Try the word `"rotator"`.',
        'word = "rotated" ~> word = "rotator"',
        'a mirror word',
      ),
    ),
    hands(
      'See where it breaks',
      'The program paints every pair: green where both sides match, red where they don’t. A mirror word is green from end to end.',
      js(
        `const word = 'racebar' // try 'racecar'

let red = 0
const colors = [...word].map((letter, i) => {
  // The partner is just as far from the other end.
  const partner = word[word.length - 1 - i]
  if (letter !== partner) red += 0.5
  return letter === partner ? 'green' : 'red'
})
grid([[...word], colors], 'Does each letter match its partner?')
console.log('red pairs:', red)`,
        'Repair the word: change `"racebar"` to `"racecar"`.',
        "'racebar' ~> 'racecar'",
        'red pairs: 0',
      ),
    ),
  ],
  203: [
    hands(
      'A reading hand and a writing hand',
      'One hand reads every value. The other one writes only when something new comes along. Both work in the same list.',
      python(
        `values = [2, 2, 3, 5, 5]  # add 7, 7

write = 1  # the first value always stays
for read in range(1, len(values)):
    if values[read] != values[write - 1]:
        values[write] = values[read]
        write += 1
    print("read", read, "write", write, values)

print("kept:", values[:write])`,
        'Add another run: put `7, 7` at the end.',
        '[2, 2, 3, 5, 5] ~> [2, 2, 3, 5, 5, 7, 7]',
        'kept: [2, 3, 5, 7]',
      ),
    ),
    hands(
      'The first of every run',
      'Which positions start something new? They’re the ones whose left neighbor is different. The very first one has no neighbor, so it counts.',
      js(
        `const values = [1, 1, 4, 4, 4, 8] // try 6 in the middle

// Compare each value with the one on its left.
const starts = values.map((v, i) => i === 0 || v !== values[i - 1])
grid(
  [values.map(String), starts.map((s) => (s ? 'green' : '.'))],
  'Where a new run starts',
)
console.log('runs:', starts.filter(Boolean).length)`,
        'Break up a run: change the middle `4` to `6`.',
        '[1, 1, 4, 4, 4, 8] ~> [1, 1, 4, 6, 4, 8]',
        'runs: 5',
      ),
    ),
  ],
  204: [
    hands(
      'Keep the order',
      'All zeros should move to the back. This version swaps each zero with the last item, which is quick but shuffles the rest. The other rule only ever writes to the next free place at the front.',
      python(
        `numbers = [4, 0, 7, 0, 2, 9]
keep_order = False  # try True

if keep_order:
    free = 0                       # next free place
    for i in range(len(numbers)):
        if numbers[i] != 0:
            numbers[free], numbers[i] = numbers[i], numbers[free]
            free += 1
else:
    end = len(numbers) - 1
    for i in range(len(numbers)):
        if numbers[i] == 0 and i < end:
            numbers[i], numbers[end] = numbers[end], numbers[i]
            end -= 1
print(numbers)`,
        'Set `keep_order` to `True`.',
        'keep_order = False  # try True ~> keep_order = True',
        '[4, 7, 2, 9, 0, 0]',
      ),
    ),
    hands(
      'Watch the zeros drift right',
      'Each row is one step. The zeros move to the right like bubbles, and the other numbers never pass each other.',
      python(
        `values = [0, 1, 0, 3, 5]  # try 0, 0, 3, 0, 5

write = 0  # everything before this place is finished
rows = [[str(v) for v in values]]
for read in range(len(values)):
    if values[read] != 0:
        values[write], values[read] = values[read], values[write]
        write += 1
        rows.append([str(v) for v in values])

grid([["gray" if v == "0" else v for v in row] for row in rows],
     "Each row is one step, gray is a zero")
print(values)`,
        'Start with more zeros: `[0, 0, 3, 0, 5]`.',
        '[0, 1, 0, 3, 5] ~> [0, 0, 3, 0, 5]',
        '[3, 5, 0, 0, 0]',
      ),
    ),
  ],
  205: [
    hands(
      'Slide by one',
      'The window moves one step. One number falls out on the left, one comes in on the right. The rest stays, so why add it again?',
      python(
        `numbers = [4, 2, 5, 7, 1]
width = 3
moves = 1  # try 2

total = sum(numbers[:width])  # only the first one is added up
print("window", numbers[:width], "sum", total)
for start in range(1, moves + 1):
    out = numbers[start - 1]
    new = numbers[start + width - 1]
    total += new - out
    print("minus", out, "plus", new)
    print("window", numbers[start:start + width], "sum", total)`,
        'Slide the window further: set `moves` to `2`.',
        'moves = 1 ~> moves = 2',
        'window [5, 7, 1] sum 13',
      ),
    ),
    hands(
      'The best three days',
      'Every bar is one window. The program keeps the highest sum and remembers where it started.',
      js(
        `const sales = [4, 9, 2, 3, 7, 9, 1]
const width = 3 // try 2

let sum = sales.slice(0, width).reduce((a, b) => a + b)
let best = { sum, day: 1 }
const all = [sum]
for (let i = width; i < sales.length; i++) {
  sum += sales[i] - sales[i - width] // one in, one out
  all.push(sum)
  if (sum > best.sum) best = { sum, day: i - width + 2 }
}
chart(all, 'Sum of each window')
console.log(\`best: \${best.sum}, from day \${best.day}\`)`,
        'Look for the best `2` days instead.',
        'const width = 3 ~> const width = 2',
        'best: 16, from day 5',
      ),
    ),
  ],
  206: [
    hands(
      'Forward only',
      'The left edge jumps behind the last copy of a letter, but never back. An old address behind the edge doesn’t count anymore.',
      python(
        `word = "abba"
left = 0
last = {}  # where each letter was seen last

for right, letter in enumerate(word):
    if letter in last:
        left = max(left, last[letter] + 1)  # try without max
    last[letter] = right
    print(letter, "arrives, window:", word[left:right + 1])`,
        'Remove the protection: use `last[letter] + 1` without `max`.',
        'left = max(left, last[letter] + 1) ~> left = last[letter] + 1',
        'window: bba',
      ),
    ),
    hands(
      'The longest stretch without a repeat',
      'Each row shows the window at one moment. It grows to the right, and jumps when a letter comes back.',
      python(
        `word = "abcabcd"  # try "pineapple"
left = longest = 0
last, rows = {}, []

for right, letter in enumerate(word):
    # Jump only if the double is still inside the window.
    if last.get(letter, -1) >= left:
        left = last[letter] + 1
    last[letter] = right
    longest = max(longest, right - left + 1)
    rows.append([c if left <= i <= right else "."
                 for i, c in enumerate(word)])
grid(rows, "The window after each letter")
print("longest:", longest)`,
        'Try another word: `"pineapple"`.',
        '"abcabcd" ~> "pineapple"',
        'longest: 5',
      ),
    ),
  ],
  207: [
    hands(
      'The shortest stretch that’s enough',
      'Grow on the right until it’s enough. Then shrink on the left as long as it stays enough. Write down the shortest one you see.',
      python(
        `numbers = [2, 3, 1, 2, 4, 1]
goal = 7  # try 11

left = total = 0
shortest = len(numbers) + 1
for right, n in enumerate(numbers):
    total += n
    while total >= goal:
        print("enough:", numbers[left:right + 1])
        shortest = min(shortest, right - left + 1)
        total -= numbers[left]
        left += 1  # maybe it's still enough without this one
print("shortest:", shortest)`,
        'Ask for a sum of at least `11`.',
        'goal = 7 ~> goal = 11',
        'shortest: 5',
      ),
    ),
    hands(
      'Negative numbers break it',
      'Shrinking relies on one thing: a shorter window has a smaller sum. With a negative number inside, that isn’t true, and the method misses the best answer.',
      python(
        `numbers = [3, -4, 6]  # try 4
goal = 5

left = total = 0
quick = 99
for right, n in enumerate(numbers):
    total += n
    while total >= goal:
        quick = min(quick, right - left + 1)
        total -= numbers[left]
        left += 1

# The slow way tries every stretch, so it can't be fooled.
slow = min(b - a for a in range(3) for b in range(a + 1, 4)
           if sum(numbers[a:b]) >= goal)
print("quick:", quick, " slow:", slow)
print("both agree" if quick == slow else "the quick one missed it")`,
        'Remove the negative number: change `-4` to `4`.',
        '[3, -4, 6] ~> [3, 4, 6]',
        'both agree',
      ),
    ),
  ],
  208: [
    hands(
      'Give up the lower wall',
      'Water rises only to the lower wall. If you keep that one, every other partner is closer and no better. So it’s the one to give up.',
      python(
        `walls = [2, 5, 4, 7]  # try 8 in front

left, right, most = 0, len(walls) - 1, 0
while left < right:
    height = min(walls[left], walls[right])
    water = height * (right - left)
    most = max(most, water)
    print("walls", walls[left], "and", walls[right], "hold", water)
    if walls[left] < walls[right]:
        left += 1
    else:
        right -= 1
print("most water:", most)`,
        'Make the first wall higher: change `2` to `8`.',
        'walls = [2, 5, 4, 7] ~> walls = [8, 5, 4, 7]',
        'most water: 21',
      ),
    ),
    hands(
      'See the tank fill up',
      'The program finds the best pair and then paints the water between the two walls.',
      python(
        `walls = [1, 6, 3, 5, 6, 2]  # try 4 in second place

best = (0, 0, 0)
for a in range(len(walls)):
    for b in range(a + 1, len(walls)):
        best = max(best, (min(walls[a], walls[b]) * (b - a), a, b))
water, a, b = best
level = min(walls[a], walls[b])

rows = []
for height in range(max(walls), 0, -1):
    rows.append(["#" if i in (a, b) and walls[i] >= height
                 else "blue" if a < i < b and height <= level
                 else "." for i in range(len(walls))])
grid(rows, "The best tank")
print("holds", water)`,
        'Lower the second wall: change the first `6` to `4`. The tank gets smaller.',
        '[1, 6, 3, 5, 6, 2] ~> [1, 4, 3, 5, 6, 2]',
        'holds 12',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
