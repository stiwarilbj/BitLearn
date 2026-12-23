import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  697: [
    hands(
      'Get to know the work first',
      'Some programs calculate a lot with little data, others the other way around. The number of operations per byte tells you which kind it is.',
      python(
        `program = "sum"  # try "matrix"
work = {  # (operations, bytes)
    "copy": (0, 16),
    "sum": (1, 8),
    "matrix": (2000, 100),
}

operations, size = work[program]
per_byte = operations / size
print("operations per byte:", per_byte)

# This machine can do 4 operations in the time of one byte.
limit = "memory" if per_byte < 4 else "the chip"
print("limited by:", limit)`,
        'Look at a matrix: `"matrix"`.',
        'program = "sum" ~> program = "matrix"',
        'limited by: the chip',
      ),
    ),
    hands(
      'Two and a half per byte',
      'The data stays the same. More operations with it mean a higher value.',
      lab('Get to exactly 2.5 operations per byte.'),
    ),
  ],
  698: [
    hands(
      'A stronger chip or faster memory?',
      'If memory is the limit, a stronger chip doesn’t help at all. Find out what’s holding you back before you spend money.',
      python(
        `memory, chip = 20, 160  # a stronger chip, try 40, 80
per_byte = 2  # operations with each byte

before = min(20 * per_byte, 80)
after = min(memory * per_byte, chip)

chart({"before": before, "after": after}, "Operations per second")
print("before:", before)
print("after:", after)
# Same price, but what a difference.
print("gained:", round(100 * (after - before) / before), "%")`,
        'Buy faster memory instead: `memory, chip = 40, 80`.',
        'memory, chip = 20, 160 ~> memory, chip = 40, 80',
        'after: 80',
      ),
    ),
    hands(
      'Twice as fast, please',
      'Three upgrades are on offer. At the moment, it does 40 operations per nanosecond.',
      lab('Find the upgrade that doubles it.'),
    ),
  ],
  699: [
    hands(
      'Where do the ticks go?',
      'A loop takes 100 ticks. You can only save where some are being wasted.',
      python(
        `ticks = {
    "calculate": 25,
    "wait for memory": 60,  # try 0
    "wrong guesses": 10,
    "other": 5,
}
chart(ticks, "Ticks")

total = sum(ticks.values())
print("total:", total)
for name, n in ticks.items():
    # What you'd gain if this part took no time at all
    print("without", name + ":", round(total / (total - n), 2), "times")`,
        'Get rid of the wait for memory: set it to `0`.',
        '"wait for memory": 60 ~> "wait for memory": 0',
        'total: 40',
      ),
    ),
    hands(
      'Just enough saved',
      'Every tick you save costs effort. So stop as soon as you’ve reached the target.',
      lab('Save as few ticks as needed for the target.'),
    ),
  ],
  700: [
    hands(
      'Two steps at a time',
      'In every round of a loop, part of the work is only counting and jumping. If you do several steps per round, there’s less of that.',
      python(
        `at_once = 1  # steps in each round, try 4
numbers = list(range(1, 17))

total, work, i = 0, 0, 0
while i < len(numbers):
    for k in range(at_once):
        total += numbers[i + k]
        work += 1
    i += at_once
    work += 2  # counting and jumping, once per round

print("sum:", total)
print("total work:", work)
# Too many at once, and the registers run out.
print("registers:", 5 + 3 * at_once, "of 16")`,
        'Do `4` steps per round.',
        'at_once = 1 ~> at_once = 4',
        'total work: 24',
      ),
    ),
    hands(
      'Until the registers are full',
      'Each copy of the loop needs a few registers of its own. At some point, there are none left.',
      lab('Make as many copies as the registers allow.'),
    ),
  ],
  701: [
    hands(
      'A larger cache slows the clock down',
      'A larger cache has fewer misses, but it needs longer for each look. Only both numbers together tell you if it pays off.',
      python(
        `designs = {  # (ticks for each instruction, GHz)
    "original": (2.0, 4.0),
    "large cache": (1.6, 3.0),  # try 3.5
}

times = {}
for name, (ticks, ghz) in designs.items():
    times[name] = round(ticks / ghz * 1000)

# Fewer ticks don't help if each one takes longer.
chart(times, "ns for 1000 instructions")
print("best:", min(times, key=times.get))`,
        'Make its clock a little faster: `3.5`.',
        '"large cache": (1.6, 3.0) ~> "large cache": (1.6, 3.5)',
        'best: large cache',
      ),
    ),
    hands(
      'Below 95',
      'Three designs for the same 100 instructions. Look at the time, and not at the clock.',
      lab('Find the design that’s done in less than 95 ns.'),
    ),
  ],
  702: [
    hands(
      'Too many cooks',
      'More cores share the work, but they also have to talk to each other. From some point on, talking takes longer than what you save.',
      python(
        `talk = 5  # ms for each additional core, try 1
alone, shared = 20, 80  # ms

times = {}
for cores in range(1, 13):
    # One part falls, the other one rises.
    times[cores] = round(alone + shared / cores + talk * (cores - 1))

chart(times, "ms for each number of cores")
best = min(times, key=times.get)
print("best with", best, "cores:", times[best], "ms")`,
        'Let them talk less: `1` ms.',
        'talk = 5 ~> talk = 1',
        'best with 7 cores',
      ),
    ),
    hands(
      'The lowest point',
      'Every extra core costs five milliseconds. Move the slider and look for the valley.',
      lab('Find the number of extra cores with the shortest time.'),
    ),
  ],
  703: [
    hands(
      'Read what the machine did',
      'A trace shows every step with all the values. If the result is wrong, you go through it until you find the first odd line.',
      python(
        `bits = 8  # try 16
memory = {8: 200, 9: 100}
program = [("LOAD", 8), ("ADD", 9), ("STORE", 10)]

register = 0
for name, address in program:
    if name == "LOAD":
        register = memory[address]
    elif name == "ADD":
        # Whatever doesn't fit falls off.
        register = (register + memory[address]) % 2 ** bits
    else:
        memory[address] = register
    print(name, address, "->", register)

print("expected:", 200 + 100)`,
        'Use a wider register: `bits = 16`.',
        'bits = 8 ~> bits = 16',
        'STORE 10 -> 300',
      ),
    ),
    hands(
      'In both places',
      'The result first shows up in the register, and a bit later in memory.',
      lab('Find the first moment at which both of them hold 44.'),
    ),
  ],
  704: [
    hands(
      'From a number to an instruction to a result',
      'A byte becomes an instruction, the instruction finds a number, and the adder does the rest. It’s everything from this course in a few lines.',
      python(
        `code = 0b01001001  # try 0b10001001
register, memory = 12, {9: 7}

# 1. Take the byte apart.
what, address = code >> 6, code & 63
# 2. Fetch the number.
other = memory[address]
# 3. Add with nothing but gates. To subtract, flip and add 1.
minus = 1 if what == 2 else 0
a, b, carry = register, other ^ (255 * minus), minus
result = 0
for place in range(8):
    x, y = a >> place & 1, b >> place & 1
    result |= (x ^ y ^ carry) << place
    carry = x & y | carry & (x | y)

register = result
print("instruction:", "SUB" if minus else "ADD", address)
print("register:", register)`,
        'Subtract instead: `0b10001001`.',
        'code = 0b01001001 ~> code = 0b10001001',
        'register: 5',
      ),
    ),
    hands(
      'The whole machine',
      'Fetch, understand, do, and on to the next one. This small machine runs any program that you give it.',
      js(
        `const program = [0b00001000, 0b01001001, 0b11000000]
const memory = { 8: 12, 9: 7 }
let counter = 0
let total = 0

while (true) {
  const code = program[counter++] // fetch
  const what = code >> 6 // understand
  const address = code & 63
  if (what === 3) break // HALT
  // The first two bits choose what happens.
  if (what === 0) total = memory[address]
  if (what === 1) total = (total + memory[address]) % 256
  console.log(code.toString(2).padStart(8, '0'), '-> total', total)
}
console.log('total:', total)`,
        'Add the 7 once more: put a second `0b01001001` in.',
        '[0b00001000, 0b01001001, 0b11000000] ~> [0b00001000, 0b01001001, 0b01001001, 0b11000000]',
        'total: 26',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
