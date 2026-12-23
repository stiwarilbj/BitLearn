import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  729: [
    hands(
      'One cart, two names',
      'Assigning a list doesn’t copy it. It only gives the same list a second name. Whatever you do through one name shows up under the other as well.',
      python(
        `ann = ["bread", "milk"]

bo = ann  # try list(ann)
bo.append("cake")

print("Ann:", ann)
print("Bo: ", bo)
print("same list?", ann is bo)`,
        'Make a copy with `list(ann)`.',
        'bo = ann  # try list(ann) ~> bo = list(ann)',
        "Ann: ['bread', 'milk']",
      ),
    ),
    hands(
      'Change it, or replace it?',
      'A function gets a list. It can change this list, or make a new one and use that.',
      lab('Let the function see only the 3, without touching the caller’s list.'),
    ),
  ],
  730: [
    hands(
      'The entry that got lost',
      'A dictionary calculates the place of a key once. If the key changes afterward, it looks in the wrong place.',
      python(
        `class Person:
    def __init__(self, name):
        self.name = name
    def __hash__(self):
        return len(self.name) * 7 + ord(self.name[0])
    def __eq__(self, other):
        return self.name == other.name

key = Person("Al")
closet = {key: "a coat"}
key.name = "Bo"  # changed while it's in there, try "Al"

# Now it looks on Bo's hook, but the coat hangs on Al's.
print("found:", closet.get(Person("Al"), "nothing"))
print("entries:", len(closet))`,
        'Leave the key alone: remove the change to `"Bo"`.',
        'key.name = "Bo" ~> key.name = "Al"',
        'found: a coat',
      ),
    ),
    hands(
      'What JavaScript compares',
      'A `Map` in JavaScript doesn’t look inside an object. Two that look the same are still two different keys. A piece of text works better.',
      js(
        `const toKey = (p) => p // try (p) => p.x + ',' + p.y
const map = new Map()

map.set(toKey({ x: 1, y: 2 }), 'treasure')

// The same place, but another object
const found = map.get(toKey({ x: 1, y: 2 }))
console.log('found:', found ?? 'nothing')
console.log('entries:', map.size)`,
        "Use text as the key: `(p) => p.x + ',' + p.y`.",
        "(p) => p ~> (p) => p.x + ',' + p.y",
        'found: treasure',
      ),
    ),
  ],
  731: [
    hands(
      'Keep what you promised',
      'A function expects something that can write. If it gets something that always refuses, it fails, although the type looks right.',
      python(
        `class Notebook:
    def __init__(self):
        self.lines = []
    def write(self, line):
        self.lines.append(line)

class ReadOnly(Notebook):  # says it's a notebook ...
    def write(self, line):
        raise RuntimeError("no writing here")  # ... but isn't

def save(book):
    try:
        book.write("hello")
        print("saved:", book.lines)
    except RuntimeError as error:
        # The caller did nothing wrong and still has a problem.
        print("surprise:", error)

save(ReadOnly())  # try save(Notebook())`,
        'Hand over the real one: `save(Notebook())`.',
        'save(ReadOnly()) ~> save(Notebook())',
        "saved: ['hello']",
      ),
    ),
    hands(
      'Ask only for what you need',
      'The importer needs something that it can read from and close. It doesn’t matter what it’s called, as long as it can do these two things.',
      js(
        `const things = {
  file: { read: () => 'a;b', close: () => {}, write: () => {} },
  page: { read: () => 'c;d' }, // add close: () => {}
  printer: { write: () => {} },
}
const needs = ['read', 'close']

for (const [name, thing] of Object.entries(things)) {
  const missing = needs.filter((n) => typeof thing[n] !== 'function')
  // More than enough is fine, too little isn't.
  if (missing.length) console.log(name + ': missing', missing.join())
  else console.log(name + ':', 'imported', thing.read())
}`,
        'Give the web page a `close`, too.',
        "read: () => 'c;d' } ~> read: () => 'c;d', close: () => {} }",
        'page: imported c;d',
      ),
    ),
  ],
  732: [
    hands(
      'Three plus four instead of three times four',
      'Each format with each theme as its own class: that’s twelve. As parts that you put together, it’s seven.',
      python(
        `formats = ["PDF", "HTML", "CSV"]  # add "Word"
themes = ["light", "dark", "print", "large"]

# As classes, you need every combination.
classes = [t + f for f in formats for t in themes]
print(classes[:3], "...")

# As parts, a report just has one of each.
def report(format_, theme):
    return "a " + theme + " " + format_ + " report"

print(report(formats[-1], "dark"))
print("classes:", len(classes), " parts:", len(formats) + len(themes))`,
        'Add a fourth format: `"Word"`.',
        '["PDF", "HTML", "CSV"] ~> ["PDF", "HTML", "CSV", "Word"]',
        'classes: 16  parts: 8',
      ),
    ),
    hands(
      'Fifteen or eight',
      'There are a few formats, and you add themes one by one. Watch how the two numbers grow apart.',
      lab('Find the point with 15 classes, but only eight parts.'),
    ),
  ],
  733: [
    hands(
      'No matter what happens',
      'Opened files have to be closed, even after an error. `finally` runs in any case, no matter how you leave.',
      python(
        `careful = True  # try False
file = {"open": False}

def read_it():
    file["open"] = True
    print("open the file")
    try:
        raise ValueError("line 3 is broken")
    finally:
        if careful:
            file["open"] = False  # always runs, error or not
            print("close the file")

try:
    read_it()
except ValueError as error:
    print("error:", error)
print("the file is:", "open" if file["open"] else "closed")`,
        'Take away the protection: set `careful` to `False`.',
        'careful = True ~> careful = False',
        'the file is: open',
      ),
    ),
    hands(
      'In which order?',
      'An error goes up from function to function. At each stop, everything gets cleaned up first, and only then does it go on.',
      js(
        `const broken = true // try false

function parse() {
  console.log('2. parse')
  if (broken) throw new Error('line 3')
}
function load() {
  console.log('1. open the file')
  try {
    parse()
  } finally {
    console.log('3. close the file') // before anyone hears of it
  }
}
try {
  load()
  console.log('4. done')
} catch (error) {
  console.log('4. the caller hears about', error.message)
}`,
        'Let it work: set `broken` to `false`.',
        'const broken = true ~> const broken = false',
        'done',
      ),
    ),
  ],
  734: [
    hands(
      'Two that hold on to each other',
      'If you only count who points to something, two objects that point to each other never get to zero, although nobody needs them.',
      python(
        `a, b = {"name": "a"}, {"name": "b"}
a["friend"] = b
b["friend"] = a  # try None

counts = {"a": 1, "b": 1}  # each has one name in the program
for thing in (a, b):
    if thing["friend"]:
        counts[thing["friend"]["name"]] += 1

# Now the program forgets both names.
counts = {n: c - 1 for n, c in counts.items()}
if counts["a"] == 0 and a["friend"]:
    counts["b"] -= 1  # a gets deleted, and lets go of b

print("counts:", counts)
print("cleaned up" if counts["b"] == 0 else "kept for nobody")`,
        'Break the circle: `b["friend"] = None`.',
        'b["friend"] = a ~> b["friend"] = None',
        "counts: {'a': 0, 'b': 0}",
      ),
    ),
    hands(
      'Not reachable, but still counted',
      'Two objects point to each other. A root is where the program starts looking.',
      lab('Make both unreachable, while their counts stay above zero.'),
    ),
  ],
  735: [
    hands(
      'One at a time',
      'You want the sum of many numbers. You can load them all first, or take one after another and forget it right away.',
      python(
        `stream = False  # try True

def numbers():
    for n in range(1, 1001):
        yield n  # hand out one, then wait

total, most = 0, 0
if stream:
    for n in numbers():
        total += n  # n is forgotten right away
        most = 1
else:
    everything = list(numbers())
    most = len(everything)
    total = sum(everything)

print("sum:", total)
print("most in memory:", most)`,
        'Take them one by one: set `stream` to `True`.',
        'stream = False ~> stream = True',
        '/memory: 1$/',
      ),
    ),
    hands(
      'As much as fits',
      'Larger batches mean fewer trips, but each batch has to fit into memory.',
      lab('Take the largest batch that fits into 500 KiB.'),
    ),
  ],
  736: [
    hands(
      'A copy that isn’t one',
      '`dict(order)` makes a new dictionary, but the address in it is still the same object. If someone changes that, the copy changes, too.',
      python(
        `import copy
order = {"id": 7, "address": {"city": "Rome"}}

saved = dict(order)  # try copy.deepcopy(order)

order["id"] = 8  # only in the original
order["address"]["city"] = "Oslo"  # one level deeper

print("id in the copy:", saved["id"])
# The outer box is new, but the inner one was shared.
print("the copy says:", saved["address"]["city"])
print("same address object:", saved["address"] is order["address"])`,
        'Copy all the way down: `copy.deepcopy(order)`.',
        'dict(order) ~> copy.deepcopy(order)',
        'the copy says: Rome',
      ),
    ),
    hands(
      'How deep do you copy?',
      'The order contains another object with the city in it. Someone moves the customer.',
      lab('Keep the old city in the copy.'),
    ),
  ],
} as Record<number, [Page, Page]>
