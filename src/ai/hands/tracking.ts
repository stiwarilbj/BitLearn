import { hands, sim, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  1129: [
    hands(
      'Thirty days of weather',
      'A table with two numbers makes all the weather in this town. The program multiplies day by day, and the curve shows how the start is forgotten.',
      python(
        `sun_after_sun = 0.8
sun_after_rain = 0.4
sun = 1.0  # today it's sunny, try 0.0

curve = [sun]
for day in range(10):
    # Two ways to get a sunny day: from sun and from rain
    sun = sun * sun_after_sun + (1 - sun) * sun_after_rain
    curve.append(round(sun, 3))

chart(curve, "Chance of sun, day by day")
print("tomorrow:   ", round(100 * curve[1]), "%")
print("in ten days:", round(100 * curve[10]), "%")`,
        'Start with a rainy day: `0.0`.',
        'sun = 1.0 ~> sun = 0.0',
        '/tomorrow: +40 %\\nin ten days: 67 %/',
      ),
    ),
    hands(
      'Text from a chain',
      'This chain has read a few sentences and only remembers which word came after which. It continues a text, one word at a time. It looks no further back than one word.',
      python(
        `import random
random.seed(2)
text = "the cat sat on the mat the dog sat on the cat"
start = "the"  # try "dog"

follows = {}
words = text.split()
for a, b in zip(words, words[1:]):
    follows.setdefault(a, []).append(b)

for word in follows:
    print(word, "->", ", ".join(follows[word]))

line = [start]
while len(line) < 8 and line[-1] in follows:
    # Only the last word counts.
    line.append(random.choice(follows[line[-1]]))
print(" ".join(line))`,
        'Start with `"dog"`.',
        'start = "the" ~> start = "dog"',
        'dog sat on the',
      ),
    ),
  ],
  1130: [
    hands(
      'Two layers, one hidden',
      'The program makes up the weather and the umbrellas for two weeks. In the basement, you only see the second line. How well can you tell the first one from it?',
      python(
        `import random
random.seed(11)
umbrella_in_rain = 0.6   # try 0.95
umbrella_in_sun = 0.2

rain, weather, seen = False, "", ""
for day in range(200):
    # The hidden layer: like yesterday, 7 times out of 10
    if random.random() > 0.7:
        rain = not rain
    # The visible layer depends on the hidden one
    chance = umbrella_in_rain if rain else umbrella_in_sun
    weather += "R" if rain else "."
    seen += "U" if random.random() < chance else "."

print("hidden: ", weather[:28])
print("visible:", seen[:28])
same = sum((w == "R") == (s == "U") for w, s in zip(weather, seen))
print("umbrella matches rain on", same // 2, "% of the days")`,
        'In the rain, the boss nearly always has the umbrella: `0.95`.',
        'umbrella_in_rain = 0.6 ~> umbrella_in_rain = 0.95',
        '/matches rain on 8\\d %/',
      ),
    ),
    hands(
      'Where am I in this hallway?',
      'A robot in a round hallway with a few doors. It knows the map, but not where it stands. Its eyes only tell a door from a bare wall, and sometimes, they’re wrong.',
      sim(
        'locate',
        { good: 90, slip: 0 },
        'Look and move until the robot is at least 90% sure.',
        'sure>=90',
      ),
    ),
  ],
  1131: [
    hands(
      'Predict and correct',
      'The guard in the basement, as a program. Each day has the two steps: first the night blurs the belief, and then the umbrella sharpens it.',
      python(
        `days = "UU."  # U is an umbrella, try "UU.UUUUU"
rain = 0.5
curve = []

for day in days:
    # Predict: rain stays with 70%, and starts with 30%
    if curve:
        rain = rain * 0.7 + (1 - rain) * 0.3
    # Correct: how well does what we see fit?
    if day == "U":
        yes, no = rain * 0.9, (1 - rain) * 0.2
    else:
        yes, no = rain * 0.1, (1 - rain) * 0.8
    rain = yes / (yes + no)
    curve.append(round(100 * rain))
    print(day, "->", curve[-1], "% rain")

chart(curve, "How sure is the guard?")`,
        'Add a week with umbrellas: `"UU.UUUUU"`.',
        'days = "UU." ~> days = "UU.UUUUU"',
        '/(U -> \\d+ % rain\\n){4}U -> (89|90) % rain/',
      ),
    ),
    hands(
      'On a slippery floor',
      'The same hallway, but now steps go wrong: sometimes the robot doesn’t move, and sometimes it slides too far. Each move blurs the bars, and each look sharpens them.',
      sim('locate', { good: 90, slip: 20 }, 'Get to at least 75% even so.', 'sure>=75 slip>=20'),
    ),
  ],
  1132: [
    hands(
      'The best story',
      'For each day, the program only keeps the best story that ends in rain and the best one that ends in sun. All others are dropped, and it still finds the best of all.',
      python(
        `seen = "U.."  # try "U.U"
stay = {"R": {"R": 0.7, "s": 0.3}, "s": {"R": 0.3, "s": 0.7}}
show = {"R": {"U": 0.9, ".": 0.1}, "s": {"U": 0.2, ".": 0.8}}

# best[state] = how likely it is, and the story so far
best = {w: (0.5 * show[w][seen[0]], w) for w in "Rs"}
for clue in seen[1:]:
    new = {}
    for now in "Rs":
        # Which yesterday leads here best?
        p, story = max((best[y][0] * stay[y][now], best[y][1])
                       for y in "Rs")
        new[now] = (p * show[now][clue], story + now)
    best = new
    print({w: best[w][1] for w in best})

p, story = max(best.values())
print("seen", seen, "- best story:", story)`,
        'What if there’s an umbrella on the third day, too? `"U.U"`',
        'seen = "U.." ~> seen = "U.U"',
        'best story: RsR',
      ),
    ),
    hands(
      'Which road was it?',
      'A car drives along, and the GPS jumps around. Point by point, the program takes the nearest road. If changing roads has a price, the jumping stops.',
      js(
        `const changing = 0 // price for changing roads, try 8
const gps = [1, 2, 7, 1, 3, 2, 8, 9, 8, 10] // meters to the side
const roads = { Main: 0, Ramp: 10 }

let best = {}
for (const r in roads) best[r] = { cost: 0, way: [] }
for (const point of gps) {
  const next = {}
  for (const r in roads) {
    // From here, or over from the other road?
    const from = Object.keys(roads).map((o) => ({
      cost: best[o].cost + (o === r ? 0 : changing), way: best[o].way,
    })).sort((a, b) => a.cost - b.cost)[0]
    next[r] = { cost: from.cost + Math.abs(point - roads[r]),
      way: [...from.way, r] }
  }
  best = next
}
const way = Object.values(best).sort((a, b) => a.cost - b.cost)[0].way
console.log(way.join(' '))
const changes = way.filter((r, i) => i && r !== way[i - 1])
console.log('changes:', changes.length)`,
        'Changing roads costs `8`.',
        'const changing = 0 ~> const changing = 8',
        'changes: 1',
      ),
    ),
  ],
  1133: [
    hands(
      'Smooth out the jumps',
      'The sensor is off by about nine meters. At 100% trust, the estimate jumps along with it. At 0%, it no longer listens at all. Look for the best spot in between.',
      sim(
        'track',
        { noise: 9, trust: 100 },
        'Make the estimate at least 35% better than the raw measurements.',
        'gain>=35',
      ),
    ),
    hands(
      'The filter in eight lines',
      'An elevator stands still at 20 meters, and the sensor shakes. Nobody sets the weight. It follows from the doubt, and it gets smaller with every measurement.',
      python(
        `sensor_off = 4  # try 1
measured = [24, 17, 21, 15, 22, 19, 23, 18, 20, 21]

place, doubt = 0, 100   # no idea at the start
curve = []
for z in measured:
    # The more doubt, the more the measurement counts.
    weight = doubt / (doubt + sensor_off ** 2)
    place += weight * (z - place)
    doubt = (1 - weight) * doubt
    curve.append(round(place, 1))
    print(z, "- weight", round(weight, 2), "->", curve[-1])

chart({"measured": measured, "estimate": curve}, "Height")
print("doubt left:", round(doubt ** 0.5, 1), "m")`,
        'Use a better sensor, off by just `1`.',
        'sensor_off = 4 ~> sensor_off = 1',
        'doubt left: 0.3 m',
      ),
    ),
  ],
  1134: [
    hands(
      'A cloud finds the robot',
      'Each dot is a guess about where the robot is. It measures the distance to a beacon, and dots that don’t fit die out. With a single beacon, a whole circle fits.',
      sim(
        'swarm',
        { dots: 300, lights: 1 },
        'Add beacons and drive until the cloud sits on the robot.',
        'found=1 lights>=2 steps>=10',
      ),
    ),
    hands(
      'The three steps in a program',
      'A robot in a hallway of 100 meters measures how far it is to the end wall. The dots move, get a weight and are drawn again.',
      python(
        `import random, math
random.seed(4)
number = 5  # dots, try 500
robot = 20
dots = [random.uniform(0, 100) for _ in range(number)]

for step in range(8):
    robot += 5
    seen = 100 - robot + random.gauss(0, 2)
    # Move: the same step for all, with a little wobble
    dots = [d + 5 + random.gauss(0, 1) for d in dots]
    # Weigh: how well does each one explain what was seen?
    fit = [math.exp(-((100 - d - seen) / 4) ** 2) + 1e-9
           for d in dots]
    # Draw again: good ones come up more often
    dots = random.choices(dots, fit, k=number)

middle = sum(dots) / number
print("robot at", robot, " dots say", round(middle))
print("off by", round(abs(robot - middle)), "m")`,
        'Send `500` dots.',
        'number = 5 ~> number = 500',
        '/off by [01] m/',
      ),
    ),
  ],
  1135: [
    hands(
      'Picked up and carried away',
      'Let the cloud find the robot. Then carry it somewhere else and keep driving. Count the steps until it’s found again, first without fresh guesses and then with a few.',
      sim(
        'swarm',
        { dots: 300, lights: 3, fresh: false },
        'Carry the robot away, and let the cloud find it again.',
        'moved=1 found=1 steps>=10',
      ),
    ),
    hands(
      'Close the loop',
      'A robot drives around a block and is off by a bit at every step. At the end, it recognizes the start. The program shares the mistake out over the whole way.',
      js(
        `const recognized = false // try true
const steps = [[10, 0], [10, 1], [1, 10], [0, 10],
  [-9, 1], [-10, 0], [0, -9], [0, -10]] // slightly wrong

let x = 0, y = 0
let way = steps.map(([dx, dy]) => [x += dx, y += dy])
const gapX = x, gapY = y // should be 0, 0 at the end

if (recognized) // everyone gets a share, the last one the most
  way = way.map(([a, b], i) => {
    const share = (i + 1) / way.length
    return [a - gapX * share, b - gapY * share]
  })

for (const [a, b] of way) console.log(a.toFixed(1), b.toFixed(1))
const [ex, ey] = way.at(-1)
console.log('gap:', Math.hypot(ex, ey).toFixed(1), 'yards')`,
        'Let it recognize the start: `true`.',
        'const recognized = false ~> const recognized = true',
        'gap: 0.0 yards',
      ),
    ),
  ],
  1136: [
    hands(
      'Ten seconds without GPS',
      'Now there’s a tunnel on the way. The filter goes on by itself in there. If it trusted every jump before the tunnel, it drives off in the wrong direction.',
      sim(
        'track',
        { noise: 9, trust: 100, tunnel: true },
        'Set the trust so that the estimate is off by no more than 6.5 meters on average.',
        'error<=6.5 tunnel=1',
      ),
    ),
    hands(
      'Two roads side by side',
      'At the fork, both roads are possible. The app keeps two beliefs and lets each GPS point speak for the better one. It doesn’t decide until it’s sure enough.',
      js(
        `const sure = 0.6 // show the road from here on, try 0.95
const gps = [4, 2, 6, 7, 8, 9, 10, 11] // meters from the highway
const roads = { highway: 0, ramp: 10 }

let belief = { highway: 0.5, ramp: 0.5 }
let shown = null, switches = 0
for (const point of gps) {
  let sum = 0
  for (const r in roads) {
    // The closer the point is to the road, the better it fits.
    belief[r] *= Math.exp(-(((point - roads[r]) / 9) ** 2))
    sum += belief[r]
  }
  for (const r in roads) belief[r] /= sum
  const [road, p] = Object.entries(belief).sort((a, b) => b[1] - a[1])[0]
  if (p > sure && road !== shown) {
    if (shown) switches++
    shown = road
  }
  console.log(point, road, Math.round(100 * p) + '%', '-> shows', shown)
}
console.log('changed its mind', switches, 'times')`,
        'Only show a road above `0.95`.',
        'const sure = 0.6 ~> const sure = 0.95',
        'changed its mind 0 times',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
