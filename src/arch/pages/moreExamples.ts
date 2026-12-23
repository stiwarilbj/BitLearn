import { c, js, python } from '../../run/model.ts'
import { after, before, between, first, type Examples } from '../../run/lessons.ts'

// Lessons 625 to 704. The first half of the course is in examples.ts.
export const more: Examples = {
  626: [
    between(
      'Always say yes, and see how far you get',
      `A loop jumps back every time except the last. A guess that never changes can be right most of the time, as long as it's the right guess for loops.`,
      python(
        `
guess = "no"  # try "yes"
rounds = 10   # how often the loop repeats

branch = ["yes"] * (rounds - 1) + ["no"]  # jump back?

right = 0
for really in branch:
    right += guess == really
    print(really, "✓" if guess == really else "✗ start over")

print("right:", round(100 * right / rounds), "%")`,
        'Guess `yes` instead. Then make the loop longer.',
        'guess = "no"  # try "yes" ~> guess = "yes"',
        'right: 90 %',
      ),
    ),
  ],
  628: [
    first(
      'Give the predictor a bit more patience, so that one exception doesn’t change its mind.',
      'The counter goes up for a jump and down for no jump. With one bit, a single surprise flips the guess, and that costs two mistakes per loop. A larger counter needs two surprises in a row.',
      python(
        `
bits = 1  # try 2

highest = 2 ** bits - 1
counter = highest
loop = "JJJJn"          # jump four times, then leave
history = loop * 6

wrong = 0
for really in history:
    guess = "J" if counter > highest / 2 else "n"
    wrong += guess != really
    if really == "J":
        counter = min(highest, counter + 1)
    else:
        counter = max(0, counter - 1)

print("wrong:", wrong, "of", len(history))
print("one per loop" if wrong == 6 else "two per loop")`,
        'Use `2` bits.',
        'bits = 1  ~> bits = 2  ',
        'wrong: 6 of 30',
      ),
      'After one “n”, the counter drops from 3 to 2 and still says jump. So only the end of each loop is wrong.',
      'Two bits are patient. One exception doesn’t erase what the branch has shown all along.',
    ),
  ],
  629: [
    between(
      'Look for a pattern, not a habit',
      `Yes, no, yes, no. A predictor that repeats the last answer is always wrong here. One that remembers what followed the last two answers learns it quickly.`,
      python(
        `
history = "JnJnJnJnJnJnJnJnJnJn"
use_pattern = False  # try True

learned = {}
wrong = 0
for i in range(2, len(history)):
    recent = history[i - 2:i]
    if use_pattern:
        guess = learned.get(recent, "J")
    else:
        guess = history[i - 1]  # same as last time
    wrong += guess != history[i]
    learned[recent] = history[i]

print("wrong:", wrong, "of", len(history) - 2)
print("learned:", learned)`,
        'Turn on `use_pattern`. How many mistakes are left?',
        'use_pattern = False  # try True ~> use_pattern = True',
        'wrong: 1 of 18',
      ),
    ),
  ],
  632: [
    between(
      'The same work with and without a guess',
      `Count all numbers above 50. The \`if\` makes the processor guess. The second way turns the comparison into a 0 or a 1 and simply adds it. There's nothing left to guess.`,
      python(
        `
import random
random.seed(1)  # the same numbers every time
numbers = [random.randint(1, 100) for i in range(1000)]
sort_first = False  # try True

if sort_first:
    numbers = sorted(numbers)

count = wrong = 0
last = False
for n in numbers:
    large = n > 50
    wrong += large != last   # guess: same as last time
    last = large
    count += large           # no if needed here

print("above 50:", count)
print("wrong guesses:", wrong)
print("easy to guess" if wrong < 5 else "a coin toss")`,
        'Sort the list first. The answer is the same, but what about the guesses?',
        'sort_first = False  # try True ~> sort_first = True',
        'easy to guess',
      ),
    ),
  ],
  634: [
    between(
      'The longest chain decides',
      `Ten cooks don't help if every step waits for the one before. The program lets each instruction start as soon as its inputs are ready, with as many workers as it needs.`,
      python(
        `
needs = {  # result: what has to be ready first
    "a": [], "b": [], "c": [], "d": [],
    "ab": ["a", "b"],
    "abc": ["ab", "c"],     # try "cd": ["c", "d"]
    "sum": ["abc", "d"],    # and "sum": ["ab", "cd"]
}

done_at = {}
for result, inputs in needs.items():
    start = max([done_at[i] for i in inputs] + [0])
    done_at[result] = start + 1

for result in sorted(done_at, key=done_at.get):
    print("cycle", done_at[result], "→", result)
print("cycles:", done_at["sum"])`,
        'Add two pairs side by side instead of building one long chain.',
        '"abc": ["ab", "c"],     # try "cd": ["c", "d"] ~> "cd": ["c", "d"],\n"sum": ["abc", "d"],    # and "sum": ["ab", "cd"] ~> "sum": ["ab", "cd"],',
        'cycles: 3',
      ),
    ),
  ],
  641: [
    between(
      'A small copy of what you use most',
      `Real programs come back to the same few addresses. The cache keeps the last ones, and the program counts how often that pays off.`,
      python(
        `
wanted = "milk eggs milk bread milk eggs milk rice milk eggs"
places = 1  # try 3

fridge = []
hits = 0
for food in wanted.split():
    if food in fridge:
        hits += 1
        fridge.remove(food)
        print(food, "is in the fridge")
    else:
        print(food, "→ go to the store")
    fridge.append(food)        # the newest at the end
    fridge = fridge[-places:]  # the oldest has to go

print("hits:", hits, "of 10")`,
        'Buy a fridge with `3` places.',
        'places = 1  ~> places = 3  ',
        'hits: 6 of 10',
      ),
    ),
  ],
  642: [
    first(
      'Fetch larger blocks, so that at most 1 of 8 reads has to wait for the memory.',
      'The program reads 64 numbers in order. On a miss, the cache fetches the number and its neighbors from the same block. The larger the block, the more neighbors are already there.',
      c(
        `
#include <stdio.h>

int main() {
  int block_size = 2; // try 8

  int cached_block = -1; // the cache holds one block
  int misses = 0;
  for (int address = 0; address < 64; address++) {
    int block = address / block_size;
    if (block != cached_block) {
      misses++;
      cached_block = block;
    }
  }
  printf("misses: %d of 64\\n", misses);
  return 0;
}`,
        'With `8` numbers per block, one trip is enough for eight reads.',
        'block_size = 2; // try 8 ~> block_size = 8;',
        'misses: 8 of 64',
      ),
      'The first number of each block is a miss, and the next seven are free.',
      'Fetching neighbors pays off when a program reads in order. If it jumped around, the extra numbers would be useless.',
    ),
  ],
  645: [
    between(
      'Split an address like a cache does',
      `The lowest bits choose the byte in the block, the next ones the shelf. The rest is the tag, the name on the label. Two addresses with the same shelf push each other out.`,
      c(
        `
#include <stdio.h>

void show(int address) {
  int offset = address & 15;     // 16 bytes per block
  int shelf = (address >> 4) & 7; // 8 shelves
  int tag = address >> 7;
  printf("%4d → tag %d, shelf %d, byte %d\\n",
         address, tag, shelf, offset);
}

int main() {
  int a = 100;
  int b = 228; // try 116
  show(a);
  show(b);

  int fight = ((a >> 4) & 7) == ((b >> 4) & 7);
  printf(fight ? "same shelf, so they fight\\n" : "no conflict\\n");
  return 0;
}`,
        'Move b to address `116`. It’s closer to a, but there’s no fight anymore.',
        'b = 228; // try 116 ~> b = 116;',
        'no conflict',
      ),
    ),
  ],
  647: [
    between(
      '99% isn’t almost 100%',
      `The average is the time for a hit plus the share of misses times their cost. A miss costs a hundred times more than a hit, so every percent counts.`,
      python(
        `
hit_time = 1       # nanosecond
miss_cost = 100    # nanoseconds
hit_rate = 97      # percent, try 99

def average(rate):
    return hit_time + (100 - rate) / 100 * miss_cost

chart([average(rate) for rate in range(80, 101)],
      "Average time for hit rates from 80 to 100 percent")
print("average:", average(hit_rate), "ns")
waiting = 1 - hit_time / average(hit_rate)
print("spent on misses:", round(100 * waiting), "%")`,
        'Go from 97 to `99` percent. It sounds like nothing.',
        'hit_rate = 97      # percent, try 99 ~> hit_rate = 99',
        'average: 2.0 ns',
      ),
    ),
  ],
  649: [
    between(
      'One page too many',
      `The program goes around in a circle through five addresses, but there are only four places. LRU always throws out exactly the one that's needed next.`,
      python(
        `
places = 4
loop = ["a", "b", "c", "d", "e"]  # try a loop of 4
rounds = 5

cache = []
hits = reads = 0
for r in range(rounds):
    for address in loop:
        reads += 1
        if address in cache:
            hits += 1
            cache.remove(address)
        cache.append(address)
        cache = cache[-places:]  # the oldest one leaves

print("hits:", hits, "of", reads)`,
        'Shorten the loop by one address. From nothing to nearly everything.',
        '"d", "e"]  # try a loop of 4 ~> "d"]',
        'hits: 16 of 20',
      ),
    ),
  ],
  651: [
    between(
      'Write every time, or once at the end?',
      `A counter goes up a hundred times. One strategy sends every change to the memory. The other only marks the line as changed and writes it back when it has to leave.`,
      c(
        `
#include <stdio.h>

int main() {
  int write_back = 0; // try 1
  int counter = 0, dirty = 0, memory_writes = 0;

  for (int i = 0; i < 100; i++) {
    counter++;
    if (write_back) dirty = 1;  // just remember it
    else memory_writes++;       // tell the memory at once
  }
  if (dirty) memory_writes++;   // the line leaves the cache

  printf("counter: %d\\n", counter);
  printf("trips to the memory: %d\\n", memory_writes);
  return 0;
}`,
        'Switch to `write_back = 1`.',
        'write_back = 0; // try 1 ~> write_back = 1;',
        '/trips to the memory: 1$/',
      ),
    ),
  ],
  654: [
    between(
      'Swap two loops',
      `Both versions add up the same table. One walks along the rows, the other down the columns. A tiny cache with eight blocks counts the trips to the memory.`,
      c(
        `
#include <stdio.h>
#define N 32

int cache[8]; // which block is on each shelf
int misses = 0;

void read(int address) {
  int block = address / 8; // 8 numbers per block
  int shelf = block % 8;
  if (cache[shelf] != block + 1) misses++;
  cache[shelf] = block + 1;
}

int main() {
  for (int column = 0; column < N; column++)   // swap this line
    for (int row = 0; row < N; row++)          // with this one
      read(row * N + column);

  printf("reads: %d, misses: %d\\n", N * N, misses);
  return 0;
}`,
        'Swap the two `for` lines, so that the row is on the outside.',
        '  for (int column = 0; column < N; column++)   // swap this line\\n    for (int row = 0; row < N; row++)          // with this one ~>   for (int row = 0; row < N; row++)\\n    for (int column = 0; column < N; column++)',
        'misses: 128',
      ),
    ),
  ],
  658: [
    between(
      'A bucket with a hole',
      `The charge leaks away, a little every millisecond. If nobody refreshes it in time, a 1 turns into a 0. Find out how long you can wait.`,
      python(
        `
refresh_every = 200  # milliseconds, try 64

charge = 1.0
history = []
lost = False
for ms in range(1, 301):
    charge *= 0.99            # the leak
    if charge < 0.5:
        lost = True           # too low, now it reads as 0
        charge = 0
    if ms % refresh_every == 0 and charge > 0:
        charge = 1.0          # read it and fill it up
    history.append(charge)

chart(history, "Charge in the bucket")
print("the bit is lost" if lost else "the bit survives")`,
        'Refresh every `64` milliseconds, like real memory does.',
        'refresh_every = 200  # milliseconds, try 64 ~> refresh_every = 64',
        'the bit survives',
      ),
    ),
  ],
  660: [
    between(
      'Is the page still open?',
      `Opening a row takes time, and the row stays open afterward. Whoever asks for the same row again gets a quick answer. So the order of the requests matters.`,
      python(
        `
rows = [5, 9, 5, 9, 5, 9]  # try sorting them

open_row = None
total = 0
for row in rows:
    if row == open_row:
        time = 15              # just read
    elif open_row is None:
        time = 30              # open, then read
    else:
        time = 45              # close, open, read
    print("row", row, "→", time, "ns")
    open_row = row
    total += time

print("total:", total, "ns")`,
        'Answer the requests in a better order: `sorted([5, 9, 5, 9, 5, 9])`.',
        '[5, 9, 5, 9, 5, 9]  # try sorting them ~> sorted([5, 9, 5, 9, 5, 9])',
        'total: 135 ns',
      ),
    ),
  ],
  661: [
    between(
      'Spread the work over the banks',
      `The last digit of the address chooses the bank. Banks work at the same time, but each one can only answer one request at a time.`,
      python(
        `
banks = 4
step = 4  # try 1

line = [0] * banks       # requests waiting at each bank
for i in range(16):
    address = i * step
    line[address % banks] += 1

chart({"bank " + str(b): n for b, n in enumerate(line)},
      "Requests per bank")
print("done after", max(line) * 40, "ns")
print("banks in use:", sum(n > 0 for n in line))`,
        'Read every address instead of every fourth: `step = 1`.',
        'step = 4  ~> step = 1  ',
        'done after 160 ns',
      ),
    ),
  ],
  665: [
    between(
      'The two halves of an address',
      `The offset takes the lowest 12 bits and never gets translated. Everything above is the page number. In hex, you can cut an address by eye: the last three digits are the offset.`,
      c(
        `
#include <stdio.h>

int main() {
  unsigned int address = 0x5a7f3; // try 0x5a800
  unsigned int frame = 0x21;      // from the page table

  unsigned int page = address >> 12;
  unsigned int offset = address & 0xfff;

  printf("page %x, offset %x\\n", page, offset);
  printf("real address: %x\\n", (frame << 12) | offset);
  return 0;
}`,
        'Go a few bytes further, to `0x5a800`. Which half stays the same?',
        '0x5a7f3; // try 0x5a800 ~> 0x5a800;',
        'page 5a, offset 800',
      ),
    ),
  ],
  669: [
    between(
      'Write to a lamp as if it were memory',
      `For the processor, a device is just an address. This lamp has two: writing to one switches it, and reading the other tells you its state. Nothing gets stored in memory.`,
      python(
        `
memory = [0] * 8
lamp_on = False

def store(address, value):
    global lamp_on
    if address == 100:          # that's not memory!
        lamp_on = value == 1
        print("*click*")
    else:
        memory[address] = value

def load(address):
    if address == 101:
        return 1 if lamp_on else 0
    return memory[address]

store(3, 1)  # try store(100, 1)

print("the lamp is", "on" if load(101) else "off")
print("memory:", memory)`,
        'Write the 1 to address `100`.',
        'store(3, 1)  # try store(100, 1) ~> store(100, 1)',
        'the lamp is on',
      ),
    ),
  ],
  671: [
    between(
      'Keep asking, or get a call?',
      `Asking costs a little time, again and again. An interrupt costs more, but only when something has happened. Which one is cheaper depends on how much is going on.`,
      python(
        `
packets = 100        # per second, try 1000000
ask = 0.1            # microseconds for one question
questions = 1000000  # per second
interrupt = 2.0      # microseconds for each packet

polling = questions * ask / 10000       # percent of a core
interrupts = packets * interrupt / 10000

chart({"polling": polling, "interrupts": interrupts},
      "Percent of one core")
print("polling:   ", round(polling, 2), "%")
print("interrupts:", round(interrupts, 2), "%")
better = "polling" if polling < interrupts else "interrupts"
print("choose", better)`,
        'A busy server gets `1000000` packets per second. What now?',
        'packets = 100        # per second, try 1000000 ~> packets = 1000000',
        'choose polling',
      ),
    ),
  ],
  672: [
    between(
      'A ring of trays',
      `The network card fills the trays one after another, and your program empties them. Both walk in a circle. If the card catches up with you, packets get lost.`,
      python(
        `
size = 4       # trays in the ring
read_every = 3 # you empty one tray every 3 packets, try 1

ring = [None] * size
write_at = read_at = waiting = lost = 0
for packet in range(1, 13):
    if waiting == size:
        lost += 1                  # no free tray
    else:
        ring[write_at] = packet
        write_at = (write_at + 1) % size
        waiting += 1
    if packet % read_every == 0 and waiting:
        read_at = (read_at + 1) % size
        waiting -= 1

print("in the ring:", ring)
print("lost packets:", lost)`,
        'Read faster: set `read_every` to `1`. Would a larger ring help as well?',
        'read_every = 3 # you empty one tray every 3 packets, try 1 ~> read_every = 1',
        'lost packets: 0',
      ),
    ),
  ],
  674: [
    between(
      'Three letters for every line',
      `M means "changed by me", S means "shared", and I means "worthless". Play a few reads and writes on two cores and watch the letters change.`,
      python(
        `
state = {"core 1": "I", "core 2": "I"}
steps = ["core 1 reads", "core 2 reads", "core 1 writes"]
# try adding "core 2 reads" at the end

messages = 0
for step in steps:
    me, other = step[:6], "core 1"
    if me == "core 1":
        other = "core 2"
    if "writes" in step:
        messages += state[me] != "M"
        state[me], state[other] = "M", "I"
    elif state[me] == "I":
        messages += 1
        state[me] = "S"
        if state[other] == "M":
            state[other] = "S"  # it hands over the new value
    print(step, "→", state["core 1"], state["core 2"])
print("messages:", messages)`,
        'Core 2 lost its copy. Let it read again: add `"core 2 reads"`.',
        '"core 1 writes"] ~> "core 1 writes", "core 2 reads"]',
        'core 2 reads → S S\nmessages: 4',
      ),
    ),
  ],
  678: [
    first(
      'Two cores fight over one cache line, although they use different counters. Separate them.',
      'Each core only adds to its own counter. But a cache moves whole lines of 64 bytes, and both counters are in the same one. So every write takes the line away from the other core.',
      c(
        `
#include <stdio.h>

int main() {
  int distance = 4; // bytes between the counters, try 64

  int line_1 = 0 / 64;        // line of the first counter
  int line_2 = distance / 64; // line of the second one
  int owner[2] = {-1, -1};
  int moves = 0;

  for (int i = 0; i < 1000; i++) {
    int core = i % 2; // they take turns
    int line = core == 0 ? line_1 : line_2;
    if (owner[line] != core) moves++;
    owner[line] = core;
  }
  printf("the line moved %d times\\n", moves);
  return 0;
}`,
        'Put `64` bytes between them.',
        'distance = 4; // bytes between the counters, try 64 ~> distance = 64;',
        'the line moved 2 times',
      ),
      'Now each counter has a line of its own. Each core fetches its line once and keeps it.',
      'Cores share lines, not variables. A bit of empty space between busy counters can make a program many times faster.',
    ),
  ],
  682: [
    between(
      'Shuffle two decks of cards',
      `Two threads have two steps each. Any mix is allowed, as long as each thread keeps its own order. The program lists them all and collects the possible results.`,
      python(
        `
thread_1 = ["x = 1", "a = y"]
thread_2 = ["y = 1", "b = x"]  # try swapping the two

def mixes(one, two):
    if not one or not two:
        return [one + two]
    return ([[one[0]] + m for m in mixes(one[1:], two)] +
            [[two[0]] + m for m in mixes(one, two[1:])])

results = set()
for order in mixes(thread_1, thread_2):
    v = {"x": 0, "y": 0}
    for step in order:
        target, source = step.split(" = ")
        v[target] = 1 if source == "1" else v[source]
    results.add((v["a"], v["b"]))
    print(order, "→ a", v["a"], "b", v["b"])
print("possible:", sorted(results))`,
        'a and b are never both 0. Swap the steps of thread 2, as a real processor might, and look again.',
        '["y = 1", "b = x"]  # try swapping the two ~> ["b = x", "y = 1"]',
        'possible: [(0, 0),',
      ),
    ),
  ],
  687: [
    between(
      'Same value, different story',
      `The number is still 5, so nothing has changed, right? In the meantime, it went to 9 and back. A version number next to the value catches that.`,
      python(
        `
check_version = False  # try True

value, version = 5, 1
seen_value, seen_version = value, version

# meanwhile, someone else is busy
value, version = 9, version + 1
value, version = 5, version + 1

same = value == seen_value
if check_version:
    same = same and version == seen_version

if same:
    print("swapped, because nothing seems to have changed")
else:
    print("stop! it changed", version - seen_version, "times")`,
        'Compare the version as well: `check_version = True`.',
        'check_version = False  # try True ~> check_version = True',
        'it changed 2 times',
      ),
    ),
  ],
  689: [
    between(
      'One order for the whole class',
      `A vector instruction does the same thing to several numbers at once. The program counts how many instructions it takes, with one lane and with more.`,
      python(
        `
prices = [3, 8, 5, 9, 2, 7, 6, 4]
lanes = 1  # try 4 and 8

doubled = []
orders = 0
for start in range(0, len(prices), lanes):
    group = prices[start:start + lanes]
    doubled += [2 * p for p in group]  # a single instruction
    orders += 1
    print("order", orders, group, "→", doubled[start:])

print("orders:", orders)`,
        'Use `4` lanes.',
        'lanes = 1  ~> lanes = 4  ',
        'orders: 2',
      ),
    ),
  ],
  690: [
    between(
      'What about the last few?',
      `Ten numbers, eight lanes. The first bus leaves full, and the second one is nearly empty. A mask tells the empty seats to do nothing.`,
      python(
        `
people = 10  # try 16
lanes = 8

buses = 0
for start in range(0, people, lanes):
    mask = [1 if start + lane < people else 0
            for lane in range(lanes)]
    print("bus", buses + 1, mask)
    buses += 1

seats = buses * lanes
print("seats used:", round(100 * people / seats), "%")`,
        'Bring `16` people. Which numbers fill every seat?',
        'people = 10  ~> people = 16  ',
        'seats used: 100 %',
      ),
    ),
  ],
  691: [
    between(
      'A tennis tournament for numbers',
      `Add neighbors in pairs, then add the results in pairs. Every round halves what's left. With enough workers, a long list takes only a few rounds.`,
      python(
        `
numbers = [3, 1, 4, 1, 5, 9, 2, 6]  # try list(range(1024))

rounds = 0
while len(numbers) > 1:
    numbers = [sum(numbers[i:i + 2])
               for i in range(0, len(numbers), 2)]
    rounds += 1
    print("round", rounds, "→", numbers[:8])

print("rounds:", rounds)`,
        'Add up `list(range(1024))`. How many rounds for a thousand numbers?',
        '[3, 1, 4, 1, 5, 9, 2, 6]  # try list(range(1024)) ~> list(range(1024))',
        'rounds: 10',
      ),
    ),
  ],
  692: [
    between(
      'When the crew disagrees',
      `All lanes of a GPU row together. If some want the first branch and others the second, everyone sits through both. The program counts the time.`,
      python(
        `
numbers = [4, 7, 2, 9, 8, 3, 6, 5]  # try only even ones

cycles = 0
even = [n % 2 == 0 for n in numbers]

if any(even):
    print("even branch:", ["row" if e else "sit" for e in even])
    cycles += 10
if not all(even):
    print("odd branch: ", ["sit" if e else "row" for e in even])
    cycles += 10

print("cycles:", cycles)`,
        'Use only even numbers. The crew agrees, and one trip is enough.',
        '[4, 7, 2, 9, 8, 3, 6, 5]  # try only even ones ~> [4, 6, 2, 8, 8, 2, 6, 4]',
        'cycles: 10',
      ),
    ),
  ],
  695: [
    between(
      'The receipt that runs all AI',
      `Multiply the price by the amount, add it to the total, go to the next line. Neural networks do exactly this, billions of times per answer.`,
      c(
        `
#include <stdio.h>

int main() {
  float inputs[4]  = {1.0, 0.5, 2.0, 1.5};
  float weights[4] = {0.2, 0.8, -0.5, 0.4}; // change these

  float total = 0;
  for (int i = 0; i < 4; i++) {
    total += inputs[i] * weights[i];
    printf("%.1f x %4.1f → total %.2f\\n",
           inputs[i], weights[i], total);
  }
  printf(total > 0 ? "the neuron fires\\n" : "it stays quiet\\n");
  return 0;
}`,
        'Make the third weight stronger, `-0.9`, so that the neuron stays quiet.',
        '-0.5, 0.4}; // change these ~> -0.9, 0.4};',
        'it stays quiet',
      ),
    ),
  ],
  698: [
    between(
      'Which roof do you hit first?',
      `The chip can only calculate as fast as the data arrives. If each byte is used for just a few operations, the memory is the limit. If it's used often, the chip is.`,
      python(
        `
compute = 100   # billion operations per second
memory = 20     # billion bytes per second
per_byte = 2    # operations for each byte, try 10

def speed(uses):
    return min(compute, memory * uses)

chart([speed(u) for u in range(0, 16)],
      "Speed for 0 to 15 operations per byte")
print("speed:", speed(per_byte))
if speed(per_byte) < compute:
    print("buy faster memory")
else:
    print("buy a faster chip")`,
        'Use each byte `10` times before you let it go.',
        'per_byte = 2    # operations for each byte, try 10 ~> per_byte = 10',
        'buy a faster chip',
      ),
    ),
  ],
  700: [
    between(
      'Two stairs at a time',
      `Every trip around the loop pays for the counter and the jump. Do two additions per trip and you pay half as often. Watch out for the leftover step at the end.`,
      c(
        `
#include <stdio.h>

int main() {
  int count = 8; // try 9
  int numbers[9] = {1, 2, 3, 4, 5, 6, 7, 8, 9};
  int total = 0, jumps = 0, i = 0;

  for (; i + 1 < count; i += 2) { // two at once
    total += numbers[i];
    total += numbers[i + 1];
    jumps++;
  }
  if (i < count) { // one may be left over
    total += numbers[i];
    printf("one extra step\\n");
  }
  printf("total %d with %d jumps\\n", total, jumps);
  return 0;
}`,
        'Try an odd number of steps, `9`.',
        'count = 8; // try 9 ~> count = 9;',
        'one extra step',
      ),
    ),
  ],
  702: [
    between(
      'More people, more meetings',
      `Splitting the work helps, but every core also has to talk to the others. At some point, one more core makes everything slower.`,
      python(
        `
work = 100.0
talking = 0.5    # extra time per core, try 0.05

def time(cores):
    return work / cores + talking * cores

times = [time(cores) for cores in range(1, 65)]
chart(times, "Time with 1 to 64 cores")

best = times.index(min(times)) + 1
print("fastest with", best, "cores")
print("time:", round(min(times), 1), "instead of", work)`,
        'Make the meetings shorter: `0.05`.',
        'talking = 0.5    # extra time per core, try 0.05 ~> talking = 0.05',
        'fastest with 45 cores',
      ),
    ),
  ],
  704: [
    before(
      'Everything you’ve learned in one number',
      `One pattern of 32 bits, four ways to read it. The bits never change. What they mean depends on who's looking, and you now know all of these readers.`,
      c(
        `
#include <stdio.h>
#include <string.h>

int main() {
  int bits = 0x42480000; // try 0x40490fdb

  float as_float;
  memcpy(&as_float, &bits, 4); // copy without converting
  unsigned char *bytes = (unsigned char *)&bits;

  printf("whole number: %d\\n", bits);
  printf("fraction:     %.4f\\n", as_float);
  printf("bytes:        %d %d %d %d\\n",
         bytes[0], bytes[1], bytes[2], bytes[3]);
  printf("top bit:      %d\\n", bits < 0);
  return 0;
}`,
        'Try `0x40490fdb`. You’ll recognize the fraction.',
        '0x42480000; // try 0x40490fdb ~> 0x40490fdb;',
        'fraction:     3.1416',
      ),
    ),
  ],
}
