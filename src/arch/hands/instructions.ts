import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  585: [
    hands(
      'Two chips, the same promise',
      'One chip is simple, the other one is fast. Both of them follow the same contract, so the same program gives the same result.',
      python(
        `chip = "simple"  # try "fast"
program = [("add", 5), ("add", 7), ("sub", 2)]

total = 0
for name, number in program:
    # This part is the contract, and both have to keep it.
    total += number if name == "add" else -number

# How long it takes isn't part of it.
ticks = 4 if chip == "simple" else 1
print("result:", total)
print(ticks, "tick" if ticks == 1 else "ticks", "for each instruction")`,
        'Run it on the fast one: `chip = "fast"`.',
        'chip = "simple" ~> chip = "fast"',
        '1 tick for each',
      ),
    ),
    hands(
      'The old program still runs',
      'New chips learn new instructions. The old ones stay in the contract, so programs from back then keep working.',
      js(
        `const chips = {
  old: ['load', 'add', 'store'],
  modern: ['load', 'add', 'store', 'addFour'],
}
const chip = chips.modern // try chips.old
const programs = {
  from1995: ['load', 'add'],
  from2025: ['load', 'addFour'],
}

for (const [name, steps] of Object.entries(programs)) {
  const unknown = steps.find((s) => !chip.includes(s))
  // Forward isn't promised, only backward.
  console.log(name, unknown ? 'unknown instruction: ' + unknown : 'runs')
}`,
        'Run the new program on the old chip: `chips.old`.',
        'const chip = chips.modern ~> const chip = chips.old',
        'unknown instruction: addFour',
      ),
    ),
  ],
  586: [
    hands(
      'Cut an instruction apart',
      'An instruction is just a number. The first bits say what to do, and the rest says with what.',
      python(
        `code = 0b01001001  # try 0b10001001
names = ["LOAD", "ADD", "STORE", "HALT"]

operation = code >> 6  # the first two bits
operand = code & 0b111111  # the other six

print(names[operation], operand)
# More bits for one part means fewer for the other.
print("operations:", 2 ** 2, " addresses:", 2 ** 6)`,
        'Change the first two bits: `0b10001001`.',
        'code = 0b01001001 ~> code = 0b10001001',
        'STORE 9',
      ),
    ),
    hands(
      'Put one together',
      'The other way around: you know what you want, and you need the bits for it.',
      lab('Build STORE 9 from the code 10 and the number 9.'),
    ),
  ],
  587: [
    hands(
      'Three names in one instruction',
      'Every register needs a number. With 32 of them, that’s five bits each, and most instructions name three.',
      python(
        `registers = 32  # try 256
word = 32  # bits in one instruction

name = 0
while 2 ** name < registers:
    name += 1

left = word - 3 * name  # two to read, one to write
row = ["blue"] * name + ["green"] * name + ["orange"] * name
grid([(row + ["."] * left)[i:i + 8] for i in range(0, 32, 8)],
     "Three names, the rest is for everything else")
print("bits for a name:", name)
print("bits left:", left)`,
        'Take `256` registers.',
        'registers = 32 ~> registers = 256',
        'bits left: 8',
      ),
    ),
    hands(
      'Three equal parts',
      'Four bits say what to do. The rest is shared equally among three names.',
      lab('Make the names as long as they can be.'),
    ),
  ],
  588: [
    hands(
      'The number or the place?',
      'A 6 in an instruction can mean three things: the number itself, a register, or a place in memory.',
      python(
        `mode = "number"  # try "register", then "memory"
operand = 6
registers = {6: 11}
memory = {6: 40}

if mode == "number":
    value = operand  # it's right there, nothing to fetch
elif mode == "register":
    value = registers[operand]
else:
    value = memory[operand]  # this one takes the longest

print("the 6 means", value)
print("10 +", value, "=", 10 + value)`,
        'Read it as a place in memory: `"memory"`.',
        'mode = "number" ~> mode = "memory"',
        '10 + 40 = 50',
      ),
    ),
    hands(
      'No detour',
      'You just want to add six. Which way gets along without fetching anything?',
      lab('Add the 6 right from the instruction.'),
    ),
  ],
  589: [
    hands(
      'House number three',
      'In an array, all the elements are equally long. So you can calculate where each one starts, without looking at the others.',
      python(
        `start = 100
size = 4  # bytes for each element, try 8
index = 3

for n in range(5):
    where = start + n * size
    print("element", n, "is at", where, "<--" if n == index else "")

# One multiplication and one addition, for any element
print("read from", start + index * size)`,
        'Use elements of `8` bytes.',
        'size = 4 ~> size = 8',
        'element 3 is at 124',
      ),
    ),
    hands(
      'Get to byte 84',
      'You choose the element, and the processor calculates the address. Counting starts at zero.',
      lab('Choose the element that starts at byte 84.'),
    ),
  ],
  590: [
    hands(
      'Where am I?',
      'The processor remembers the address of the next instruction. After each one, it moves on by its length.',
      python(
        `program_counter = 100
size = 4  # bytes for each instruction
steps = 1  # try 4

for _ in range(steps):
    print("run the instruction at", program_counter)
    # Nobody has to say "go on". It happens by itself.
    program_counter += size

print("next:", program_counter)`,
        'Run `4` instructions.',
        'steps = 1 ~> steps = 4',
        'next: 116',
      ),
    ),
    hands(
      'On to 116',
      'Each instruction takes four bytes. Let a few of them run and watch the counter.',
      lab('Stop when the next one comes from address 116.'),
    ),
  ],
  591: [
    hands(
      'Back to the start of the loop',
      'A jump says how far to go, and not where to. If the number is negative, it goes back, and that makes a loop.',
      python(
        `jump = -8  # bytes, try 8
count, rounds, at = 3, 0, 32

while at <= 40:
    if at == 32:
        rounds += 1
        count -= 1
    if at == 40 and count > 0:
        at += jump  # from here, so it works at any address
        print("jump to", at)
        continue
    at += 4

print("rounds:", rounds)`,
        'Jump forward instead: `8`.',
        'jump = -8 ~> jump = 8',
        'rounds: 1',
      ),
    ),
    hands(
      'Four instructions back',
      'Each instruction takes four bytes, and the start of the loop is behind you.',
      lab('Jump back by exactly four instructions.'),
    ),
  ],
  592: [
    hands(
      'Read the machine’s mind',
      'Four bytes, four instructions. The program takes them apart, one after another, and says in words what they do.',
      python(
        `program = [0b00001000, 0b01001001, 0b10001010, 0b11000000]
# Try 0b10001001 in the second place.
names = ["LOAD", "ADD", "STORE", "HALT"]

for place, code in enumerate(program):
    name = names[code >> 6]
    operand = code & 63
    # HALT doesn't need anything else.
    print(place, name, "" if name == "HALT" else operand)`,
        'Change the second byte: `0b10001001`.',
        '0b01001001 ~> 0b10001001',
        'STORE 9',
      ),
    ),
    hands(
      'Write one yourself',
      'The other direction: you write words, and out come the bytes. A program like this is called an assembler.',
      js(
        `const names = ['LOAD', 'ADD', 'STORE', 'HALT']
const text = ['LOAD 8', 'ADD 9', 'STORE 10', 'HALT']
// Put a second 'ADD 9' in there.

const bytes = text.map((line) => {
  const [name, operand = 0] = line.split(' ')
  // The name in front, the number behind it
  const code = (names.indexOf(name) << 6) | +operand
  return code.toString(2).padStart(8, '0')
})
console.log(bytes.join(' '))
console.log(bytes.length, 'bytes')`,
        'Add another line: `ADD 9` before the store.',
        "'ADD 9', ~> 'ADD 9', 'ADD 9',",
        '01001001 01001001',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
