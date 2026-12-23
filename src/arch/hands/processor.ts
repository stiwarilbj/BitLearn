import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  593: [
    hands(
      'Fetch, understand, do',
      'A processor does the same thing over and over, billions of times: fetch an instruction, work out what it means, and do it.',
      python(
        `program = [("LOAD", 12), ("ADD", 7), ("STORE", 9), ("HALT", 0)]
counter, total, memory = 0, 0, {}

while True:
    name, number = program[counter]  # fetch
    counter += 1
    if name == "HALT":  # understand, and do it
        break
    if name == "LOAD":
        total = number
    elif name == "ADD":
        total += number
    elif name == "STORE":
        memory[number] = total
    print(name, number, "-> total", total)

print("memory:", memory)`,
        'Add the 7 once more: put `("ADD", 7)` in the list twice.',
        '("ADD", 7), ("STORE", 9) ~> ("ADD", 7), ("ADD", 7), ("STORE", 9)',
        '{9: 26}',
      ),
    ),
    hands(
      'Which one is it?',
      'Four instructions lie in memory. The counter says which one gets fetched.',
      lab('Fetch the one that writes the result to memory.'),
    ),
  ],
  594: [
    hands(
      'Who’s allowed to change something?',
      'Every instruction turns on a few signals. They decide who may take over a new value at the next tick.',
      python(
        `instruction = "STORE"  # try "ADD"
signals = {  # (write the register, write the memory)
    "LOAD": (1, 0),
    "ADD": (1, 0),
    "STORE": (0, 1),
    "HALT": (0, 0),
}

register, memory = signals[instruction]
# A wrong 1 here would overwrite something by accident.
print("write the register:", register)
print("write the memory:  ", memory)
print("changes:", "register" if register else
      "memory" if memory else "nothing")`,
        'Let `ADD` run.',
        'instruction = "STORE" ~> instruction = "ADD"',
        'changes: register',
      ),
    ),
    hands(
      'Only the memory',
      'Try the four instructions and look at which signals light up for each of them.',
      lab('Find the instruction that only changes the memory.'),
    ),
  ],
  595: [
    hands(
      'One door for two',
      'Memory only has one door for addresses. Once the instruction comes through, and once the data. A switch decides whose turn it is.',
      python(
        `memory = {0: 73, 9: 7}  # 73 means ADD 9
counter = 0
second = "operand"  # what gets through the second time

code = memory[counter]  # first the instruction
operand = code & 63
print("instruction:", code, "wants address", operand)

# Then the switch has to move over.
address = operand if second == "operand" else counter
print("as data:", memory[address])`,
        'Take the wrong one: set `second` to `"counter"`.',
        'second = "operand" ~> second = "counter"',
        'as data: 73',
      ),
    ),
    hands(
      'Move the switch',
      'The instruction is already here, and now it’s about the number that it wants to add.',
      lab('Get the right address to the memory.'),
    ),
  ],
  596: [
    hands(
      'Always the same register',
      'The simplest processor has just one register for calculating. Whatever you add ends up there again.',
      python(
        `total = 12  # try 100
memory = {9: 7, 10: 3}

for address in (9, 10):
    # Old total plus something new makes the new total.
    result = total + memory[address]
    print(total, "+", memory[address], "=", result)
    total = result

print("total:", total)`,
        'Start at `100`.',
        'total = 12 ~> total = 100',
        'total: 110',
      ),
    ),
    hands(
      'What has to be in there?',
      'The total is 12. You choose the number that’s waiting in memory.',
      lab('Set the memory so that the new total is 26.'),
    ),
  ],
  597: [
    hands(
      'Where does the result come from?',
      'With LOAD, the new value comes from memory. With ADD, it comes from the adder. A switch in front of the register decides.',
      python(
        `switch = {"LOAD": "memory", "ADD": "adder"}  # try "adder"
register = 5
from_memory = 8

# Both values are there. Only one gets through.
values = {"memory": from_memory, "adder": register + from_memory}
print("both are ready:", values)

register = values[switch["LOAD"]]
print("LOAD puts into the register:", register)`,
        'Use the wrong setting for LOAD: `"adder"`.',
        '"LOAD": "memory" ~> "LOAD": "adder"',
        'register: 13',
      ),
    ),
    hands(
      'Now it’s ADD’s turn',
      'LOAD is done. For the next instruction, the switch has to be set differently.',
      lab('Let the result of the adder through.'),
    ),
  ],
  598: [
    hands(
      'It only changes at the edge',
      'Address and data can be ready for ages. Nothing changes in memory until the permission is there and the clock rises.',
      python(
        `data = [5, 6, 7, 8]
allowed = [0, 1, 0, 0]  # try [0, 1, 0, 1]
cell = 0

for tick in range(4):
    if allowed[tick]:
        cell = data[tick]
        print("tick", tick, "- writes", cell)
    else:
        # The data is there, but nobody takes it.
        print("tick", tick, "- offers", data[tick], "in vain")

print("cell:", cell)`,
        'Give the permission at tick 3: `[0, 1, 0, 1]`.',
        'allowed = [0, 1, 0, 0] ~> allowed = [0, 1, 0, 1]',
        'cell: 8',
      ),
    ),
    hands(
      'When is it in there?',
      'Go forward one step at a time. The value waits at the door for a while.',
      lab('Find the first moment at which there’s a 1 in the memory.'),
    ),
  ],
  599: [
    hands(
      'One long tick or three short ones?',
      'If everything happens in one tick, it has to be as long as all the steps together. If you split it up, only the longest step counts.',
      python(
        `split = False  # try True
steps = {"fetch": 4, "decode": 1, "do it": 3}  # ns

if split:
    tick = max(steps.values())
    ticks = len(steps)
else:
    tick = sum(steps.values())
    ticks = 1

print("tick:", tick, "ns")
print("one instruction:", ticks, "x", tick, "=", ticks * tick, "ns")
# A single one gets slower. The gain comes later, by overlapping.
print("clock:", 1000 // tick, "MHz")`,
        'Split it: set `split` to `True`.',
        'split = False ~> split = True',
        'tick: 4 ns',
      ),
    ),
    hands(
      'The same tick for all',
      'Three steps, and each has its own length. The ticks are all equally long.',
      lab('Find the shortest tick into which each step fits.'),
    ),
  ],
  600: [
    hands(
      'Four bytes, a whole program',
      'Load, add, store, stop. The register has eight bits, so after 255, it starts over at 0.',
      python(
        `data = {8: 250, 9: 9}  # try 12 instead of 250
program = [0b00001000, 0b01001001, 0b10001010, 0b11000000]

total = 0
for code in program:
    what, where = code >> 6, code & 63
    if what == 0:
        total = data[where]
    elif what == 1:
        total = (total + data[where]) % 256  # only eight bits
    elif what == 2:
        data[where] = total
    print(["LOAD", "ADD", "STORE", "HALT"][what], where, "->", total)

print("memory[10] =", data[10])`,
        'Start with `12` instead of 250.',
        '{8: 250, 9: 9} ~> {8: 12, 9: 9}',
        'memory[10] = 21',
      ),
    ),
    hands(
      'Where is the value now?',
      'The number moves from memory to the register, through the adder and back to memory. Watch it on its way.',
      js(
        `const memory = { 8: 12, 9: 7 }
const program = ['LOAD 8', 'ADD 9', 'STORE 10'] // try it without STORE
let register = 'empty'

for (const line of program) {
  const [name, address] = line.split(' ')
  if (name === 'LOAD') register = memory[address]
  if (name === 'ADD') register += memory[address]
  if (name === 'STORE') memory[address] = register
  console.log(line + ':', 'register', register)
}
// The register is overwritten soon. Memory keeps it.
console.log('memory 10:', memory[10] ?? 'empty')`,
        "Forget to store it: remove `'STORE 10'`.",
        "['LOAD 8', 'ADD 9', 'STORE 10'] ~> ['LOAD 8', 'ADD 9']",
        'memory 10: empty',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
