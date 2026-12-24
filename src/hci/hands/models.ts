import { hands, sim, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1233: [
    hands(
      'How many bits does your hand do?',
      'Tap the yellow circle, then the next one, until you’ve been around. Your number shows up below. Then watch the same round with a mouse, a touchpad and a joystick.',
      sim(
        'across',
        {},
        'Do one round yourself, and compare it with two other hands.',
        'mine>=1 others>=2',
      ),
    ),
    hands(
      'From taps to bits',
      'These are eight taps on a target 200 pixels away. Each number says how far a tap landed from the middle. The program works out how wide the target *really* was for this person.',
      python(
        `from math import log2, sqrt

distance = 200                          # pixels
misses = [-6, 4, 9, -3, 2, -8, 5, 1]    # from the middle
seconds = 0.62                          # per tap

middle = sum(misses) / len(misses)
spread = sqrt(sum((m - middle) ** 2 for m in misses) / 7)
real_width = 4.133 * spread   # 96% of the taps land inside

bits = log2(distance / real_width + 1)
print("Real width:", round(real_width), "pixels")
print("Throughput:", round(bits / seconds, 1), "bits per second")`,
        'Hurry up: `0.45` seconds per tap. The number jumps, because these taps are still just as neat.',
        'seconds = 0.62 ~> seconds = 0.45',
        'Throughput: 7.2 bits per second',
      ),
    ),
  ],
  1234: [
    hands(
      'Steer without touching the wall',
      'Move from the green end to the red one, first through the wide tunnel and then through a narrower one. Each run adds a dot. The arrow keys work, too.',
      sim(
        'tunnel',
        {},
        'Make it once through the wide tunnel, and once through a narrower one.',
        'wide>=1 narrow>=1',
      ),
    ),
    hands(
      'Keep the submenu open',
      'The pointer is on its way to the submenu of “Share”, a little downhill. Each row is 20 pixels high. As soon as it crosses into the next row, the wrong menu opens.',
      js(
        `const rows = ["Open", "Share", "Print", "Close"]
const way = [[20, 25], [60, 33], [100, 41], [140, 49], [180, 57]]
const patient = false

let open = "Share", [lastX, lastY] = way[0]
for (const [x, y] of way) {
  const below = rows[Math.floor(y / 20)]
  // Moving mostly sideways means: on the way to the submenu.
  const onTheWay = x - lastX > Math.abs(y - lastY)
  if (!(patient && onTheWay)) open = below
  console.log("x =", x, "menu:", open);
  [lastX, lastY] = [x, y]
}`,
        'Make the menu `patient`.',
        'patient = false ~> patient = true',
        'x = 180 menu: Share',
      ),
    ),
  ],
  1235: [
    hands(
      'Every action gets a letter',
      'Order the coffee, and watch how each thought, click and key is written down. Then do the same order in one line. The model predicts both times, and you see your own next to it.',
      sim('coffee', {}, 'Place the order once with buttons and once in one line.', 'buttons>=1 line>=1'),
    ),
    hands(
      'A calculator for designs',
      'Write a task as a string of letters, and the program adds up the seconds. That’s the whole model. It fits on a napkin, too.',
      python(
        `seconds = {"K": 0.28, "B": 0.2, "P": 1.1, "H": 0.4, "M": 1.35}

designs = {
    "menu":     "H M P B M P B",   # hand, think, point, click
    "toolbar":  "H M P B",
}

for name, actions in designs.items():
    time = sum(seconds[a] for a in actions.split())
    hours = time * 20 * 220 / 3600   # twenty times a day
    print(f"{name}: {time:.1f} s, {hours:.1f} hours a year")`,
        'Add a shortcut to the list: `"M K K"`.',
        '"toolbar":  "H M P B", ~> "toolbar":  "H M P B", "shortcut": "M K K",',
        'shortcut: 1.9 s, 2.3 hours a year',
      ),
    ),
  ],
  1236: [
    hands(
      'Predict the operator’s call',
      'This is a phone call in four lanes. Red steps form the longest chain. Try the new desk first and see what it does to the total. Then find changes that really help.',
      sim(
        'overlap',
        { scene: 'call' },
        'Save at least 2 seconds with only two changes.',
        'saved>=2 changes<=2',
      ),
    ),
    hands(
      'Find the chain with code',
      'Each step knows how long it takes and what it waits for. The program works out when everything ends. It’s the same calculation that builders use for houses.',
      js(
        `const steps = {
  hello:  { secs: 1.8, after: [] },
  number: { secs: 6.6, after: ["hello"] },
  keys:   { secs: 1.4, after: ["hello"] },
  check:  { secs: 3.0, after: ["number", "keys"] },
  goodbye: { secs: 1.4, after: ["check"] },
}

// A step ends its own time after the last thing it waits for.
const end = (name) =>
  steps[name].secs + Math.max(0, ...steps[name].after.map(end))

for (const name in steps)
  console.log(name, "ends at", end(name).toFixed(1))`,
        'Halve the time for `keys`. Nothing happens. Then make the `check` take 1.5 seconds.',
        'check:  { secs: 3.0 ~> check:  { secs: 1.5',
        'goodbye ends at 11.3',
      ),
    ),
  ],
  1237: [
    hands(
      'A typing test for you',
      'Type the sentence, and press Enter. The clock starts with your first letter. If something went wrong, you’ll see exactly which letters, even if one is missing in the middle.',
      sim('typist', {}, 'Type one sentence to the end.', 'typed>=1'),
    ),
    hands(
      'How far apart are two words?',
      'The program fills a table row by row, and the last number says how many changes it takes to turn one word into the other. Try it with your own typos.',
      python(
        `def changes(want, got):
    row = list(range(len(got) + 1))
    for i, w in enumerate(want, 1):
        above, row[0] = row[0], i
        for j, g in enumerate(got, 1):
            # Leave out, put in, or swap: whatever is cheapest
            best = min(row[j] + 1, row[j - 1] + 1, above + (w != g))
            above, row[j] = row[j], best
    return row[-1]

for typed in ["keyboard", "kayboard", "keybord"]:
    print(typed, changes("keyboard", typed))`,
        'Swap two letters, as in `"kebyoard"`. It counts as two changes.',
        '"kayboard", "keybord"] ~> "kayboard", "kebyoard"]',
        'kebyoard 2',
      ),
    ),
  ],
  1238: [
    hands(
      'Write with a light and a button',
      '“Next” moves the light, and “Pick” takes the row, and then the letter. Write the word WATER twice: with the letters by the alphabet, and with a better order. Suggestions may help.',
      sim('scanner', {}, 'Write WATER in no more than 22 steps.', 'water=1 steps<=22'),
    ),
    hands(
      'How far do your fingers walk?',
      'The fingers rest on the middle row of keys. The program counts how much of a text can be typed without leaving it.',
      python(
        `home_row = "asdfghjkl"    # where the fingers rest

text = """nobody planned the keyboard for the people
who would use it all day long"""

letters = [c for c in text if c.isalpha()]
at_home = sum(c in home_row for c in letters)

# Every other letter means that a finger has to travel.
print("Letters:", len(letters))
print("Without moving:", round(100 * at_home / len(letters)), "%")`,
        'Try the Dvorak layout. Its middle row is `aoeuidhtns`.',
        '"asdfghjkl"   ~> "aoeuidhtns"  ',
        'Without moving: 64 %',
      ),
    ),
  ],
  1239: [
    hands(
      'Calm and quick at once',
      'The gray line is a trembling hand that jumps to the right. Smooth it with an average first and watch the delay. Then try the 1€ filter. You can feel each setting in the field below.',
      sim(
        'jitter',
        {},
        'Bring the trembling below 1 pixel, with a delay of at most 20 milliseconds.',
        'shake<1 lag<=20',
      ),
    ),
    hands(
      'Smoothing in one line',
      'Each new value is mixed with the old result. The weight says how much the new one counts. The hand holds still at first, and then it jumps to 50.',
      js(
        `const sensor = [10, 13, 8, 12, 9, 11, 50, 52, 49, 51]
const weight = 1     // 1 believes every value, 0 believes none

let smooth = sensor[0]
for (const value of sensor) {
  smooth = weight * value + (1 - weight) * smooth
  // The bar makes the trembling and the delay visible.
  console.log(smooth.toFixed(0).padStart(3), "=".repeat(smooth / 2))
}`,
        'Trust new values less: a weight of `0.3`. It gets calm, and then it’s late for the jump.',
        'weight = 1  ~> weight = 0.3',
        ' 22 ==========',
      ),
    ),
  ],
  1240: [
    hands(
      'Shorten the line at the till',
      'A customer with eight items takes 20 seconds. You may choose two of these five ideas. Look for what everybody is waiting for, and look again after the first change.',
      sim(
        'overlap',
        { scene: 'till' },
        'Get below 14.6 seconds with no more than two changes.',
        'total<14.6 changes<=2',
      ),
    ),
    hands(
      'Ask the log of the till',
      'A till writes down how long each step takes. The longest one looks like the obvious place to start. But some steps run next to others, and nobody waits for them.',
      sql(
        `-- Average seconds per step, the longest first
SELECT step,
       ROUND(AVG(secs), 1) AS average,
       waited_for
FROM steps
WHERE secs > 0
GROUP BY step
ORDER BY average DESC
LIMIT 3`,
        "Look only at steps that somebody waited for: `waited_for = 'yes'`.",
        "WHERE secs > 0 ~> WHERE waited_for = 'yes'",
        'bank | 3.5 | yes',
        `steps(customer, step, secs, waited_for): 1, scan, 8, yes; 1, bag, 6.5, no; 1, find card, 4, yes; 1, bank, 3.5, yes; 1, receipt, 2.2, yes; 2, scan, 9, yes; 2, bag, 7, no; 2, find card, 5, yes; 2, bank, 3.5, yes; 2, receipt, 2.2, yes`,
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
