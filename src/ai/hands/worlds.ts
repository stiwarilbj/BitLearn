import { hands, sim, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1057: [
    hands(
      'Eliza asks back',
      'One of the first chatbots, from 1966, only turned your own words around. Some people told it their troubles for hours. Now say something it has no rule for.',
      python(
        `said = "I am tired of the rain"  # try "The rain is cold"

# Find a phrase and turn the rest into a question.
rules = {"I am": "How long have you been",
         "I feel": "Why do you feel",
         "my mother": "What else do you know about"}

answer = "Please go on."
for phrase, reply in rules.items():
    if phrase in said:
        rest = said.split(phrase)[1].strip()
        answer = reply + " " + rest + "?"
        break

print("You:  ", said)
print("Eliza:", answer)`,
        'Say `"The rain is cold"`. None of the rules fits.',
        'said = "I am tired of the rain" ~> said = "The rain is cold"',
        'Eliza: Please go on.',
      ),
    ),
    hands(
      'Nobody told it the answer',
      'Eliza only knew ready-made replies. This program has never seen the amount before, and it still finds the fewest coins, because it *searches*.',
      python(
        `goal = 30  # cents, try 63
coins = [25, 10, 1]

# From every amount, go one coin further.
ways = {0: []}
line = [0]
for amount in line:
    for coin in coins:
        new = amount + coin
        if new <= goal and new not in ways:
            ways[new] = ways[amount] + [coin]
            line.append(new)

print(goal, "cents:", ways[goal])
print("amounts it looked at:", len(ways))`,
        'Ask for `63` cents.',
        'goal = 30 ~> goal = 63',
        '63 cents: [25, 25, 10, 1, 1, 1]',
      ),
    ),
  ],
  1058: [
    hands(
      'A thermostat is an agent, too',
      'It senses one number and has two actions. With a single limit, it switches back and forth all the time. A gap between “too cold” and “warm enough” calms it down.',
      python(
        `too_cold = 20
warm = 20  # try 22

temp = 18.0
heating = False
switched = 0
curve = []
for minute in range(60):
    before = heating
    if temp < too_cold:   # sense and decide
        heating = True
    elif temp >= warm:
        heating = False
    switched += heating != before
    temp += 0.5 if heating else -0.3  # the world changes
    curve.append(round(temp, 1))

chart({"temperature": curve}, "One hour")
print("switched", switched, "times")`,
        'Let it heat until `22` before it stops.',
        'warm = 20 ~> warm = 22',
        'switched 9 times',
      ),
    ),
    hands(
      'It sees one square',
      'This robot only notices the square it’s standing on. If that one is clean, it rolls on at random. Make more dirt if you like.',
      sim(
        'rooms',
        { mind: 'reflex' },
        'Let it clean four squares, and look at the points while it does.',
        'cleaned>=4',
      ),
    ),
  ],
  1059: [
    hands(
      'The robot that empties its bag',
      'Two robots, two hours. One of them cleans the floor and stops. The other one has understood what it gets its points for.',
      python(
        `rule = "dirt picked up"  # try "clean floor"

# Each letter is an hour: v = vacuum, d = dump, . = rest
robots = {"honest": "vv......", "clever": "vvdvdvdv"}

for name, night in robots.items():
    floor, bag, picked = 2, 0, 0
    clean_hours = 0
    for hour in night:
        if hour == "v" and floor:
            floor, bag, picked = floor - 1, bag + 1, picked + 1
        if hour == "d":
            floor, bag = floor + 1, bag - 1
        clean_hours += floor == 0
    points = picked if rule == "dirt picked up" else clean_hours
    print(name, "robot:", points, "points")`,
        'Pay for a `"clean floor"` instead.',
        'rule = "dirt picked up" ~> rule = "clean floor"',
        'honest robot: 7 points',
      ),
    ),
    hands(
      'Who’s the best driver?',
      'A delivery service ranks its drivers. Whoever is on top gets a bonus, so the formula decides how everybody is going to drive tomorrow.',
      js(
        `const drivers = [
  { name: 'Ana', parcels: 90, damaged: 1, speeding: 0 },
  { name: 'Bo', parcels: 130, damaged: 12, speeding: 9 },
  { name: 'Cy', parcels: 105, damaged: 2, speeding: 1 },
]
const minusPerDamage = 0 // try 5

// More parcels are good. What else should count?
const points = (d) => d.parcels - minusPerDamage * d.damaged

drivers.sort((a, b) => points(b) - points(a))
for (const d of drivers) console.log(d.name, points(d))
console.log('The bonus goes to', drivers[0].name)`,
        'Take `5` points off for every damaged parcel.',
        'const minusPerDamage = 0 ~> const minusPerDamage = 5',
        'The bonus goes to Cy',
      ),
    ),
  ],
  1060: [
    hands(
      'The cat doesn’t wait',
      'This robot remembers where it has been, and thinks that clean squares stay clean. That’s true in an empty office. But now there’s a cat.',
      sim(
        'rooms',
        { mind: 'memory', cat: true },
        'Let it finish. It goes to sleep convinced that everything is clean.',
        'stopped=1 dirty>=3',
      ),
    ),
    hands(
      'With eyes closed',
      'The robot has a perfect plan for eight steps. But the floor is slippery, and it doesn’t look up. What if it checks after each step?',
      python(
        `import random
random.seed(5)
looks = False  # try True
slippery = 0.2  # one step in five doesn't work

arrived = 0
for trial in range(1000):
    place = 0
    for step in range(10):
        # Without looking, it believes that every step worked.
        believed = place if looks else step
        if believed < 8 and random.random() > slippery:
            place += 1
    arrived += place == 8

print("arrived in", round(arrived / 10), "of 100 tries")`,
        'Let it look: set `looks` to `True`.',
        'looks = False ~> looks = True',
        '/arrived in 6\\d of 100/',
      ),
    ),
  ],
  1061: [
    hands(
      'Stuck between two walls',
      'The rule sounds fine: turn around whenever you hit a wall. In a hallway with a door in the middle, it never leaves. One remembered fact is enough to fix it.',
      python(
        `remembers = False  # try True

hallway = "#...D...#"   # D is an open door
place, direction = 2, 1
been = set()

for step in range(1, 31):
    # The door only looks interesting once both walls are known.
    if hallway[place] == "D" and len(been) == 2:
        print("out through the door after", step, "steps")
        break
    if hallway[place + direction] == "#":
        if remembers:
            been.add(direction)
        direction = -direction
    place += direction
else:
    print("still going back and forth after 30 steps")`,
        'Switch the memory on.',
        'remembers = False ~> remembers = True',
        'out through the door',
      ),
    ),
    hands(
      'The turnstile knows one thing',
      'A turnstile gets by with a tiny memory: locked or open. Without it, it couldn’t tell whether somebody has already paid.',
      js(
        `const events = ['push', 'coin', 'push', 'push'] // add another 'coin'

let state = 'locked' // that's all it remembers
let inside = 0

for (const e of events) {
  if (e === 'coin') state = 'open'
  if (e === 'push' && state === 'open') {
    inside += 1
    state = 'locked'
  }
  console.log(e, '->', state)
}
console.log(inside + ' inside')`,
        'Pay again before the last push, so that two people get in.',
        "'coin', 'push', 'push'] ~> 'coin', 'push', 'coin', 'push']",
        '2 inside',
      ),
    ),
  ],
  1062: [
    hands(
      'One number for each way',
      'The function `utility` turns minutes, dollars and delays into a single number. The agent takes the way with the highest one.',
      js(
        `const ways = [
  { name: 'bus', dollars: 4, minutes: 90, late: 0 },
  { name: 'train', dollars: 15, minutes: 60, late: 10 },
  { name: 'taxi', dollars: 40, minutes: 30, late: 5 },
]
const perMinute = 0.2 // dollars, try 1

const utility = (w) =>
  -w.dollars - perMinute * (w.minutes + w.late)

ways.sort((a, b) => utility(b) - utility(a))
for (const w of ways) console.log(w.name, utility(w).toFixed(0))
console.log('takes the ' + ways[0].name)`,
        'You’re in a hurry: a minute is worth `1` dollar.',
        'const perMinute = 0.2 ~> const perMinute = 1',
        'takes the taxi',
      ),
    ),
    hands(
      'Sort flights by what you care about',
      'Travel sites sort by price, because it’s simple. In SQL, you can sort by a formula of your own. At the moment, a stopover costs nothing.',
      sql(
        `-- What a flight really costs you
SELECT airline, price, hours, stops,
       price + 20 * hours + 0 * stops AS feels_like
FROM flights
ORDER BY feels_like
LIMIT 3`,
        'Make each stop feel like `100` dollars.',
        '0 * stops ~> 100 * stops',
        '/airline.*\\nDirectAir/',
        `flights(airline, price, hours, stops): Hopper, 210, 11, 2; DirectAir, 340, 6, 0; Midway, 260, 9, 1; Skyline, 390, 6, 0`,
      ),
    ),
  ],
  1063: [
    hands(
      'Should you insure the phone?',
      'A new phone costs $900, and insuring it costs $120 a year. The program works out the average for both choices. It all depends on how clumsy you are.',
      python(
        `chance_broken = 0.05  # try 0.2
phone = 900
insurance = 120

# What each choice costs on average, per year
without = chance_broken * phone
covered = insurance

chart({"without": without, "insured": covered}, "Dollars a year")
print("without:", round(without), " insured:", covered)
print("better:", "insure it" if covered < without
      else "keep the money")`,
        'You drop things a lot: set the chance to `0.2`.',
        'chance_broken = 0.05 ~> chance_broken = 0.2',
        'better: insure it',
      ),
    ),
    hands(
      'Once is luck, a thousand times isn’t',
      'You win $25 with a chance of 50%, and lose $20 otherwise. On average, that’s $2.50 in your favor. Play it only once, and you know nothing about whether it’s a good bet.',
      js(
        `const times = 1 // try 2000

// Repeatable luck, so everyone sees the same games
let seed = 7
const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647

let money = 0
const curve = [0]
for (let i = 0; i < times; i++) {
  money += roll() < 0.5 ? 25 : -20
  if (i % 20 === 0) curve.push(money)
}
chart({ money: curve }, 'Every 20 games')
console.log('average per game:', (money / times).toFixed(2))
console.log(money > 0 ? 'ahead' : 'behind')`,
        'Play `2000` times.',
        'const times = 1 ~> const times = 2000',
        '/average per game: [1-4]\\.\\d\\d\\nahead/',
      ),
    ),
  ],
  1064: [
    hands(
      'A night with the cat',
      'It’s your turn to choose. Every cleaned square brings 10 points, every step costs 1, and the cat keeps on making new dirt.',
      sim(
        'rooms',
        { mind: 'memory', cat: true },
        'Find the robot that gets 100 points in this office.',
        'points>=100',
      ),
    ),
    hands(
      'Back before the battery is empty',
      'The robot works until its battery is low, and then drives back. If it starts too late, it’s stranded in the hallway, and somebody has to carry it.',
      python(
        `go_home_at = 10  # percent, try 30

battery, place, cleaned = 100, 0, 0
while True:
    if battery <= go_home_at:
        # One percent for each meter back to the charger
        if battery >= place:
            print("home with", battery - place, "percent left")
        else:
            print("stranded", place - battery, "m from home")
        break
    place += 1          # one meter further away
    cleaned += 3
    battery -= 3        # driving and vacuuming

print("cleaned", cleaned, "square meters")`,
        'Turn back at `30` percent.',
        'go_home_at = 10 ~> go_home_at = 30',
        'home with 4 percent left',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
