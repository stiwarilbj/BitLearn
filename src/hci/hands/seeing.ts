import { hands, sim, type Page } from '../../read/model.ts'
import { web } from '../../ux/measure.ts'
import { python, js } from '../../run/model.ts'

export default {
  1209: [
    hands(
      'A hundred people and one projector',
      'Red numbers show how many people give up at each step. Repairs cost money, so choose the ones that close the widest gaps. Then send somebody through and listen to their thoughts.',
      sim(
        'gulfs',
        {},
        'Get at least 70 of 100 people around with no more than three repairs.',
        'made>=70 fixes<=3',
      ),
    ),
    hands(
      'Answer first, work later',
      'This heater needs three seconds to warm up, and until then it says nothing. Press the button in the page: the second gap is right there. One line of text closes it.',
      web(
        `<button id="heat">Heat to 21°</button>
<h3 id="display">18°</h3>

<script>
  heat.onclick = () => {
    // Show at once that the press was understood.
    display.textContent = "18°"

    // The room gets warm later.
    setTimeout(() => {
      display.textContent = "21°, done"
    }, 3000)
  }
</script>`,
        'Let the display say “18°, heating up” right after the press.',
        'textContent = "18°" ~> textContent = "18°, heating up"',
        'answers right away',
        `const was = $('#display').textContent
$('#heat').click()
console.log($('#display').textContent === was ? 'The heater says nothing for 3 seconds' : 'The heater answers right away: ' + $('#display').textContent)`,
      ),
    ),
  ],
  1210: [
    hands(
      'Read a board through a keyhole',
      'This is how a departure board looks to a single glance. Tap where you want to look next. Then make the sharp spot larger and see how much easier life would be.',
      sim('fovea', { town: 'Salem' }, 'Find the train to Salem.', 'found=1'),
    ),
    hands(
      'How big must the letters be?',
      'Comfortable letters cover about 0.35 degrees of your view. The program turns this into millimeters for a phone, a laptop and a sign.',
      python(
        `from math import radians, tan

comfortable = 0.35    # degrees that a letter should cover

screens = {"phone": 35, "laptop": 60, "sign in a station": 500}

for name, distance in screens.items():
    # The farther away, the taller the letters.
    height = 10 * distance * tan(radians(comfortable))
    print(f"{name}: {height:.0f} mm from {distance} cm away")`,
        'Add a `"billboard"` that is read from 4000 centimeters away.',
        '"sign in a station": 500} ~> "sign in a station": 500, "billboard": 4000}',
        'billboard: 244 mm',
      ),
    ),
  ],
  1211: [
    hands(
      'Time your own eyes',
      'Look for the only red shape first, with 10, 20 and 40 shapes in the field. Then switch to the only red square. Your times land in the chart below.',
      sim(
        'popout',
        { kind: 'one' },
        'Find the odd one three times with each kind of search.',
        'one>=3 two>=3',
      ),
    ),
    hands(
      'Make one row pop out',
      'Eight orders, and one of them is late. The page has marked every row in some way, so nothing stands out. Calm the other rows down.',
      web(
        `<style>
  body { font: 15px sans-serif; margin: 12px }
  li { background: gold; padding: 3px 8px; margin: 3px }
  .late { background: tomato }
</style>

<!-- The eye should land on the late one. -->
<ul>
  <li>2291 Berlin</li> <li>2292 Lima</li>
  <li>2293 Oslo</li>   <li class="late">2294 Cairo, late</li>
  <li>2295 Quito</li>  <li>2296 Hanoi</li>
</ul>`,
        'Give the normal rows a quiet background, such as `whitesmoke`.',
        'background: gold ~> background: whitesmoke',
        '1 loud row',
        `const loud = [...document.querySelectorAll('li')].filter((e) => { const [r, g, b] = getComputedStyle(e).backgroundColor.match(/\\d+/g).map(Number); return Math.max(r, g, b) - Math.min(r, g, b) > 60 }).length
console.log(loud + ' loud row' + (loud === 1 ? '' : 's') + ' out of 6')`,
      ),
    ),
  ],
  1212: [
    hands(
      'Three traps for your eye',
      'Make both sides look the same, and only then take out the ruler. It works on nearly everybody, even on people who know the trick.',
      sim('illusion', { kind: 'lines' }, 'Match and measure all three pairs.', 'measured>=3'),
    ),
    hands(
      'Reading with holes',
      'Readers fill in missing letters from the words around them. This program does the same with a tiny vocabulary: it looks for words that fit the pattern, and prefers common ones.',
      python(
        `# How often each word appears in a million words of text
common = {"train": 90, "trail": 25, "brain": 60, "drain": 12, "grain": 20}

def guess(seen):
    fits = []
    for word, often in common.items():
        # A star is a letter the eye couldn't make out.
        if all(s in ("*", w) for s, w in zip(seen, word)):
            fits.append((often, word))
    return max(fits)[1] if fits else "?"

for seen in ["tr*in", "**ain", "*rain"]:
    print(seen, "looks like", guess(seen))`,
        'You’re in a hospital now. Make `brain` the more common word: set it to `600`.',
        '"brain": 60 ~> "brain": 600',
        '**ain looks like brain',
      ),
    ),
  ],
  1213: [
    hands(
      'How many more until you see it?',
      'The right field gets extra dots. Stop as soon as you can tell the fields apart without counting, and do it for all three sizes. Look at the line that your marks form.',
      sim('weber', { base: 10 }, 'Leave a mark at 10, 40 and 160 dots.', 'marks>=3'),
    ),
    hands(
      'A volume knob that feels even',
      'Ten steps from quiet to loud. This knob adds the same amount each time, so the first steps are huge and the last ones can’t be heard. The program prints by how much each step grows.',
      python(
        `volume = 2.0
steps = []

for step in range(8):
    before = volume
    volume = volume + 12        # add a fixed amount
    steps.append(round(100 * (volume - before) / before))

for number, growth in enumerate(steps, start=1):
    print(f"step {number}: +{growth}%", "#" * (growth // 10))

# People hear shares, not amounts. Even shares feel even.
print("Feels even:", max(steps) - min(steps) < 5)`,
        'Multiply instead of adding: `volume * 1.7`.',
        'volume + 12        # add a fixed amount ~> volume * 1.7',
        'Feels even: True',
      ),
    ),
  ],
  1214: [
    hands(
      'Push, or coincidence?',
      'Play the movie, and say what it looked like to *you*. Then make the pause a little longer. Somewhere around a tenth of a second, the push falls apart.',
      sim(
        'launch',
        { delay: 0 },
        'Play it with three different pauses, and sort each one.',
        'delays>=3',
      ),
    ),
    hands(
      'One late picture',
      'Each number is the time that one picture took to draw. At 60 pictures a second, there are 16.7 milliseconds for each. The eye doesn’t care about the average. It sees the worst one.',
      js(
        `const drawing = [9, 11, 10, 52, 12, 9, 10, 11]  // milliseconds
const room = 1000 / 60

for (const [i, ms] of drawing.entries()) {
  // A late picture leaves the old one standing for a few rounds.
  const rounds = Math.ceil(ms / room)
  console.log("picture", i + 1, "▮".repeat(rounds))
}

const average = drawing.reduce((a, b) => a + b) / drawing.length
console.log("average:", average.toFixed(1), "ms, looks fine")
console.log("stutters:", drawing.filter((ms) => ms > room).length)`,
        'Split the slow one into four parts of 13 milliseconds each.',
        '52, 12 ~> 13, 13, 13, 13, 12',
        'stutters: 0',
      ),
    ),
  ],
  1215: [
    hands(
      'Three sounds nobody mixes up',
      'All three signals climb in nearly the same way, so everybody will confuse them. Tap the grid to move the notes, and listen. An empty column is a pause.',
      sim('tones', {}, 'Rebuild the signals until no two of them are more than 45% alike.', 'alike<=45'),
    ),
    hands(
      'Notes are multiplications',
      'From one key on a piano to the next, the pitch always grows by the same share. Twelve of these steps double it. It’s the law from the last lessons, this time for the ear.',
      python(
        `names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
step = 2 ** (1 / 12)     # twelve steps double the pitch

def pitch(name, octave=4):
    distance = names.index(name) - names.index("A") + 12 * (octave - 4)
    return 440 * step ** distance

# Rising sounds like "connected", falling like "gone".
melody = [("C", 4), ("E", 4), ("G", 4)]
notes = [round(pitch(name, octave)) for name, octave in melody]

print("Hertz:", notes)
print("Sounds like:", "connected" if notes[0] < notes[-1] else "gone")`,
        'Turn the melody around: start with `G` and end with `C`.',
        '[("C", 4), ("E", 4), ("G", 4)] ~> [("G", 4), ("E", 4), ("C", 4)]',
        'Sounds like: gone',
      ),
    ),
  ],
  1216: [
    hands(
      'Build the wall',
      'One ambulance needs help. Press “New emergency” and see how long you need yourself. Then change the design, and think of the colleague who can’t tell red from green.',
      sim(
        'wall',
        {},
        'Let everybody notice it within 0.7 seconds, with a wall that’s hardly restless at all.',
        'secs<=7 worst<=7 restless<=1',
      ),
    ),
    hands(
      'Who gets the top spot?',
      'The wall sorts its tiles with a few points for each reason to look. Right now, a long break counts more than a call for help.',
      js(
        `const fleet = [
  { name: "A11", state: "free", minutes: 95 },
  { name: "A12", state: "driving", minutes: 12 },
  { name: "A13", state: "help", minutes: 1 },
  { name: "A14", state: "driving", minutes: 41 },
]

// The more points, the closer to the top left corner.
const points = { help: 50, driving: 10, free: 0 }
const score = (car) => points[car.state] + car.minutes

const wall = [...fleet].sort((a, b) => score(b) - score(a))
for (const car of wall) console.log(car.name, car.state, score(car))
console.log("First:", wall[0].name)`,
        'Make sure that a call for help beats everything: give it `1000` points.',
        'help: 50 ~> help: 1000',
        'First: A13',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
