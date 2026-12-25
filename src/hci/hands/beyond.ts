import { hands, sim, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1249: [
    hands(
      'Lay the photo into the frame',
      'Move the two blue circles, one after the other or both at once. Try the other two settings as well, and watch the red lines: that’s how far the photo slips away under your fingers.',
      sim(
        'pinch',
        {},
        'Fit the photo to the dashed frame, no more than 12 pixels off, without slipping.',
        'fit<=12 slip<=1',
      ),
    ),
    hands(
      'Two fingers in ten lines',
      'Here’s the calculation behind the photo. It knows where the fingers were and where they are now. At the moment, it only looks at the horizontal distance, so an upright pinch does nothing at all.',
      js(
        `const before = [{ x: 100, y: 100 }, { x: 160, y: 180 }]
const now    = [{ x: 100, y: 60 },  { x: 160, y: 220 }]

const width = ([a, b]) => Math.abs(b.x - a.x)
const distance = ([a, b]) => Math.hypot(b.x - a.x, b.y - a.y)
const angle = ([a, b]) => Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI

const size = width(now) / width(before)    // 1 means unchanged
const turn = angle(now) - angle(before)

console.log("Size:", Math.round(size * 100) + "%")
console.log("Turned:", Math.round(turn) + " degrees")`,
        'Measure the real distance between the fingers: `distance(now) / distance(before)`.',
        'width(now) / width(before)    ~> distance(now) / distance(before)  ',
        'Size: 171%',
      ),
    ),
  ],
  1250: [
    hands(
      'Draw something',
      'Draw one of the five shapes in a single stroke. Four small pictures show how your line gets cleaned up before it’s compared. If it’s wrong, teach it. Then switch off one of the steps and draw again.',
      sim('gestures', {}, 'Get two different shapes recognized with at least 80%.', 'known>=2'),
    ),
    hands(
      'The closest one wins',
      'A tiny recognizer with four points per shape. A big check mark is on the pad, but the examples are small. Without scaling, the size drowns out the form.',
      python(
        `examples = {
    "check mark": [(0, 2), (1, 3), (2, 1), (3, 0)],
    "arch":       [(0, 3), (1, 0), (2, 0), (3, 3)],
}
drawn = [(0, 8), (4, 12), (8, 4), (12, 0)]

def same_size(points):
    largest = max(max(x, y) for x, y in points)
    return [(3 * x / largest, 3 * y / largest) for x, y in points]

def apart(a, b):      # average distance, point by point
    far = [((x - u)**2 + (y - v)**2)**0.5 for (x, y), (u, v) in zip(a, b)]
    return sum(far) / len(far)

shape = drawn
for name, points in examples.items():
    print(name, "is", round(apart(shape, points), 1), "away")`,
        'Bring the drawing to the size of the examples first: `same_size(drawn)`.',
        'shape = drawn ~> shape = same_size(drawn)',
        'check mark is 0.0 away',
      ),
    ),
  ],
  1251: [
    hands(
      'Four ways to ask',
      'Set the task with the sliders and see which of the four ways is the fastest. Note it, and then change the situation until another one wins. Listen to a long answer in real time, too.',
      sim('speech', {}, 'Find situations in which three different ways are the fastest.', 'ways>=3'),
    ),
    hands(
      'People don’t say it the way you wrote it',
      'This helper knows three commands, word for word. Real people don’t. Let it look for the important word instead, wherever it’s hiding.',
      js(
        `const commands = {
  timer: "starting a timer", next: "showing the next step",
  stop: "all quiet",
}
const said = ["timer", "um, next one please", "okay okay, stop!"]

const exact = (text) => commands[text]
const listen = (text) => {
  // Find the first word that means something
  for (const word of text.toLowerCase().match(/[a-z]+/g))
    if (commands[word]) return commands[word]
}

const understand = exact
for (const text of said)
  console.log(text, "->", understand(text) ?? "Sorry, what?")`,
        'Use `listen`. Then add a sentence of your own to the list, such as one with “don’t stop”.',
        'understand = exact ~> understand = listen',
        'um, next one please -> showing the next step',
      ),
    ),
  ],
  1252: [
    hands(
      'Look, but don’t open',
      'Use your pointer as if it were your gaze, and look at all eight pictures. Or watch someone else’s eyes do it. Below, a hundred ordinary looks show how often a setting goes wrong.',
      sim(
        'dwell',
        {},
        'No hands, at most 2 accidents in 100 looks, and at most 0.9 seconds to open a picture.',
        'hands=0 wrong<=2 each<=0.9',
      ),
    ),
    hands(
      'How long is long enough?',
      'A list of looks from an eye tracker, in seconds. In three of them, the person really wanted to open something. The program opens whatever was looked at for long enough.',
      python(
        `# (what, seconds, did they want to open it?)
looks = [("cat", 0.3, False), ("mail", 0.9, True), ("sea", 0.4, False),
         ("map", 0.5, False), ("news", 1.0, True), ("dog", 0.2, False),
         ("text", 0.6, False), ("bill", 0.8, True)]

dwell = 0.4      # a look this long counts as a click

wrong = missed = 0
for what, seconds, wanted in looks:
    opens = seconds >= dwell
    if opens and not wanted:
        wrong += 1
        print(what, "opened by accident")
    if wanted and not opens:
        missed += 1
print("Accidents:", wrong, "Missed:", missed)`,
        'Look for a time without accidents and without misses. Start with `0.7`.',
        'dwell = 0.4  ~> dwell = 0.7',
        'Accidents: 0 Missed: 0',
      ),
    ),
  ],
  1253: [
    hands(
      'Calm the room',
      'Press “Turn the head” and watch the houses drift away from where they should be. Then turn faster, and find a way to make the room stand still, even though the picture is late.',
      sim(
        'headset',
        {},
        'A quick head, a picture that’s 60 ms late or more, and the room at most half a degree off.',
        'quick=2 late>=60 swim<=0.5',
      ),
    ),
    hands(
      'Draw the future',
      'The head’s angle, measured every 10 milliseconds. Drawing takes 30, so by the time you see the picture, it’s old. The speed of the head tells you where it will be.',
      python(
        `angles = [0, 1, 2.2, 3.6, 5.2, 7, 8.9, 10.9, 13, 15]   # degrees
step = 10        # milliseconds between two measurements
drawing = 30     # milliseconds until the picture is visible
late = drawing // step

def picture_for(i):
    speed = angles[i] - angles[i - 1]     # degrees per step
    return angles[i] + speed * 0

worst = 0
for i in range(1, len(angles) - late):
    real = angles[i + late]               # when it's finally visible
    off = abs(real - picture_for(i))
    worst = max(worst, off)
print("Off by up to", round(worst, 1), "degrees")`,
        'Look ahead: multiply the speed by `late` instead of 0.',
        'speed * 0 ~> speed * late',
        'Off by up to 1.2 degrees',
      ),
    ),
  ],
  1254: [
    hands(
      'Tune a calendar helper',
      'Sixty mails, sorted by how sure the helper is. Move the two limits, and look for the red crosses. Then see how the best limits move when a wrong entry can be undone.',
      sim(
        'assist',
        {},
        'With wrong entries that cost 12 minutes: lose at most 46 minutes in total.',
        'wrong=12 cost<=46',
      ),
    ),
    hands(
      'Let the prices decide',
      'The same decision as a small function. It works out what each of the three options costs on average, and takes the cheapest. No limits are written down anywhere.',
      python(
        `wrong_entry = 12     # minutes to clean up a wrong entry
question = 1         # minutes to answer a question
missed = 3           # minutes to enter it by hand

def decide(sure):    # sure: 0 to 1
    costs = {
        "act":   (1 - sure) * wrong_entry,
        "ask":   question,
        "leave": sure * missed,
    }
    return min(costs, key=costs.get)

for percent in (10, 30, 50, 70, 90, 99):
    print(percent, "% sure:", decide(percent / 100))`,
        'Add an undo button: a wrong entry now costs `2` minutes.',
        'wrong_entry = 12  ~> wrong_entry = 2  ',
        '70 % sure: act',
      ),
    ),
  ],
  1255: [
    hands(
      'Two people in a tunnel',
      'Type in either field. With the connection on, both see everything. Then cut it, change Ana’s text *and* Ben’s, and connect again. See what each of the three rules makes of it.',
      sim('cowrite', {}, 'Change both texts while the line is cut, and lose nothing.', 'both=1 lost=0'),
    ),
    hands(
      'A shopping list for two',
      'Both start with the same list and change it without a connection. Taking the newer list loses something. A merge looks at what each of them *did*.',
      js(
        `const before = ["bread", "milk", "eggs"]
const ana = ["bread", "milk", "eggs", "wine"]     // added wine
const ben = ["bread", "eggs", "salt"]     // took out milk, added salt

const newer = () => ben
const merge = () => {
  const added = [...ana, ...ben].filter((x) => !before.includes(x))
  const kept = before.filter((x) => ana.includes(x) && ben.includes(x))
  return [...kept, ...added]
}

const together = newer()
console.log("Both see:", together.join(", "))
console.log("Wine is", together.includes("wine") ? "on it" : "LOST")`,
        'Use `merge()` instead of `newer()`.',
        'together = newer() ~> together = merge()',
        'Wine is on it',
      ),
    ),
  ],
  1256: [
    hands(
      'Six moments, four ways',
      'At the start, everything goes by voice. Go through the six moments, choose a better way for each, and read what happens. Two small additions rescue the voice where it’s worth it.',
      sim('kitchen', {}, 'Bring each of the six moments to at least 92%.', 'low>=92'),
    ),
    hands(
      'What the evening with real cooks showed',
      'A hidden person played the helper, and every command was written down. All together, the voice looks fine. Ask when it works, and you’ll see the problem.',
      sql(
        `-- understood is 1 or 0, so the average is a share
SELECT way,
       ROUND(100 * AVG(understood)) AS percent,
       COUNT(*) AS tries
FROM commands
GROUP BY way
ORDER BY way`,
        'Split it by the noise as well: add `fan` to the columns and to the groups.',
        `SELECT way, ~> SELECT way, fan,
GROUP BY way ~> GROUP BY way, fan`,
        'voice | on | 25',
        `commands(id, way, fan, understood): 1, voice, off, 1; 2, voice, off, 1; 3, voice, off, 1; 4, voice, off, 1; 5, voice, off, 1; 6, voice, off, 1; 7, voice, off, 1; 8, voice, off, 1; 9, voice, on, 0; 10, voice, on, 1; 11, voice, on, 0; 12, voice, on, 0; 13, wave, off, 1; 14, wave, off, 1; 15, wave, on, 1; 16, wave, on, 1; 17, wave, on, 0; 18, wave, on, 1`,
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
