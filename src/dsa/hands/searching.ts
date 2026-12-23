import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  209: [
    hands(
      'Half of it is gone',
      '64 candidates, then 32, then 16. Every look at the middle throws away one half. The curve drops fast and is flat after a few steps.',
      python(
        `items = 64  # try 1000000

left_over = items
history = [left_over]
looks = 0
while left_over > 1:
    # One comparison, and the wrong half is gone.
    left_over = (left_over + 1) // 2
    looks += 1
    history.append(left_over)

print("looks:", looks)
chart(history, "Candidates after each look")`,
        'Start with a million: set `items` to `1000000`.',
        'items = 64 ~> items = 1000000',
        'looks: 20',
      ),
    ),
    hands(
      'Where does it look?',
      'The program searches the row and marks every middle it checks. Gray places were never touched.',
      python(
        `numbers = [2, 5, 9, 14, 21, 26, 33, 40]
target = 5  # try 40

marks = ["gray"] * len(numbers)
left, right, looks = 0, len(numbers) - 1, 0
while left <= right:
    middle = (left + right) // 2  # rounds down
    looks += 1
    marks[middle] = "blue"
    if numbers[middle] == target:
        marks[middle] = "green"
        print("found at", middle, "after", looks, "looks")
        break
    if numbers[middle] < target:
        left = middle + 1
    else:
        right = middle - 1
grid([numbers, marks], "Blue was checked, green is the hit")`,
        'Look for `40` instead of 5.',
        'target = 5 ~> target = 40',
        'found at 7 after 4 looks',
      ),
    ),
  ],
  210: [
    hands(
      'The first one that fits',
      'You don’t stop at a hit. If the middle fits, it might be the first one, so you keep it and look further left.',
      python(
        `numbers = [1, 2, 3, 3, 6, 8, 9]
at_least = 3  # try 7

left, right = 0, len(numbers)
while left < right:
    middle = (left + right) // 2
    if numbers[middle] >= at_least:
        print(numbers[middle], "fits, but maybe it isn't the first")
        right = middle  # keep it in the range
    else:
        print(numbers[middle], "is too small")
        left = middle + 1
print("first fit:", numbers[left], "at", left)`,
        'Ask for the first value of at least `7`.',
        'at_least = 3 ~> at_least = 7',
        'first fit: 8 at 5',
      ),
    ),
    hands(
      'Where would it go?',
      'New value, sorted list: where’s its place? The search for the first fit answers that, too. Python has it built in.',
      python(
        `from bisect import bisect_left
numbers = [1, 4, 4, 6, 9]
new = 4  # try 10

place = bisect_left(numbers, new)  # before all equal values
print("goes to place", place)
numbers.insert(place, new)
print(numbers)
print("still sorted:", numbers == sorted(numbers))`,
        'Insert `10`, larger than everything else.',
        'new = 4 ~> new = 10',
        'goes to place 5',
      ),
    ),
  ],
  211: [
    hands(
      'One symbol apart',
      'With `<`, equal values stay on the right side, and you land in front of the group. With `<=`, they go to the left, and you land behind it.',
      python(
        `numbers = [2, 7, 7, 7, 7, 9]
value = 7

left, right = 0, len(numbers)
while left < right:
    middle = (left + right) // 2
    if numbers[middle] < value:  # try <=
        left = middle + 1
    else:
        right = middle

print("border at", left)
marks = ["blue" if i < left else "." for i in range(len(numbers))]
grid([numbers, marks], "Everything left of the border")`,
        'Go behind the group: change `<` to `<=`.',
        'numbers[middle] < value ~> numbers[middle] <= value',
        'border at 5',
      ),
    ),
    hands(
      'Everyone up to six',
      'The upper bound of 6 is the place behind the last value that’s 6 or less. Everything before it belongs to the group.',
      js(
        `const numbers = [1, 3, 5, 6, 6, 8]
const limit = 6 // try 5

let left = 0
let right = numbers.length
while (left < right) {
  const middle = Math.floor((left + right) / 2)
  // Equal values belong to the left side.
  if (numbers[middle] <= limit) left = middle + 1
  else right = middle
}
console.log(\`up to \${limit}:\`, numbers.slice(0, left).join(', '))
console.log('upper bound:', left)`,
        'Move the limit down to `5`.',
        'const limit = 6 ~> const limit = 5',
        'up to 5: 1, 3, 5',
      ),
    ),
  ],
  212: [
    hands(
      'End minus start',
      'Two borders enclose a group of equal values. Their difference is the number of members, and you never had to walk through the group.',
      python(
        `from bisect import bisect_left, bisect_right
copies = 4  # try 5000
numbers = [1] + [2] * copies + [5, 8]

start = bisect_left(numbers, 2)
end = bisect_right(numbers, 2)
# Both searches need only a handful of steps.
print("from", start, "to", end)
print("twos:", end - start)`,
        'Make the group larger: set `copies` to `5000`.',
        'copies = 4 ~> copies = 5000',
        'twos: 5000',
      ),
    ),
    hands(
      'How many between two values?',
      'The same two borders count whole ranges. A database with a sorted index answers this kind of question in just the same way.',
      sql(
        `-- Who was born in May?
SELECT 'people' AS what, COUNT(*) AS found
FROM guests
WHERE month BETWEEN 5 AND 5; -- try 4 to 6`,
        'Widen the range: count everybody born from `4` to `6`.',
        'BETWEEN 5 AND 5 ~> BETWEEN 4 AND 6',
        'people | 6',
        'guests(name, month): Ann, 2; Bo, 4; Cy, 5; Dee, 5; Eli, 5; Fay, 6; Gus, 6; Hal, 9',
      ),
    ),
  ],
  213: [
    hands(
      'Find the drop',
      'A sorted list was cut and put back together. Somewhere, it drops. If the middle is larger than the right end, the drop is still ahead.',
      python(
        `numbers = [4, 6, 7, 9, 1, 2]  # try 9, 1, 2, 4, 6, 7

left, right = 0, len(numbers) - 1
while left < right:
    middle = (left + right) // 2
    if numbers[middle] > numbers[right]:
        print(numbers[middle], "- the drop is on the right")
        left = middle + 1
    else:
        print(numbers[middle], "- the drop is here or on the left")
        right = middle
print("smallest:", numbers[left], "at", left)`,
        'Rotate it differently: use `[9, 1, 2, 4, 6, 7]`.',
        '[4, 6, 7, 9, 1, 2] ~> [9, 1, 2, 4, 6, 7]',
        'smallest: 1 at 1',
      ),
    ),
    hands(
      'Turn the list, watch the bars',
      'The bars show the list after some rotations. However far you turn it, the search finds the lowest bar.',
      js(
        `const sorted = [1, 2, 4, 5, 7, 8, 9, 11]
const turns = 2 // try 6

const cut = sorted.length - turns
const list = [...sorted.slice(cut), ...sorted.slice(0, cut)]
let left = 0
let right = list.length - 1
while (left < right) {
  const middle = (left + right) >> 1 // half, rounded down
  if (list[middle] > list[right]) left = middle + 1
  else right = middle
}
chart(list, 'The rotated list')
console.log('smallest at', left)`,
        'Turn it further: set `turns` to `6`.',
        'const turns = 2 ~> const turns = 6',
        'smallest at 6',
      ),
    ),
  ],
  214: [
    hands(
      'Follow the slope',
      'You stand in the middle and look one step to the right. If it goes up there, a peak must be on that side. So walk there and forget the rest.',
      python(
        `heights = [1, 3, 2, 5, 4, 6, 8]  # try 7 for the 4

left, right = 0, len(heights) - 1
while left < right:
    middle = (left + right) // 2
    if heights[middle] < heights[middle + 1]:
        print("at", heights[middle], "it goes up on the right")
        left = middle + 1
    else:
        print("at", heights[middle], "it goes down on the right")
        right = middle
print("peak:", heights[left], " highest:", max(heights))`,
        'Change the `4` to `7`. The search now ends on another peak.',
        '[1, 3, 2, 5, 4, 6, 8] ~> [1, 3, 2, 5, 7, 6, 8]',
        'peak: 8',
      ),
    ),
    hands(
      'Every top on the map',
      'A peak is higher than its neighbors. Outside the list, there’s only the abyss, so the first and last place can be peaks, too.',
      js(
        `const heights = [2, 6, 3, 4, 1, 7] // try 0 at the end

const peaks = heights.filter((h, i) => {
  // Nothing beyond the edge counts as endlessly deep.
  const before = heights[i - 1] ?? -Infinity
  const after = heights[i + 1] ?? -Infinity
  return h > before && h > after
})
chart(heights, 'The mountain range')
console.log('peaks:', peaks.join(', '))`,
        'Flood the end: change the last `7` to `0`.',
        '[2, 6, 3, 4, 1, 7] ~> [2, 6, 3, 4, 1, 0]',
        '/peaks: 6, 4$/',
      ),
    ),
  ],
  215: [
    hands(
      'Stuck between two places',
      'Two candidates are left, and the middle rounds down to the left one. If you then set `left` to the middle, nothing changes. Ever.',
      python(
        `left, right = 0, 1
rounds = 0

while left < right and rounds < 5:
    rounds += 1
    middle = (left + right) // 2
    print("round", rounds, "left", left, "right", right,
          "middle", middle)
    # The middle doesn't fit, so the answer is further right.
    left = middle  # try middle + 1

done = left == right
print("done" if done else "still going", "after", rounds, "rounds")`,
        'Step past the middle: use `left = middle + 1`.',
        'left = middle ~> left = middle + 1',
        'done after 1 rounds',
      ),
    ),
    hands(
      'How often does the answer change?',
      'This kind of search needs a row of no’s followed by a row of yes’s. The program counts how often the answer changes.',
      js(
        `const rows = [
  ['no', 'no', 'yes', 'yes'],
  ['yes', 'yes', 'yes', 'yes'],
  ['no', 'no', 'no', 'no'],
  ['no', 'yes', 'yes', 'no'], // try 'yes' at the end
]
let good = 0
for (const row of rows) {
  // After the first yes, there must not be another no.
  const first = row.indexOf('yes')
  const ok = first < 0 || !row.includes('no', first)
  if (ok) good++
  console.log(row.join(' '), ok ? '-> fine' : '-> switches back')
}
console.log('rows you can search:', good)`,
        "Repair the last row: change the final `'no'` to `'yes'`.",
        "['no', 'yes', 'yes', 'no'] ~> ['no', 'yes', 'yes', 'yes']",
        'rows you can search: 4',
      ),
    ),
  ],
  216: [
    hands(
      'Is this speed enough?',
      'Eight hours, three piles. You never start a second pile in the same hour. For each speed, the program adds up the hours.',
      python(
        `piles = [3, 6, 7]
hours = 8  # try 5

slowest = None
for speed in range(1, 8):
    # Rounded up: a started hour counts as a whole one.
    needed = sum((pile + speed - 1) // speed for pile in piles)
    fits = needed <= hours
    print("speed", speed, "takes", needed, "h", "yes" if fits else "")
    if fits and slowest is None:
        slowest = speed
print("slowest:", slowest)`,
        'You have only `5` hours. Which speeds are left?',
        'hours = 8 ~> hours = 5',
        'slowest: 4',
      ),
    ),
    hands(
      'Clear the piles in time',
      'Here’s the same idea with your own hands on the speed. Too slow, and you miss the deadline. Too fast is a waste.',
      lab('Find the lowest speed that finishes in time.'),
    ),
  ],
} as Record<number, [Page, Page]>
