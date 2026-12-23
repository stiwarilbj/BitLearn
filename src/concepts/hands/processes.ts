import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  705: [
    hands(
      'Same address, different place',
      'Two programs both use address 120. Each has its own map, so the same number leads to two different places in memory.',
      python(
        `frames = {4: "empty", 9: "empty"}
map_ = {"A": 4, "B": 9}  # where page 1 really is, try 4 for B

# A writes to address 120, which is on page 1.
frames[map_["A"]] = "hello from A"

print("A sees:", frames[map_["A"]])
print("B sees:", frames[map_["B"]])
# Same address on the outside, two places on the inside.
print("frames:", frames)`,
        'Let them share: send B to frame `4` as well.',
        '"B": 9 ~> "B": 4',
        'B sees: hello from A',
      ),
    ),
    hands(
      'Share without copying',
      'B should see the 7 that A writes. Three setups are on offer, and in one of them, both stay separate processes.',
      lab('Keep two processes and still let B see the 7.'),
    ),
  ],
  706: [
    hands(
      'What survives the return?',
      'When a function ends, its names are gone. An object that somebody still holds on to lives on.',
      python(
        `def make():
    items = [1, 2]  # an object, somewhere on the heap
    n = len(items)  # a name in this function's frame
    print("inside:", items, n)
    return items  # try return n

kept = make()
# The frame with both names is gone now.
print("the caller has:", kept)

try:
    print(items)
except NameError:
    print("the name items doesn't exist out here")`,
        'Return nothing useful: use `return n`.',
        'return items ~> return n',
        'the caller has: 2',
      ),
    ),
    hands(
      'When can it be cleaned up?',
      'A list was made in a function and given to somebody. Step by step, everyone lets go of it.',
      lab('Find the first point at which the list can be collected.'),
    ),
  ],
  707: [
    hands(
      'Copy only what changes',
      'After a fork, both processes use the same pages. Only when one of them writes does that single page get copied.',
      python(
        `pages = 8
writes = [2, 5]  # pages the child changes, try range(8)

child = ["green"] * pages  # green is shared with the parent
copied = 0
for page in writes:
    if child[page] == "green":
        # The first write makes a private copy.
        child[page] = "orange"
        copied += 1

grid([["green"] * pages, child], "Parent on top, child below")
print("copied:", copied, "of", pages)
print("extra memory:", copied * 4, "KiB")`,
        'Let the child write to every page: `range(8)`.',
        'writes = [2, 5] ~> writes = range(8)',
        'copied: 8 of 8',
      ),
    ),
    hands(
      'Twelve kilobytes more',
      'The child writes to a few pages, and each of them has 4 KiB.',
      lab('Let the child use exactly 12 KiB of its own.'),
    ),
  ],
  708: [
    hands(
      'A page appears when you touch it',
      'You ask for a lot of memory, but at first you only get a promise. The page itself comes with the first touch.',
      python(
        `promised = 1000  # pages, all of them just a promise
touch = [0, 8, 4096]  # addresses, try 0, 4096, 8192, 12288

here, faults = set(), 0
for address in touch:
    page = address // 4096
    if page not in here:
        faults += 1  # the kernel steps in and adds a page
        here.add(page)
        print("address", address, "- fault, page", page, "is added")
    else:
        print("address", address, "- already here")

# None of these is a crash. It's how memory normally arrives.
print("promised:", promised, "really used:", len(here))
print("faults:", faults)`,
        'Touch more pages: `[0, 4096, 8192, 12288]`.',
        'touch = [0, 8, 4096] ~> touch = [0, 4096, 8192, 12288]',
        'faults: 4',
      ),
    ),
    hands(
      'May I, or may I not?',
      'Whether a fault is harmless depends on the address. If it belongs to you, a page is added. If not, the program ends.',
      js(
        `const address = 5000 // try 9000
const allowed = { from: 0, to: 8192 } // what the program asked for
const memory = {}
const page = Math.floor(address / 4096)

if (memory[page] === undefined) {
  console.log('page fault on page', page)
  if (address >= allowed.from && address < allowed.to) {
    memory[page] = 0 // a fresh page, filled with zeros
    console.log('page added, the same instruction runs again')
    console.log('value:', memory[page])
  } else {
    // This address was never promised to anyone.
    console.log('segmentation fault, the program ends')
  }
}`,
        'Go past the end: read address `9000`.',
        'const address = 5000 ~> const address = 9000',
        'segmentation fault',
      ),
    ),
  ],
  709: [
    hands(
      'Who’s still holding on to it?',
      'A cleaner may only throw away what nobody can reach anymore. A forgotten entry in a list is enough to keep something forever.',
      python(
        `cache = ["old"]  # never cleaned up, try []
links = {  # who points to whom
    "user": ["cart"], "cart": [], "old": ["photo"],
    "photo": [], "lost": [],
}

reached, todo = set(), ["user"] + cache
while todo:
    thing = todo.pop()
    if thing not in reached:
        reached.add(thing)
        todo += links[thing]

print("still needed:", sorted(reached))
# The rest can't be reached by anyone.
print("can go:", sorted(set(links) - reached))`,
        'Take `old` out of the list: `cache = []`.',
        'cache = ["old"] ~> cache = []',
        "can go: ['lost', 'old', 'photo']",
      ),
    ),
    hands(
      'A list that cleans up after itself',
      'Every visitor gets an entry. Without a limit, the list grows as long as the program runs. A time limit solves that.',
      js(
        `const keepMinutes = Infinity // try 3
const visits = new Map()

for (let minute = 1; minute <= 10; minute++) {
  visits.set('visitor ' + minute, minute)
  for (const [name, since] of visits) {
    // Whoever came too long ago has to go.
    if (minute - since >= keepMinutes) visits.delete(name)
  }
}

console.log('after 10 minutes')
console.log('entries:', visits.size)
console.log('oldest:', [...visits.keys()][0])`,
        'Keep them for `3` minutes only.',
        'const keepMinutes = Infinity ~> const keepMinutes = 3',
        'entries: 3',
      ),
    ),
  ],
  710: [
    hands(
      'Waiting isn’t working',
      'Every request calculates for a moment and then waits for the disk. While one waits, another one can use the processor.',
      python(
        `workers = 1  # try 10
work, wait = 10, 90  # ms for each request

busy = min(100, round(100 * workers * work / (work + wait)))
rows = []
for n in range(min(workers, 10)):
    row = ["."] * 10
    row[n] = "green"  # each one works in another slot
    rows.append(row)

grid(rows, "Green is work, the rest is waiting")
print("processor busy:", busy, "%")
# With much more than 10, they only stand in each other's way.
print("done per second:", round(busy * 10 / work))`,
        'Let `10` work at the same time.',
        'workers = 1 ~> workers = 10',
        'processor busy: 100 %',
      ),
    ),
    hands(
      'Ready, but not running',
      'A has its answer from the disk. But B is still using the processor.',
      lab('Find the first slot at which A could go on, but B is still there.'),
    ),
  ],
  711: [
    hands(
      'Knock less often',
      'Whenever a program wants something from the outside, it has to ask the kernel. Asking costs more than the work itself, so it pays to collect.',
      python(
        `buffer_size = 1  # try 64
text = "Hello! " * 14  # 98 letters

calls, buffer = 0, ""
for letter in text:
    buffer += letter
    if len(buffer) >= buffer_size:
        calls += 1  # over to the kernel and back
        buffer = ""
if buffer:
    calls += 1  # and the rest at the end

print("letters:", len(text))
print("calls:", calls)
print("about", calls * 200 + len(text), "ns")`,
        'Collect `64` bytes before you ask.',
        'buffer_size = 1 ~> buffer_size = 64',
        'calls: 2',
      ),
    ),
    hands(
      'Just two knocks',
      'The same message can go out byte by byte or in larger pieces.',
      lab('Send it all with only two calls.'),
    ),
  ],
  712: [
    hands(
      'Who falls down together?',
      'If a plugin runs inside the editor, a crash takes everything with it. In its own process, the editor just starts it again.',
      python(
        `own_process = False  # try True
editor = {"text": "Chapter one"}

def plugin():
    raise RuntimeError("bug in the plugin")

try:
    plugin()
except RuntimeError as error:
    print("crash:", error)
    if not own_process:
        editor = {}  # the whole process is gone, with your text
    else:
        # Only the plugin's process ended. Start a new one.
        print("plugin starts again")

print("your text:", "still here" if editor else "gone")`,
        'Give the plugin its own process: set it to `True`.',
        'own_process = False ~> own_process = True',
        'your text: still here',
      ),
    ),
    hands(
      'Only if nothing has changed',
      'The plugin works on a copy and sends back a suggestion. Meanwhile, you may have gone on typing. So the editor checks the version first.',
      js(
        `const typing = true // try false
const doc = { version: 4, text: 'hello' }

// The plugin gets a copy and may take its time.
const job = { version: doc.version, text: doc.text }
const suggestion = job.text.toUpperCase()

if (typing) {
  doc.text += ' world'
  doc.version++
}

// Never overwrite something the plugin hasn't seen.
if (job.version === doc.version) {
  doc.text = suggestion
  console.log('applied:', doc.text)
} else console.log('too old, start over with:', doc.text)`,
        'Don’t type in between: set `typing` to `false`.',
        'const typing = true ~> const typing = false',
        'applied: HELLO',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
