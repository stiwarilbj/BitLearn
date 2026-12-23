import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  561: [
    hands(
      'It remembers what was last',
      'Press “set”, and the light stays on, even after you let go. The output goes back into the input, and that’s how a wire remembers.',
      python(
        `presses = ["set", "", ""]  # try "reset" at the end
light = 0

for press in presses:
    if press == "set":
        light = 1
    elif press == "reset":
        light = 0
    # Nothing pressed? Then the old value goes around once more.
    print((press or "nothing") + ":", light)

print("light:", light)`,
        'Press `"reset"` at the end.',
        'presses = ["set", "", ""] ~> presses = ["set", "", "reset"]',
        'light: 0',
      ),
    ),
    hands(
      'When does it forget?',
      'Follow the state from tick to tick. In between, nothing is pressed at all.',
      lab('Find the first moment at which the stored value is 0 again.'),
    ),
  ],
  562: [
    hands(
      'Door open, door closed',
      'While the clock is 1, the door is open, and the output follows the input. Once it closes, the last value stays.',
      python(
        `data = [0, 1, 1, 0, 1, 0]
clock = [1, 1, 1, 1, 0, 0]  # try [1, 1, 0, 0, 0, 0]

stored, output = 0, []
for d, c in zip(data, clock):
    if c:
        stored = d  # open: it follows
    output.append(stored)  # closed: it keeps the last one

print("data:  ", data)
print("clock: ", clock)
print("output:", output)`,
        'Close it earlier: `[1, 1, 0, 0, 0, 0]`.',
        'clock = [1, 1, 1, 1, 0, 0] ~> clock = [1, 1, 0, 0, 0, 0]',
        'output: [0, 1, 1, 1, 1, 1]',
      ),
    ),
    hands(
      'Not this time',
      'The input is 1, but the door is closed. So the 1 stays outside.',
      lab('Find the first moment at which a 1 is waiting in front of a closed door.'),
    ),
  ],
  563: [
    hands(
      'Only the moment counts',
      'A flip-flop looks at its input just once per tick, when the clock jumps from 0 to 1. The rest of the time, you can do what you like.',
      python(
        `data = [0, 0, 0, 1, 1, 0, 0, 0]
# Try [0, 0, 1, 1, 1, 0, 0, 0]
clock = [0, 0, 1, 1, 0, 0, 1, 1]

stored, before, output = 0, 0, []
for d, c in zip(data, clock):
    if c == 1 and before == 0:  # the edge
        stored = d
    before = c
    output.append(stored)

grid([["blue" if x else "." for x in row]
      for row in (clock, data, output)], "Clock, data, output")
print("output:", output)`,
        'Let the data come a bit earlier: `[0, 0, 1, 1, 1, 0, 0, 0]`.',
        'data = [0, 0, 0, 1, 1, 0, 0, 0] ~> data = [0, 0, 1, 1, 1, 0, 0, 0]',
        'output: [0, 0, 1, 1, 1, 1, 0, 0]',
      ),
    ),
    hands(
      'Which edge takes the one?',
      'The clock goes up several times. Look at the input at exactly those moments.',
      lab('Find the first edge at which a 1 is stored.'),
    ),
  ],
  564: [
    hands(
      'May I write now?',
      'The clock keeps ticking, but a register should only take something new when it’s told to. An extra signal decides that.',
      python(
        `data = [10, 20, 30, 40]
enable = [1, 0, 0, 0]  # try [1, 0, 1, 0]

stored = 0
for tick in range(4):
    if enable[tick]:
        stored = data[tick]
    # Without permission, it takes its own old value again.
    print("tick", tick + 1, "offers", data[tick], "keeps", stored)

print("stored at the end:", stored)`,
        'Allow it at the third tick: `[1, 0, 1, 0]`.',
        'enable = [1, 0, 0, 0] ~> enable = [1, 0, 1, 0]',
        'stored at the end: 30',
      ),
    ),
    hands(
      'Clear the one',
      'A 1 is stored. To get rid of it, you need an edge, a 0 at the input, and the permission to write.',
      lab('Find the first edge that really clears it.'),
    ),
  ],
  565: [
    hands(
      'Please hold still',
      'It’s like taking a photo: shortly before and after the click, nobody may move. Otherwise the picture gets blurry.',
      python(
        `click = 10  # ns, the clock edge
before, after = 2, 1  # hold still this long
changes_at = 9  # ns, try 7

row = []
for t in range(5, 14):
    if t == changes_at:
        row.append("red")
    else:
        quiet = click - before <= t <= click + after
        row.append("yellow" if quiet else ".")
grid([row], "Yellow: hold still, red: it changes")

inside = click - before < changes_at < click + after
print("blurry" if inside else "sharp")`,
        'Move earlier: at `7`.',
        'changes_at = 9 ~> changes_at = 7',
        'sharp',
      ),
    ),
    hands(
      'At the last moment',
      'The edge comes at 8 ns, and the data has to be there a little before that.',
      lab('Find the latest arrival that’s still safe.'),
    ),
  ],
  566: [
    hands(
      'The slowest path wins',
      'All the paths have to be done before the next tick. So the clock can only be as fast as the longest one allows.',
      python(
        `delay = {"A": 2, "B": 1, "C": 5, "D": 2}  # ns, try 3 for C
paths = [["A", "B"], ["A", "C", "D"], ["B", "D"]]

times = {}
for path in paths:
    # On one path, the delays add up.
    times["-".join(path)] = sum(delay[gate] for gate in path)

chart(times, "ns for each path")
slowest = max(times, key=times.get)
print("slowest:", slowest, times[slowest], "ns")
print("clock:", round(1000 / times[slowest]), "MHz")`,
        'Speed up `C`: use 3.',
        '"C": 5 ~> "C": 3',
        'clock: 143 MHz',
      ),
    ),
    hands(
      'Long enough for all',
      'There are three delays on this path, one after another. The next tick has to wait for all of them.',
      lab('Find the shortest tick in which everything gets done.'),
    ),
  ],
  567: [
    hands(
      'A door with a memory',
      'The door opens after A and then B. It only needs to remember how far you’ve come, and that’s its state.',
      python(
        `presses = "BAA"  # try "BAAB"
rules = {
    ("idle", "A"): "saw A",
    ("saw A", "A"): "saw A",
    ("saw A", "B"): "open",
}

state = "idle"
for key in presses:
    # Anything that isn't in the table starts over.
    state = rules.get((state, key), "idle")
    print(key, "->", state)
print("state:", state)`,
        'Press `B` one more time at the end.',
        'presses = "BAA" ~> presses = "BAAB"',
        'state: open',
      ),
    ),
    hands(
      'Two keys to open',
      'Four ways to press two keys. Follow the state after each one.',
      lab('Open the door with exactly two keys.'),
    ),
  ],
  568: [
    hands(
      'Wait one more tick',
      'A signal from another clock can arrive at a bad moment. Then the first flip-flop wobbles for a bit. A second one gives it time to settle.',
      python(
        `stages = 2  # flip-flops in a row, try 1

# How often a wobble gets through (rough numbers)
seconds = 200 * 1_000_000 ** (stages - 1)

# Each additional stage makes it far less likely, never impossible.
if seconds < 3600:
    print("a mistake once in", round(seconds / 60), "minutes")
else:
    print("a mistake once in", round(seconds / 3.15e7, 1), "years")
print("the signal arrives", stages, "ticks later")`,
        'Use only `1` flip-flop.',
        'stages = 2 ~> stages = 1',
        'once in 3 minutes',
      ),
    ),
    hands(
      'One tick after another',
      'The first one catches the signal, the second one passes it on. Follow a bit through both.',
      js(
        `const arrives = 1 // tick, try 3
let first = 0
let second = 0

for (let tick = 1; tick <= 6; tick++) {
  // Both take over at the same moment: old values go on.
  second = first
  first = tick > arrives ? 1 : 0
  console.log('tick', tick, 'first', first, 'second', second)
  if (second) {
    console.log('seen at tick', tick)
    break
  }
}`,
        'Let it arrive later: at tick `3`.',
        'const arrives = 1 ~> const arrives = 3',
        'seen at tick 5',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
