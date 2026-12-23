import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  633: [
    hands(
      'Two at the same time?',
      'A wide processor starts several instructions per tick. That only works if they don’t need each other.',
      python(
        `program = [("a", ["x", "y"]), ("b", ["a", "y"]),
           ("c", ["x", "z"]), ("d", ["z", "y"])]
# (writes, reads), try "x" instead of "a"
width = 2

ticks, group = 1, []
for writes, reads in program:
    if len(group) == width or any(r in group for r in reads):
        # It needs a result from this very tick, so: next tick.
        print("tick", ticks, group)
        ticks, group = ticks + 1, []
    group.append(writes)
print("tick", ticks, group)
print("ticks:", ticks)`,
        'Let the second one read something else: `"x"`.',
        '("b", ["a", "y"]) ~> ("b", ["x", "y"])',
        'ticks: 2',
      ),
    ),
    hands(
      'Eleven in four ticks',
      'None of the eleven depends on another one. You decide how many may start together.',
      lab('Find the smallest width that gets it done in four ticks.'),
    ),
  ],
  634: [
    hands(
      'The longest chain',
      'Eight numbers have to be added. In a single chain, each addition waits for the one before. In pairs, many can run at the same time.',
      python(
        `pairs = False  # try True
numbers = [3, 1, 4, 1, 5, 9, 2, 6]
each = 2  # ticks for one addition

ticks, line = 0, list(numbers)
while len(line) > 1:
    if pairs:
        # All the pairs of one round at the same time
        line = [sum(line[i:i + 2]) for i in range(0, len(line), 2)]
    else:
        line = [line[0] + line[1]] + line[2:]
    ticks += each
    print("after", ticks, "ticks:", line)
print("sum:", line[0], " ticks:", ticks)`,
        'Add in pairs: set `pairs` to `True`.',
        'pairs = False ~> pairs = True',
        'ticks: 6',
      ),
    ),
    hands(
      'Split the chain',
      'Several shorter chains run side by side. Split it until the longest one is short enough.',
      lab('Use as few chains as possible to be done in four ticks.'),
    ),
  ],
  635: [
    hands(
      'The same name, but not the same thing',
      'Two calculations both use R1, although they have nothing to do with each other. Give the second one a new place, and they can run together.',
      python(
        `rename = False  # try True
program = [("R1", "x + 1"), ("R2", "R1 * 2"),
           ("R1", "y + 5"), ("R3", "R1 * 3")]
# The third line starts something new with R1.

places, count = {}, 0
for name, formula in program:
    for old, new in places.items():
        formula = formula.replace(old, new)
    count += 1
    places[name] = "P" + str(count) if rename else name
    print(places[name], "=", formula)

# Two different places can't overwrite each other.
print("can overlap:", "yes" if rename else "no, both want R1")`,
        'Rename it: set `rename` to `True`.',
        'rename = False ~> rename = True',
        'can overlap: yes',
      ),
    ),
    hands(
      'A fresh place',
      'Somebody still needs the old value. The new one has to go somewhere.',
      lab('Give the new value a free place, without losing the old one.'),
    ),
  ],
  636: [
    hands(
      'Your order is ready',
      'An instruction waits until all of its ingredients are there. When a result is done, its number gets called, and everyone who’s waiting listens.',
      python(
        `called = ["P3"]  # results that are done, try ["P3", "P8"]
waiting = {"mul": {"P3", "P8"}, "sub": {"P9"}}

for number in called:
    for name, needs in waiting.items():
        needs.discard(number)  # that one is here

for name, needs in waiting.items():
    # The order in the program doesn't matter here.
    if needs:
        print(name, "still waits for", ", ".join(sorted(needs)))
    else:
        print("starts:", name)`,
        'Call `P8` as well.',
        'called = ["P3"] ~> called = ["P3", "P8"]',
        'starts: mul',
      ),
    ),
    hands(
      'When can it start?',
      'The multiplication needs two values. They arrive at different times, one after the other.',
      lab('Find the earliest tick at which it can start.'),
    ),
  ],
  637: [
    hands(
      'Done early, but still in line',
      'Instructions may be finished in any order. They only become official in the order of the program, like people leaving a plane row by row.',
      python(
        `done = {"a": True, "b": False, "c": True, "d": False}
# Try True for b.

official = []
for name in done:
    if not done[name]:
        # Everyone behind it has to wait, done or not.
        print(name, "isn't done, stop here")
        break
    official.append(name)

print("official:", official)`,
        'Let `b` be done, too.',
        '"b": False ~> "b": True',
        "official: ['a', 'b', 'c']",
      ),
    ),
    hands(
      'Both together',
      'The younger one was done long ago. It still has to wait for the older one.',
      lab('Find the first tick at which both can leave together.'),
    ),
  ],
  638: [
    hands(
      'It isn’t in memory yet',
      'A new value is still waiting to be written. If somebody reads the same address, they have to get the new one, and not the old one from memory.',
      python(
        `memory = {12: 3, 16: 5}
waiting = [(12, 7)]  # address and value, not written yet
read = 12  # try 16

# First look among the waiting ones, the newest first.
for address, value in reversed(waiting):
    if address == read:
        print("from the waiting list:", value)
        break
else:
    print("from memory:", memory[read])
print("memory still says:", memory)`,
        'Read a different address: `16`.',
        'read = 12 ~> read = 16',
        'from memory: 5',
      ),
    ),
    hands(
      'Straight from the list',
      'A few values wait to be written. One of them is the 6 you’re looking for.',
      lab('Choose the address that gives you the waiting 6.'),
    ),
  ],
  639: [
    hands(
      'As if everything ran in order',
      'The third one fails. The processor had long started the fourth. For everyone outside, it has to look as if the fourth never happened.',
      python(
        `program = ["load", "add", "divide", "mul", "store"]
fails = 2  # position, try 1
done = {0, 1, 3}  # finished early or not

counts, thrown_away = [], []
for n, name in enumerate(program):
    if n < fails:
        counts.append(name)  # older, so it's real
    elif n in done:
        thrown_away.append(name)

print("counts:", counts)
print("the error is reported at:", program[fails])
# Afterward, you can fix it and start again right here.
print("thrown away:", thrown_away)`,
        'Let the second one fail: `fails = 1`.',
        'fails = 2 ~> fails = 1',
        "counts: ['load']",
      ),
    ),
    hands(
      'Fix it and go on',
      'Because the state is clean, the program can go on at exactly this place. That’s how a missing page gets loaded without anybody noticing.',
      js(
        `let fixed = true // can the page be loaded? try false
const program = ['a = 1', 'b = read(page 7)', 'c = a + b']
const memory = {}
let at = 0

while (at < program.length) {
  if (at === 1 && memory.b === undefined) {
    console.log('error at', at + ',', 'nothing after it has counted')
    if (!fixed) break
    memory.b = 5 // now the page is there
    continue // the same line again
  }
  console.log('done:', program[at])
  at++
}
console.log(at === 3 ? 'c =' : 'the program ends', at === 3 ? 6 : '')`,
        'Don’t fix it: set `fixed` to `false`.',
        'let fixed = true ~> let fixed = false',
        'the program ends',
      ),
    ),
  ],
  640: [
    hands(
      'Two may leave per tick',
      'Four are waiting, and up to two may leave at once. But nobody gets past someone who isn’t done.',
      python(
        `done_at = {"A": 1, "B": 3, "C": 1, "D": 2}  # try 1 for B
width = 2

line, tick = list(done_at), 0
while line:
    tick += 1
    left = []
    # From the front, at most two, and only finished ones
    while line and len(left) < width and done_at[line[0]] < tick:
        left.append(line.pop(0))
    print("tick", tick, "leaving:", " ".join(left) or "nobody")
print("all out after tick", tick)`,
        'Let `B` be done at tick `1`.',
        '"B": 3 ~> "B": 1',
        'all out after tick 3',
      ),
    ),
    hands(
      'A door for two or for four?',
      'More places at the door only help if several are ready at the front. Mostly the one at the front decides.',
      js(
        `const width = 1 // try 2, then 4
const doneAt = [1, 5, 2, 2, 3, 3] // tick at which each is done
let front = 0
let tick = 0

while (front < doneAt.length) {
  tick++
  const from = front
  while (front < from + width && doneAt[front] < tick) front++
  console.log('tick', tick, 'out:', front - from)
}
// The second one is late, and that holds up everybody.
console.log('ticks:', tick)`,
        'Let `4` out at once.',
        'const width = 1 ~> const width = 4',
        'ticks: 7',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
