import { c, html, js, python } from '../../run/model.ts'
import { after, before, between, first, type Examples } from '../../run/lessons.ts'
import { more } from './moreExamples.ts'

export const examples: Examples = {
  ...more,
  545: [
    between(
      'Turn any number into bits',
      `Take the largest power of two that fits, then the next one. The program goes through the bills from 128 down to 1 and decides each time: yes or no.`,
      c(
        `
#include <stdio.h>

int main() {
  int number = 13; // try 200
  int left = number;

  for (int bill = 128; bill >= 1; bill = bill / 2) {
    if (left >= bill) {
      printf("1");
      left = left - bill;
    } else {
      printf("0");
    }
  }
  printf(" = %d\\n", number);
  return 0;
}`,
        'Try `200`. Then look for a number that lights up all eight bits.',
        'number = 13; // try 200 ~> number = 200;',
        '11001000 = 200',
      ),
    ),
  ],
  546: [
    between(
      'How many bits do you need?',
      `Each extra bit doubles the number of patterns. The program keeps adding bits until everyone has a number of their own.`,
      c(
        `
#include <stdio.h>

int main() {
  long people = 300; // try 8000000000

  int bits = 0;
  long patterns = 1;
  while (patterns < people) {
    bits++;
    patterns = patterns * 2; // one more bit
  }
  printf("%ld people need %d bits\\n", people, bits);
  printf("unused: %ld\\n", patterns - people);
  return 0;
}`,
        'Give every human a number: `8000000000`. Guess the number of bits first.',
        'people = 300; // try 8000000000 ~> people = 8000000000;',
        'need 33 bits',
      ),
    ),
  ],
  547: [
    between(
      'A color is three bytes',
      `Web colors are hex numbers. The first two digits say how much red there is, then come green and blue. \`00\` is nothing, and \`ff\` is as much as possible.`,
      html(
        `
<style>
  .box {
    background: #ff8800; /* try #0088ff */
    width: 160px;
    height: 90px;
    border-radius: 12px;
  }
</style>

<div class="box" id="box"></div>

<script>
  const color = getComputedStyle(box).backgroundColor
  console.log('red, green, blue:', color)
</script>`,
        'Swap red and blue: `#0088ff`. Then mix a color of your own.',
        '#ff8800; /* try #0088ff */ ~> #0088ff;',
        'rgb(0, 136, 255)',
      ),
    ),
  ],
  548: [
    first(
      'Change the numbers so that the program prints “Hey” instead of “Hi!”.',
      'A byte is only a pattern. The same three bytes are printed twice here, once as numbers and once as letters. Which one you see depends on the reader, not on the byte.',
      c(
        `
#include <stdio.h>

int main() {
  char bytes[4] = {72, 105, 33, 0}; // e is 101, y is 121

  for (int i = 0; i < 3; i++) {
    printf("as a number: %3d   as a letter: %c\\n",
           bytes[i], bytes[i]);
  }
  printf("all together: %s\\n", bytes);
  return 0;
}`,
        'H is 72. The next two are 101 and 121.',
        '{72, 105, 33, 0}; ~> {72, 101, 121, 0};',
        'all together: Hey',
      ),
      'Letters are numbers from a table: 72 is H, 101 is e and 121 is y.',
      'Bits have no meaning of their own. The program that reads them decides whether they’re a number, a letter or a color.',
    ),
  ],
  549: [
    between(
      'Look at a number byte by byte',
      `One number, four bytes in memory. A pointer to single bytes shows in which order they really lie there. On most computers, the smallest part comes first.`,
      c(
        `
#include <stdio.h>

int main() {
  unsigned int number = 0x11223344; // try 1
  unsigned char *byte = (unsigned char *)&number;

  for (int i = 0; i < 4; i++) {
    printf("address +%d: %02x\\n", i, byte[i]);
  }

  if (byte[0] == (number & 0xff)) {
    printf("the small end comes first\\n");
  }
  return 0;
}`,
        'Store the number `1`. In which byte does the 1 end up?',
        'number = 0x11223344; // try 1 ~> number = 1;',
        'address +0: 01',
      ),
    ),
  ],
  550: [
    between(
      'Read eight bits in two ways',
      `The byte \`11111011\` can mean 251 or -5. Only the type of the variable decides. Copy it from one type to the other and no bit changes.`,
      c(
        `
#include <stdio.h>

int main() {
  signed char number = -5; // try 5
  unsigned char same_bits = number;

  printf("signed:   %d\\n", number);
  printf("unsigned: %d\\n", same_bits);

  // flip all bits and add 1
  signed char negative = ~number + 1;
  printf("flipped, plus 1: %d\\n", negative);
  return 0;
}`,
        'Use `5`. When do both readings agree?',
        'number = -5; // try 5 ~> number = 5;',
        '/unsigned: 5\\n/',
      ),
    ),
  ],
  551: [
    between(
      'Lose a piece on the way back',
      `Moving to a wider type is safe. Moving back into a small one cuts off everything above the lowest eight bits, and nobody warns you.`,
      c(
        `
#include <stdio.h>

int main() {
  int large = 300; // try 200

  unsigned char small = large; // only 8 bits fit
  int back = small;

  printf("before: %d\\n", large);
  printf("after:  %d\\n", back);
  printf(large == back ? "nothing lost\\n" : "bits are gone\\n");
  return 0;
}`,
        'Find out where the border is. `200` still fits.',
        'large = 300; // try 200 ~> large = 200;',
        'nothing lost',
      ),
    ),
  ],
  552: [
    between(
      'Three values in one number',
      `Shift each color to its place and put them together. To get one back, shift it down and cut off the rest. That's how a pixel fits into a single number.`,
      c(
        `
#include <stdio.h>

int main() {
  int red = 255, green = 136, blue = 0; // try blue = 255

  int pixel = (red << 16) | (green << 8) | blue;
  printf("packed: %06x\\n", pixel);

  int middle = (pixel >> 8) & 0xff;
  printf("green again: %d\\n", middle);
  return 0;
}`,
        'Turn blue up to `255`. Which part of the packed number changes?',
        'blue = 0; // try blue = 255 ~> blue = 255;',
        'packed: ff88ff',
      ),
    ),
  ],
  553: [
    between(
      'Copy a copy of a copy',
      `Every copy adds a bit of noise. An analog signal keeps the noise forever. A digital one gets cleaned up to a 0 or a 1 each time, so the errors can't pile up.`,
      python(
        `
import random
clean_up = False  # try True

signal = 1.0
history = [signal]
for copy in range(200):
    signal += random.uniform(-0.1, 0.1)  # noise
    if clean_up:
        signal = 1.0 if signal > 0.5 else 0.0
    history.append(signal)

chart(history, "The signal after each copy")
print("after 200 copies:", round(signal, 2))
print("still a perfect 1" if signal == 1 else "who knows?")`,
        'Turn on `clean_up`.',
        'clean_up = False  # try True ~> clean_up = True',
        'still a perfect 1',
      ),
    ),
  ],
  555: [
    between(
      'Test a gate with every input',
      `A gate is a tiny function. Two inputs can only be combined in four ways, so you can check them all and be completely sure. This table is called a truth table.`,
      js(
        `
const gate = (a, b) => a & b // try a | b and a ^ b

console.log('a b | out')
let ones = 0
for (const a of [0, 1]) {
  for (const b of [0, 1]) {
    const out = gate(a, b)
    ones += out
    console.log(a, b, '|', out)
  }
}
console.log('on in', ones, 'of 4 cases')`,
        'Build the OR gate with `a | b`.',
        '=> a & b // try a | b and a ^ b ~> => a | b',
        'on in 3 of 4 cases',
      ),
    ),
  ],
  557: [
    between(
      'A secret message with XOR',
      `XOR each letter with a key and the text becomes nonsense. Do it again with the same key and it comes back. No other simple gate can do that.`,
      python(
        `
message = "MEET AT NINE"
key = 42
key_of_the_reader = 41  # try 42

secret = [ord(letter) ^ key for letter in message]
print("on the wire:", secret)

read = ""
for number in secret:
    read += chr(number ^ key_of_the_reader)
print("the reader sees:", read)`,
        'The reader is off by one. Use the right key, `42`.',
        'key_of_the_reader = 41  # try 42 ~> key_of_the_reader = 42',
        'the reader sees: MEET AT NINE',
      ),
    ),
  ],
  558: [
    first(
      'Everything here is made of NAND. Repair the OR gate, which has one mistake.',
      'NAND says 0 only if both inputs are 1. From this single brick, you can build all the others. The program tests each gate against the operator that JavaScript already has.',
      js(
        `
const nand = (a, b) => (a && b ? 0 : 1)

const not = (a) => nand(a, a)
const and = (a, b) => not(nand(a, b))
const or = (a, b) => nand(a, not(b)) // flip both inputs

let good = 0
for (const a of [0, 1]) {
  for (const b of [0, 1]) {
    const ok = and(a, b) === (a & b) && or(a, b) === (a | b)
    if (ok) good += 1
    console.log(a, b, 'and', and(a, b), 'or', or(a, b), ok)
  }
}
console.log(good, 'of 4 cases are right')`,
        'Both inputs have to be flipped: `nand(not(a), not(b))`.',
        'nand(a, not(b)) ~> nand(not(a), not(b))',
        '4 of 4 cases are right',
      ),
      'With both inputs flipped, NAND says 0 only if a and b are both 0. That’s OR.',
      'One kind of gate is enough to build every other one, and with them a whole computer.',
    ),
  ],
  560: [
    between(
      'Add two bits without a plus sign',
      `The sum of two bits is their XOR, and the carry is their AND. Two gates, and the computer can count to two.`,
      js(
        `
const a = 1
const b = 0 // try 1

const sum = a ^ b
const carry = a & b

console.log('carry', carry, 'sum', sum)
console.log('as a number:', carry * 2 + sum)
console.log(a + b === carry * 2 + sum ? 'correct' : 'wrong')`,
        'Calculate 1 + 1.',
        'const b = 0 // try 1 ~> const b = 1',
        'carry 1 sum 0',
      ),
    ),
  ],
  562: [
    between(
      'Run a latch and a flip-flop',
      `A latch lets everything through while the clock is 1. A flip-flop looks only at the moment when the clock jumps from 0 to 1. Compare what both of them remember.`,
      python(
        `
clock = [0, 1, 1, 0, 0, 1, 1, 0]
data  = [0, 0, 1, 1, 0, 0, 1, 0]
# try a data line that's calm while the clock is 1

latch = flip_flop = before = 0
differences = 0
for c, d in zip(clock, data):
    if c == 1:
        latch = d                # the door is open
    if c == 1 and before == 0:
        flip_flop = d            # one photo
    before = c
    differences += latch != flip_flop
    print("clock", c, "data", d, "→", latch, flip_flop)
print("different in", differences, "moments")`,
        'Change the data only while the clock is 0: `0, 0, 0, 1, 1, 1, 1, 0`.',
        '[0, 0, 1, 1, 0, 0, 1, 0] ~> [0, 0, 0, 1, 1, 1, 1, 0]',
        'different in 0 moments',
      ),
    ),
  ],
  566: [
    between(
      'The slowest path sets the clock',
      `Signals take different ways through the circuit. The clock can only tick again when the slowest one has arrived. So speeding up any other path is wasted work.`,
      python(
        `
paths = {  # nanoseconds for each gate on the way
    "add":     [0.1, 0.4, 0.1],
    "compare": [0.1, 0.2],
    "shift":   [0.3, 0.9],  # try 0.2 instead of 0.9
}
times = {name: sum(gates) for name, gates in paths.items()}
chart(times, "Nanoseconds for each path")

slowest = max(times, key=times.get)
print("critical path:", slowest)
print("fastest clock:", round(1 / times[slowest], 2), "GHz")`,
        'Improve the slowest gate to `0.2`. Which path is critical now?',
        '[0.3, 0.9],  # try 0.2 instead of 0.9 ~> [0.3, 0.2],',
        'critical path: add',
      ),
    ),
  ],
  567: [
    between(
      'A vending machine in a table',
      `A state machine is a table: where am I, what happens, where do I go? This one wants 2 dollars. The program follows your coins step by step.`,
      python(
        `
next_state = {
    ("empty", "coin"): "one dollar",
    ("one dollar", "coin"): "ready",
    ("ready", "button"): "empty",
}
events = ["coin", "button", "coin"]  # try adding "button"

state = "empty"
for event in events:
    new = next_state.get((state, event), state)
    if state == "ready" and new == "empty":
        print("*clunk* here's your drink")
    print(state, "+", event, "→", new)
    state = new`,
        'The first press of the button came too early. Press it again at the end.',
        '"button", "coin"]  # try adding "button" ~> "button", "coin", "button"]',
        "here's your drink",
      ),
    ),
  ],
  569: [
    first(
      'The full adder forgets something. Repair the carry, so that all eight cases are right.',
      'Three bits go in: two digits and the carry from the column before. Two bits come out. The program tests all eight cases and compares them with ordinary math.',
      js(
        `
function fullAdder(a, b, carryIn) {
  const half = a ^ b
  const sum = half ^ carryIn
  const carry = a & b // also: | (half & carryIn)
  return carry * 2 + sum
}

let right = 0
for (let i = 0; i < 8; i++) {
  const [a, b, c] = [i >> 2, (i >> 1) & 1, i & 1]
  const result = fullAdder(a, b, c)
  if (result === a + b + c) right += 1
  console.log(a, '+', b, '+', c, '=', result)
}
console.log(right, 'of 8 cases are right')`,
        'A carry can also come from the second half adder. Add `| (half & carryIn)`.',
        'a & b // also: | (half & carryIn) ~> (a & b) | (half & carryIn)',
        '8 of 8 cases are right',
      ),
      'Cases such as 1 + 0 + 1 have no carry from a and b alone. The second part catches them.',
      'Two half adders and one OR make a full adder. Put 64 of them in a row and you can add any two numbers.',
    ),
  ],
  570: [
    between(
      'How far does the carry run?',
      `Add column by column, from right to left. Usually, the carry stops soon. With 1 + 255, it has to run through all eight columns.`,
      c(
        `
#include <stdio.h>

int main() {
  int a = 9, b = 5; // try 255 and 1
  int carry = 0, longest = 0, run = 0;

  for (int column = 0; column < 8; column++) {
    int x = (a >> column) & 1;
    int y = (b >> column) & 1;
    carry = (x + y + carry) > 1;
    run = carry ? run + 1 : 0;
    if (run > longest) longest = run;
  }
  printf("%d + %d = %d\\n", a, b, a + b);
  printf("longest run of the carry: %d\\n", longest);
  return 0;
}`,
        'Try the worst case: `255` and `1`.',
        'a = 9, b = 5; // try 255 and 1 ~> a = 255, b = 1;',
        'longest run of the carry: 8',
      ),
    ),
  ],
  573: [
    between(
      'One step too far',
      `An int has 32 bits. After the largest number comes the smallest one. The unsigned type has a different border, but it starts over as well.`,
      c(
        `
#include <stdio.h>
#include <limits.h>

int main() {
  unsigned int views = 4294967295u; // the largest one
  views = views + 1; // try views - 1
  printf("views: %u\\n", views);

  // safe: check before you add
  int points = INT_MAX;
  if (points > INT_MAX - 1) {
    printf("%d is full, so don't add 1\\n", points);
  }
  return 0;
}`,
        'Subtract 1 instead of adding it. That still fits.',
        'views + 1; // try views - 1 ~> views - 1;',
        'views: 4294967294',
      ),
    ),
  ],
  574: [
    between(
      'Multiply by moving the digits',
      `Shifting to the left by one doubles a number. Shifting to the right halves it and drops the remainder. For the computer, that's much less work than a real multiplication.`,
      c(
        `
#include <stdio.h>

int main() {
  int number = 13;
  int places = 1; // try 3

  printf("%d << %d = %d\\n", number, places, number << places);
  printf("%d >> %d = %d\\n", number, places, number >> places);
  return 0;
}`,
        'Shift by `3` places. What do you multiply by now?',
        'places = 1; // try 3 ~> places = 3;',
        '13 << 3 = 104',
      ),
    ),
  ],
  575: [
    between(
      'Multiplication is adding shifted copies',
      `It's the long multiplication from school, but in binary. For every 1 in the second number, add a shifted copy of the first. A 0 adds nothing.`,
      c(
        `
#include <stdio.h>

int main() {
  int a = 6;
  int b = 5; // try 7, which has three ones

  int result = 0, copies = 0;
  for (int bit = 0; bit < 8; bit++) {
    if ((b >> bit) & 1) {
      printf("add %d\\n", a << bit);
      result += a << bit;
      copies++;
    }
  }
  printf("%d copies, result %d\\n", copies, result);
  return 0;
}`,
        'Multiply by `7`. How many copies does it need?',
        'b = 5; // try 7, which has three ones ~> b = 7;',
        '3 copies, result 42',
      ),
    ),
  ],
  576: [
    between(
      'Stop at the end instead of starting over',
      `Make a bright pixel even brighter, and an ordinary byte jumps back to nearly black. A saturating addition stays at the maximum.`,
      c(
        `
#include <stdio.h>

int main() {
  unsigned char pixel = 230;
  int brighter = 50;
  int saturate = 0; // try 1

  int sum = pixel + brighter;
  if (saturate && sum > 255) sum = 255;

  pixel = sum; // only 8 bits fit
  printf("new brightness: %d of 255\\n", pixel);
  printf(pixel < 100 ? "oops, a dark spot\\n" : "bright!\\n");
  return 0;
}`,
        'Turn on `saturate`.',
        'saturate = 0; // try 1 ~> saturate = 1;',
        'new brightness: 255 of 255',
      ),
    ),
  ],
  577: [
    between(
      'The famous 0.1 + 0.2',
      `Neither 0.1 nor 0.2 fits into binary exactly, just as 1/3 doesn't fit into decimals. The tiny leftovers show up in the sum.`,
      js(
        `
const a = 0.1
const b = 0.2 // try 0.5 and 0.25

console.log(a + b)
console.log('really stored:', a.toFixed(20))

const expected = Math.round((a + b) * 100) / 100
if (a + b === expected) console.log('exactly equal')
else console.log('not equal, but the gap is tiny')`,
        'Use halves and quarters: `a = 0.5` and `b = 0.25`. They fit perfectly.',
        'a = 0.1 ~> a = 0.5\nb = 0.2 // try 0.5 and 0.25 ~> b = 0.25',
        'exactly equal',
      ),
    ),
  ],
  578: [
    between(
      'Large or precise, but not both',
      `A float has 24 bits for its digits. That's about seven decimal digits, wherever the point is. Beyond that, whole numbers fall into the gaps.`,
      c(
        `
#include <stdio.h>

int main() {
  int number = 1000000; // try 16777217

  float as_float = number;
  int back = (int)as_float;

  printf("before: %d\\n", number);
  printf("after:  %d\\n", back);
  printf(number == back ? "fits\\n" : "fell into a gap\\n");
  return 0;
}`,
        'Try `16777217`. That’s the first whole number that a float can’t hold.',
        'number = 1000000; // try 16777217 ~> number = 16777217;',
        'fell into a gap',
      ),
    ),
  ],
  580: [
    between(
      'The gaps grow with the numbers',
      `Between 1 and 2, the next number is extremely close. Around ten quadrillion, neighbors are 2 apart. JavaScript can only store whole numbers safely up to a point.`,
      js(
        `
const number = 1000 // try 2 ** 53

console.log('start:   ', number)
console.log('plus one:', number + 1)

if (number + 1 === number)
  console.log('Adding 1 did nothing!')
else console.log('one more, as expected')

console.log('safe up to', Number.MAX_SAFE_INTEGER)`,
        'Start with `2 ** 53`.',
        'number = 1000 // try 2 ** 53 ~> number = 2 ** 53',
        'Adding 1 did nothing!',
      ),
    ),
  ],
  581: [
    first(
      'Add the numbers in a better order, so that the small ones aren’t lost.',
      'A float keeps about seven digits. If you add 1 to a hundred million, the 1 is too small to matter and disappears. The same numbers in another order give a different result.',
      c(
        `
#include <stdio.h>

int main() {
  int small_first = 0; // try 1
  float total = 0;

  if (!small_first) total += 100000000;
  for (int i = 0; i < 1000; i++) {
    total += 1; // a thousand single dollars
  }
  if (small_first) total += 100000000;

  printf("total:    %.0f\\n", total);
  printf("expected: 100001000\\n");
  return 0;
}`,
        'Collect the small ones first with `small_first = 1`.',
        'small_first = 0; // try 1 ~> small_first = 1;',
        'total:    100001000',
      ),
      'A thousand ones add up to 1,000 first, and that’s large enough to survive next to a hundred million.',
      'With floating point, the order of additions matters. Small numbers should meet other small numbers first.',
    ),
  ],
  583: [
    between(
      'Not a number, and proud of it',
      `Some results don't exist, such as 0 divided by 0. The computer doesn't crash. It hands you NaN, which spreads through every later calculation and isn't even equal to itself.`,
      js(
        `
const people = 0 // try 4
const cake = 0   // try 1

const each = cake / people
console.log('each gets', each)
console.log('plus one:', each + 1)
console.log('equal to itself?', each === each)

if (Number.isNaN(each)) console.log('nobody can say')`,
        'One cake for nobody: set `cake` to `1`. That’s a different kind of special.',
        'cake = 0   // try 1 ~> cake = 1',
        'each gets Infinity',
      ),
    ),
  ],
  586: [
    between(
      'Take an instruction apart',
      `This 16-bit instruction has four fields with 4 bits each. Shift and mask, and you can read it like the processor does.`,
      c(
        `
#include <stdio.h>

int main() {
  // operation, target, first, second
  int instruction = 0x1325; // try 0x2325

  int operation = (instruction >> 12) & 0xf;
  int target = (instruction >> 8) & 0xf;
  int first = (instruction >> 4) & 0xf;
  int second = instruction & 0xf;

  char *name = operation == 1 ? "add" : "subtract";
  printf("%s r%d, r%d, r%d\\n", name, target, first, second);
  return 0;
}`,
        'Change the first digit: `0x2325`. A different order, with the same registers.',
        '0x1325; // try 0x2325 ~> 0x2325;',
        'subtract r3, r2, r5',
      ),
    ),
  ],
  589: [
    between(
      'Every element is one calculation away',
      `The array starts somewhere, and each number takes 4 bytes. To reach element 3, the computer adds 3 times 4 to the start. It doesn't have to walk past the others.`,
      c(
        `
#include <stdio.h>

int main() {
  int house[5] = {10, 20, 30, 40, 50};
  int number = 1; // try 4

  char *start = (char *)house;
  int *door = (int *)(start + number * 4); // 4 bytes each

  printf("offset: %d bytes\\n", number * 4);
  printf("behind the door: %d\\n", *door);
  printf("same as house[%d]: %d\\n", number, house[number]);
  return 0;
}`,
        'Go to house `4`, the last one.',
        'number = 1; // try 4 ~> number = 4;',
        'behind the door: 50',
      ),
    ),
  ],
  592: [
    between(
      'A computer in fifteen lines',
      `Program and data share one memory. The loop reads an instruction, does what it says and moves on. Every real processor follows this pattern.`,
      python(
        `
memory = [
    ("load", 5),
    ("add", 6),
    ("print", None),
    ("stop", None),
    None,
    20, 22,   # the data, at addresses 5 and 6
]
# try ("sub", 6) at address 1

value = 0
address = 0
while True:
    order, place = memory[address]  # fetch
    address += 1
    if order == "load":  value = memory[place]
    if order == "add":   value += memory[place]
    if order == "sub":   value -= memory[place]
    if order == "print": print("result:", value)
    if order == "stop":  break`,
        'Replace `add` with `sub`. You’ve just reprogrammed a computer.',
        '("add", 6) ~> ("sub", 6)',
        'result: -2',
      ),
    ),
  ],
  596: [
    between(
      'A running total in a loop',
      `The running total goes into the adder, and the result comes back to the same place. One register is enough for a list of any length.`,
      c(
        `
#include <stdio.h>

int main() {
  int prices[] = {4, 9, 2, 5};
  int count = 4; // try 2
  int total = 0; // the accumulator

  for (int i = 0; i < count; i++) {
    total = total + prices[i];
    printf("after %d: %d\\n", prices[i], total);
  }
  printf("total %d\\n", total);
  return 0;
}`,
        'Add only the first `2` prices.',
        'count = 4; // try 2 ~> count = 2;',
        'total 13',
      ),
    ),
  ],
  603: [
    between(
      'A new desk for every call',
      `The function calls itself, and each call has its own \`n\`. Look at the addresses: the desks stand in a row, and the last one is cleared first.`,
      c(
        `
#include <stdio.h>

int factorial(int n) {
  printf("n = %d lives at %p\\n", n, &n);
  if (n <= 1) return 1;
  int result = n * factorial(n - 1);
  printf("back at n = %d: %d\\n", n, result);
  return result;
}

int main() {
  printf("result: %d\\n", factorial(3)); // try 5
  return 0;
}`,
        'Calculate the factorial of `5`. How many desks are there at the same time?',
        'factorial(3)); // try 5 ~> factorial(5));',
        'result: 120',
      ),
    ),
  ],
  605: [
    first(
      'Reorder the fields so that the record gets smaller without losing anything.',
      'An int wants an address that’s divisible by 4. If a single byte comes right before it, the compiler leaves three bytes empty. The order of the fields decides how many holes there are.',
      c(
        `
#include <stdio.h>

struct pet {
  char size;   // 1 byte
  int id;      // 4 bytes
  char color;  // 1 byte, try it above the int
};

int main() {
  printf("useful: 6 bytes\\n");
  printf("one pet takes %ld bytes\\n", sizeof(struct pet));
  printf("a million pets: %ld MB\\n",
         sizeof(struct pet) * 1000000 / 1000000);
  return 0;
}`,
        'Move `color` up, so that both small fields are next to each other.',
        '  int id;      // 4 bytes\\n  char color;  // 1 byte, try it above the int ~>   char color;\\n  int id;',
        'one pet takes 8 bytes',
      ),
      'Both small fields now share one group of four bytes. Only two bytes stay empty instead of six.',
      'Put fields of the same size together. It costs nothing, and a million records get a third smaller.',
    ),
  ],
  610: [
    between(
      'Three knobs for the running time',
      `Instructions times cycles, divided by the clock. Each knob is moved by someone different: the programmer, the designer of the chip and the factory.`,
      python(
        `
instructions = 2e9
cycles_each = 1.5     # on average
clock = 3e9           # ticks per second

def seconds(i, c, f):
    return i * c / f

now = seconds(instructions, cycles_each, clock)
better_program = seconds(instructions / 4, cycles_each, clock)
faster_clock = seconds(instructions, cycles_each, clock * 1.2)

chart({"now": now, "better program": better_program,
       "faster clock": faster_clock}, "Seconds")
print("now:", round(now, 2), "seconds")`,
        'The memory is slow, and each instruction takes `4` cycles on average.',
        'cycles_each = 1.5     ~> cycles_each = 4       ',
        'now: 2.67 seconds',
      ),
    ),
  ],
  614: [
    between(
      'Speed up one part only',
      `You make one part of the work much faster. The rest stays as slow as before, and soon it's nearly everything that's left.`,
      python(
        `
cooking = 8.0      # minutes
waiting = 4.0      # minutes
faster = 10        # how many times faster you cook

before = cooking + waiting
after = cooking / faster + waiting

chart({"before": before, "after": after}, "Minutes")
print("ten times faster cooking:")
print("the visit is", round(before / after, 2), "times faster")
print("waiting is now", round(100 * waiting / after), "% of it")`,
        'Shorten the line to `1` minute as well.',
        'waiting = 4.0  ~> waiting = 1.0  ',
        'the visit is 5.0 times faster',
      ),
    ),
  ],
  618: [
    between(
      'How much does the assembly line bring?',
      `Without a pipeline, each instruction takes five cycles. With one, a finished instruction comes out every cycle, once the line is full.`,
      python(
        `
instructions = 4  # try 1000
stages = 5

one_by_one = instructions * stages
pipeline = stages + (instructions - 1)

print("one by one:", one_by_one, "cycles")
print("pipeline:  ", pipeline, "cycles")
print("faster by", round(one_by_one / pipeline, 2), "times")

if instructions <= 10:
    for i in range(instructions):
        print("  " * i + "F D X M W")`,
        'Run `1000` instructions. Does it get close to five times?',
        'instructions = 4  ~> instructions = 1000  ',
        'faster by 4.98 times',
      ),
    ),
  ],
  624: [
    between(
      'Find the stalls in a program',
      `A loaded value arrives one cycle late. If the very next instruction needs it, the pipeline has to wait. The program looks through the list and counts the gaps.`,
      python(
        `
program = [  # kind, target, needs
    ("load", "a", []),
    ("add", "b", ["a"]),   # needs a at once
    ("load", "c", []),
    ("add", "d", ["c"]),
]
swap = False  # try True, moves both loads to the front

if swap:
    program = [program[0], program[2], program[1], program[3]]

stalls = 0
for first, then in zip(program, program[1:]):
    waits = first[0] == "load" and first[1] in then[2]
    stalls += waits
    print(first[0], first[1], "→", then[0], then[1],
          "STALL" if waits else "")
print("lost cycles:", stalls)`,
        'Turn on `swap`. The result is the same, but something useful fills the gaps.',
        'swap = False  # try True, moves both loads to the front ~> swap = True',
        'lost cycles: 0',
      ),
    ),
  ],
}
