import { hands, lab, type Page } from '../../read/model.ts'
import { cluster, js, python, sql } from '../../run/model.ts'

export default {
  113: [
    hands(
      'Did they overlap?',
      'Every operation takes time, from a start to an end. Two of them overlap if each one starts before the other one ends.',
      python(
        `write = (2, 6)  # from second 2 to second 6
reads = [(0, 1), (3, 5), (7, 9)]

for number, (start, end) in enumerate(reads, start=1):
    if end < write[0]:
        print("read", number, "is over before the write starts")
    elif start > write[1]:
        print("read", number, "starts after the write is done")
    else:
        # Here, both the old and the new value make sense.
        print("read", number, "overlaps")`,
        'Start the last read earlier: change `(7, 9)` to `(5, 9)`.',
        '(7, 9) ~> (5, 9)',
        'read 3 overlaps',
      ),
    ),
    hands(
      'The first moment they share',
      'The write and the read overlap for a while. Move the marker to the first tick that lies inside both of them.',
      lab('Find the earliest shared moment.'),
    ),
  ],
  114: [
    hands(
      'It’s saved, so everyone sees it',
      'A linearizable register behaves like a single box. Once “saved” appears on the screen, every later read has to return the new value.',
      python(
        `strict = True  # try False
box, slow_copy = "old", "old"

box = "new"  # the write
print("Ana sees: saved")

# Ana calls Ben. His read starts after her write has ended.
answer = box if strict else slow_copy
print("Ben reads:", answer)
print("keeps" if answer == "new" else "breaks", "the promise")`,
        'Read from the slow copy: set `strict` to `False`.',
        'strict = True ~> strict = False',
        'breaks the promise',
      ),
    ),
    hands(
      'Line up the instants',
      `Pick one instant inside each operation, and the history has to read like a normal list of commands. Here’s a check that does exactly that.

If no choice of instants works, the storage isn’t linearizable.`,
      python(
        `# (instant, operation, value)
history = [(2, "write", "red"),
           (5, "read", "red"),
           (9, "write", "blue")]

box = "nothing"
for instant, action, value in sorted(history):
    if action == "write":
        box = value
        print(instant, "write", value)
    elif value == box:
        print(instant, "read", value, "makes sense")
    else:
        print(instant, "read", value + ", but the box holds", box)`,
        'Move the read’s instant before the first write: set it to `1`.',
        '(5, "read", "red") ~> (1, "read", "red")',
        'read red, but the box holds nothing',
      ),
    ),
  ],
  115: [
    hands(
      'What may each read return?',
      'A write turns 0 into 1. Reads before it see 0, reads after it see 1. During the write, both are possible, but only until someone has seen the 1.',
      python(
        `# Two reads, one after the other, both during the write
seen = [1, 1]  # try 1, 0

allowed = True
new_value_seen = False
for number, value in enumerate(seen, start=1):
    if new_value_seen and value == 0:
        allowed = False  # time would run backward
    new_value_seen = new_value_seen or value == 1
    print("read", number, "->", value)
print("allowed" if allowed else "not allowed")`,
        'Let the second read see `0` after the first one saw 1.',
        'seen = [1, 1] ~> seen = [1, 0]',
        'not allowed',
      ),
    ),
    hands(
      'When did it switch?',
      'A read returned 0, so the switch to 1 happened after it. Move the write until the story fits.',
      lab('Find the earliest tick for the write that fits the read.'),
    ),
  ],
  116: [
    hands(
      'Bob is behind, but in order',
      'Ann writes 1, then 2. Bob’s view may lag, but it never shuffles Ann’s steps. The program lists every pair Bob could see.',
      python(
        `ann = [1, 2]  # try 1, 2, 3
states = [0] + ann  # what x is, over time

possible = []
for first in range(len(states)):
    # Bob's second read can't be earlier than his first one.
    for second in range(first, len(states)):
        possible.append((states[first], states[second]))

print("Bob can see:", *possible)
print("possible:", len(possible))`,
        'Ann writes a third value: use `[1, 2, 3]`.',
        'ann = [1, 2] ~> ann = [1, 2, 3]',
        'possible: 10',
      ),
    ),
    hands(
      'Shuffle two decks',
      'Both people have a list of steps in a fixed order. A sequential history mixes the lists without changing the order inside either one.',
      js(
        `const ann = ['write 1', 'write 2']
const bob = ['read 1', 'read 2'] // try 'read 2', 'read 1'

function mix(a, b) {
  if (!a.length || !b.length) return [[...a, ...b]]
  return [
    ...mix(a.slice(1), b).map((rest) => [a[0], ...rest]),
    ...mix(a, b.slice(1)).map((rest) => [b[0], ...rest]),
  ]
}
const valid = mix(ann, bob).filter((history) => {
  let x = '0'
  return history.every((step) => {
    const [action, value] = step.split(' ')
    if (action === 'write') x = value
    return x === value // a read must return the current value
  })
})
valid.forEach((h) => console.log(h.join(', ')))
console.log('valid histories:', valid.length)`,
        "Swap B’s reads: use `['read 2', 'read 1']`.",
        "['read 1', 'read 2'] ~> ['read 2', 'read 1']",
        'valid histories: 0',
      ),
    ),
  ],
  117: [
    hands(
      'Never show an answer without the question',
      'Ana posts a photo, and Ben answers right away. The photo takes a detour on its way to Cleo, so Ben’s reply is there first.',
      cluster(
        `wait_for_photo = False               # try True

class Phone(Node):
    def start(self):
        self.feed, self.early = [], []

    def post(self):
        self.feed.append("photo")
        self.tell("photo")

    def on_photo(self, sender):
        self.feed.append("photo")
        if self.name == "Ben":
            self.tell("reply", "photo")  # it needs the photo
        self.feed += self.early          # now it can be shown

    def on_reply(self, sender, needs):
        if wait_for_photo and needs not in self.feed:
            self.early.append("reply")
        else:
            self.feed.append("reply")`,
        'Hold the reply back until the photo’s there. Set `wait_for_photo` to `True`.',
        'wait_for_photo = False               # try True ~> wait_for_photo = True',
        'Cleo sees: photo, then reply',
        `def scene():
    machines(Phone, "Ana Ben Cleo")
    delay(20)
    delay(110, 110, "Ana>Cleo")
    at(10, "Ana", "post")
    watch("feed early")
    stop(180)
def end():
    return "Cleo sees: " + ", then ".join(node("Cleo").feed)`,
      ),
      'The message carries what it depends on. So a phone can tell by itself whether it’s too early.',
    ),
    hands(
      'Each copy in its own order',
      'Three copies show the same three posts. They don’t agree on the order, and that’s fine as long as each of them tells a story that makes sense.',
      js(
        `// R is a reply to photo P. W is about the weather.
const feeds = {
  Oslo: ['P', 'R', 'W'],
  Lima: ['W', 'P', 'R'],
  Rome: ['R', 'P', 'W'], // try 'P', 'W', 'R'
}
let broken = 0
for (const [city, feed] of Object.entries(feeds)) {
  const ok = feed.indexOf('P') < feed.indexOf('R')
  console.log(city, ...feed, ok ? '' : '<- a reply to nothing')
  if (!ok) broken++
}
console.log(broken ? broken + ' feed is broken' : 'all feeds make sense')`,
        "Fix the broken copy: change its list to `['P', 'W', 'R']`.",
        "Rome: ['R', 'P', 'W'] ~> Rome: ['P', 'W', 'R']",
        'all feeds make sense',
      ),
    ),
  ],
  118: [
    hands(
      'Sooner or later the same',
      'Once nobody writes anymore, the copies keep comparing notes until they agree. When that happens, nobody promises.',
      python(
        `import random
cut_off = None  # try "C"
copies = {"A": "new", "B": "old", "C": "old", "D": "old"}

for minute in range(20):
    a, b = random.sample(list(copies), 2)
    if cut_off in (a, b):
        continue  # no connection, so no news
    # Two copies meet and keep the newer value.
    if "new" in (copies[a], copies[b]):
        copies[a] = copies[b] = "new"

for name, value in copies.items():
    print(name + ":", value)`,
        'Cut one copy off: set `cut_off` to `"C"`.',
        'cut_off = None ~> cut_off = "C"',
        'C: old',
      ),
    ),
    hands(
      'What does the promise allow?',
      '“Eventually consistent” rules out very little. The program checks what each copy shows long after the last write, and nothing before that.',
      python(
        `# What each copy showed: early, later, and long after the last write
shown = {"A": ["red", "blue", "blue"],
         "B": ["red", "red", "blue"],  # try "red" at the end
         "C": ["blue", "red", "blue"]}

for name, values in shown.items():
    print(name, *values)
# Going back and forth on the way is allowed. Only the end counts.
last = {values[-1] for values in shown.values()}
print("fine" if len(last) == 1 else "broken: they never agree")`,
        'Let one copy stay wrong: change B’s last value to `"red"`.',
        '"B": ["red", "red", "blue"] ~> "B": ["red", "red", "red"]',
        'broken: they never agree',
      ),
    ),
  ],
  119: [
    hands(
      'Best before',
      'A snapshot is 4 seconds old, and the limit is 5. It may be served for one more second. After that, someone has to fetch a new one.',
      python(
        `taken_at = 5  # seconds past noon
now = 9
max_age = 5  # try 3

age = now - taken_at
left = max_age - age
print("the snapshot is", age, "seconds old")
if left >= 0:
    print("serve it, good for", left, "more")
else:
    print("too old, fetch a new one")`,
        'A stricter limit: set `max_age` to `3`.',
        'max_age = 5 ~> max_age = 3',
        'fetch a new one',
      ),
    ),
    hands(
      'Throw out what’s too old',
      'It’s second 60, and five copies offer their snapshots. The query keeps those that are at most 8 seconds old.',
      sql(
        `SELECT place, taken_at, 60 - taken_at AS age
FROM snapshots
WHERE 60 - taken_at <= 8 -- try 20
ORDER BY age;`,
        'Relax the limit to `20` seconds.',
        '<= 8 ~> <= 20',
        'kiosk',
        'snapshots(place, taken_at): app, 59; website, 52; kiosk, 44; screen, 51; report, 12',
      ),
    ),
  ],
  120: [
    hands(
      'Two witnesses disagree',
      'One person sees X before Y, the other Y before X. A strict system would never allow that. A causal one may, if X and Y have nothing to do with each other.',
      python(
        `y_reacts_to_x = False  # try True
witnesses = [["X", "Y"], ["Y", "X"]]

same_order = witnesses[0] == witnesses[1]
print("sequential:", "fine" if same_order else "broken")

# Causal only cares about pairs where one led to the other.
x_first = all(w.index("X") < w.index("Y") for w in witnesses)
print("causal:", "broken" if y_reacts_to_x and not x_first else "fine")`,
        'Let Y react to X: set `y_reacts_to_x` to `True`.',
        'y_reacts_to_x = False ~> y_reacts_to_x = True',
        'causal: broken',
      ),
    ),
    hands(
      'Which contract fits?',
      'Every contract includes the weaker ones. So take the weakest one that still gives you what you need. It’ll be the fastest, too.',
      python(
        `need = ["causes first"]  # add "phone call test"

# From weak and fast to strong and slow
contracts = [
    ("eventual", ["agree in the end"]),
    ("causal", ["agree in the end", "causes first"]),
    ("sequential", ["agree in the end", "causes first", "one order"]),
    ("linearizable", ["agree in the end", "causes first", "one order",
                      "phone call test"]),
]
for name, gives in contracts:
    if all(n in gives for n in need):
        print("take:", name)
        break`,
        'Add `"phone call test"` to what you need.',
        'need = ["causes first"] ~> need = ["causes first", "phone call test"]',
        'take: linearizable',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
