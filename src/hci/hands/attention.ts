import { hands, sim, type Page } from '../../read/model.ts'
import { web } from '../../ux/measure.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1217: [
    hands(
      'Count the light team’s passes',
      'Two teams throw two balls around. Your job is the orange ball. Press the button each time a light shirt throws it, and keep up until the film ends.',
      sim('passes', {}, 'Count along until the film is over.', 'runs>=1'),
    ),
    hands(
      'They looked at it. Did they see it?',
      'An eye tracker recorded where eight people looked, and afterward they were asked what they had noticed. The query puts both side by side.',
      sql(
        `-- The eyes landed on it. Did it arrive?
SELECT l.thing,
       COUNT(*) AS looked,
       SUM(n.noticed = 'yes') AS noticed
FROM looks l
JOIN answers n ON n.person = l.person AND n.thing = l.thing
WHERE l.thing = 'price'
GROUP BY l.thing`,
        'See how the warning did: look for `warning` instead of `price`.',
        "l.thing = 'price' ~> l.thing = 'warning'",
        'warning | 6 | 1',
        `looks(person, thing): 1, price; 2, price; 3, price; 4, price; 5, price; 6, price; 7, price; 8, price; 1, warning; 2, warning; 3, warning; 5, warning; 6, warning; 8, warning
answers(person, thing, noticed): 1, price, yes; 2, price, yes; 3, price, yes; 4, price, yes; 5, price, no; 6, price, yes; 7, price, yes; 8, price, yes; 1, warning, no; 2, warning, no; 3, warning, yes; 5, warning, no; 6, warning, no; 8, warning, no`,
      ),
    ),
  ],
  1218: [
    hands(
      'Find what changes',
      'Two pictures of a street take turns, and one thing in them is different. Once you’ve found it, switch the gray cover off and look at the next one.',
      sim('flicker', { blank: true }, 'Find two changes with the cover switched on.', 'hard>=2'),
    ),
    hands(
      'Let the program compare',
      'People can’t remember every line of a page they saw yesterday. A program can. This one compares two versions of a timetable and says what’s new.',
      js(
        `const yesterday = { "8:04": "Track 3", "8:30": "Track 6" }
const today = { "8:04": "Track 3", "8:30": "Track 9" }

for (const [time, track] of Object.entries(today)) {
  const before = yesterday[time]
  // Show the old value too, so people know what to unlearn.
  if (track !== before) console.log(time, "is now", track)
  else console.log(time, track)
}`,
        'Tell people what it was before: add `"instead of", before` to the first message.',
        '"is now", track) ~> "is now", track, "instead of", before)',
        '8:30 is now Track 9 instead of Track 6',
      ),
    ),
  ],
  1219: [
    hands(
      'What else can a driver do?',
      'Blue shows what driving needs. Add a second task and watch the bars, the path of the car and the number of missed signals. Then make the traffic heavier.',
      sim(
        'channels',
        { traffic: 2 },
        'Get the message to the driver with at most 3 missed signals, in normal traffic or worse.',
        'message=1 missed<=3 traffic>=2',
      ),
    ),
    hands(
      'Driving blind, in meters',
      'Each glance at a screen takes some time, and the car keeps rolling. Guidelines for cars allow no single glance of more than two seconds.',
      python(
        `speed = 50            # kilometers an hour
meters_per_second = speed / 3.6

glances = {
    "check the speed": 0.8,
    "change the volume": 1.1,
    "find a song in a list": 3.6,
}

for task, seconds in glances.items():
    blind = seconds * meters_per_second
    verdict = "too long" if seconds > 2 else "ok"
    print(f"{task}: {blind:.0f} meters, {verdict}")

print("Too long:", sum(s > 2 for s in glances.values()))`,
        'Let people ask for a song by voice instead: a glance of `0.5` seconds.',
        '"find a song in a list": 3.6 ~> "ask for a song": 0.5',
        'Too long: 0',
      ),
    ),
  ],
  1220: [
    hands(
      'What a switch costs you',
      'Tap the numbers and then the letters, as fast as you can. In the second round, take turns between them. The twelve taps are the same. Only the switching is new.',
      sim('trails', {}, 'Finish one round in each order.', 'apart>=1 mixed>=1'),
    ),
    hands(
      'The same day in two orders',
      'Six jobs, and each change to another kind of job costs time to get into it. The program adds that up. Nothing about the jobs themselves is different.',
      python(
        `minutes = {"write": 40, "mail": 10, "calls": 15}
getting_into_it = 12     # minutes lost with every change

day = ["write", "mail", "write", "calls", "write", "mail"]

work = sum(minutes[job] for job in day)
changes = sum(a != b for a, b in zip(day, day[1:]))

print("Work:", work, "minutes")
print("Changes:", changes)
print("Lost on the way:", changes * getting_into_it, "minutes")`,
        'Put equal jobs next to each other. The list then has three groups.',
        '["write", "mail", "write", "calls", "write", "mail"] ~> ["write", "write", "write", "mail", "mail", "calls"]',
        'Changes: 2',
      ),
    ),
  ],
  1221: [
    hands(
      'Your own reaction time',
      'Press the lamp the moment it lights up. Then try it with four lamps, where you also have to see which one it is. Your averages show up in red.',
      sim(
        'react',
        { lamps: 1 },
        'Do three tries with one lamp and three with four lamps.',
        'one>=3 four>=3',
      ),
    ),
    hands(
      'A person as three processors',
      'The model from 1983 in a few lines. Each task is a list of steps, and every step takes one cycle of the eye, the mind or the hand.',
      python(
        `cycle = {"see": 100, "name": 70, "compare": 70, "decide": 70, "press": 70}

tasks = {
    "a light goes on": ["see", "decide", "press"],
    "same letter again": ["see", "compare", "decide", "press"],
    "a and A are the same": ["see", "compare", "decide", "press"],
}

for task, steps in tasks.items():
    # The steps follow each other, so their times add up.
    print(f"{task}: {sum(cycle[s] for s in steps)} ms")`,
        '“a” and “A” look different, so the name must be fetched first. Add `"name"` to the last task.',
        '"a and A are the same": ["see", "compare" ~> "a and A are the same": ["see", "name", "compare"',
        'a and A are the same: 380 ms',
      ),
    ),
  ],
  1222: [
    hands(
      'The ink and the word',
      'Press the color of the ink. In the first round, the word agrees with it. In the second round, it says something else, and you’ll notice how hard it is to not read.',
      sim('stroop', {}, 'Do a round of each kind and compare the times.', 'match>=1 clash>=1'),
    ),
    hands(
      'Buttons that fight the habit',
      'Somebody chose nice colors for this window without thinking about what they mean elsewhere. The word says one thing and the color says another.',
      web(
        `<style>
  button { font: 16px sans-serif; padding: 10px 18px;
           border: 0; border-radius: 8px }
  .stay   { background: crimson; color: white }
  .delete { background: seagreen; color: white }
</style>

<!-- Red means "careful" on every other screen. -->
<h3>Delete all 214 photos?</h3>
<button class="stay">Keep them</button>
<button class="delete">Delete</button>`,
        'Make `Delete` crimson, and `Keep them` a quiet `gainsboro` with black text.',
        '.stay   { background: crimson; color: white } ~> .stay   { background: gainsboro; color: black }\n.delete { background: seagreen ~> .delete { background: crimson',
        'Word and color agree on 2 of 2',
        `const red = (s) => { const [r, g, b] = look(s).backgroundColor.match(/\\d+/g).map(Number); return r > 150 && g < 100 && b < 110 }
console.log('Word and color agree on ' + (+red('.delete') + +!red('.stay')) + ' of 2 buttons')`,
      ),
    ),
  ],
  1223: [
    hands(
      'One night, eight patients',
      'Each gray tick is a false alarm, and each circle is a patient who needs help. The more false ones, the longer it takes until somebody comes. Change the limit and the waiting time.',
      sim(
        'ward',
        { limit: 92, delay: 0 },
        'Miss nobody, with no more than 10 alarms and help within 45 seconds.',
        'missed=0 alarms<=10 help<=45',
      ),
    ),
    hands(
      'Wait three readings, then ring',
      'A patient’s oxygen, measured every five seconds. The single dip is a loose clip. The long one at the end is real. The program rings after a certain number of low readings in a row.',
      js(
        `const oxygen = [97, 96, 71, 97, 96, 97, 68, 96, 95, 88, 86, 84, 83, 82]
const limit = 90
const patience = 1   // low readings in a row before it rings

let low = 0, alarms = 0
for (const [i, value] of oxygen.entries()) {
  low = value < limit ? low + 1 : 0
  // Ring once per dip, when it has lasted long enough.
  if (low === patience) {
    alarms++
    console.log("alarm after", i * 5, "seconds at", value + "%")
  }
}
console.log("alarms:", alarms)`,
        'Give it a little patience: `3` readings instead of one.',
        'patience = 1 ~> patience = 3',
        'alarms: 1',
      ),
    ),
  ],
  1224: [
    hands(
      'Give back the day',
      'Two of these messages are truly urgent. All the others could wait. Decide for each sender, and watch the green stretches grow.',
      sim(
        'notify',
        {},
        'Get to at least 8 hours of undisturbed work, with nothing urgent coming late.',
        'focus>=480 late=0',
      ),
    ),
    hands(
      'A polite inbox',
      'The program decides for each message when it may ring. Everything that isn’t urgent goes into one bundle for the next break.',
      js(
        `const messages = [
  { from: "school", text: "Please call back", urgent: true },
  { from: "team", text: "4 photos", urgent: false },
  { from: "shop", text: "Only today!", urgent: true },
  { from: "team", text: "Lunch?", urgent: false },
]
const trusted = ["school", "family", "shop"]

// Everybody can claim to be urgent. Not everybody is believed.
const ringsNow = (m) => m.urgent && trusted.includes(m.from)

for (const m of messages.filter(ringsNow)) console.log("RING", m.from)
const later = messages.filter((m) => !ringsNow(m))
console.log("At the break:", later.length, "messages in one bundle")`,
        'The shop has abused your trust. Take it off the list.',
        '"family", "shop"] ~> "family"]',
        'At the break: 3 messages',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
