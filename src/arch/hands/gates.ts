import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  553: [
    hands(
      'High, low or not sure',
      'A wire carries a voltage, and that’s never quite exact. So there’s an area for 0, an area for 1 and a gap in between.',
      python(
        `noise = 0.1  # volts, try 0.4
sent = [0.0, 1.0, 1.0, 0.0]
shift = [noise, -noise, 0, noise]

for volts, extra in zip(sent, shift):
    arrives = volts + extra
    if arrives <= 0.3:
        read = "0"
    elif arrives >= 0.7:
        read = "1"
    else:
        # Could be either one, and that's dangerous.
        read = "not sure"
    print("sent", volts, "arrives", round(arrives, 1), "->", read)`,
        'Add more noise: `0.4` volts.',
        'noise = 0.1 ~> noise = 0.4',
        'not sure',
      ),
    ),
    hands(
      'From when on is it a one?',
      'Turn up the voltage. At first it’s a clear 0, then nobody knows, and then it’s a 1.',
      lab('Find the smallest voltage that surely counts as a 1.'),
    ),
  ],
  554: [
    hands(
      'Two switches that never agree',
      'One switch leads to the supply, the other one to ground. The input always opens exactly one of them. That turns a 1 into a 0.',
      python(
        `input_bit = 1  # try 0

to_supply = input_bit == 0  # this one conducts at 0
to_ground = input_bit == 1  # and this one at 1

# Exactly one way is open, so the output is never in the air.
output = 1 if to_supply else 0
print("way to the supply:", "open" if to_supply else "blocked")
print("way to ground:    ", "open" if to_ground else "blocked")
print("output:", output)`,
        'Put in a `0`.',
        'input_bit = 1 ~> input_bit = 0',
        'output: 1',
      ),
    ),
    hands(
      'Connect it to the supply',
      'The input decides which of the two switches lets the current through.',
      lab('Get the output connected to the supply.'),
    ),
  ],
  555: [
    hands(
      'Both have to be closed',
      'Two switches in a row. The current has to get past both, and one open switch is enough to stop it.',
      python(
        `a = 0  # try 1
b = 1

lamp = 0
if a:
    # Only now does the current get to the second one.
    if b:
        lamp = 1

print("a:", a, " b:", b, " lamp:", lamp)
print("lamp:", a & b, "in one step: a & b")`,
        'Close A as well: `a = 1`.',
        'a = 0 ~> a = 1',
        'lamp: 1',
      ),
    ),
    hands(
      'Light the lamp',
      'Four settings for two switches in a row. Try them all, it doesn’t take long.',
      lab('Find the setting that lights the lamp.'),
    ),
  ],
  556: [
    hands(
      'One way is enough',
      'Two switches side by side. The current takes whichever one is closed. If both are, that’s fine, too.',
      python(
        `front = 1  # the button at the front door, try 0
back = 0

bell = 0
for button in (front, back):
    if button:
        bell = 1  # a second one doesn't change anything

print("front:", front, " back:", back)
print("bell:", bell)
print("in one step:", front | back)`,
        'Open both: `front = 0`.',
        'front = 1 ~> front = 0',
        'bell: 0',
      ),
    ),
    hands(
      'Only from the front',
      'The bell should ring, although nobody presses B. One closed switch is enough for that.',
      lab('Ring the bell while B stays off.'),
    ),
  ],
  557: [
    hands(
      'Are they different?',
      'XOR gives a 1 if its two inputs aren’t the same. That makes it a good tool for finding differences.',
      python(
        `first = "10110010"
second = "10010110"  # try "10110010"

marks = ""
for a, b in zip(first, second):
    marks += str(int(a) ^ int(b))

print(first)
print(second)
print(marks, "<- a 1 wherever they differ")
print("different:", marks.count("1"))`,
        'Change the second one until they’re equal: `"10110010"`.',
        'second = "10010110" ~> second = "10110010"',
        'different: 0',
      ),
    ),
    hands(
      'Only one of the two',
      'The lamp glows if the two sensors say different things. It stays dark if they agree.',
      lab('Make it glow while the first sensor is low.'),
    ),
  ],
  558: [
    hands(
      'One gate builds them all',
      'NAND says 0 only if both inputs are 1. From this single brick, you can build all the others. The program tests each gate against the operator that JavaScript already has.',
      js(
        `const nand = (a, b) => (a && b ? 0 : 1)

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
    ),
    hands(
      'When does it say no?',
      'NAND says 1 almost always. There’s just one exception, and it’s the opposite of AND.',
      lab('Find the input that makes the output 0.'),
    ),
  ],
  559: [
    hands(
      'A switch for data',
      'Several wires go in, and only one comes out. A small number says which one gets through.',
      python(
        `wires = ["radio", "music", "phone", "news"]
select = 1  # try 3

bits = 0
while 2 ** bits < len(wires):
    bits += 1  # how many bits the number needs

for n, signal in enumerate(wires):
    print(n, signal, "<-- gets through" if n == select else "")
print("output:", wires[select])
print("bits to choose:", bits)`,
        'Let wire `3` through.',
        'select = 1 ~> select = 3',
        'output: news',
      ),
    ),
    hands(
      'Let the six through',
      'Eight wires, and each carries a different value. Counting starts at zero.',
      lab('Send the value 6 to the output.'),
    ),
  ],
  560: [
    hands(
      'The smallest adder',
      'Two bits go in, and two come out: the digit that stays and the one you carry over. It takes just two gates.',
      python(
        `a = 0  # try 1
b = 1

digit = a ^ b  # 1 if exactly one of them is 1
carry = a & b  # 1 if both are

print(a, "+", b, "= carry", str(carry) + ", digit", digit)
# Read the two together, and you have the number.
print("as a number:", carry * 2 + digit)`,
        'Add `1` and 1.',
        'a = 0 ~> a = 1',
        'carry 1, digit 0',
      ),
    ),
    hands(
      'All four sums',
      'There are only four possible inputs, so you can check them all. That’s how you prove that a small circuit is right.',
      js(
        `let mistakes = 0

for (const a of [0, 1])
  for (const b of [0, 1]) {
    const digit = a ^ b // try a | b
    const carry = a & b
    const sum = carry * 2 + digit

    // Compare the circuit with real addition.
    const ok = sum === a + b
    if (!ok) mistakes++
    console.log(a, '+', b, '=', sum, ok ? 'right' : 'wrong')
  }
console.log('mistakes:', mistakes)`,
        'Take the wrong gate for the digit: `a | b`.',
        'const digit = a ^ b ~> const digit = a | b',
        '1 + 1 = 3 wrong',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
