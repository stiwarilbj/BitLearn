import { hands, sim, box, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1097: [
    hands(
      'Three colors are enough',
      'Pick a color and tap a region. Neighbors that touch have to be different, and clashes light up right away. It’s easy in the beginning, and then it gets tight.',
      sim(
        'regions',
        { map: 0, colors: 3, hand: true },
        'Color all regions without a single clash.',
        'colored>=11 clashes=0',
      ),
    ),
    hands(
      'The rules are just a list',
      'Three blanks, their choices, and three rules. This program is as simple as it gets: it tries everything and prints what fits.',
      python(
        `days = ["Mon", "Tue", "Wed"]

rules = [
    lambda ana, ben, cy: ana != ben,
    lambda ana, ben, cy: ben != cy,
    lambda ana, ben, cy: cy != "Wed",
    # try adding: ana == "Tue"
]

fits = 0
for ana in days:
    for ben in days:
        for cy in days:
            if all(rule(ana, ben, cy) for rule in rules):
                fits += 1
                print("Ana", ana, " Ben", ben, " Cy", cy)
print(fits, "plans fit")`,
        'Add a rule: Ana can only come on Tuesday.',
        '# try adding: ana == "Tue" ~> lambda ana, ben, cy: ana == "Tue",',
        '/^Ana Tue.*\\n.*\\n.*\\n3 plans fit/',
      ),
    ),
  ],
  1098: [
    hands(
      'Watch it erase',
      'The computer simply goes from region to region and tries the colors in order. Search until it’s done, and look at the number of attempts.',
      sim('regions', { map: 0, colors: 3, news: 'none' }, 'Let it finish the map.', 'done=1'),
    ),
    hands(
      'Backtracking in ten lines',
      'Five regions, their neighbors, and a function that calls itself. When nothing fits, it returns `False`, and the one before tries its next color.',
      python(
        `colors = ["blue", "green"]  # try adding "yellow"
next_to = {"West": ["North", "South"],
           "North": ["West", "South", "East"],
           "South": ["West", "North", "East"],
           "East": ["North", "South"], "Island": []}
map_ = {}
tries = 0

def fill(regions):
    global tries
    if not regions:
        return True
    for color in colors:
        tries += 1
        if all(map_.get(n) != color for n in next_to[regions[0]]):
            map_[regions[0]] = color
            if fill(regions[1:]):
                return True
            del map_[regions[0]]   # erase it and go on
    return False
print(map_ if fill(list(next_to)) else "impossible")
print(tries, "tries")`,
        'Allow `"yellow"` as well.',
        '["blue", "green"] ~> ["blue", "green", "yellow"]',
        "/'East': 'blue'/",
      ),
    ),
  ],
  1099: [
    hands(
      'Tell the neighbors',
      'Now each region has its own list of colors that are still possible. The dots show it. If a color’s taken, it disappears from the neighbors’ lists.',
      sim(
        'regions',
        { map: 0, colors: 3, news: 'none' },
        'Finish the map with at most 100 attempts.',
        'done=1 tries<=100',
      ),
    ),
    hands(
      'What can still go here?',
      'A small sudoku with the numbers 1 to 4. The program fills in every cell that has just one choice left, and crosses that number out for the neighbors. One more clue sets off a chain reaction.',
      js(
        `const rows = ['1...',
  '....', // try '...2'
  '2...',
  '...3'].map((row) => [...row])

let filled = 0
let news = true
while (news) {
  news = false
  for (const [r, c] of emptyCells(rows)) {
    // What its row, its column and its box still allow
    const left = possible(rows, r, c)
    if (left.length !== 1) continue
    rows[r][c] = left[0]
    filled++
    news = true // the neighbors have one choice less now
  }
}
grid(rows, 'The sudoku')
console.log('filled in:', filled)
console.log('still open:', emptyCells(rows).length)`,
        "Give it one more clue: `'...2'` in the second row.",
        "  '....', // ~>   '...2', //",
        'still open: 0',
        `const box = (n) => n >> 1
const emptyCells = (rows) => rows.flatMap((row, r) =>
  row.map((v, c) => (v === '.' ? [r, c] : null))).filter(Boolean)
const possible = (rows, r, c) => ['1', '2', '3', '4'].filter((n) =>
  !rows.some((row, y) => row.some((v, x) => v === n &&
    (y === r || x === c || (box(y) === box(r) && box(x) === box(c))))))`,
      ),
    ),
  ],
  1100: [
    hands(
      'The tightest one first',
      'Don’t change anything about the crossing out. It’s only about the *order* now. “Fewest options first” always takes the region with the shortest list.',
      sim(
        'regions',
        { map: 0, colors: 3, news: 'next', few: false },
        'Finish it with at most 20 attempts.',
        'done=1 tries<=20',
      ),
    ),
    hands(
      'Who gets which day?',
      'Five people, each with their own free days, and everybody gets a day of their own. The program counts its attempts, and `sort` decides who’s first.',
      python(
        `free = {"Ana": "Mon Tue Wed Thu Fri", "Ben": "Mon Tue Wed Thu",
        "Cy": "Tue Wed Mon", "Dee": "Mon Tue", "Eli": "Mon"}
hardest_first = False  # try True

people = list(free)
if hardest_first:   # shortest list of days first
    people.sort(key=lambda p: len(free[p].split()))
tries = 0

def plan(i, days):
    global tries
    if i == len(people):
        return days
    for day in free[people[i]].split():
        tries += 1
        if day not in days:
            found = plan(i + 1, days + [day])
            if found: return found

for person, day in zip(people, plan(0, [])):
    print(person, day)
print(tries, "tries")`,
        'Start with the hardest one: `True`.',
        'hardest_first = False ~> hardest_first = True',
        '/\\n1\\d tries/',
      ),
    ),
  ],
  1101: [
    hands(
      'This map can’t work',
      'Three colors aren’t enough for this one. The question is how soon the computer notices. Compare “Just try” with “Pass it on”.',
      sim(
        'regions',
        { map: 1, colors: 3, news: 'none' },
        'Prove with at most 20 attempts that it’s impossible.',
        'impossible=1 tries<=20',
      ),
    ),
    hands(
      'Let the news travel',
      'Four appointments, one after the other, on the days 1 to 6. The program crosses out what can’t be, until nothing changes anymore. Nobody ever guesses.',
      python(
        `days = 6  # try 4
left = {name: list(range(1, days + 1))
        for name in ["Ana", "Ben", "Cy", "Dee"]}
before = [("Ana", "Ben"), ("Ben", "Cy"), ("Cy", "Dee")]

rounds, news = 0, True
while news:
    news = False
    rounds += 1
    for a, b in before:   # a has to come before b
        ok_a = [d for d in left[a] if d < max(left[b])]
        ok_b = [d for d in left[b] if d > min(left[a])]
        if ok_a != left[a] or ok_b != left[b]:
            news = True   # somebody else may care
        left[a], left[b] = ok_a, ok_b

for name in left:
    print(name, left[name])
print("rounds:", rounds)`,
        'There are only `4` days. What’s left now?',
        'days = 6 ~> days = 4',
        'Ben [2]',
      ),
    ),
  ],
  1102: [
    hands(
      'One exam after another',
      'Nine exams, thrown into four time slots at random. The numbers show how many students would have to be in two places at once. Move one exam after another.',
      sim('exams', { slots: 4 }, 'Repair the plan until there are no clashes left.', 'clashes=0'),
    ),
    hands(
      'Thirty queens in a moment',
      'All queens start at random, one in each column. Then the program keeps picking one that’s under attack and moves it to its best row.',
      python(
        `import random
random.seed(3)
n = 8  # try 30

rows = [random.randrange(n) for _ in range(n)]
def attacks(col, row):  # how many others could take it?
    return sum(c != col and (rows[c] == row or
               abs(rows[c] - row) == abs(c - col))
               for c in range(n))

moves = 0
while moves < 2000:
    bad = [c for c in range(n) if attacks(c, rows[c])]
    if not bad:
        break
    col = random.choice(bad)
    # The best row, and any of them if there's a tie
    rows[col] = min(range(n), key=lambda r:
                    (attacks(col, r), random.random()))
    moves += 1
print(n, "queens placed after", moves, "moves")`,
        'Place `30` queens.',
        'n = 8 ~> n = 30',
        '30 queens placed',
      ),
    ),
  ],
  1103: [
    hands(
      'No two in a row, please',
      'The plan has no clashes now, but many students have two exams right after each other. That isn’t forbidden, just annoying. Give it more room and move exams with a tap.',
      sim(
        'exams',
        { slots: 4, wish: true, spread: false },
        'Find a plan without clashes in which at most 25 students have two in a row.',
        'clashes=0 wishes<=25',
      ),
    ),
    hands(
      'The cheapest shift plan',
      'Three shifts, three people, and a price for everything that somebody would rather not do. The program goes through all plans and takes the cheapest one.',
      js(
        `// Points for each unmet wish: [morning, evening, night]
const dislikes = {
  Ana: [2, 3, 1], // try [2, 3, 9]
  Ben: [1, 0, 6],
  Cy: [5, 1, 4],
}
const [ana, ben, cy] = Object.values(dislikes)

let best = { cost: Infinity }
for (const a of [0, 1, 2])
  for (const b of [0, 1, 2])
    for (const c of [0, 1, 2]) {
      if (a === b || b === c || a === c) continue // hard rule
      const cost = ana[a] + ben[b] + cy[c] // soft ones
      if (cost < best.cost) best = { cost, plan: [a, b, c] }
    }
const names = ['morning', 'evening', 'night']
Object.keys(dislikes).forEach((who, i) =>
  console.log(who + ': ' + names[best.plan[i]]))
console.log('cost', best.cost)`,
        'Ana can’t stand nights anymore: `9` instead of `1`.',
        'Ana: [2, 3, 1] ~> Ana: [2, 3, 9]',
        '/Ana: morning/',
      ),
    ),
  ],
  1104: [
    hands(
      'Three slots, says the dean',
      'The dean would like to be done in three slots. Try it. Sometimes the most important result is knowing that something isn’t going to work.',
      sim(
        'exams',
        { slots: 3, wish: false },
        'Find a plan without clashes, with as few slots as possible.',
        'clashes=0 slots<=4',
      ),
    ),
    hands(
      'Find the clashes with SQL',
      'The sign-ups are in a database, and one query finds everyone who’d have to write two exams at once. The first line moves an exam.',
      sql(
        `-- Move one exam to another slot
UPDATE plan SET slot = 1 WHERE exam = 'Chem';

SELECT a.student, a.exam, b.exam AS and_also, p.slot
FROM signups a
JOIN signups b ON b.student = a.student AND a.exam < b.exam
JOIN plan p ON p.exam = a.exam
JOIN plan q ON q.exam = b.exam
WHERE p.slot = q.slot   -- the same time`,
        'Move Chem to slot `3` and see whether it’s any better.',
        'SET slot = 1 ~> SET slot = 3',
        '/slot\\nBen/',
        `signups(student, exam): Ana, Algebra; Ana, Chem; Ben, Biology; Ben, Drama; Cy, Algebra; Cy, Biology; Cy, Chem
plan(exam, slot): Algebra, 1; Biology, 2; Chem, 2; Drama, 2`,
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
