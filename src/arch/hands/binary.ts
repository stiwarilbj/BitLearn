import { hands, lab, type Page } from '../../read/model.ts'
import { python, c } from '../../run/model.ts'

export default {
  545: [
    hands(
      'Four switches, one number',
      'Each switch is worth twice as much as the one to its right. Turn some of them on and add up what they’re worth.',
      python(
        `switches = [1, 0, 0, 1]  # try [1, 1, 0, 1]
worth = [8, 4, 2, 1]

number = 0
for on, value in zip(switches, worth):
    if on:
        number += value  # only the lit ones count
        print("+", value)

grid([["yellow" if on else "gray" for on in switches]], "Switches")
print("number:", number)`,
        'Turn on the second one as well: `[1, 1, 0, 1]`.',
        'switches = [1, 0, 0, 1] ~> switches = [1, 1, 0, 1]',
        'number: 13',
      ),
    ),
    hands(
      'Build your own thirteen',
      'Move the number and watch the lamps. Every number has exactly one pattern.',
      lab('Light up the lamps for 13.'),
    ),
  ],
  546: [
    hands(
      'One more bit, twice as many',
      'Every additional bit can be 0 or 1. So all the patterns you had are there twice.',
      python(
        `bits = 3  # try 5

patterns = [""]
for _ in range(bits):
    # Put a 0 in front of each, and then a 1.
    patterns = ["0" + p for p in patterns] + ["1" + p for p in patterns]

print(" ".join(patterns))
print(len(patterns), "patterns")`,
        'Use `5` bits.',
        'bits = 3 ~> bits = 5',
        '32 patterns',
      ),
    ),
    hands(
      'A number for each letter',
      'Every wire doubles the number of names you can give out. The alphabet needs 26.',
      lab('Use as few wires as possible to name 26 letters.'),
    ),
  ],
  547: [
    hands(
      'Four bits, one character',
      'Long rows of zeros and ones are hard to read. So you take four at a time and write one character for each group.',
      python(
        `byte = "1010 0101"  # try "1010 1111"
letters = "0123456789ABCDEF"

result = "0x"
for group in byte.split():
    number = int(group, 2)  # 0 to 15
    result += letters[number]
    print(group, "->", number, "->", letters[number])

# The groups never influence each other.
print(result, "=", int(byte.replace(" ", ""), 2))`,
        'Change the last group: use `"1010 1111"`.',
        'byte = "1010 0101" ~> byte = "1010 1111"',
        '0xAF',
      ),
    ),
    hands(
      'Build A5',
      'Turn the bits on and off, and watch how the two characters change separately.',
      lab('Set the bits so that you get 0xA5.'),
    ),
  ],
  548: [
    hands(
      'The same bytes, read as text',
      'A byte is only a pattern. The same three bytes are printed twice here, once as numbers and once as letters. Which one you see depends on the reader, not on the byte.',
      c(
        `#include <stdio.h>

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
    ),
    hands(
      'One byte, three readers',
      'The byte stays the same. What you see depends on the question you ask it.',
      lab('Find the reader that shows a capital letter.'),
    ),
  ],
  549: [
    hands(
      'Which end goes first?',
      'A large number takes four bytes in memory. Some machines start with the small end, others with the big one.',
      python(
        `little = True  # try False
number = "12 34 56 78"  # a number in hex

parts = number.split()
if little:
    parts.reverse()  # the small end comes first

for n, part in enumerate(parts):
    print("0x10" + str(n) + ":", part)
# Whoever reads it has to know the order.
print("start of the number is at", "0x103" if little else "0x100")`,
        'Turn the order around: set `little` to `False`.',
        'little = True ~> little = False',
        '0x100: 12',
      ),
    ),
    hands(
      'Where does CA go?',
      'The number itself doesn’t change. Only the order of its bytes in memory does.',
      lab('Put CA at address 20 without changing the number.'),
    ),
  ],
  550: [
    hands(
      'The first one counts as minus',
      'Four bits, but the first one is worth −8 and not 8. Everything else stays as it was, and suddenly you’ve got negative numbers.',
      python(
        `bits = [1, 1, 0, 1]  # try [1, 1, 1, 1]
worth = [-8, 4, 2, 1]  # only the first one is negative

number = 0
for bit, value in zip(bits, worth):
    number += bit * value

print(bits, "->", number)
print("number:", number)
print("without a sign, it would be:", number % 16)`,
        'Turn on all four: `[1, 1, 1, 1]`.',
        'bits = [1, 1, 0, 1] ~> bits = [1, 1, 1, 1]',
        'number: -1',
      ),
    ),
    hands(
      'Look for minus six',
      'Sixteen patterns lie in a circle. Half of them stand for negative numbers.',
      lab('Find the pattern for −6.'),
    ),
  ],
  551: [
    hands(
      'What goes in front?',
      'You want to store a small number in a larger place. For a positive one, you put zeros in front, and for a negative one, ones.',
      python(
        `small = "1011"  # -5 in four bits
fill = small[0]  # repeat the first bit, try "0"

wide = fill * 4 + small

def value(bits):
    # The first bit counts as minus.
    n = int(bits, 2)
    return n - 2 ** len(bits) if bits[0] == "1" else n

print(small, "->", wide)
print(value(wide), "instead of" if value(wide) != value(small)
      else "is the same as", value(small))`,
        'Put zeros in front anyway: set `fill` to `"0"`.',
        'fill = small[0] ~> fill = "0"',
        '11 instead of -5',
      ),
    ),
    hands(
      'Make it wider',
      'Three ways to turn four bits into eight. Only one of them keeps the meaning.',
      lab('Make 1110 wider so that it’s still the same negative number.'),
    ),
  ],
  552: [
    hands(
      'Eight bits for one color',
      'Red gets three bits, green three and blue two. The program packs them next to each other into a single byte.',
      python(
        `red, green, blue = 2, 5, 3  # try 7 for red

# Shift each one to its place, then put them together.
byte = red << 5 | green << 2 | blue
print("byte:", byte)

# And take them apart again.
print("red:  ", byte >> 5)
print("green:", byte >> 2 & 7)
print("blue: ", byte & 3)`,
        'Turn red all the way up: `7`.',
        'red, green, blue = 2, 5, 3 ~> red, green, blue = 7, 5, 3',
        'byte: 247',
      ),
    ),
    hands(
      'Mix it yourself',
      'All three values are in one number. When you turn one bit, only its own color changes.',
      lab('Set red to 5, green to 4 and blue to 1.'),
    ),
  ],
} as Record<number, [Page, Page]>
