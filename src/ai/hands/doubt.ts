import { hands, sim, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1121: [
    hands(
      'Is the forecaster any good?',
      'Twelve days with a forecast. If somebody says 70%, it should rain on about seven out of ten of those days. The program counts, and compares what was said with what happened.',
      python(
        `# What was said, and whether it really rained
days = [(70, True), (70, True), (70, False), (70, True),
        (30, False), (30, True), (30, False), (30, False),
        (90, True), (90, False), (90, False), (90, True)]
# try changing the last (90, False) to (90, True)

for said in (30, 70, 90):
    rained = [rain for percent, rain in days if percent == said]
    really = 100 * sum(rained) / len(rained)
    off = abs(said - really)
    print("said", said, "- it rained", round(really), "% of the time",
          "(good)" if off <= 15 else "(too sure)")`,
        'Let it rain on one more of the 90% days.',
        '(90, False), (90, False), (90, True)] ~> (90, False), (90, True), (90, True)]',
        '/said 90 .*75 .*good/',
      ),
    ),
    hands(
      'Count the cases that are left',
      '“Given that” simply means: only count the cases in which it’s true. The program goes through all 36 rolls of two dice.',
      js(
        `const rolls = []
for (let a = 1; a <= 6; a++)
  for (let b = 1; b <= 6; b++) rolls.push([a, b])

// What we already know about the roll
const known = ([a, b]) => true // try a === 6

const possible = rolls.filter(known)
const good = possible.filter(([a, b]) => a + b >= 10)

console.log('possible rolls:', possible.length)
console.log('10 or more:', good.length)
console.log('chance:',
  Math.round(100 * good.length / possible.length) + '%')`,
        'You’ve seen that the first die shows a six: `a === 6`.',
        '=> true // ~> => a === 6 //',
        'chance: 50%',
      ),
    ),
  ],
  1122: [
    hands(
      'A thousand people, one test',
      'Each dot is a person. The ones with a positive test have a ring. Look at how many of them really have it, and then try a second test for those who were positive.',
      sim(
        'screen',
        { rare: 10, catches: 90, alarms: 9, tests: 1 },
        'Make a positive result mean a chance of at least 50%.',
        'chance>=50',
      ),
    ),
    hands(
      'Bayes in four lines',
      'The function takes a belief and a clue, and returns the new belief. With the loop, one clue follows another, and the result of one round is the start of the next.',
      python(
        `belief = 0.01     # 1 in 100 has it
if_sick = 0.90    # how often a sick person tests positive
if_healthy = 0.09 # how often a healthy one does

def after_positive(belief):
    sick = belief * if_sick
    healthy = (1 - belief) * if_healthy
    return sick / (sick + healthy)   # share it out

curve = [1]
for test in range(1):  # try range(3)
    belief = after_positive(belief)
    curve.append(round(100 * belief))
    print("after test", test + 1, "-", round(100 * belief), "%")

chart(curve, "Belief in percent")`,
        'Do `3` tests in a row, all of them positive.',
        'range(1): ~> range(3):',
        'after test 3 - 91 %',
      ),
    ),
  ],
  1123: [
    hands(
      'Weigh the words',
      'Each word has a number that says how much more often it’s in spam. The program multiplies them one after the other and shows what it believes in between.',
      python(
        `message = "hello you have won"  # try adding "meeting"

# How many times more often in spam than in normal mail
weight = {"won": 20, "congratulations": 4, "free": 6,
          "hello": 1, "meeting": 0.2, "invoice": 0.5}

odds = 1.0   # 1 to 1 at the start
for word in message.split():
    odds *= weight.get(word, 1)   # unknown words don't count
    percent = 100 * odds / (1 + odds)
    print(word, "->", round(percent), "%")

print("spam" if percent > 90 else "keep it")`,
        'Write `"hello you have won meeting"`.',
        'message = "hello you have won" ~> message = "hello you have won meeting"',
        'keep it',
      ),
    ),
    hands(
      'Count the words in a database',
      'Where do those numbers come from? You count them. The `+ 1` makes sure that a word that’s never come up doesn’t turn everything into zero.',
      sql(
        `-- How many times more often is each word in spam?
SELECT word,
       in_spam, in_mail,
       ROUND((in_spam + 0) * 1.0 / (in_mail + 1), 2) AS weight
FROM words
ORDER BY weight DESC`,
        'Add 1 to the spam count as well: `in_spam + 1`.',
        'in_spam + 0 ~> in_spam + 1',
        'zucchini | 0 | 3 | 0.25',
        'words(word, in_spam, in_mail): won, 39, 1; free, 47, 7; hello, 19, 19; meeting, 2, 14; zucchini, 0, 3',
      ),
    ),
  ],
  1124: [
    hands(
      'What wet grass tells you',
      'Tap a circle and say what you’ve seen. The percentages in all the others change, no matter in which direction the arrows go.',
      sim(
        'belief',
        { net: 'lawn' },
        'Say something about the lawn, so that rain gets above 65%.',
        'rain>=65 seen>=1',
      ),
    ),
    hands(
      'The whole network in a program',
      'Four small tables, and a loop through all 16 worlds. It multiplies along the arrows and adds up the worlds that fit what was seen.',
      python(
        `# The chance of each thing, given its causes
def world_chance(cloudy, sprinkler, rain, wet):
    p = 0.5
    s = 0.1 if cloudy else 0.5
    r = 0.8 if cloudy else 0.2
    w = [0, 0.9, 0.99][sprinkler + rain]
    for happens, chance in ((sprinkler, s), (rain, r), (wet, w)):
        p *= chance if happens else 1 - chance
    return p

yes = no = 0
for n in range(16):
    cloudy, sprinkler, rain, wet = [n >> i & 1 for i in range(4)]
    if not wet:     # we know it's wet, try: if not wet or not rain
        continue
    if sprinkler:
        yes += world_chance(cloudy, sprinkler, rain, wet)
    else:
        no += world_chance(cloudy, sprinkler, rain, wet)
print("sprinkler was on:", round(100 * yes / (yes + no)), "%")`,
        'You also know that it rained: `if not wet or not rain:`.',
        'if not wet:     # ~> if not wet or not rain:  #',
        'sprinkler was on: 19 %',
      ),
    ),
  ],
  1125: [
    hands(
      'Clear the burglar',
      'The alarm’s going off, and the burglar is the main suspect. Find something that explains the alarm without them.',
      sim(
        'belief',
        { net: 'alarm', seen: 'alarm' },
        'Get the burglar below 5% while the alarm’s still ringing.',
        'alarm=100 burglar<=5',
      ),
    ),
    hands(
      'The gate that fools you',
      'School and sports are rolled separately here, so they have nothing to do with each other. Then the college only takes those who are good at one of them. Look at what happens to the averages.',
      js(
        `const gate = false // try true

let seed = 9
const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647
let people = Array.from({ length: 5000 }, () => ({
  school: Math.round(100 * roll()),
  sports: Math.round(100 * roll()), // no connection at all
}))
// The college only takes people who are great at something.
if (gate) people = people.filter((p) => p.school > 80 || p.sports > 80)

const average = (list) =>
  Math.round(list.reduce((s, p) => s + p.school, 0) / list.length)
const athletes = average(people.filter((p) => p.sports > 80))
const others = average(people.filter((p) => p.sports <= 80))

chart({ athletes, others }, 'Average in school')
console.log('athletes', athletes, ' others', others)`,
        'Put the gate in place: `true`.',
        'const gate = false ~> const gate = true',
        '/athletes 5\\d {2}others 9\\d/',
      ),
    ),
  ],
  1126: [
    hands(
      'Fifty mornings aren’t enough',
      'The network draws random mornings and throws away the ones that don’t fit. The number on the side is how far it’s off from the exact answer.',
      sim(
        'belief',
        { net: 'alarm', seen: 'alarm', samples: 50 },
        'Take enough samples to be at most 5 points off.',
        'samples>=1000 off<=5',
      ),
    ),
    hands(
      'Calculate by throwing darts',
      'Random points in a square. The share that lands inside the quarter circle gives you pi. Nobody would calculate pi like this, but it shows nicely how slowly the error shrinks.',
      python(
        `import random
random.seed(3)
darts = 100  # try 20000

inside = 0
curve = []
for i in range(1, darts + 1):
    x, y = random.random(), random.random()
    if x * x + y * y <= 1:
        inside += 1
    if i % (darts // 20) == 0:
        curve.append(round(4 * inside / i, 3))

chart(curve, "The estimate gets calmer")
print("pi is about", round(4 * inside / darts, 2))
print("off by", round(abs(4 * inside / darts - 3.14159), 3))`,
        'Throw `20000` darts.',
        'darts = 100 ~> darts = 20000',
        'off by 0.00',
      ),
    ),
  ],
  1127: [
    hands(
      'Seeing it and doing it',
      'First tell the network that you’ve *seen* the sprinkler running, and look at the rain. Then switch to “I did it myself”, and look again.',
      sim(
        'belief',
        { net: 'lawn', tool: true },
        'Turn on the sprinkler yourself. Rain should stay at 50%.',
        'forced=1 sprinkler=100 rain=50',
      ),
    ),
    hands(
      'Vitamins, watched and tested',
      'In this made-up world, vitamins do nothing at all. People who exercise live longer, and they also like to take vitamins. Let a coin decide who gets them.',
      python(
        `import random
random.seed(6)
coin = False  # try True

took, didnt = [], []
for person in range(20000):
    sporty = random.random() < 0.5
    if coin:
        vitamins = random.random() < 0.5
    else:                    # sporty people like vitamins
        vitamins = random.random() < (0.8 if sporty else 0.2)
    # Only exercise counts, vitamins aren't in here.
    age = random.gauss(84 if sporty else 78, 5)
    (took if vitamins else didnt).append(age)

a = sum(took) / len(took)
b = sum(didnt) / len(didnt)
chart({"vitamins": round(a, 1), "none": round(b, 1)}, "Age")
print("difference:", abs(round(a - b, 1)), "years")`,
        'Toss a coin for each person: `True`.',
        'coin = False ~> coin = True',
        '/difference: 0\\.[01] years/',
      ),
    ),
  ],
  1128: [
    hands(
      'The car won’t start',
      'The same idea in small. The battery and the tank are suspects. Say what else you can see from the driver’s seat, until the case is clear.',
      sim(
        'belief',
        { net: 'car', seen: 'dead' },
        'Find out enough to be at least 95% sure of the battery.',
        'battery>=95 dead=100',
      ),
    ),
    hands(
      'What do we check first?',
      'The network has given each suspect a chance. The program sorts them by chance per minute, and works out how long it takes on average to find the fault.',
      js(
        `const suspects = [
  { name: 'valve', chance: 0.48, minutes: 40 },
  { name: 'sensor', chance: 0.33, minutes: 1 },
  { name: 'leak', chance: 0.14, minutes: 5 },
  { name: 'pump', chance: 0.05, minutes: 25 },
]
const score = (s) => s.chance // try s.chance / s.minutes

suspects.sort((a, b) => score(b) - score(a))
let clock = 0
let average = 0
for (const s of suspects) {
  clock += s.minutes // checks add up until it's found
  average += s.chance * clock
  console.log(s.name + ', found after ' + clock + ' minutes')
}
console.log('on average: ' + Math.round(average) + ' minutes')`,
        'Sort by chance per minute: `s.chance / s.minutes`.',
        '=> s.chance // ~> => s.chance / s.minutes //',
        'on average: 27 minutes',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
