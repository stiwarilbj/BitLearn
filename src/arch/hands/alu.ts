import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  569: [
    hands(
      'Add up three bits',
      'Three bits go in: two digits and the carry from the column before. Two bits come out. The program tests all eight cases and compares them with ordinary math.',
      js(
        `function fullAdder(a, b, carryIn) {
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
    ),
    hands(
      'A carry, but no digit',
      'Three inputs, two outputs. Look for the setting in which the digit is 0 and something is still carried over.',
      lab('Turn on A and B but not the carry coming in.'),
    ),
  ],
  570: [
    hands(
      'One domino after another',
      'Each column has to wait for the carry from the column before. If there are ones everywhere, a single extra 1 runs through all of them.',
      python(
        `a = 0b00100111  # try 0b11111111
b = 1

carry, result, waited = 0, 0, 0
row = []
for column in range(8):
    x, y = a >> column & 1, b >> column & 1
    result |= (x ^ y ^ carry) << column
    carry = (x & y) | (carry & (x | y))
    row.insert(0, "orange" if carry else ".")
    if carry:
        waited += 1  # the next column has to wait for this

grid([row], "Orange: something is carried over")
print(a, "+", b, "=", result)
print("waited for:", waited, "carries")`,
        'Start with `0b11111111`.',
        'a = 0b00100111 ~> a = 0b11111111',
        'waited for: 8',
      ),
    ),
    hands(
      'All the way through',
      'Pick the number so that the carry runs through all four columns and falls out at the end.',
      lab('Send a carry out of the last column.'),
    ),
  ],
  571: [
    hands(
      'What will this column do?',
      'Each column can say in advance what it’ll do: make a carry, pass one on, or swallow it. With that, you know all the carries at once.',
      python(
        `a = "1011"  # try "1001"
b = "0101"

for x, y in zip(a, b):
    if x == y == "1":
        what = "makes one"
    elif x != y:
        what = "passes it on"
    else:
        # Whatever arrives here ends here.
        what = "swallows it"
    print(x, y, what)
print("sum:", int(a, 2) + int(b, 2))`,
        'Turn the third column into a swallower: `a = "1001"`.',
        'a = "1011" ~> a = "1001"',
        'swallows',
      ),
    ),
    hands(
      'How much faster is it?',
      'In a chain, the wait grows with every column. With looking ahead, it only grows a little each time the number gets four times as wide.',
      js(
        `const bits = 16 // try 64

const oneByOne = bits * 2 // two gates for each column
// Groups of four, and groups of groups
const ahead = Math.ceil(Math.log(bits) / Math.log(4)) * 4

chart({ chain: oneByOne, ahead }, 'Gates in a row')
console.log('one by one:', oneByOne)
console.log('looking ahead:', ahead)
console.log('faster:', (oneByOne / ahead).toFixed(1), 'times')`,
        'Add `64` bits.',
        'const bits = 16 ~> const bits = 64',
        'one by one: 128',
      ),
    ),
  ],
  572: [
    hands(
      'Flip it, add one, then add',
      'There’s no extra circuit for minus. You flip all the bits of the second number, add 1, and then just add the two.',
      python(
        `a, bits = 6, 4
b = 2  # try 6
limit = 2 ** bits

flipped = b ^ (limit - 1)
negative = (flipped + 1) % limit
print("b:      ", b)
print("flipped:", flipped)
print("plus 1: ", negative)

# What doesn't fit into four bits falls out on the left.
print(a, "+", negative, "=", a + negative)
print("result:", (a + negative) % limit)`,
        'Subtract `6`.',
        'b = 2 ~> b = 6',
        'result: 0',
      ),
    ),
    hands(
      'From nine to three',
      'The adder is set to subtraction, and it starts with 9. You choose the second number.',
      lab('Subtract the right number to turn 9 into 3.'),
    ),
  ],
  573: [
    hands(
      'One circuit, two opinions',
      'The adder doesn’t know if your numbers have a sign. The same sum can be fine for one reading and too large for the other.',
      python(
        `a, b = 7, 1  # try 15, 1

def signed(n):
    return n - 16 if n >= 8 else n

result = (a + b) % 16
plain_ok = result == a + b
# Now the same four bits, read with a sign
sign_ok = signed(result) == signed(a) + signed(b)

print("without a sign:", a, "+", b, "=", result,
      "ok" if plain_ok else "TOO LARGE")
print("with a sign:", signed(a), "+", signed(b), "=", signed(result),
      "ok" if sign_ok else "TOO LARGE")`,
        'Add 15 and 1: `a, b = 15, 1`.',
        'a, b = 7, 1 ~> a, b = 15, 1',
        'with a sign: -1 + 1 = 0 ok',
      ),
    ),
    hands(
      'Only one of them overflows',
      'Look at both warnings. They’re independent of each other, and one can appear without the other.',
      lab('Overflow without a sign, but not with one.'),
    ),
  ],
  574: [
    hands(
      'Move everything one place',
      'Move all the digits to the right, and you’ve divided by two. The question is what goes into the empty place on the left.',
      python(
        `keep_sign = True  # try False
bits = "1100"  # -4 with a sign

fill = bits[0] if keep_sign else "0"
moved = fill + bits[:-1]

def value(b):
    return int(b, 2) - (16 if b[0] == "1" else 0)

print(bits, "->", moved)
# With a zero in front, a negative number suddenly gets positive.
print(value(bits), "->", value(moved))`,
        'Fill it with a zero: set `keep_sign` to `False`.',
        'keep_sign = True ~> keep_sign = False',
        '1100 -> 0110',
      ),
    ),
    hands(
      'Half of minus five',
      'Three ways to move the bits. Look at the sign afterward, and at the size.',
      lab('Halve −5 in such a way that it stays negative.'),
    ),
  ],
  575: [
    hands(
      'Which copies do you need?',
      'Multiplying in binary is easy: for each 1 in the second number, you add a shifted copy of the first one.',
      python(
        `first = 6
second = 0b0101  # 5, try 0b1111

total, copies = 0, 0
for place in range(4):
    if second >> place & 1:
        # Shifted by one place means times two.
        copy = first << place
        total += copy
        copies += 1
        print("+", copy)
print("=", total)
print("copies:", copies)`,
        'Multiply by `0b1111`.',
        'second = 0b0101 ~> second = 0b1111',
        'copies: 4',
      ),
    ),
    hands(
      'Make it 33',
      'The first number is always the same. Each 1 in the second one adds another copy.',
      lab('Choose the second number so that the sum is 33.'),
    ),
  ],
  576: [
    hands(
      'It’s bright enough',
      'If you turn the brightness from 14 up by five, it should stay at the maximum, and not start over in the dark.',
      python(
        `light, highest = 14, 15
more = 5  # try 1

simple = (light + more) % (highest + 1)
# Did it overflow? Then take the largest value instead.
better = highest if light + more > highest else light + more

grid([["yellow"] * simple + ["."] * (highest - simple),
      ["yellow"] * better + ["."] * (highest - better)],
     "Top: starts over, bottom: stops at the end")
print("simple:", simple)
print("better:", better)`,
        'Turn it up by just `1`.',
        'more = 5 ~> more = 1',
        'simple: 15',
      ),
    ),
    hands(
      'Add first, then decide',
      'The limit can only be checked when the sum is there, and with one bit more than the result will have.',
      js(
        `const extraBit = true // try false
const a = 14
const b = 5

// Without room for the carry, 19 turns into 3.
const sum = extraBit ? a + b : (a + b) & 15
const tooLarge = sum > 15
const result = tooLarge ? 15 : sum

console.log('sum:', sum)
console.log('too large:', tooLarge)
console.log('result:', result)`,
        'Cut it off too early: set `extraBit` to `false`.',
        'const extraBit = true ~> const extraBit = false',
        'result: 3',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
