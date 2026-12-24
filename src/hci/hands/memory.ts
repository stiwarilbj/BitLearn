import { hands, sim, type Page } from '../../read/model.ts'
import { web } from '../../ux/measure.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1225: [
    hands(
      'Measure your own desk',
      'A code shows for a moment, and you type it from memory. Each time you get one right, the next is longer. Find your limit in one row, and then with the same digits in groups.',
      sim(
        'digits',
        {},
        'Get a code of 5 right in one row, and one of 6 in groups.',
        'plain>=5 grouped>=6',
      ),
    ),
    hands(
      'Cut a number into pieces',
      'Bank codes, phone numbers and tickets are easier to copy when they come in groups. The program changes only how a code looks, not what it is.',
      js(
        `const codes = ["482913", "77120956", "5021443908"]
const size = 10     // digits per group

for (const code of codes) {
  const groups = []
  for (let i = 0; i < code.length; i += size)
    groups.push(code.slice(i, i + size))
  // People read the spaces. The computer never needs them.
  console.log(groups.join(" "), "=", groups.length, "things to hold")
}`,
        'Make groups of `3` digits.',
        'size = 10 ~> size = 3',
        '482 913 = 2 things to hold',
      ),
    ),
  ],
  1226: [
    hands(
      'Ten words, two ways out',
      'Ten words go by, one at a time. First you write down what you remember, with no help at all. Then you see twenty words and pick the ones you’ve met. Compare the two numbers.',
      sim('recall', {}, 'Go through both rounds and compare them.', 'ends=1'),
    ),
    hands(
      'Give the empty field a hint',
      'This field expects an exact city name, so people have to know the spelling of Reykjavik. A list of suggestions turns that into something they only need to recognize.',
      web(
        `<style>
  label { font: 16px sans-serif }
  input { font: 16px sans-serif; padding: 8px; width: 200px }
</style>

<!-- The list exists, but the field doesn't know about it. -->
<label>Fly to <input id="city"></label>
<datalist id="cities">
  <option>Reykjavik <option>Riga <option>Rio de Janeiro
</datalist>`,
        'Connect them: give the field `list="cities"`, and type an R.',
        '<input id="city"> ~> <input id="city" list="cities">',
        'The field suggests 3 cities',
        `const n = document.querySelector('input').list?.options.length ?? 0
console.log(n ? 'The field suggests ' + n + ' cities' : 'The field suggests nothing. You need the exact spelling.')`,
      ),
    ),
  ],
  1227: [
    hands(
      'Four reviews in two months',
      'The blue curve shows how a memory fades. Tap the diagram to add a review, up to day 60. What counts is what’s left on day 90, long after the last review.',
      sim(
        'spaced',
        {},
        'Keep at least 65% on day 90 with no more than 4 reviews.',
        'left>=65 reviews<=4',
      ),
    ),
    hands(
      'Five boxes of flash cards',
      'This is how flash cards were sorted before there were apps. A word you know moves to the next box and rests longer. A word you’ve forgotten goes back to the first one.',
      python(
        `rest = {1: 1, 2: 3, 3: 7, 4: 21, 5: 60}   # days in each box

# 1 means remembered, 0 means forgotten
answers = {"pomme": [1, 1, 1], "chaise": [1, 0, 1]}

for word, history in answers.items():
    box = 1
    for remembered in history:
        # Success earns a longer break. Failure starts over.
        box = min(box + 1, 5) if remembered else 1
    print(f"{word}: box {box}, again in {rest[box]} days")`,
        'Suppose you had remembered “chaise” in the middle, too.',
        '"chaise": [1, 0, 1] ~> "chaise": [1, 1, 1]',
        'chaise: box 4, again in 21 days',
      ),
    ),
  ],
  1228: [
    hands(
      'Teach your hand the way',
      'Find each icon as fast as you can. While they stay in place, your dots move down. Then switch, and let the icons trade places after each tap.',
      sim(
        'places',
        { still: true },
        'Do 12 taps with fixed places, and 12 with moving icons.',
        'still>=12 moving>=12',
      ),
    ),
    hands(
      'When does a shortcut pay off?',
      'At first, a shortcut is slower than the menu, since you have to remember it. The program lets somebody practice until the shortcut wins, and counts how long that takes.',
      python(
        `menu = 3.0               # seconds, always the same
first_try = 9.0          # the shortcut on the first day
practice = 0.4           # how fast people get better

tries = 1
while first_try * tries ** -practice > menu:
    tries += 1

print("The shortcut wins from try", tries)
for n in (1, 10, 100):
    print(n, "tries:", round(first_try * n ** -practice, 1), "seconds")`,
        'Print the shortcut next to the menu item. That makes the first try easier: `5.0` seconds.',
        'first_try = 9.0  ~> first_try = 5.0  ',
        'The shortcut wins from try 4',
      ),
    ),
  ],
  1229: [
    hands(
      'Six people and your rules',
      'These rules look strict. Watch what people make of them, wait three months, and then write better ones. Yellow cards are passwords on a note.',
      sim(
        'policy',
        {},
        'Get below 5% guessed and 10% on notes, with at most 50 calls for help.',
        'guessed<5 notes<10 calls<=50',
      ),
    ),
    hands(
      'A rule that knows people',
      'Two passwords and one rule. The rule only looks for decoration, so it’s happy with the one that every attacker tries first, and it turns the good one away.',
      js(
        `const common = ["password1!", "summer2026!", "qwerty123!"]
const tries = ["Summer2026!", "four boats under the moon"]

const decorated = (p) => /[A-Z]/.test(p) && /[0-9]/.test(p) && /!/.test(p)
// Long, and not on the list that attackers start with
const sensible = (p) => p.length > 14 && !common.includes(p.toLowerCase())

const rule = decorated
for (const p of tries) console.log(rule(p) ? "welcome:" : "refused:", p)`,
        'Use the `sensible` rule instead.',
        'rule = decorated ~> rule = sensible',
        'welcome: four boats under the moon',
      ),
    ),
  ],
  1230: [
    hands(
      'Improve a visit by making it longer',
      'The upper visit ends at its worst moment. Yours starts out the same. Add a minute or two, change how bad they are, and watch the number on the right.',
      sim(
        'moments',
        {},
        'Make your visit contain *more* pain, and still be remembered at least 2 points better.',
        'more>0 better=1',
      ),
    ),
    hands(
      'The verb in the question',
      'A few answers in the style of the 1974 experiment. All of these people saw the same film. The table remembers which verb they heard.',
      sql(
        `-- Same film, same cars. Only one word was different.
SELECT verb,
       ROUND(AVG(mph), 1) AS guess,
       COUNT(*) AS people
FROM answers
WHERE verb IN ('hit', 'contacted')
GROUP BY verb
ORDER BY guess DESC`,
        'Add the strongest verb to the list: `smashed`.',
        "IN ('hit', 'contacted') ~> IN ('hit', 'contacted', 'smashed')",
        'smashed | 40.8',
        `answers(person, verb, mph): 1, smashed, 42; 2, smashed, 39; 3, smashed, 44; 4, smashed, 38; 5, smashed, 41; 6, hit, 33; 7, hit, 36; 8, hit, 34; 9, hit, 32; 10, hit, 35; 11, contacted, 30; 12, contacted, 33; 13, contacted, 32; 14, contacted, 31; 15, contacted, 33`,
      ),
    ),
  ],
  1231: [
    hands(
      'The same game, twice',
      'You and the computer take turns picking a number. Whoever has three that add up to 15 wins. Play it with the numbers in a row, and then on the board. You’ll recognize that game.',
      sim('fifteen', {}, 'Play one round in a row and one on the board.', 'row>=1 board>=1'),
    ),
    hands(
      'Let the eye do the search',
      'One of these electricity bills is odd. With plain numbers, you have to read and compare them all. The program can draw them for you instead.',
      python(
        `bills = [62, 58, 64, 61, 59, 97, 60, 63]

for month, dollars in enumerate(bills, start=1):
    # The number is exact. A bar would be quicker to compare.
    print(month, dollars)

print("Highest:", max(bills), "dollars")`,
        'Print a bar next to each number: add `"#" * (dollars // 4)`.',
        'print(month, dollars) ~> print(month, dollars, "#" * (dollars // 4))',
        '6 97 ########################',
      ),
    ),
  ],
  1232: [
    hands(
      'Still working in month ten',
      'Set up the reminder in the first month, and then look at month ten, when habits have worn it down. Every buzz costs a little patience, so don’t just add more.',
      sim(
        'reminder',
        {},
        'In month ten: at most 1 missed, none taken twice, and no more than 1.2 buzzes a day.',
        'late=1 missed<=1 doubled=0 buzzes<=1.2',
      ),
    ),
    hands(
      'A reminder that looks first',
      'The box notices when it’s opened. This program doesn’t ask it yet, so it sends people to their pills a second time. Read the evening line by line.',
      js(
        `const evening = [
  { time: "19:50", what: "box opened" },
  { time: "20:00", what: "reminder due" },
  { time: "20:15", what: "reminder due" },
]
let taken = false

for (const { time, what } of evening) {
  if (what === "box opened") taken = true
  // Without a look at the box, this could mean a double dose.
  else if (true) console.log(time, "BUZZ: time for your pill")
  else console.log(time, "quiet, already taken")
}`,
        'Buzz only if the pill isn’t taken yet: `!taken` instead of `true`.',
        'else if (true) ~> else if (!taken)',
        '20:00 quiet, already taken',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
