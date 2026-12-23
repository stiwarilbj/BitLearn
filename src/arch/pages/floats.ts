import { python, js } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  balance,
  choose,
  cloud,
  code,
  compare,
  dial,
  formula,
  labels,
  lesson,
  lines,
  links,
  page,
  ruler,
  sim,
  story,
  strip,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

// The first numbers of the tiny format, from zero to a little past the smallest normal one.
const steps16 = (all: boolean) =>
  cloud(
    Array.from({ length: 21 }, (_, i) => i)
      .filter((i) => all || !i || i > 15)
      .map((i) => i * 0.48 + ' 5 ' + (i > 15 ? 0 : 1))
      .join('|'),
    [],
    'From 0 to a little past 0.25',
  )
export const floats = [
  lesson(
    [
      page(
        'Cutting the cake',
        `With a knife and patience, you can halve a cake again and again: a half, a quarter, an eighth. With these pieces, you can put together nearly any amount.

Behind the [[binary point]], it goes on just like in front of it. From left to right, each place is worth half as much. In front, it’s 4, 2, 1, and behind it, ½, ¼, ⅛.`,
        strip('1|0|1|.|1|0|1', [3], '4|2|1||½|¼|⅛'),
      ),
      page(
        'From quarter to quarter',
        `With two places behind the point, there are four possible amounts between 0 and 1.

And in between? There’s nothing. A number like 0.3 can’t be reached with two places. The next one is 0.25.`,
        choose(
          '.00|.01|.10|.11',
          [
            'The pattern {} is worth **0**.',
            'The pattern {} is worth a quarter: **0.25**.',
            'The pattern {} is worth a half: **0.5**.',
            'The pattern {} is a half and a quarter: **0.75**.',
          ],
          (i) => ruler('0:0|0.25: |0.5:½|0.75: |1:1'),
        ),
      ),
    ],
    [
      page(
        'The number that never works',
        `One tenth. For us, that's the simplest thing in the world. In binary, it turns into 0.0001100110011…, and it never ends. So the computer cuts it off somewhere. Add it up ten times, and see what comes out.

The missing crumb is tiny, but the question *is it 1?* gets the answer *no*. It's like one third in our own system: 0.333…, and so on forever. Whether a number is *simple* depends on the base. If it has to be exact, count in whole steps and divide at the end.`,
        sim(
          'code',
          {
            code: `total = 0
for i in range(10):
    total = total + 0.1
print(total == 1)
print(total)`,
          },
          'Change the program so that it adds up to exactly 1. One way: add whole tenths, and divide once at the end.',
          'answer=1 ended=1',
        ),
      ),
      page(
        'Small mistakes grow up',
        `Type 0.1 + 0.2 into nearly any programming language, and you’ll get 0.30000000000000004.

It’s harmless most of the time. But in 1991, a missile defense system counted time in tenths of a second. After 100 hours, the tiny error had added up to a third of a second, and the system missed its target. That’s why banks count in whole cents.`,
        code(
          '>>> 0.1 + 0.2\n0.30000000000000004\n>>> 0.1 + 0.2 == 0.3\nFalse\n>>> 10 + 20 == 30   # cents\nTrue',
          [1, 3],
          'Python',
        ),
      ),
    ],
    [],
    [
      '',
      'Five eighths, and the switches count sixteenths. How many sixteenths is that? Then build the number as before.',
    ],
    [
      'Behind the point, the weights keep halving: one half, one quarter, one eighth.',
      'The bits are the same as always. Only the point has moved, and with it what they’re worth.',
    ],
  ),
  lesson(
    [
      page(
        'Very large and very small',
        `The Sun is 149,600,000 kilometers away. In physics class, you wrote 1.496 × 10⁸. An atom is 0.0000000001 meters wide, or 1 × 10⁻¹⁰.

This splits a number into two parts: its *digits*, and *how far the point has moved*. Computers do the same, but in binary. The point can float to wherever it’s needed, so it’s called [[floating point]].`,
        formula('1.496:the digits|×|10⁸:the scale'),
      ),
      page(
        'Two parts, two names',
        `The digits are called the [[significand]], and the scale is the [[exponent]].

The first digit in binary is always a 1. What else could it be, if it isn’t 0? So you don’t have to store it. That’s one bit for free.`,
        dial(
          'Exponent',
          [-2, 4, 1],
          (n) => '1.01 × 2 to the power of {} is **' + 1.25 * 2 ** n + '**.',
          (n) =>
            ruler(
              [-2, -1, 0, 1, 2, 3, 4]
                .map((k) => 1.25 * 2 ** k + ':' + (k === n ? 'here' : ' '))
                .join('|'),
              '',
              true,
            ),
        ),
      ),
    ],
    [
      page(
        'Three drawers',
        `A number of type *float* has 32 bits. They’re divided into three parts.

Eight bits of exponent reach from about 10⁻³⁸ to 10³⁸. That’s enough for atoms and for galaxies.`,
        labels(
          'row',
          'Sign, 1 bit=0 for plus, 1 for minus.|Exponent, 8 bits=How far the point has moved.|Digits, 23 bits=Everything after the leading 1. That makes about 7 decimal digits.',
        ),
      ),
      page(
        'Range against precision',
        `Couldn’t you give more bits to the exponent? Yes, but they’d be missing from the digits.

For training neural networks, a format called *bfloat16* has become popular. It has only 16 bits, but just as many for the exponent as a big float. It turned out that the *size* matters there, and the exact digits hardly do.`,
        table(
          'Format,Exponent bits,Digit bits,Used for/double,11,52,science/float,8,23,graphics/half,5,10,images/bfloat16,8,7,neural networks',
        ),
      ),
    ],
    [
      page(
        'What about the other formats?',
        `Before 1985, almost every manufacturer had its own way of storing such numbers. The same program gave different results on different computers.

Then the *IEEE 754* standard arrived, and nearly everybody has stuck to it since. That’s why your phone and a supercomputer calculate 0.1 + 0.2 wrong in exactly the same way. It’s more comforting than it sounds.`,
        versus('Before 1985: Each machine rounds its own way', 'Today: The same bits everywhere'),
      ),
    ],
    [
      'The aim is always the same: one digit in front of the point. How far does the point have to move, and in which direction?',
      '1.101 is 1.625. How often do you have to double it to get to 13?',
    ],
    [
      'The digits stay the same. Only the power of two changes.',
      'One more in the exponent doubles the number and leaves its digits alone.',
    ],
    'The point moves two places left.|It moves one place left.|It moves one place right.',
  ),
  lesson(
    [
      page(
        'Floors in an elevator',
        `An elevator goes from the second basement to the tenth floor. A child counts the buttons from the bottom: 0, 1, 2, 3 and so on. Button 2 is the ground floor.

So *button* and *floor* always differ by 2. No minus sign is needed. The [[exponent]] is stored in the same way, and the fixed difference is called the [[bias]].`,
        links(
          'Button 0|Button 1|Button 2|Button 3',
          'Basement 2|Basement 1|Ground floor|Floor 1',
          '0>0|1>1|2>2|3>3',
          'Stored|Meant',
        ),
      ),
      page(
        'Subtract three',
        `In our tiny format, the exponent has three bits and the bias is 3.

0 and 7 are missing here. These two codes are reserved for special cases. We’ll get to them soon.`,
        dial(
          'Stored',
          [1, 6, 4],
          (n) =>
            'Stored is {}. Minus 3, that’s ' + (n - 3) + ', so the scale is **' + 2 ** (n - 3) + '**.',
          (n) => ruler('-2:1|-1:2|0:3|1:4|2:5|3:6'.replace(':' + n, ':stored ' + n)),
        ),
      ),
    ],
    [
      page(
        'Why not two’s complement?',
        `We already have a way to write negative numbers. Why a second one?

It’s a small thing, but it saves a whole circuit: sorting and comparing decimal numbers is as fast as with whole numbers.`,
        python(
          `bias = 3  # try 0
small, large = -1, 2  # two exponents

# As plain bits, a negative one looks like a large number.
a, b = (small + bias) % 8, (large + bias) % 8
print("stored:", a, "and", b)
print("in order" if a < b else "the wrong way around")`,
          'Compare without the shift: set `bias` to `0`.',
          'bias = 3 ~> bias = 0',
          'wrong',
        ),
      ),
      page(
        'Real numbers for real formats',
        `With 8 bits, the bias is 127, and with 11 bits, it’s 1023. It’s always about half of what’s possible, so there’s as much room for small numbers as for large ones.

Take the number 1. Its exponent is 0, so 127 is stored. In hexadecimal, a float with the value 1 is *3F800000*. If you ever see that in memory, you’ll know what it is.`,
        table(
          'Exponent bits,Bias,Smallest,Largest/3,3,−2,3/5,15,−14,15/8,127,−126,127/11,1023,−1022,1023',
        ),
      ),
    ],
    [],
    [
      'The stored number is 5, but 3 of that is only the bias. What’s the real exponent?',
      'To get from 1.5 to 0.75, you need to halve it. Which power of two is that? Then add the bias.',
    ],
    [
      'What’s stored is always three more than what’s meant.',
      'A number below the bias stands for a negative exponent, so it makes things smaller.',
    ],
  ),
  lesson(
    [
      page(
        'A strange ruler',
        `Imagine a ruler with fine lines at the beginning that get further and further apart. Close to zero, you could measure a hair. At the other end, there’d only be a line every ten meters.

It’d be useless in a workshop. For calculating, it’s ideal, though. What matters there is usually not *how many millimeters* you’re off, but *how many percent*.`,
        ruler('1:start|1.5: |2:2 × 1|3: |4:2 × 2|6: |8:2 × 4'),
      ),
      page(
        'The same number of steps',
        `Between 1 and 2, there are just as many floating-point numbers as between 2 and 4, and as many as between 1,024 and 2,048.

So a float is accurate to about seven digits everywhere, no matter how large it is.`,
        story(
          '1 to 2=Let’s say, 4 steps. Each one is 0.25.|2 to 4=4 steps again, but twice the distance. Each one is 0.5.|4 to 8=4 steps, each one is 1.|8 to 16=4 steps, each one is 2. Now 9 can’t be stored any more.',
        ),
      ),
    ],
    [
      page(
        'Where whole numbers get lost',
        `At some point, the gap is larger than 1. For a float, it happens at 16,777,216.

The same happens with *double*, only much later, at about 9 quadrillion. JavaScript has to live with that, since it uses nothing else for its normal numbers.`,
        js(
          `const n = 16777216 // try 16777215

// fround rounds to a float with 32 bits.
const next = Math.fround(Math.fround(n) + 1)
console.log(n, '->', next)
console.log(next === n ? 'the 1 is lost' : 'the 1 fits')`,
          'Start one earlier: `16777215`.',
          'const n = 16777216 ~> const n = 16777215',
          '16777215 -> 16777216',
        ),
      ),
      page(
        'Far from home',
        `In some video games, characters start to shake if they walk very far from the starting point. Now you can explain it.

The position is a float. Close to the start, it’s accurate to a hair’s breadth. After a few thousand kilometers, the grid is so coarse that a foot can only stand *here* or *one step further*. That’s why large games move the whole world back to zero from time to time.`,
        lines('Gap:1 2 4 8 16 32 64', 'Distance, doubling', 'Gap'),
      ),
    ],
    [],
    [
      'Floating-point numbers are dense near zero and get sparser as you go up. What happens to the gap at each power of two?',
      'With four bits after the point, the gap is a sixteenth of the scale. At which scale is a sixteenth just one quarter?',
    ],
    [
      'At each power of two, the gap doubles.',
      'The larger the number, the coarser the grid it sits on.',
    ],
  ),
  lesson(
    [
      page(
        'A dollar for a millionaire',
        `A millionaire’s fortune is given in whole thousands of dollars. You give them one dollar. What does the statement say? The same as before. You could do that every day for a year.

If a large and a small number are added in [[floating point]], exactly this happens. The result has to be on the grid, and the grid is coarse for large numbers.`,
        balance('1,000,000', '1', -2),
      ),
      page(
        'Lining up the points',
        `To add on paper, you write one point below the other. The adder does it, too, and moves the smaller number until it fits.

After that comes the [[rounding]]: the result is moved to the nearest number that can be stored.`,
        walk(
          'Given=1.000 × 2⁴ and 1.000 × 2⁻¹, with three places each.|Line up=The small one becomes 0.00001 × 2⁴.|Add=1.00001 × 2⁴. That’s too many places.|Round=1.000 × 2⁴. The small one is gone.',
        ),
      ),
    ],
    [
      page(
        'The order matters',
        `On paper, it makes no difference in which order you add. In a computer, it does.

So if you have to add a million numbers, you start with the small ones. Or you use a trick from 1965, the Kahan sum, which remembers what fell off.`,
        compare(
          'Large first=1,000 + 0.4 + 0.4 + 0.4 stays at **1,000** each time, if the grid up there has only whole numbers.',
          'Small first=0.4 + 0.4 + 0.4 = 1.2, and then 1,000 + 1.2 becomes **1,001**.',
        ),
      ),
      page(
        'What if it’s exactly in the middle?',
        `In school, you learned to always round up at 5. If you do that a million times, the sum drifts upward.

So computers round to the *even* neighbor: 2.5 becomes 2, and 3.5 becomes 4. Half of the time it goes up, half of the time down, and the errors cancel out. It’s also called *banker’s rounding*.`,
        links('1.5|2.5|3.5|4.5', '2|4', '0>0|1>0|2>1|3>1', 'Exactly in the middle|Rounded'),
      ),
    ],
    [
      page(
        'Never ask for equality',
        `From all this, there’s one practical rule: never check whether two floating-point numbers are *equal*. Check whether they’re *close enough*.

Otherwise a loop that counts from 0 to 1 in steps of 0.1 may never stop, because it goes past 1 by a hair. This has kept many programmers up at night.`,
        code(
          'x = 0\nwhile x != 1:     # never stops!\n    x = x + 0.1\n\nwhile x < 0.95:   # that’s better\n    x = x + 0.1',
          [1, 4],
        ),
      ),
    ],
    [
      '',
      'Around 4, the numbers on the grid are 4, 4.25 and 4.5. Which of the three sums is closer to 4.25 than to 4?',
    ],
    [
      'Less than half a gap, and you end up back where you started.',
      'The exact sum exists only for a moment. What’s stored is the nearest number on the grid.',
    ],
    'It’s far less than half the gap.|Still less than half the gap.|More than half, so it’s rounded up.|Exactly one step to the next number.',
  ),
  lesson(
    [
      page(
        'A hole around zero',
        `Every number starts with a hidden 1. That’s practical, but there’s a catch: with a 1 in front, you can never get to zero.

In our tiny format, the smallest normal number is 0.25. The next one up is only a tiny step away. But below it, there’d be nothing at all until 0. It’s as if the last step of a staircase were a meter high.`,
        ruler('0:zero|0.25:smallest normal|0.5:twice that'),
      ),
      page(
        'Leave out the 1',
        `The solution: if the stored exponent is 0, the hidden 1 becomes a hidden 0. These numbers are called [[subnormal]]. Below is our tiny format again: one bit for the sign, three for the exponent, four for the digits.

The gap is now filled with small, equal steps down to 0. They pay for it with digits. The closer to zero, the fewer of them are left. But it's better to have a coarse number than none.`,
        sim(
          'bits',
          { kind: 'float', value: 0x10 },
          "Find the smallest number that's still larger than zero.",
          'value>0 value<0.02',
        ),
      ),
    ],
    [
      page(
        'What it’s good for',
        `Two numbers, a and b, are different but very close together. You calculate a − b and then divide by it.

With subnormal numbers, there’s a promise you can rely on: if a and b differ, a − b is never zero.`,
        js(
          `const tiny = true // try false
const a = 3e-308
const b = 2.3e-308

let gap = a - b
if (!tiny && gap < 2.2e-308) gap = 0 // too small, so it's zero
// You checked that a and b differ, and still ...
if (a !== b) console.log('1 / gap =', 1 / gap)`,
          'Turn off the tiny numbers: set `tiny` to `false`.',
          'const tiny = true ~> const tiny = false',
          '1 / gap = Infinity',
        ),
      ),
      page(
        'They can be slow',
        `There’s a catch, though. On many processors, a calculation with subnormal numbers takes a detour and can be *100 times slower*.

Audio programs know the problem: when a sound fades out, the numbers get smaller and smaller, and suddenly the computer groans, although there’s nothing left to hear. So they often round such numbers down to zero.`,
        bars('Normal|Subnormal', [1, 100], 'Time for a multiplication, in the worst case'),
      ),
    ],
    [],
    [
      'The exponent can’t get any smaller. So what else could be changed to get closer to zero?',
      'You’re looking for the last code before the normal numbers begin. What does the fraction look like there?',
    ],
    [
      'Without the hidden 1 in front, the numbers can keep shrinking until they reach zero.',
      'The largest tiny number and the smallest normal one are exactly one step apart. There’s no hole.',
    ],
  ),
  lesson(
    [
      page(
        'No crash, please',
        `A spreadsheet has a million cells. In one of them, somebody divides by zero. Should the whole program stop?

With whole numbers, that’s exactly what happens. With [[floating point]], there’s another way: the result is a special pattern that means *infinity*, and the calculation goes on. All the other 999,999 cells are fine.`,
        table(
          'Exponent,Digits,Means/all zeros,all zeros,zero/all ones,all zeros,infinity/all ones,anything else,not a number',
        ),
      ),
      page(
        'It’s contagious',
        `What’s 0 ÷ 0? There’s no sensible answer. It’s called [[NaN]].

That’s useful: you see at the end that something went wrong along the way. You only have to look for where it started.`,
        story(
          'Start=A formula with four steps. The first is 0 ÷ 0, so it’s *not a number*.|Plus 5=Add 5, and it’s still *not a number*.|Times 0=Even times 0, it doesn’t turn into 0.|Result=Not a number. One bad ingredient, and the whole cake is ruined.',
        ),
      ),
    ],
    [
      page(
        'The strangest value of all',
        `There’s one thing NaN does that nothing else does.

It looks odd, but there’s a reason: two calculations that both failed don’t have the same *result*. They only have the same problem.`,
        js(
          `const x = Number('five') // try '5'

// "Not a number" isn't even equal to itself.
console.log('x:', x, 'equal:', x === x)`,
          "Compare normal numbers: use `Number('5')`.",
          "const x = Number('five') ~> const x = Number('5')",
          'equal: true',
        ),
      ),
      page(
        'Two zeros',
        `And there’s one more surprise. Since the sign has a bit of its own, there’s +0 and −0.

The two count as equal. Still, there’s a difference: 1 ÷ +0 is plus infinity, and 1 ÷ −0 is minus infinity. The sign remembers *from which side* something came close to zero. You’ll rarely need it, but now you won’t be puzzled if you see a −0 on your screen.`,
        ruler('-10:1 ÷ −0.1|0:zero|10:1 ÷ 0.1'),
      ),
    ],
    [],
    [
      'A few patterns are set aside for special results, such as infinity and “not a number”. Imagine dividing by something smaller and smaller. Where does it lead?',
      'Infinity has all ones in the exponent and all zeros after it. Which pattern also has a minus sign?',
    ],
    [
      'These results aren’t errors. The calculation goes on with them.',
      'The first bit is the sign, even for infinity.',
    ],
    'It grows beyond every limit.|No answer makes sense here.|It’s the same, on the other side.|Shared by endlessly many, nothing’s left.',
  ),
  lesson(
    [
      page(
        'Taking a number apart',
        `Let's pack 5 into our tiny format with 8 bits: one for the sign, three for the exponent, four for the digits. In binary, 5 is 101. Move the point until only one digit is in front of it, and you get 1.01 × 2².

The rest is always the same recipe. The scale is 2, and with the bias of 3, a 5 gets stored: 101. The first 1 stays hidden, so the digits are 0100. The only thing you have to think about is where the point goes.`,
        sim('bits', { kind: 'float', value: 0x30 }, 'Set the bits so that they mean 5.', 'value=5'),
      ),
      page(
        'And the result',
        `That makes 0 101 0100. The 1 in front of the point isn’t there. Everybody knows it belongs there, so it doesn’t have to be written down.

For −5, you’d flip only the first bit. That’s different from whole numbers, where the whole pattern changes. The price for it: there are two zeros.`,
        strip('0|1|0|1|0|1|0|0', [0], 'sign|exp|exp|exp|digit|digit|digit|digit'),
      ),
    ],
    [
      page(
        'Read it backward',
        `And the other way around? Someone gives you 0 011 1000.

If you can do this with 8 bits, you can do it with 32 and 64. It’s only more to write.`,
        python(
          `byte = "0011 1000".replace(" ", "")  # try "0100 1000"

power = int(byte[1:4], 2) - 3
# The 1 in front of the point isn't stored, everyone knows it.
digits = 1 + int(byte[4:], 2) / 16
print(digits, "x 2^" + str(power), "=", digits * 2.0 ** power)`,
          'Raise the exponent: `"0100 1000"`.',
          '"0011 1000" ~> "0100 1000"',
          '3.0',
        ),
      ),
      page(
        'Try the switches',
        `Leave the sign and the digits alone and change only the exponent. The number is always 1.25 times something.

Each step doubles it. If you changed the digits instead, it’d move only a little. These are the two knobs: one for coarse, one for fine.`,
        dial(
          'Stored exponent',
          [1, 6, 3],
          (n) =>
            'With {} as the exponent, the number is 1.25 × 2 to the power of ' +
            (n - 3) +
            ' = **' +
            1.25 * 2 ** (n - 3) +
            '**.',
          (n) =>
            strip(['0', ...n.toString(2).padStart(3, '0'), '0', '1', '0', '0'].join('|'), [1, 2, 3]),
        ),
      ),
    ],
    [
      page(
        'Good to know',
        `Floating point is a masterpiece of compromise. It’s nearly right nearly everywhere, and it’s fast.

Now the processor can calculate. But who tells it *what* to calculate? In the next unit, it learns to read.`,
        tiles(
          '0.1=Can’t be stored exactly. It’s always **slightly off**.|Large + tiny=The tiny one may **disappear**.|Are they equal?=Better ask whether they’re **close enough**.|Not a number=Something went wrong **earlier**.',
        ),
      ),
    ],
    [
      'The sign has a bit of its own. What does the rest of the number have to do with it?',
      '−3 is −1.5 × 2. So: the sign, then the exponent 1 plus the bias, then what’s after the point in 1.1.',
    ],
    [
      'One single bit turns plus into minus. Everything else stays as it is.',
      'You can take any number apart into three pieces and put each piece in its place.',
    ],
  ),
]
