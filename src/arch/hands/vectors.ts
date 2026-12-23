import { hands, lab, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  689: [
    hands(
      'One command, eight numbers',
      'Eight people stand in a row, and everyone hears the same command. Each one does it with their own number.',
      python(
        `numbers = [3, 1, 4, 1, 5, 9, 2, 6]
command = lambda n: n + 1  # try n * 10
width = 8

commands = 0
result = []
for start in range(0, len(numbers), width):
    commands += 1  # one for the whole group
    result += [command(n) for n in numbers[start:start + width]]

print(result)
print("commands:", commands, "instead of", len(numbers))`,
        'Multiply by `10`.',
        'command = lambda n: n + 1 ~> command = lambda n: n * 10',
        '[30, 10, 40, 10, 50, 90, 20, 60]',
      ),
    ),
    hands(
      'Fill 192 bits',
      'Every number needs 32 bits. The wide register has room for several of them.',
      lab('Take as many lanes as it needs for exactly 192 bits.'),
    ),
  ],
  690: [
    hands(
      'The last group isn’t full',
      'Eighteen numbers, eight at a time. In the last group, two seats are taken and six stay empty. A mask says who takes part.',
      python(
        `count = 18  # try 21
width = 8

rows = []
for start in range(0, count, width):
    here = min(width, count - start)
    # Lanes without a number are switched off.
    rows.append(["green"] * here + ["gray"] * (width - here))

grid(rows, "One row for each group, gray is switched off")
print("groups:", len(rows))
print("empty:", len(rows) * width - count)`,
        'Bring `21`.',
        'count = 18 ~> count = 21',
        'empty: 3',
      ),
    ),
    hands(
      'Only five of them count',
      'There are eight lanes, but only five numbers are left for the last group.',
      lab('Turn on exactly the lanes that have a number.'),
    ),
  ],
  691: [
    hands(
      'Add up like a tournament',
      'In each round, neighbors get added. After every round, there’s only half as much left, so it goes quickly.',
      python(
        `count = 8  # try 32
line = list(range(1, count + 1))

rounds = 0
while len(line) > 1:
    # All the pairs of one round at the same time
    line = [line[i] + line[i + 1] for i in range(0, len(line), 2)]
    rounds += 1
    print("round", rounds, line if len(line) <= 8 else "...")

print("rounds:", rounds)
print("one after another:", count - 1, "steps")`,
        'Add `32` numbers.',
        'count = 8 ~> count = 32',
        'rounds: 5',
      ),
    ),
    hands(
      'Until one is left',
      'Go up level by level. The number of values halves each time.',
      lab('Find the first level at which only one value is left.'),
    ),
  ],
  692: [
    hands(
      'The group splits up',
      'Eight threads always do the same thing. At an “if”, some go left and some go right, so the group does both, one after the other.',
      python(
        `numbers = [1, 2, 3, 4, 5, 6, 7, 8]  # try only even ones

left = ["green" if n % 2 == 0 else "gray" for n in numbers]
right = ["gray" if n % 2 == 0 else "blue" for n in numbers]

rows, ticks = [], 0
for way in (left, right):
    if any(lane != "gray" for lane in way):
        rows.append(way)
        ticks += 10  # the others just stand and wait

grid(rows, "One row for each way, gray is waiting")
print("ticks:", ticks)`,
        'Let them agree: `[2, 4, 6, 8]` twice.',
        'numbers = [1, 2, 3, 4, 5, 6, 7, 8] ~> numbers = [2, 4, 6, 8, 2, 4, 6, 8]',
        'ticks: 10',
      ),
    ),
    hands(
      'Four here, four there',
      'You decide how many threads take the first way. The rest take the other one.',
      lab('Send the same number of threads both ways.'),
    ),
  ],
  693: [
    hands(
      'Share the ride',
      'Memory always brings blocks of 16 bytes. If all lanes want something from the same block, one trip is enough.',
      python(
        `step = 16  # bytes from lane to lane, try 4
lanes, block = 4, 16

blocks = set()
for lane in range(lanes):
    address = lane * step
    blocks.add(address // block)
    print("lane", lane, "reads", address, "from block", address // block)

# Each block has to be fetched just once.
print("trips:", len(blocks))
print("bytes fetched:", len(blocks) * block, "used:", lanes * 4)`,
        'Read right next to each other: `step = 4`.',
        'step = 16 ~> step = 4',
        'trips: 1',
      ),
    ),
    hands(
      'All from the same block',
      'Three step sizes for the lanes. The closer they are, the fewer trips they need.',
      lab('Let all the lanes read from a single block.'),
    ),
  ],
  694: [
    hands(
      'There’s always someone who can work',
      'Memory makes a group wait for a long time. If there are enough groups, another one can always go on in the meantime.',
      python(
        `groups = 2  # try 6
work, wait = 4, 20  # ticks, then it needs new data

ready_at = [0] * groups
busy, time = 0, 0
while time < 240:
    group = ready_at.index(min(ready_at))
    if ready_at[group] > time:
        time = ready_at[group]  # nobody can work
        continue
    time += work
    busy += work
    # And now this one waits for its data.
    ready_at[group] = time + wait

print("busy:", round(100 * busy / time), "%")`,
        'Keep `6` groups ready.',
        'groups = 2 ~> groups = 6',
        'busy: 100 %',
      ),
    ),
    hands(
      'Room for registers',
      'Each group needs its own registers, even while it’s waiting. There are 128 in total.',
      lab('Keep as many groups ready as fit.'),
    ),
  ],
  695: [
    hands(
      'Multiply and add, over and over',
      'Pairs of numbers get multiplied, and everything is added up. AI models do almost nothing else.',
      python(
        `inputs = [3, 5, 1, 2]
weights = [2, 0, 1, 3]  # try -1 for the last one

total = 0
for x, w in zip(inputs, weights):
    total += x * w  # one step: multiply and add
    print(x, "x", w, "-> total", total)

print("total:", total)
# A chip for AI does thousands of these in every tick.
print("operations:", 2 * len(inputs))`,
        'Turn the last weight around: `-1`.',
        'weights = [2, 0, 1, 3] ~> weights = [2, 0, 1, -1]',
        'total: 5',
      ),
    ),
    hands(
      'Stop at twelve',
      'Go through the pairs, one after another, and watch how the sum grows.',
      lab('Find the first point at which the sum is 12.'),
    ),
  ],
  696: [
    hands(
      'A fast kitchen, slow deliveries',
      'The chip could cook 100 meals per second, but the ingredients arrive slowly. Whichever is smaller decides.',
      python(
        `per_byte = 2  # operations with each byte, try 20
chip = 100  # operations per second
delivery = 10  # bytes per second

possible = min(chip, delivery * per_byte)
print("possible:", possible)
print("held back by:", "the deliveries" if possible < chip
      else "the chip")

chart({str(n): min(chip, delivery * n)
       for n in (1, 2, 5, 10, 20)}, "Speed, by operations per byte")`,
        'Do more with each byte: `per_byte = 20`.',
        'per_byte = 2 ~> per_byte = 20',
        'possible: 100',
      ),
    ),
    hands(
      'From when on is the chip the limit?',
      'At the beginning, the deliveries hold it back. The more you do with each byte, the less that matters.',
      lab('Find the first point at which the chip runs at full speed.'),
    ),
  ],
} as Record<number, [Page, Page]>
