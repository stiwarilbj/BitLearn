import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, c } from '../../run/model.ts'

export default {
  577: [
    hands(
      'Half, quarter, eighth',
      'To the right of the point, each place is worth half as much as the one before. With a few of them, you can build a lot of fractions.',
      python(
        `target = 0.6875  # try 0.1

left, bits = target, ""
for place in range(1, 9):
    worth = 1 / 2 ** place
    if left >= worth:
        bits += "1"
        left -= worth
    else:
        bits += "0"

print("bits: 0." + bits)
# Some numbers never come out even, like 1/3 with ten digits.
print("exact" if left == 0 else "left over: " + str(round(left, 5)))`,
        'Look for `0.1`.',
        'target = 0.6875 ~> target = 0.1',
        'left over',
      ),
    ),
    hands(
      'Five eighths',
      'The slider counts in sixteenths. Look at which bits light up for it.',
      lab('Build exactly five eighths.'),
    ),
  ],
  578: [
    hands(
      'Move the point',
      'Every number can be written so that there’s a single 1 in front of the point. Then you only need to remember how far you moved it.',
      python(
        `number = 13  # try 0.375

moved = 0
while number >= 2:
    number /= 2
    moved += 1
while number < 1:
    number *= 2
    moved -= 1  # to the other side

# The digits and the size are stored separately.
print(str(number) + " x 2^" + str(moved))`,
        'Take apart `0.375`.',
        'number = 13 ~> number = 0.375',
        '1.5 x 2^-2',
      ),
    ),
    hands(
      'The same digits, another size',
      'The digits stay as they are. The exponent decides how large the number gets.',
      lab('Turn it into 13.'),
    ),
  ],
  579: [
    hands(
      'Shifted by three',
      'The exponent can be negative. But it’s stored without a sign, so you just add three to all of them.',
      python(
        `stored = 5  # try 1
bias = 3

real = stored - bias
print("stored", stored, "means 2^" + str(real), "=", 2.0 ** real)

# This way, larger codes are always larger numbers.
line = {str(s): 2.0 ** (s - bias) for s in range(1, 7)}
chart(line, "What each stored exponent means")`,
        'Look at stored `1`.',
        'stored = 5 ~> stored = 1',
        '2^-2 = 0.25',
      ),
    ),
    hands(
      'Down to three quarters',
      'You’ve got 1.5 and want 0.75. That’s half of it, so one step in the exponent.',
      lab('Choose the stored exponent for 0.75.'),
    ),
  ],
  580: [
    hands(
      'The steps get larger',
      'Between 1 and 2, there are as many numbers as between 2 and 4. So the gaps double each time you pass a power of two.',
      python(
        `bits = 2  # for the digits after the point, try 4

numbers = []
for power in range(4):
    size = 2 ** power
    gap = size / 2 ** bits
    numbers += [size + n * gap for n in range(2 ** bits)]
    print("gap at", str(size) + ":", gap)

# Few numbers, far apart: that's where rounding gets rough.
print("numbers between 1 and 16:", len(numbers))`,
        'Use `4` bits for the digits.',
        'bits = 2 ~> bits = 4',
        'gap at 4: 0.25',
      ),
    ),
    hands(
      'A gap of a quarter',
      'Move the exponent and look at how far apart two neighbors are.',
      lab('Find the exponent at which the gap is exactly a quarter.'),
    ),
  ],
  581: [
    hands(
      'Small ones first',
      'A float keeps about seven digits. If you add 1 to a hundred million, the 1 is too small to matter and disappears. The same numbers in another order give a different result.',
      c(
        `#include <stdio.h>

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
    ),
    hands(
      'Does it round up?',
      'At 4, the gap is a quarter. Whatever is smaller has to be rounded to one side.',
      lab('Choose the sum that’s rounded up to 4.25.'),
    ),
  ],
  582: [
    hands(
      'Softly down to zero',
      'Without tiny numbers, there’d be a hole between the smallest number and zero. The very small ones fill it, but with fewer exact digits.',
      python(
        `tiny = True  # try False
smallest = 0.25  # the smallest normal number
step = 1 / 64

def store(x):
    if x < smallest and not tiny:
        return 0  # nothing in between, so it's gone
    return round(x / step) * step

a, b = 0.4375, 0.25
difference = store(a - b)
print(a, "-", b, "=", difference)
# Two different numbers shouldn't have a difference of zero.
print("a and b are", "equal?!" if difference == 0 else "different")`,
        'Leave them out: set `tiny` to `False`.',
        'tiny = True ~> tiny = False',
        '/= 0$/',
      ),
    ),
    hands(
      'The last of the tiny ones',
      'Go up from zero in equal steps, until the normal numbers begin.',
      lab('Find the largest of the tiny numbers.'),
    ),
  ],
  583: [
    hands(
      'Infinity and “not a number”',
      'A few patterns are reserved for special cases. That way, a calculation can go on, and you can see later that something was odd.',
      js(
        `const cake = 0 // try 6

console.log(cake, '/ 0 =', cake / 0)
console.log(-cake, '/ 0 =', -cake / 0)
console.log('infinity - infinity =', Infinity - Infinity)

// One odd value infects everything that comes after it.
const total = [1, 2, cake / 0].reduce((a, b) => a + b)
console.log('total:', total)`,
        'Divide a real cake: `cake = 6`.',
        'const cake = 0 ~> const cake = 6',
        '6 / 0 = Infinity',
      ),
    ),
    hands(
      'Minus infinity',
      'The exponent is all ones, the digits are all zeros. What’s missing is the sign.',
      lab('Find the pattern for minus infinity.'),
    ),
  ],
  584: [
    hands(
      'Sign, exponent, digits',
      'A single byte for a number with a point: one bit for the sign, three for the size and four for the digits.',
      python(
        `byte = "11000100"  # try "01000100"

sign = -1 if byte[0] == "1" else 1
power = int(byte[1:4], 2) - 3
digits = 1 + int(byte[4:], 2) / 16

print("sign:", sign, " power:", power, " digits:", digits)
# The first bit alone decides between plus and minus.
number = sign * digits * 2.0 ** power
print("number:", number)`,
        'Turn the first bit off: `"01000100"`.',
        'byte = "11000100" ~> byte = "01000100"',
        'number: 2.5',
      ),
    ),
    hands(
      'Build minus three',
      'Set the sign first. Then ask yourself: 3 is 1.5 times what?',
      lab('Set all eight bits so that you get −3.'),
    ),
  ],
} as Record<number, [Page, Page]>
