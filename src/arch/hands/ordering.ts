import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  681: [
    hands(
      'One word or two words?',
      'For a single address, everyone agrees on the order of the writes. For two different ones, that’s not promised.',
      python(
        `barrier = False  # try True
writes = [("letter", "Dear Ann"), ("flag", 1)]

# Without a barrier, the second one may arrive first.
arrive = writes if barrier else list(reversed(writes))

memory = {"letter": "empty", "flag": 0}
for name, value in arrive:
    memory[name] = value
    if memory["flag"]:
        # The other core sees the flag and reads right now.
        ok = memory["letter"] != "empty"
        print("the letter is there" if ok else "flag, but no letter!")
        break`,
        'Protect the order: set `barrier` to `True`.',
        'barrier = False ~> barrier = True',
        'the letter is there',
      ),
    ),
    hands(
      'Everyone sees the same order for x',
      'Two cores write to the same address. All the others may look at different moments, but nobody sees the order reversed.',
      js(
        `const writes = [0, 1, 2] // the values of x, in the order they happened
const looks = { first: [0, 1], second: [1, 2] } // try [2, 3] for first

for (const [name, times] of Object.entries(looks)) {
  // Later looks never show an older value.
  const seen = times.map((t) => writes[Math.min(t, 2)])
  console.log(name, 'saw:', seen.join(', '))
}`,
        'Let the first observer look later: `[2, 3]`.',
        'first: [0, 1] ~> first: [2, 3]',
        'first saw: 2, 2',
      ),
    ),
  ],
  682: [
    hands(
      'Shuffle two short programs',
      'Each program keeps its own order. But the two can mix in any way, and each mix can lead to another result.',
      python(
        `one = ["x = 1", "a = y"]
two = ["y = 1", "b = x"]  # try ["b = x", "y = 1"]

def mix(p, q):
    if not p or not q:
        return [p + q]
    return [[p[0]] + r for r in mix(p[1:], q)] + \\
           [[q[0]] + r for r in mix(p, q[1:])]

results = {}
for order in mix(one, two):
    v = {"x": 0, "y": 0}
    for step in order:
        name, value = step.split(" = ")
        v[name] = v[value] if value in v else int(value)
    results.setdefault((v["a"], v["b"]), order)

for (a, b), order in sorted(results.items()):
    print((a, b), "for example:", ", ".join(order))`,
        'Swap the steps of the second one: `["b = x", "y = 1"]`.',
        'two = ["y = 1", "b = x"] ~> two = ["b = x", "y = 1"]',
        '(0, 0)',
      ),
    ),
    hands(
      'Z in the middle',
      'A does X and then Y. B only has Z, and that can happen at any time.',
      lab('Put Z between X and Y, without changing A’s order.'),
    ),
  ],
  683: [
    hands(
      'Written, but not visible yet',
      'A core first puts its writes on a list of its own and goes on working. It sees them right away, and the others only see them later.',
      python(
        `clears_at = 3  # tick, try 1
memory, my_list = 0, None

for tick in range(5):
    if tick == 0:
        my_list = 1  # A writes x = 1
    if tick == clears_at:
        memory, my_list = my_list, None  # now it's official
    # A looks at its own list first.
    a = memory if my_list is None else my_list
    print("tick", tick, "A sees", a, "B sees", memory)`,
        'Let the list be cleared earlier: at tick `1`.',
        'clears_at = 3 ~> clears_at = 1',
        'tick 1 A sees 1 B sees 1',
      ),
    ),
    hands(
      'Now both see it',
      'Move the time forward and watch both cores. A has known it for a while.',
      lab('Find the first tick at which both cores read the new 1.'),
    ),
  ],
  684: [
    hands(
      'Both say zero',
      'Each one writes and then looks at what the other one wrote. If both writes are still waiting on their lists, both see a zero.',
      python(
        `barrier = False  # try True
memory = {"x": 0, "y": 0}

list_a = {"x": 1}  # A writes x, and B writes y
list_b = {"y": 1}
if barrier:
    memory.update(list_a)  # A waits until its write is visible

a = memory["y"]  # A looks at y
if barrier:
    memory.update(list_b)
b = memory["x"]  # B looks at x

print("a =", a, "b =", b)
if a == 0 and b == 0:
    print("each one believes it was first")`,
        'Clear the lists first: set `barrier` to `True`.',
        'barrier = False ~> barrier = True',
        'a = 0 b = 1',
      ),
    ),
    hands(
      'Read before the lists are cleared',
      'Three ways this can go. In one of them, both reads come before the writes of the other are visible.',
      lab('Get two zeros.'),
    ),
  ],
  685: [
    hands(
      'First the letter, then the flag',
      'The writer puts the letter down and raises the flag. The reader waits for the flag, and only then reads the letter.',
      python(
        `writer = ["letter", "flag"]  # try ["flag", "letter"]

bad = 0
for moment in range(len(writer) + 1):
    visible = writer[:moment]  # this much has arrived
    if "flag" in visible:
        read = "Dear Ann" if "letter" in visible else "???"
        bad += read == "???"
        print("after", moment, "steps, the reader gets:", read)
    else:
        # No flag, so the reader keeps waiting.
        print("after", moment, "steps, the reader waits")

print("bad moments:", bad)`,
        'Raise the flag first: `["flag", "letter"]`.',
        'writer = ["letter", "flag"] ~> writer = ["flag", "letter"]',
        'bad moments: 1',
      ),
    ),
    hands(
      'Both sides have to keep the order',
      'It’s not enough if the writer is careful. If the reader takes the letter first and looks at the flag afterward, it goes wrong as well.',
      js(
        `const reader = ['flag', 'letter'] // try ['letter', 'flag']
const memory = { flag: 0, letter: 'empty' }
const seen = {}

seen[reader[0]] = memory[reader[0]]
if (reader[0] === 'flag') memory.letter = 'Dear Ann'

// The writer does its work right in between.
memory.letter = 'Dear Ann'
memory.flag = 1
if (reader[0] === 'flag') seen.flag = memory.flag // it looked again
seen[reader[1]] = memory[reader[1]]

console.log('flag ' + seen.flag + ',', 'letter', seen.letter)`,
        "Read in the wrong order: `['letter', 'flag']`.",
        "const reader = ['flag', 'letter'] ~> const reader = ['letter', 'flag']",
        'flag 1, letter empty',
      ),
    ),
  ],
  686: [
    hands(
      'Read, add, write: in one go',
      'Two cores add 1. If nothing can get in between their three steps, no addition gets lost.',
      python(
        `in_one = False  # try True
counter = 5

if in_one:
    for core in ("A", "B"):
        counter += 1  # nobody else can get in between
        print(core, "adds, counter is", counter)
else:
    a = counter
    b = counter  # B reads before A has written
    counter = a + 1
    counter = b + 1
    print("A and B both read", a)

print("counter:", counter)`,
        'Do it in one go: set `in_one` to `True`.',
        'in_one = False ~> in_one = True',
        'counter: 7',
      ),
    ),
    hands(
      'Both have to count',
      'Two cores race each other to add 1. Compare the two ways of adding.',
      lab('Make sure that both additions count.'),
    ),
  ],
  687: [
    hands(
      'Only if it still says 6',
      '“If it’s still a 6, make it a 7.” If somebody else was faster, nothing happens, and you’re told so.',
      python(
        `memory = 6  # try 8

def swap(expected, new):
    global memory
    # The hardware does both of these in one go.
    if memory == expected:
        memory = new
        return True
    return False

worked = swap(6, 7)
print("swapped:", worked)
print("memory:", memory)`,
        'Let somebody be faster: `memory = 8`.',
        'memory = 6 ~> memory = 8',
        'swapped: False',
      ),
    ),
    hands(
      'What do you expect?',
      'There’s a number in memory. The swap only works if you guess it right.',
      lab('Get a 7 into memory.'),
    ),
  ],
  688: [
    hands(
      'Read, try, and again',
      'If the swap fails, somebody else was there first. Then you read the new value and try again, until it works.',
      python(
        `disturb = [11, 12]  # others write these, try []
memory = 10

tries = 0
while True:
    tries += 1
    seen = memory
    if disturb:
        memory = disturb.pop(0)  # someone gets in between
    if memory == seen:
        memory = seen + 1
        break
    # Never write the old plan. Look first, and plan again.
    print("saw", seen, "but now it's", memory)

print("memory:", memory)
print("tries:", tries)`,
        'Let nobody disturb you: use `disturb = []`.',
        'disturb = [11, 12] ~> disturb = []',
        'tries: 1',
      ),
    ),
    hands(
      'Two of them at once',
      'Ann and Ben both add 1. Whoever loses the race tries again. In the end, nothing is lost.',
      js(
        `const retry = true // try false
let memory = 10
const swap = (expected, value) => {
  if (memory !== expected) return false
  memory = value
  return true
}
// Both read before anyone writes.
const seen = { Ann: memory, Ben: memory }
for (const name of ['Ann', 'Ben']) {
  let ok = swap(seen[name], seen[name] + 1)
  console.log(name, ok ? 'did it' : 'was too late')
  while (!ok && retry) {
    seen[name] = memory // take a fresh look
    ok = swap(seen[name], seen[name] + 1)
  }
}
console.log('memory:', memory)`,
        'Let the loser give up: set `retry` to `false`.',
        'const retry = true ~> const retry = false',
        'memory: 11',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
