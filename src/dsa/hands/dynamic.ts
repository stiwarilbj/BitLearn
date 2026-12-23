import { hands, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  257: [
    hands(
      'Add the last two',
      'To stand on a step, you came from one or from two steps below. So the number of ways is the sum of both. Start small and work your way up.',
      python(
        `steps = 5  # try 10

ways = {1: 1, 2: 2}
for step in range(3, steps + 1):
    # The last move was one step or two steps.
    ways[step] = ways[step - 1] + ways[step - 2]

for step in ways:
    print("step", step, "has", ways[step], "ways")`,
        'Climb `10` steps.',
        'steps = 5 ~> steps = 10',
        'step 10 has 89 ways',
      ),
    ),
    hands(
      'Two numbers are enough',
      'Every step only looks at the two before it. So you can forget the rest of the table and carry just two numbers.',
      js(
        `const steps = 6 // try 30
let before = 1 // ways to stand at the bottom
let now = 1 // ways to reach the first step
const history = [now]

for (let step = 2; step <= steps; step++) {
  ;[before, now] = [now, before + now] // both move up one step
  history.push(now)
}
console.log('ways to reach step', steps + ':', now)
chart(history, 'It grows faster and faster')`,
        'Go up to step `30`.',
        'const steps = 6 ~> const steps = 30',
        '1346269',
      ),
    ),
  ],
  258: [
    hands(
      'Take it or keep what you had',
      'At each prize, compare two totals: the best without this one, or this one plus the best from two back. Keep the larger.',
      python(
        `prizes = [4, 5, 4]  # try 9 in the middle

two_back, last = 0, 0
for prize in prizes:
    take = two_back + prize  # skips the neighbor
    print("prize", prize, "- take:", take, " skip:", last)
    two_back, last = last, max(last, take)
print("most:", last)`,
        'Raise the middle prize to `9`.',
        '[4, 5, 4] ~> [4, 9, 4]',
        'most: 9',
      ),
    ),
    hands(
      'Every choice, side by side',
      'With few prizes, you can try all sets without neighbors. The list shows that the best one isn’t always every other prize.',
      python(
        `prizes = [6, 1, 2, 7]  # try 2 at the end

best = []
for picks in range(2 ** len(prizes)):
    # Each bit of the number says: take this one or not.
    chosen = [i for i in range(len(prizes)) if picks >> i & 1]
    if any(b - a == 1 for a, b in zip(chosen, chosen[1:])):
        continue  # neighbors aren't allowed
    row = [prizes[i] for i in chosen]
    print(row, "=", sum(row))
    if sum(row) > sum(best):
        best = row
print("best:", best, "=", sum(best))`,
        'Lower the last prize to `2`.',
        'prizes = [6, 1, 2, 7] ~> prizes = [6, 1, 2, 2]',
        'best: [6, 2] = 8',
      ),
    ),
  ],
  259: [
    hands(
      'The habit against the table',
      'The habit always takes the largest coin first. The table asks for every smaller amount. For 6, only one of them finds the best way.',
      python(
        `coins = [1, 3, 4]
amount = 6  # try 8

left, habit = amount, []
for coin in sorted(coins, reverse=True):
    while left >= coin:
        habit.append(coin)
        left -= coin

best = {0: []}
for n in range(1, amount + 1):
    # One coin plus the best way to pay what's left
    ways = [best[n - c] + [c] for c in coins if c <= n]
    best[n] = min(ways, key=len)
print("habit:", habit)
print("table:", best[amount])`,
        'Pay `8` instead of 6.',
        'amount = 6 ~> amount = 8',
        'habit: [4, 4]',
      ),
    ),
    hands(
      'Whom does the table ask?',
      'To pay 7, the last coin was a 2, a 3 or a 5. So the table looks at what’s left in each case and picks the smallest number.',
      js(
        `const coins = [2, 3, 5] // add 7
const target = 7
const need = [0] // coins needed for each amount

for (let n = 1; n <= target; n++) {
  const asked = coins.filter((c) => c <= n).map((c) => need[n - c])
  // Infinity means: can't be paid. It never wins.
  need[n] = Math.min(...asked, Infinity) + 1
}
for (const c of coins) {
  const rest = target - c
  console.log(\`last coin \${c}: asks \${rest}, which needs \${need[rest]}\`)
}
console.log(target, 'needs', need[target])`,
        'Add a coin of `7`.',
        'const coins = [2, 3, 5] ~> const coins = [2, 3, 5, 7]',
        '7 needs 1',
      ),
    ),
  ],
  260: [
    hands(
      'From above or from the left',
      'Each corner of the town is reached from above or from the left. So its number is the sum of those two. The edges have only one way.',
      python(
        `size = 3  # try 5

ways = [[1] * size for _ in range(size)]
for r in range(1, size):
    for c in range(1, size):
        above = ways[r - 1][c]
        left = ways[r][c - 1]
        ways[r][c] = above + left

grid(ways, "Ways to reach each corner")
print("ways:", ways[-1][-1])`,
        'Make the town larger: set `size` to `5`.',
        'size = 3 ~> size = 5',
        'ways: 70',
      ),
    ),
    hands(
      'A town with roadworks',
      'A closed corner has zero ways. Everything behind it feels that, and it shows up as smaller numbers.',
      js(
        `const town = ['...', '.#.', '...'] // try '#..' at the end
const ways = town.map((row) => [...row].map(() => 0))

for (let r = 0; r < 3; r++) {
  for (let c = 0; c < 3; c++) {
    if (town[r][c] === '#') continue // closed, so it stays 0
    const above = ways[r - 1]?.[c] ?? 0
    const left = ways[r][c - 1] ?? 0
    // Somebody has to start at the first corner.
    ways[r][c] = r + c === 0 ? 1 : above + left
  }
}
grid(ways, 'Ways to reach each corner')
console.log('ways:', ways[2][2])`,
        "Close another corner: change the last row to `'#..'`.",
        "'...'] // ~> '#..'] //",
        'ways: 1',
      ),
    ),
  ],
  261: [
    hands(
      'Keep the small endings',
      'For each length, remember the smallest number a rising row can end with. A small ending leaves more room for what comes.',
      python(
        `from bisect import bisect_left
numbers = [5, 2, 8, 6, 3, 6, 9]  # add 1

endings = []  # endings[2] is for rows of three
for n in numbers:
    place = bisect_left(endings, n)
    if place == len(endings):
        endings.append(n)  # the longest row grows
    else:
        endings[place] = n  # same length, better ending
    print(n, "->", endings)
print("endings:", endings)
print("longest:", len(endings))`,
        'Let a `1` arrive at the end.',
        '[5, 2, 8, 6, 3, 6, 9] ~> [5, 2, 8, 6, 3, 6, 9, 1]',
        'endings: [1, 3, 6, 9]',
      ),
    ),
    hands(
      'Which numbers are they?',
      'The endings give you the length, but not the row itself. For that, each number remembers who stood before it.',
      js(
        `const numbers = [4, 1, 6, 3, 5, 7] // try without 3

// For each number, the longest rising row that ends there
const rows = []
for (const n of numbers) {
  let best = []
  for (const row of rows) {
    if (row.at(-1) < n && row.length > best.length) best = row
  }
  rows.push([...best, n])
}
const longest = rows.reduce((a, b) => (b.length > a.length ? b : a))
rows.forEach((row) => console.log(row.join(' < ')))
console.log('length:', longest.length)`,
        'Remove the `3` and see the row change.',
        '[4, 1, 6, 3, 5, 7] ~> [4, 1, 6, 5, 7]',
        'length: 3',
      ),
    ),
  ],
  262: [
    hands(
      'Two words, one table',
      'Each cell compares the beginnings of both words. If the letters match, go one up and one left and add one. If not, take the better neighbor.',
      python(
        `one = "ABCD"
two = "BAD"  # try "BCD"

best = [[0] * (len(two) + 1) for _ in range(len(one) + 1)]
for i, a in enumerate(one, start=1):
    for j, b in enumerate(two, start=1):
        if a == b:
            best[i][j] = best[i - 1][j - 1] + 1
        else:
            best[i][j] = max(best[i - 1][j], best[i][j - 1])

rows = [[" ", " "] + list(two)]
for letter, row in zip(" " + one, best):
    rows.append([letter] + row)
grid(rows, "Longest common part so far")
print("in common:", best[-1][-1])`,
        'Compare with `"BCD"` instead of BAD.',
        'two = "BAD" ~> two = "BCD"',
        'in common: 3',
      ),
    ),
    hands(
      'A tiny diff',
      'Programs that compare two versions of a file do the same with whole lines. What’s in both stays, the rest was added or removed.',
      js(
        `const old = ['hello', 'bye']
const now = ['hey', 'my name is Ann', 'bye'] // try 'hello'

function common(a, b) {
  if (!a.length || !b.length) return []
  if (a[0] === b[0]) return [a[0], ...common(a.slice(1), b.slice(1))]
  // Drop a line from either side and keep the better result.
  const [x, y] = [common(a.slice(1), b), common(a, b.slice(1))]
  return x.length > y.length ? x : y
}
const same = common(old, now)
for (const line of old) if (!same.includes(line)) console.log('-', line)
for (const line of now) console.log(same.includes(line) ? ' ' : '+', line)
console.log('changes:', old.length + now.length - 2 * same.length)`,
        "Leave the greeting alone: change `'hey'` back to `'hello'`.",
        "['hey', 'my name is Ann', 'bye'] ~> ['hello', 'my name is Ann', 'bye']",
        'changes: 1',
      ),
    ),
  ],
  263: [
    hands(
      'Only one camera',
      'One row, one cell for each weight. If you fill it from the left, an item can be added on top of itself. From the right, that can’t happen.',
      python(
        `backward = False  # try True
weight, value = 2, 30  # you own one camera
limit = 6

best = [0] * (limit + 1)
rooms = range(weight, limit + 1)
for room in reversed(rooms) if backward else rooms:
    # From the left, best[room - weight] may contain it already.
    best[room] = max(best[room], best[room - weight] + value)

grid([list(range(limit + 1)), best], "Weight, and the best value")
print("cameras:", best[limit] // value)`,
        'Fill it from the right: set `backward` to `True`.',
        'backward = False ~> backward = True',
        'cameras: 1',
      ),
    ),
    hands(
      'What goes into the suitcase?',
      'Four things, and room for 5 kilos. The query puts every set of up to two items on the scale and shows the best ones.',
      sql(
        `SELECT a.item, b.item, a.kg + b.kg AS kg, a.points + b.points AS points
FROM things AS a
JOIN things AS b ON a.item < b.item -- each pair only once
WHERE a.kg + b.kg <= 5 -- try 4
ORDER BY points DESC
LIMIT 2;`,
        'Allow only `4` kilos.',
        '<= 5 ~> <= 4',
        '/points\\nboots/',
        'things(item, kg, points): boots, 3, 5; coat, 4, 6; lamp, 1, 4; books, 2, 3',
      ),
    ),
  ],
  264: [
    hands(
      'Read the table backward',
      'The table says how much. To find out how, start at the end. If the total changed at a day, that day was taken, and its neighbor wasn’t.',
      python(
        `pay = [5, 1, 4, 7]  # try 1 at the end

best = [0, pay[0]]
for i in range(1, len(pay)):
    best.append(max(best[i], best[i - 1] + pay[i]))
print("totals:", best)

days, i = [], len(pay)
while i > 0:
    if best[i] != best[i - 1]:  # something changed here
        days.append(i)
        i -= 2  # the neighbor can't be in it
    else:
        i -= 1
print("days:", sorted(days))`,
        'Make the last day worthless: change `7` to `1`.',
        'pay = [5, 1, 4, 7] ~> pay = [5, 1, 4, 1]',
        'days: [1, 3]',
      ),
    ),
    hands(
      'Leave a note at every step',
      'You can also write the choice down while you fill the table. Then reading it back needs no detective work.',
      js(
        `const pay = [8, 9, 3, 6] // try 20 in third place

let before = { sum: 0, days: '' }
let last = before
pay.forEach((p, i) => {
  // The note travels together with the total.
  const take = {
    sum: before.sum + p,
    days: before.days ? before.days + ' + ' + (i + 1) : String(i + 1),
  }
  ;[before, last] = [last, take.sum > last.sum ? take : last]
  console.log('after day', i + 1, last)
})
console.log('plan:', last.days)`,
        'Raise the third reward to `20`.',
        'const pay = [8, 9, 3, 6] ~> const pay = [8, 9, 20, 6]',
        'plan: 1 + 3',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
