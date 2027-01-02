import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, steps } from '../../run/model.ts'

export default {
  3078: [
    hands(
      'A thousand numbers, and three clues',
      'The bars show how many numbers are left. Turn on a clue, and most of them are gone.',
      sim('alLock', {}, 'Use the clues until at most *3* numbers are left.', 'left<=3'),
      'The program didn’t think about the clues. It asked every number the same questions. A thousand times three is nothing for a computer.',
    ),
    hands(
      'One digit is never tried',
      'Ines remembers three things about the number. The program goes through every combination. Or does it?',
      python(
        `digits = range(1, 10)  # try: range(10)

tried = 0
for a in digits:
    for b in digits:
        for c in digits:
            tried += 1
            adds_up = a + b + c == 12
            doubled = c == 2 * a
            dip = b < a and b < c
            if adds_up and doubled and dip:
                print("open with", a, b, c)

print("tried", tried)`,
        'Include the zero.',
        'digits = range(1, 10)  # try: range(10) ~> digits = range(10)',
        'open with 4 0 8',
      ),
      '729 attempts, and no result. Trying everything only works if it’s really *everything*. Count how many there should be, and compare.',
    ),
  ],
  3079: [
    hands(
      'Six queens, and no fight',
      'One queen per row. Crosses are blocked, and yellow places are free. If you’re stuck, pick one up again.',
      sim('alQueens', {}, 'Get *all six* queens on the board.', 'full=1 size>=6'),
      'Press “One step by itself” a few times. The program has no plan, either. It only never forgets what it has tried.',
    ),
    hands(
      'Nobody picks up the queen',
      'The function puts a queen down and goes to the next row. If that fails, it should take the queen back.',
      python(
        `N = 6
queens = []

def free(row, place):
    return all(q != place and abs(q - place) != row - r
               for r, q in enumerate(queens))

def fill(row):
    if row == N:
        return True
    for place in range(N):
        if free(row, place):
            queens.append(place)
            if fill(row + 1):
                return True
            pass  # try: queens.pop()
    return False

print("solved:", fill(0))
for q in queens:
    print(". " * q + "Q " + ". " * (N - q - 1))`,
        'Take the queen back before you try the next place.',
        'pass  # try: queens.pop() ~> queens.pop()',
        'solved: True',
      ),
      'Put down, go on, take back. These three lines are in every program of this kind. Try N = 8 as well.',
    ),
  ],
  3080: [
    hands(
      'Cut the tree',
      'Pack things until there are exactly 13 kilos. The tree shows every decision, and red ones can’t work out anymore.',
      sim('alStop', {}, 'Look at only *13* places, and still find both ways.', 'places<=13 found>=2'),
      'Heavy things first looks like a small detail. But then you notice much earlier that something doesn’t fit.',
    ),
    hands(
      'Half a million, or a thousand',
      'Eighteen weights, and the program counts how many ways there are to get exactly 40. It works, but it never gives up early.',
      js(
        `const weights = [31, 29, 27, 26, 23, 22, 19, 17, 14,
  13, 11, 9, 8, 6, 5, 4, 3, 2]
const goal = 40
let looked = 0
let found = 0

function decide(i, sum) {
  looked++
  if (sum === goal) return found++
  if (i === weights.length) return
  const stop = false // try: sum > goal
  if (stop) return
  decide(i + 1, sum + weights[i])
  decide(i + 1, sum)
}

decide(0, 0)
console.log(found + ' ways, and ' + looked + ' places looked at')`,
        'Stop as soon as it’s too heavy.',
        'const stop = false // try: sum > goal ~> const stop = sum > goal',
        '107 ways, and 2955 places looked at',
      ),
      'One comparison, and it’s 175 times less work. And there are still 107 ways, so nothing got lost.',
    ),
  ],
  3081: [
    hands(
      'Not a single guess',
      'Every row, every column and every block needs the numbers 1 to 6. White squares show what’s still possible.',
      sim('alTight', {}, 'Fill everything in without *one* guess.', 'empty=0 guesses=0'),
      'You always took the square with the least choice. With one possibility, it isn’t a choice at all.',
    ),
    hands(
      'First empty, or hardest first?',
      'A real number puzzle with 9 × 9 squares. The program simply takes the first empty one and tries its numbers.',
      js(
        `const grid = [...('53..7....6..195....98....6.8...6...34..8.3..1' +
  '7...2...6.6....28....419..5....8..79')]
const block = (i) => Math.floor(i / 27) + '-' + Math.floor((i % 9) / 3)
const near = (i, j) => i % 9 === j % 9 || block(i) === block(j)
  || Math.floor(i / 9) === Math.floor(j / 9)
const free = (i, n) => !grid.some((g, j) => g === n && near(i, j))
const options = (i) => [...'123456789'].filter((n) => free(i, n))
const fewer = (a, b) => (options(b).length < options(a).length ? b : a)
let tries = 0

function solve() {
  const empty = [...grid.keys()].filter((i) => grid[i] === '.')
  if (!empty.length) return true
  const next = empty[0] // try: empty.reduce(fewer)
  for (const n of options(next)) {
    tries++
    grid[next] = n
    if (solve()) return true
  }
  grid[next] = '.'
}
solve()
console.log(grid.slice(0, 9).join(' '), '|', tries, 'tries')`,
        'Take the square with the fewest options.',
        'const next = empty[0] // try: empty.reduce(fewer) ~> const next = empty.reduce(fewer)',
        '51 tries',
      ),
      'There are 51 empty squares. So 51 tries means that it was never wrong, not even once. Before, it was 4,208.',
    ),
  ],
  3082: [
    hands(
      'Three doors are enough',
      'Each sign says how much there is behind a door *at most*. Opening one costs an hour.',
      sim(
        'alDoors',
        {},
        'Find the best one for certain, and open only *three* doors.',
        'left=0 opened<=3',
      ),
      'The largest promise first. That way, you find something good early, and a good result closes many other doors.',
    ),
    hands(
      'Even a miracle wouldn’t help',
      'The program packs a bag with 20 kilos. It looks at every combination that fits, because its hope is unlimited.',
      python(
        `things = [(4, 26), (3, 18), (3, 17), (5, 26), (6, 30),
          (3, 14), (9, 41), (6, 27), (4, 17), (2, 7)]
best, looked = 0, 0

def pack(i, room, worth):
    global best, looked
    looked += 1
    best = max(best, worth)
    if i == len(things):
        return
    kilos, value = things[i]
    hope = 999  # try: worth + room * value / kilos
    if hope <= best:
        return
    if kilos <= room:
        pack(i + 1, room - kilos, worth + value)
    pack(i + 1, room, worth)

pack(0, 20, 0)
print("best:", best, "| looked at", looked)`,
        'Hope only for what’s possible: fill the rest with the best value per kilo.',
        'hope = 999  # try: worth + room * value / kilos ~> hope = worth + room * value / kilos',
        'best: 108 | looked at 57',
      ),
      'The list is sorted by value per kilo. So nothing behind this point can be better than the next thing, and that’s what makes the hope honest.',
    ),
  ],
  3083: [
    hands(
      'What’s missing to a hundred?',
      'Eight weights, split into two halves. Each half shows everything it can make. Tap a number at the top.',
      sim('alMeet', {}, 'Find two numbers that make exactly *100* together.', 'found=1'),
      'At most 16 attempts, and not 256. The bottom half never gets tried. It only gets asked.',
    ),
    hands(
      'Ask, don’t try',
      'Two halves, with 32 sums each. The program compares every left one with every right one.',
      steps(
        `def sums(things):
    made = [0]
    for thing in things:
        made = made + [thing + m for m in made]
    return made

left = sums([6, 17, 22, 41, 27])
right = sums([31, 9, 16, 13, 50])
known = set(right)
goal = 150

def find(missing): return [missing] if missing in known else []

looks, ways = 0, 0
for a in left:
    for b in right:  # try: find(goal - a)
        looks += 1
        if a + b == goal:
            ways += 1

print("looks:", looks, "ways:", ways)`,
        'Only look for the one number that’s missing.',
        'for b in right:  # try: find(goal - a) ~> for b in find(goal - a):',
        'looks: 5 ways: 5',
      ),
      'The same five ways. With 20 weights on each side, it’s a million questions instead of a trillion comparisons.',
    ),
  ],
  3084: [
    hands(
      'Until nothing crosses',
      'Green dots are towns. Wherever two roads cross, there’s a red dot. Tap one, and it gets untied.',
      sim('alUntie', {}, 'Untie the tour until there are *no* crossings left.', 'crossings=0'),
      'Each tap made the tour shorter, and you never had to think about the whole thing. Now press “Start over” and compare.',
    ),
    hands(
      'Turn a piece around',
      'Thirty towns at random. The program cuts out a piece of the tour and puts it back in. But it puts it back the same way.',
      js(
        `const spot = () => Math.random() * 100
const towns = Array.from({ length: 30 }, () => [spot(), spot()])
const way = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const length = (tour) =>
  tour.reduce((sum, town, i) => sum + way(town, tour.at(i - 1)), 0)

const turned = (piece) => piece // try: [...piece].reverse()

let tour = towns
console.log('before: ' + Math.round(length(tour)) + ' km')
let better = true
while (better) {
  better = false
  for (let i = 0; i < 29; i++)
    for (let j = i + 2; j <= 30; j++) {
      const piece = turned(tour.slice(i, j))
      const next = [...tour.slice(0, i), ...piece, ...tour.slice(j)]
      if (length(next) > length(tour) - 0.001) continue
      tour = next
      better = true
    }
}
console.log('after: ' + Math.round(length(tour)) + ' km')`,
        'Turn the piece around.',
        'const turned = (piece) => piece // try: [...piece].reverse() ~> const turned = (piece) => [...piece].reverse()',
        '/after: [3-7]\\d\\d km/',
      ),
      'Run it a few times. It’s different towns each time, and about a third of the length remains. Trying all tours would take longer than the universe has existed.',
    ),
  ],
  3085: [
    hands(
      'Peace at the table',
      'Twelve guests and nine feuds, and somebody put all of them side by side. Swap guests until the table is green.',
      sim('alSeats', {}, 'Seat them so that there’s *no* trouble left.', 'trouble=0'),
      'Three swaps can do it. You didn’t go through all orders, and neither would a good program.',
    ),
    hands(
      'The table is round',
      'The program seats one guest after the other and takes a guest back if it doesn’t work. Look at the first and the last one.',
      python(
        `guests = ["Ana", "Leo", "Pia", "Vesna", "Nils", "Rosa", "Timo", "Mara"]
feuds = ["Ana Leo", "Leo Pia", "Pia Vesna", "Nils Rosa", "Ana Mara",
         "Timo Mara", "Ana Timo"]

def trouble(a, b):
    return a + " " + b in feuds or b + " " + a in feuds

def seat(table):
    if len(table) == len(guests):
        closed = True  # try: not trouble(table[-1], table[0])
        return table if closed else None
    for guest in guests:
        if guest in table or table and trouble(table[-1], guest):
            continue
        full = seat(table + [guest])
        if full:
            return full

table = seat([])
print(" – ".join(table))
print("and around the corner:", table[-1], "next to", table[0])
print("trouble there!" if trouble(table[-1], table[0]) else "all good")`,
        'Check the place where the circle closes.',
        'closed = True  # try: not trouble(table[-1], table[0]) ~> closed = not trouble(table[-1], table[0])',
        'all good',
      ),
      'Add a feud, and run it again. With too many of them, there’s no plan at all, and you’ll see an error instead of a table.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
