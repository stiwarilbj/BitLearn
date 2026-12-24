import { hands, sim, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1145: [
    hands(
      'Rules against examples',
      'Which messages are urgent? The first way is a rule that somebody thought up. The second one counts words in ten old messages. More examples only help one of them.',
      python(
        `examples = 2  # try 10
old = [("server down again", 1), ("lunch at noon", 0),
       ("customers can't pay", 1), ("new coffee machine", 0),
       ("pay page broken", 1), ("photos from friday", 0),
       ("login broken for customers", 1), ("new door code", 0),
       ("server is slow", 1), ("coffee is empty", 0)][:examples]
new = [("customers can't log in", 1), ("login page is down", 1),
       ("server broken", 1), ("lunch on friday", 0),
       ("pay page is slow", 1), ("coffee and photos", 0)]

def rule(text):
    return "urgent" in text or "down" in text

def learned(text):   # each word votes, + for urgent, - for not
    votes = sum((1 if urgent else -1) for known, urgent in old
                for word in text.split() if word in known.split())
    return votes > 0

for way in (rule, learned):
    right = sum(way(text) == bool(urgent) for text, urgent in new)
    print(way.__name__, right, "of", len(new), "right")`,
        'Give it all `10` old messages.',
        'examples = 2 ~> examples = 10',
        'learned 6 of 6 right',
      ),
    ),
    hands(
      'Learned by heart',
      'Ten students, hours of practice and their results. The first program remembers each one exactly, and the second only looks at the rough direction. What counts is how they do with new students.',
      js(
        `const neighbors = 1 // how many it averages over, try 5
const known = [[1, 32], [2, 55], [3, 40], [4, 52], [5, 74],
  [6, 58], [7, 72], [8, 92], [9, 80], [10, 90]] // hours, points
const fresh = [[1.4, 38], [2.6, 46], [3.8, 55], [5.2, 62],
  [6.4, 68], [7.7, 78], [8.6, 84]] // students it's never seen

const guess = (hours) => {
  // Look at the most similar students and take their average.
  const near = [...known].sort(
    (a, b) => Math.abs(a[0] - hours) - Math.abs(b[0] - hours))
  const chosen = near.slice(0, neighbors)
  return chosen.reduce((s, [, p]) => s + p, 0) / neighbors
}
const off = (list) =>
  Math.round(list.reduce((s, [h, p]) => s + Math.abs(guess(h) - p), 0)
    / list.length)

chart({ known: off(known), fresh: off(fresh) }, 'Off by, in points')
console.log('known students: off by', off(known))
console.log('new students:   off by', off(fresh))`,
        'Take the average of `3` similar students.',
        'const neighbors = 1 ~> const neighbors = 3',
        '/new students: +off by [1-4]\\b/',
      ),
    ),
  ],
  1146: [
    hands(
      'Draw a line yourself',
      'This network has no layers in between, just two inputs and one neuron. Choose a connection and drag its weight, and watch the border turn. If you get tired of it, let it learn on its own.',
      sim(
        'net',
        { data: 'halves', layers: [] },
        'Separate all of the dots with this single neuron.',
        'accuracy>=99 neurons=0',
      ),
    ),
    hands(
      'The perceptron of 1958',
      'The whole learning is in a single line: if the answer’s wrong, shift the weights a bit. It goes through the examples again and again until all of them are right.',
      python(
        `rounds = 1  # try 10
# sun, wind, went to the beach?
days = [(8, 2, 1), (7, 5, 1), (9, 6, 1), (6, 1, 1), (3, 1, 0),
        (2, 6, 0), (4, 7, 0), (5, 8, 0), (3, 4, 0), (5, 2, 1)]
sun_weight, wind_weight, limit = 0, 0, 0

for r in range(rounds):
    wrong = 0
    for sun, wind, went in days:
        total = sun * sun_weight + wind * wind_weight - limit
        says = 1 if total > 0 else 0
        miss = went - says        # 0 if it's right
        wrong += abs(miss)
        # Nudge everything a little in the right direction
        sun_weight += miss * sun
        wind_weight += miss * wind
        limit -= miss * 8
    print("round", r + 1, "-", wrong, "wrong")

print("weights: sun", sun_weight, " wind", wind_weight)`,
        'Let it practice for `10` rounds.',
        'rounds = 1 ~> rounds = 10',
        '/round 10 - 0 wrong/',
      ),
    ),
  ],
  1147: [
    hands(
      'Fence in the island',
      'Blue in the middle, orange all around. One line isn’t enough here. Add a layer and neurons, press “Train”, and look at the small pictures: each neuron draws its own line.',
      sim(
        'net',
        { data: 'circle', layers: [] },
        'Get at least 95% of the dots right.',
        'accuracy>=95 neurons>=3',
      ),
    ),
    hands(
      'The light with two switches',
      'One neuron can’t manage this. Two in a row can: the first one notices when both switches are up, and the second one subtracts that. Nothing’s learned here, you can set the weights yourself.',
      js(
        `const both_counts = 0 // weight of the middle neuron, try -2

const neuron = (sum, limit) => (sum > limit ? 1 : 0)

const light = (a, b) => {
  // Fires only if both switches are up
  const both = neuron(a + b, 1.5)
  // Fires if one is up, unless the first neuron objects
  return neuron(a + b + both_counts * both, 0.5)
}

const wanted = { '00': 0, '01': 1, '10': 1, '11': 0 }
let right = 0
for (const key in wanted) {
  const [a, b] = [...key].map(Number)
  const ok = light(a, b) === wanted[key]
  if (ok) right++
  console.log(a, b, '-> light', light(a, b), ok ? 'ok' : 'wrong')
}
console.log(right, 'of 4 right')`,
        'Let the middle neuron object: `-2`.',
        'const both_counts = 0 ~> const both_counts = -2',
        '4 of 4 right',
      ),
    ),
  ],
  1148: [
    hands(
      'Slide the window',
      'Nine numbers slide over the picture. On the right, you see where the sum is high. Choose one of the ready-made windows, or type in your own numbers. If they add up to zero, plain areas stay dark.',
      sim(
        'stencil',
        { picture: 'house', window: 'same' },
        'Change the numbers so that only edges light up, and plain areas stay at zero.',
        'sum=0 lit>=20',
      ),
    ),
    hands(
      'A window in a few lines',
      'The same thing as a program. Two loops slide the window, and two more go through its nine numbers. This window looks for upright edges, so the flat roof isn’t noticed.',
      python(
        `picture = ["........",
           ".######.",
           ".#....#.",
           ".#....#.",
           ".######.",
           "........"]
find = "upright"  # try "flat"
window = {"upright": [[-1, 1, 0], [-1, 1, 0], [-1, 1, 0]],
          "flat": [[-1, -1, -1], [1, 1, 1], [0, 0, 0]]}[find]

rows = []
for y in range(1, 5):
    rows.append([])
    for x in range(1, 7):
        total = 0
        for dy in range(3):        # the nine places
            for dx in range(3):
                lit = picture[y + dy - 1][x + dx - 1] == "#"
                total += lit * window[dy][dx]
        rows[-1].append(max(0, total))
grid(rows, "Where the window lights up")
print("top row:", rows[0])`,
        'Look for `"flat"` edges instead.',
        'find = "upright" ~> find = "flat"',
        'top row: [2, 3, 3, 3, 3, 2]',
      ),
    ),
  ],
  1149: [
    hands(
      'Instinct picks, thinking checks',
      'A tiny game of taking stones: take 1, 2 or 3, and whoever takes the last one wins. The program thinks a few moves ahead. If instinct sorts the moves first, it only needs to look at one or two of them.',
      js(
        `const keep = 3 // moves that instinct lets through, try 1
let looked = 0

// Instinct: leaving a multiple of 4 feels right.
const feeling = (left) => (left % 4 === 0 ? 1 : 0)

const wins = (stones) => {
  looked++
  const moves = [1, 2, 3].filter((m) => m <= stones)
    .sort((a, b) => feeling(stones - b) - feeling(stones - a))
    .slice(0, keep)
  // A move is good if the other one can't win after it.
  for (const m of moves)
    if (stones === m || !wins(stones - m)) return m
  return 0 // no good move
}

const move = wins(21)
console.log('take', move, 'of 21')
console.log('boards looked at:', looked)`,
        'Only let the best feeling through: `1`.',
        'const keep = 3 ~> const keep = 1',
        '/take 1 of 21\\nboards looked at: 1\\d\\b/',
      ),
    ),
    hands(
      'Thinking ahead without instinct',
      'This opponent has no instinct at all. When it’s done thinking, it plays random games to the end and counts who wins. Give it more games, and see how its moves get better.',
      sim(
        'four',
        { mind: 'random', plays: 10 },
        'Let it play at least 200 games per move, and make two moves against it.',
        'plays>=200 moves>=2',
      ),
    ),
  ],
  1150: [
    hands(
      'Turn a 7 into something else',
      'A small network reads this digit correctly. Change each dot by a few percent, first by chance and then aimed at its weak spot. To your eyes, it stays a 7.',
      sim(
        'fool',
        { digit: '7', aim: '1', by: 0, kind: 'random' },
        'Get it to read something wrong with a change of at most 15%.',
        'wrong=1 strength<=15',
      ),
    ),
    hands(
      'It learned the snow',
      'The examples say what’s in the photo: pointed ears, a long nose, snow. The program picks the feature that fits best. Look at which one that is, and what happens with a husky in winter.',
      python(
        `snow_everywhere = False  # try True
# (snow, long nose, yellow eyes) -> wolf?
photos = [((1, 1, 1), 1), ((1, 1, 0), 1), ((1, 0, 1), 1),
          ((1, 1, 1), 1), ((0, 0, 0), 0), ((0, 1, 0), 0),
          ((0, 0, 0), 0), ((0, 0, 1), 0)]
if snow_everywhere:   # now huskies were in the snow as well
    photos += [((1, 0, 0), 0), ((1, 0, 0), 0), ((0, 1, 1), 1),
               ((0, 1, 1), 1)]

names = ["snow", "long nose", "yellow eyes"]
fits = [sum(clues[i] == wolf for clues, wolf in photos)
        / len(photos) for i in range(3)]
for name, share in zip(names, fits):
    print(name, "is right in", round(100 * share), "%")

best = fits.index(max(fits))
print("it goes by:", names[best])
husky_in_winter = (1, 0, 0)
print("husky in the snow:", ["dog", "wolf"][husky_in_winter[best]])`,
        'Add photos where the snow no longer gives it away: `True`.',
        'snow_everywhere = False ~> snow_everywhere = True',
        'husky in the snow: dog',
      ),
    ),
  ],
  1151: [
    hands(
      'Move the bar',
      'Two groups of 100 people each. A score of 70 means the same in both: 70% pay it back. Move the bars, and watch what each kind of fair does to the others, and to the profit.',
      sim(
        'fair',
        { bars: [70, 70] },
        'Give good payers in both groups nearly the same chance, at most 5 points apart.',
        'miss<=5',
      ),
    ),
    hands(
      'It finds out anyway',
      'The group isn’t in the data anymore. But the zip code is, and in this city, people don’t live mixed. The query shows how well you can tell the group from the zip code alone.',
      sql(
        `-- Can you tell the group from the zip code?
SELECT zip,
       COUNT(*) AS people,
       ROUND(100.0 * SUM(grp = 'A') / COUNT(*)) AS percent_a,
       ROUND(100.0 * SUM(loan) / COUNT(*)) AS got_a_loan
FROM people
GROUP BY zip
ORDER BY percent_a DESC`,
        'Group by `grp` instead of `zip`, in both places, and look at the loans.',
        'SELECT zip ~> SELECT grp\nGROUP BY zip ~> GROUP BY grp',
        '/B \\| 8 \\| 0 \\| 25/',
        `people(zip, grp, loan): 10001, A, 1; 10001, A, 1; 10001, A, 0; 10001, A, 1; 10001, B, 1; 10002, B, 0; 10002, B, 0; 10002, B, 1; 10002, B, 0; 10002, A, 0; 10003, A, 1; 10003, A, 1; 10003, B, 0; 10003, B, 0; 10003, A, 1; 10003, B, 0`,
      ),
    ),
  ],
  1152: [
    hands(
      'Fast or calm?',
      'Forty normal days, and then demand jumps from 50 to 150. The program compares a forecast that looks back a certain number of days with what people really bought.',
      python(
        `import random
random.seed(3)
look_back = 28  # days, try 5

bought = [50 + random.gauss(0, 5) for _ in range(40)]
bought += [150 + random.gauss(0, 5) for _ in range(20)]

forecast = []
for day in range(60):
    known = bought[max(0, day - look_back):day] or [50]
    forecast.append(sum(known) / len(known))

chart({"bought": bought, "forecast": forecast}, "Toilet paper")
off = [abs(b - f) for b, f in zip(bought, forecast)]
print("off on normal days:", round(sum(off[5:40]) / 35, 1))
print("off after the jump:", round(sum(off[40:]) / 20, 1))
late = [d for d in range(60) if d >= 40 and forecast[d] > 135]
print("caught up after", late[0] - 40 if late else "20+", "days")`,
        'Only look back `5` days.',
        'look_back = 28 ~> look_back = 5',
        'caught up after 5 days',
      ),
    ),
    hands(
      'The plan was perfect yesterday',
      'The arrows are settled, and everything’s fine. Then something blocks the short way: tap a square to build a wall there. The old arrows run right into it. Calculate again, and it finds another way.',
      sim(
        'worth',
        { plot: 'cliff', slip: 0, price: 4, later: 95 },
        'Block the way along the drops, and let it find the long way home.',
        'settled=1 home=1 pits<3 slip=0',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
