import { hands, sim, type Page } from '../../read/model.ts'
import { web } from '../../ux/measure.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1241: [
    hands(
      'Fix a mail program',
      'Out of 1,000 mails, 55 go wrong, for four different reasons. Switch on a change and see which circles empty out. Asking “Are you sure?” is the most popular one, so start there.',
      sim(
        'mishaps',
        {},
        'Get down to 9 mishaps or fewer with at most three changes.',
        'total<=9 cures<=3',
      ),
    ),
    hands(
      'Ten seconds to change your mind',
      'Most slips are noticed right away, a moment after the click. This program sends mails at once. Give people a little time, and see which mail can still be stopped.',
      js(
        `const hold = 0     // seconds before a mail really leaves

const mails = [
  { to: "Ana", sentAt: 100, stoppedAt: 104 },
  { to: "Ben", sentAt: 230, stoppedAt: 238 },
  { to: "Chloe", sentAt: 410, stoppedAt: 475 },
]

for (const { to, sentAt, stoppedAt } of mails) {
  // The person noticed the slip and pressed "Undo".
  const inTime = stoppedAt - sentAt < hold
  console.log(to, inTime ? "stopped, nothing happened" : "gone")
}`,
        'Hold each mail for `10` seconds.',
        'hold = 0  ~> hold = 10',
        'Ben stopped, nothing happened',
      ),
    ),
  ],
  1242: [
    hands(
      'Rewire the watch',
      'Press A and B a few times, and try to get back to the time. Then choose a mode in the drawing, and change where its two buttons lead.',
      sim(
        'modes',
        {},
        'No dead ends, all four modes reachable, and one button that always leads straight to “Time”.',
        'dead=0 reach=4 exit=1',
      ),
    ),
    hands(
      'Let a program look for traps',
      'The watch as a table: for each mode, where A and B lead. The program walks backward from “time” and collects every mode that can get there. What’s left over is a trap.',
      python(
        `watch = {
    "time":      {"A": "alarm",     "B": "time"},
    "alarm":     {"A": "stopwatch", "B": "set hour"},
    "stopwatch": {"A": "time",      "B": "stopwatch"},
    "set hour":  {"A": "set hour",  "B": "set hour"},
}

safe = {"time"}
for _ in watch:   # as many rounds as there are modes
    for mode, buttons in watch.items():
        if safe & set(buttons.values()):
            safe.add(mode)

for mode in watch:
    print(mode, "ok" if mode in safe else "TRAP, no way back")`,
        'Let button B lead out of `set hour` and back to `time`.',
        '"set hour",  "B": "set hour"} ~> "set hour",  "B": "time"}',
        'set hour ok',
      ),
    ),
  ],
  1243: [
    hands(
      'Six points for safety',
      'Sixty dangers come from the left, and each layer stops some of them. Look at a usual night, and then at a bad one. Spend up to six points, and mind what weakens all layers at once.',
      sim(
        'layers',
        {},
        'Get below 10 accidents per 10,000 with no more than 6 points.',
        'all<10 cost<=6',
      ),
    ),
    hands(
      'What multiplying leaves out',
      'Four layers, and the chance that each one lets a problem pass. On a tired night, all four get worse together. The program adds up both kinds of nights.',
      python(
        `layers = [0.3, 0.25, 0.2, 0.25]   # chance to slip through
tired_nights = 0.10

def through(more_holes):
    chance = 1
    for hole in layers:
        chance *= hole + more_holes
    return chance * 10000          # per 10,000 problems

usual, tired = through(0), through(0.45)
print("Usual night:", round(usual))
print("Tired night:", round(tired))
overall = (1 - tired_nights) * usual + tired_nights * tired
print("Overall:", round(overall))`,
        'Halve the number of tired nights, to `0.05`. The layers stay exactly as they are.',
        'tired_nights = 0.10 ~> tired_nights = 0.05',
        'Overall: 155',
      ),
    ),
  ],
  1244: [
    hands(
      'Set the pump yourself',
      'Enter 2.5 and start. Then make a typical slip: leave out the point, or press it twice, and see what the pump does with it. Add checks, and watch the two numbers at the bottom.',
      sim(
        'dose',
        {},
        'Start the right dose, on a pump with at most 1 ten-fold error in 1,000 and under 4 seconds per entry.',
        'given=1 tens<=1 secs<4',
      ),
    ),
    hands(
      'Six keys, and what becomes of them',
      'JavaScript has a friendly function that makes a number out of nearly anything. For a shopping list, that’s fine. For a dose, it’s dangerous.',
      js(
        `const typed = ["2.5", "2..5", "1.2.5", "5,5", ".5", "25"]

const loose = (text) => parseFloat(text)
// One point at most, with a digit on each side of it
const strict = (text) =>
  /^\\d+(\\.\\d+)?$/.test(text) ? Number(text) : "PLEASE CHECK"

const read = loose
for (const text of typed) console.log(text, "becomes", read(text))`,
        'Read the numbers with `strict`. One dangerous entry still gets through. For that one, a pump needs a limit.',
        'read = loose ~> read = strict',
        '2..5 becomes PLEASE CHECK',
      ),
    ),
  ],
  1245: [
    hands(
      'A hundred drivers wake up',
      'Each dot is a driver who has to take over. Let them play a game, and let the car fail only once a year. Then find out what helps, besides a longer warning.',
      sim(
        'takeover',
        { warn: 6 },
        'With a car that needs help once a year and a driver who plays: 98 of 100 in time, and a warning of at most 9 seconds.',
        'game=1 rare=2 ready>=98 warn<=9',
      ),
    ),
    hands(
      'The average lies again',
      'A few takeover times from a simulator, sorted by what people were doing. Two groups look almost alike, until you ask for another number.',
      sql(
        `-- Seconds until each driver was really driving
SELECT doing,
       ROUND(AVG(seconds), 1) AS result,
       COUNT(*) AS drivers
FROM takeovers
GROUP BY doing
ORDER BY result`,
        'Ask for the slowest driver of each group: `MAX(seconds)`.',
        'ROUND(AVG(seconds), 1) ~> MAX(seconds)',
        'reading | 21.4',
        `takeovers(driver, doing, seconds): 1, watching, 2.1; 2, watching, 4.9; 3, watching, 5.6; 4, watching, 6.2; 5, watching, 5.8; 6, reading, 2.4; 7, reading, 1.9; 8, reading, 2.8; 9, reading, 21.4; 10, reading, 3.1`,
      ),
    ),
  ],
  1246: [
    hands(
      'Rearrange the machine',
      'Sixty of 1,000 customers leave their card behind. Choose a step and move it earlier or later. The machine tells you if an order can’t work.',
      sim(
        'cashpoint',
        {},
        'Find an order that works, with fewer than 10 forgotten cards.',
        'works=1 left<10',
      ),
    ),
    hands(
      'A lock for the dangerous button',
      'This button deletes a whole project. Right now, one slip is enough. A lock asks for something that nobody does by accident: typing the name.',
      web(
        `<style>
  button, input { font: 16px sans-serif; padding: 8px 12px }
  button:enabled { background: crimson; color: white }
</style>

<p>Type <b>holiday</b> to delete the project.</p>
<input id="name"> <button id="go">Delete</button>

<script>
  const box = document.querySelector("#name")
  const lock = () => {
    // The button stays off as long as this is true.
    go.disabled = false
  }
  box.oninput = lock
  lock()
</script>`,
        'Lock it until the name fits: `box.value !== "holiday"`.',
        'go.disabled = false ~> go.disabled = box.value !== "holiday"',
        'With the right name: the button works',
        `const field = document.querySelector('#name'), b = document.querySelector('#go')
const tryIt = (t) => { field.value = t; field.dispatchEvent(new Event('input')); return b.disabled ? 'the button is locked' : 'the button works' }
const empty = tryIt('')
console.log('Without a name: ' + empty)
console.log(empty.includes('locked') ? 'With the right name: ' + tryIt('holiday') : 'One slip is enough.')
tryIt('')`,
      ),
    ),
  ],
  1247: [
    hands(
      'Eight photos, eight questions',
      'Open all the photos, as you would on a normal day. The computer asks a question each time. Afterward, look at how long you took for each one, and try the other design.',
      sim('habit', {}, 'Do one round with each of the two designs.', 'old>=1 calm>=1'),
    ),
    hands(
      'Save your questions',
      'A program decides when to interrupt people with a question. This one asks about everything. Count how much attention that costs, and spend it better.',
      js(
        `const files = [
  { name: "beach.jpg", runs: false },
  { name: "notes.pdf", runs: false },
  { name: "photo.jpg.exe", runs: true },
  { name: "bill.pdf", runs: false },
]
const everything = () => true
const onlyPrograms = (file) => file.runs   // a photo can't do harm

const mustAsk = everything
let questions = 0
for (const file of files) {
  if (mustAsk(file)) questions++
  console.log(mustAsk(file) ? "ASK " : "open", file.name)
}
console.log("Questions:", questions)`,
        'Ask only about files that can run: `onlyPrograms`.',
        'mustAsk = everything ~> mustAsk = onlyPrograms',
        'Questions: 1',
      ),
    ),
  ],
  1248: [
    hands(
      'Three changes for the next model',
      'Six dangers with their ratings, and seven proposals. You can afford three. One of them makes things worse, which is worth trying out.',
      sim(
        'pump',
        {},
        'Bring every risk down to 110 or less with three changes.',
        'worst<=110 controls<=3',
      ),
    ),
    hands(
      'The check that was missing',
      'These are the numbers from the accident in 2006. The pump knows the volume and the rate, so it can work out when the bag will be empty. It only has to compare.',
      python(
        `volume = 115.2          # milliliters in the bag
ordered_days = 4
per_day = 28.8          # from the label

typed_rate = per_day    # the slip: per day, not per hour

hours = volume / typed_rate
print("Empty after", round(hours), "hours")
print("Ordered for", ordered_days * 24, "hours")

# A tenth more or less is normal. This isn't.
if abs(hours - ordered_days * 24) > 0.1 * ordered_days * 24:
    print("STOP: please check the rate")
else:
    print("Looks right")`,
        'Correct the rate: divide by `24` hours.',
        'typed_rate = per_day  ~> typed_rate = per_day / 24  ',
        'Looks right',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
