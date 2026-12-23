import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, c } from '../../run/model.ts'

export default {
  401: [
    hands(
      'One second on one core',
      'Three programs share a single core. Each gets a tiny slice of time, over and over, and it looks as if all of them run at once.',
      python(
        `programs = ["A", "B", "C"]  # add "D"
slices = 12

line = []
for n in range(slices):
    # The clock rings, and the next one gets its turn.
    line.append(programs[n % len(programs)])

grid([[p if p == who else "." for p in line] for who in programs],
     "One row for each program")
print("A ran", line.count("A"), "times")`,
        'Add a fourth program: `"D"`.',
        'programs = ["A", "B", "C"] ~> programs = ["A", "B", "C", "D"]',
        'A ran 3 times',
      ),
    ),
    hands(
      'Who gets which slice?',
      'Three plans for the same six slices. In one of them, the browser takes everything, and the music stops.',
      lab('Give both programs three slices, and never two in a row to the same one.'),
    ),
  ],
  402: [
    hands(
      'Ask, and the kernel decides',
      'A program can count and compare on its own. For a file, it has to ask. The kernel checks who’s asking before it does anything.',
      python(
        `owner = {"diary": "ann", "passwords": "root"}
user = "ann"
name = "diary"  # try "passwords"

def kernel_open(name, user):
    # Runs with full power, so it has to be careful.
    if name not in owner:
        return "no such file"
    if owner[name] != user:
        return "permission denied"
    return "here you are"

print("2 + 2 =", 2 + 2, "(no kernel needed)")
print("open", name + ":", kernel_open(name, user))`,
        'Read a file that isn’t yours: ask for `"passwords"`.',
        'name = "diary" ~> name = "passwords"',
        'permission denied',
      ),
    ),
    hands(
      'Follow a request inside',
      'The program asks, the processor switches sides, and the kernel takes over. Step through it.',
      lab('Stop where the system checks whether the app may read the file.'),
    ),
  ],
  403: [
    hands(
      'Trapped by your own mistake',
      'Dividing by zero is a trap. The program’s own instruction causes it, and it happens at exactly the same line on every run. An interrupt comes from outside and could hit any line.',
      c(
        `#include <stdio.h>

int main() {
  int cookies = 12;
  int people = 0; // try 4

  printf("before the division\\n");
  int each = cookies / people;
  printf("everyone gets %d\\n", each);
  return 0;
}`,
        'Divide by `4` people instead of 0.',
        'people = 0; // try 4 ~> people = 4;',
        'everyone gets 3',
      ),
    ),
    hands(
      'Who caused it?',
      'A trap comes from the instruction that’s running. An interrupt comes from outside, whenever it likes. The list contains both.',
      js(
        `const events = [
  { name: 'division by zero', byProgram: true },
  { name: 'key pressed', byProgram: false },
  { name: 'clock tick', byProgram: false },
  { name: 'asks for a file', byProgram: true },
  { name: 'packet arrived', byProgram: false },
]
// Would it happen again if the program ran once more?
const shown = events.filter((e) => !e.byProgram) // try the others
for (const e of shown) console.log(e.name)
console.log(shown.length, 'of', events.length)`,
        'Show only the traps: filter with `e.byProgram`.',
        'filter((e) => !e.byProgram) ~> filter((e) => e.byProgram)',
        'division by zero',
      ),
    ),
  ],
  404: [
    hands(
      'A bookmark for the processor',
      'The phone rings in the middle of a page. You put in a bookmark, answer, and go on. Without it, you’d have to start over.',
      python(
        `save = True  # try False
page, read = 0, []

for tick in range(8):
    if tick == 3:
        bookmark = page if save else 0
        page = 99  # the interrupt uses the same register
        page = bookmark  # and puts back what it finds
    read.append(page)
    page += 1

print("pages:", read)
print("read twice:", len(read) - len(set(read)))`,
        'Lose the bookmark: set `save` to `False`.',
        'save = True ~> save = False',
        'read twice: 3',
      ),
    ),
    hands(
      'Where do we go on?',
      'Instructions 0 to 4 are done when the clock rings. The saved number says where the program continues.',
      lab('Go on without repeating or skipping anything.'),
    ),
  ],
  405: [
    hands(
      'Change the rule, keep the machine',
      'Switching programs is always the same work. Which one comes next is a matter of taste, so it sits in its own small function.',
      python(
        `waiting = [("A", 9), ("B", 4), ("C", 2)]  # name, minutes needed

def first_come(tasks):
    return tasks[0]

def shortest(tasks):
    return min(tasks, key=lambda t: t[1])

rule = first_come  # try shortest

order = []
while waiting:
    # This loop doesn't care which rule it gets.
    task = rule(waiting)
    waiting.remove(task)
    order.append(task[0])
print("order:", *order)`,
        'Use another rule: set `rule` to `shortest`.',
        'rule = first_come ~> rule = shortest',
        'order: C B A',
      ),
    ),
    hands(
      'Three rules, one queue',
      'The same tasks wait in every setting. Only the rule changes, and with it the winner.',
      lab('Pick the rule that starts the urgent task C first.'),
    ),
  ],
  406: [
    hands(
      'From the power button to the desktop',
      'Each step loads the next one, because it knows a little more than the one before. If a link is missing, the chain stops there.',
      python(
        `steps = ["firmware", "boot loader", "kernel", "services", "login"]
# Try it without the boot loader.
found = ["firmware", "boot loader", "kernel", "services", "login"]

for step in steps:
    if step not in found:
        # Nobody left who knows how to go on
        print("stuck: no", step)
        break
    print("running:", step)
else:
    print("ready, please log in")`,
        'Lose the boot loader: remove `"boot loader"`.',
        'found = ["firmware", "boot loader", "kernel", "services", "login"] ~> found = ["firmware", "kernel", "services", "login"]',
        'stuck: no boot loader',
      ),
    ),
    hands(
      'What needs what?',
      'The first services start in the right order because each one says what it needs. The list below isn’t sorted.',
      js(
        `const needs = {
  login: ['disk'], // try ['disk', 'network']
  network: ['disk'],
  disk: [],
}
const started = []
const ready = (name) => needs[name].every((n) => started.includes(n))

while (started.length < 3) {
  // Take the first one that has everything it needs.
  const left = Object.keys(needs).filter((n) => !started.includes(n))
  started.push(left.find(ready))
}
console.log('order:', started.join(', '))`,
        "Let the login wait for the network: `login: ['disk', 'network']`.",
        "login: ['disk'] ~> login: ['disk', 'network']",
        'order: disk, network, login',
      ),
    ),
  ],
  407: [
    hands(
      'Buy eggs one at a time?',
      'Every trip to the kernel costs time, no matter how much you carry. So carry more, and go less often.',
      python(
        `total_bytes = 8
per_trip = 1  # try 8
trip = 100  # nanoseconds

trips = 0
left = total_bytes
while left > 0:
    left -= per_trip  # one call, one trip
    trips += 1

print("trips:", trips)
print("total:", trips * trip, "ns")
print("for a million bytes:", 1_000_000 // per_trip * trip / 1e9, "s")`,
        'Write all `8` bytes at once.',
        'per_trip = 1 ~> per_trip = 8',
        'total: 100 ns',
      ),
    ),
    hands(
      'At most three trips',
      'Twelve bytes have to cross over. You decide how many go along each time.',
      lab('Find the smallest load that needs no more than three trips.'),
    ),
  ],
  408: [
    hands(
      'Don’t wait for the disk',
      'Ann’s program needs a block from the disk, and that takes ages. In the meantime, the core works for somebody else.',
      python(
        `in_memory = False  # try True
timeline = []

timeline.append("ann asks")
if not in_memory:
    # Ann sleeps. The core doesn't.
    for ms in range(5):
        timeline.append("ben works")
    timeline.append("disk is done")
timeline.append("ann reads")

for moment, what in enumerate(timeline):
    print(moment, what)
print("work for others:", timeline.count("ben works"))`,
        'Keep the block in memory: set `in_memory` to `True`.',
        'in_memory = False ~> in_memory = True',
        'work for others: 0',
      ),
    ),
    hands(
      'A shelf next to the desk',
      'The first read has to go to the disk. Afterward, the block stays in memory, and the next one who asks gets it right away.',
      js(
        `const reads = [7, 3, 7] // try [7, 7, 7]
const shelf = new Map()
let trips = 0
let time = 0

for (const block of reads) {
  if (!shelf.has(block)) {
    trips++
    time += 5000 // microseconds for the disk
    shelf.set(block, 'content of ' + block)
  }
  time += 1 // memory is almost free
  console.log('block', block, 'ready after', time)
}
console.log('trips to the disk:', trips)`,
        'Read block `7` three times: `[7, 7, 7]`.',
        '[7, 3, 7] ~> [7, 7, 7]',
        'trips to the disk: 1',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
