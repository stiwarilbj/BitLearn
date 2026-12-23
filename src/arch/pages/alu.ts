import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  branch,
  choose,
  code,
  compare,
  dial,
  formula,
  labels,
  lengths,
  lesson,
  lines,
  links,
  machine,
  page,
  ruler,
  runs,
  sim,
  strip,
  table,
  tiles,
} from '../../read/model.ts'

const bit = (n: number, w = 4) => n.toString(2).padStart(w, '0').split('').join(' ')
const column = (a: number, b: number, hot: number[] = [], w = 4) => {
  let c = 0
  let carries = 0
  for (let i = 0; i < w; i++) {
    c = ((a >> i) & 1) + ((b >> i) & 1) + c > 1 ? 1 : 0
    carries |= c << (i + 1)
  }
  return code(
    `carry  ${bit(carries, w + 1)}\n  A      ${bit(a, w)}\n+ B      ${bit(b, w)}\nsum    ${bit(a + b, w + 1)}`,
    hot,
  )
}
export const alu = [
  lesson(
    [
      page(
        'Back to third grade',
        `Add 47 and 38 on paper. 7 + 8 makes 15, so you write the 5 and *carry the one*. In the next column, there are suddenly three numbers: 4, 3 and the little 1 on top.

That’s all there is to it. An adder in a processor does exactly the same, just with zeros and ones, and with 64 columns side by side.`,
        code(' 1\n 47\n+38\n---\n 85', [0], 'The small 1 on top is the carry'),
      ),
      page(
        'One column, three inputs',
        `In binary, a column has at most three ones. So its total is 0, 1, 2 or 3, and two digits are enough to write that down.

The right digit stays in the column. The left one is the [[carry]] and moves on. A circuit that does this is a [[full adder]].`,
        choose('0|1|2|3', [
          'With {} ones, the total is 00: sum 0, carry 0.',
          'With {} one, the total is 01: **sum 1**, carry 0.',
          'With {} ones, the total is 10: sum 0, **carry 1**.',
          'With {} ones, the total is 11: **sum 1, carry 1**.',
        ]),
      ),
    ],
    [
      page(
        'Two halves make a whole',
        `You already know the half adder. It adds two bits. For three, you use two of them, one after the other. The first adds *a* and *b*, and the second adds *c* to that.

Both halves may report a carry, and one missing gate has to join them. Can both be on at once? No. If *a* and *b* already made one, their sum is 0, and then nothing more can happen in the second half.`,
        sim(
          'gates',
          { circuit: 'full', miss: 'g5' },
          'Find the right gate for the two loose ends, and let it switch the lamp for the carry.',
          'match=100',
        ),
      ),
      page(
        'The whole sum at a glance',
        `Here are 6 and 3 in binary. Start on the right: 0 + 1 is 1, no carry. Then 1 + 1 is 0, and a carry appears above the next column. There, the 1 of A meets it, and another carry is born.

At the end, a 1 stands in front all by itself: 1001, nine. If there were only four columns *and no room* for it, a number like 9 + 9 would be cut off.`,
        column(6, 3, [0]),
      ),
    ],
    [
      page(
        'The part that calculates',
        `Put adders, gates and a few multiplexers in a box, and give it a wire that says *add*, *compare* or *and*. That box is called the [[ALU]], the arithmetic logic unit.

It’s a surprisingly small part of a modern chip. Most of the area is used for something else: getting the right numbers to it in time.`,
        machine('A|B|what to do', 'ALU', 'result'),
      ),
    ],
    [
      '',
      'Three switches go in: A, B and the carry from the right. How many of them have to be on for the sum to be 0 and the carry 1?',
    ],
    [
      'A column only has to count its ones. The sum and the carry are that count, written in binary.',
      'Which of the ones is the carry makes no difference. Only how many there are counts.',
    ],
    'Nothing comes in, so nothing comes out.|A single one simply stays.|Two is written as 10.|Three is written as 11.',
  ),
  lesson(
    [
      page(
        'The mileage counter',
        `An old car shows 0999. You drive one more mile. The last wheel jumps to 0 and nudges its neighbor, which jumps to 0 and nudges the next one. A moment later, it says 1000.

In a simple adder, a [[carry]] moves on in exactly this way. That’s why it’s called a [[ripple-carry adder]], after the ripples that run across a pond.`,
        strip('0|9|9|9', [1, 2, 3]),
      ),
      page(
        'Watch it run',
        `Two numbers with two bits each come in on the left. *a0* and *b0* are the ones, and *a1* and *b1* are the twos. The first column can't be sure of anything but itself. The second has to wait for its carry.

With 3 + 1, the carry runs through everything and comes out at the other end. A real adder has 64 columns. For a moment, its output is simply wrong, and nobody may look at it until the last carry has come to rest.`,
        sim(
          'gates',
          { circuit: 'ripple' },
          'Add 3 and 1, so that the carry makes it all the way to the last lamp.',
          'lit=1 on=3',
        ),
      ),
    ],
    [
      page(
        'How long does it take?',
        `Each full adder needs a moment before it knows its carry, let’s say 20 trillionths of a second. The next one can’t start any earlier.

At 4 GHz, there’s a tick every 250 picoseconds. A simple adder with 64 bits would be five times too slow.`,
        dial(
          'Bits',
          '4|8|*16|32|64',
          (n) => 'With {} bits, the last sum is certain after **' + n * 20 + ' picoseconds**.',
        ),
      ),
      page(
        'Usually, it’s short',
        `With random numbers, a carry rarely gets far. In the middle of a 32-bit number, there’s nearly always a place where two zeros meet, and that stops it.

But the clock can’t bet on *usually*. It has to be set so slow that even the worst case fits. That one case, which almost never happens, sets the pace for all the others. Isn’t there a better way?`,
        bars(
          'Typical|Worst case',
          [5, 32],
          'How far the longest carry travels in a 32-bit sum, roughly',
        ),
      ),
    ],
    [],
    [
      '',
      'The carry should fall out at the very left. So what does every single bit have to be for that?',
    ],
    [
      'The carry runs on as long as it meets ones. The first zero catches it.',
      'If there’s no zero to catch the carry, it leaves the number altogether.',
    ],
    'It’s too far left to notice.|Nothing gets this far.|The carry stopped before it.|Nothing gets here either.|The carry ends here and turns it into 1.|It falls over and passes the carry on.|It falls over, too.|This is where the 1 is added.',
  ),
  lesson(
    [
      page(
        'Don’t wait, look ahead',
        `You’re standing in line, and everyone turns around to ask the person behind them: *is anybody still coming?* It takes forever. It’d be faster if someone could look along the whole line at once.

An adder can do that. For each column, you can tell from its two digits alone what it’s going to do with a carry.`,
        table(
          'A and B,What happens to a carry/0 and 0,it ends here/one of each,it passes through/1 and 1,a new one is made',
        ),
      ),
      page(
        'Three kinds of columns',
        `It’s worth giving them names. The last one always sends out a carry, whether one came in or not.

You don’t need to know the carry for this. All 64 columns can find out at the same time what kind they are.`,
        tiles(
          'Stop=**0 and 0.** Even with a carry, the total is only 1. Nothing moves on.|Pass=**0 and 1.** A carry makes it 2, so it goes on. No carry, no carry.|Make=**1 and 1.** The total is at least 2. There’s always a carry.',
        ),
      ),
    ],
    [
      page(
        'Groups of groups',
        `Four columns together can be seen as one large column. It passes a carry on if *all four* do.

That’s how the [[carry lookahead]] works: groups of 4, then groups of 16, then of 64. As in a company, not everyone has to talk to everyone.`,
        python(
          `columns = "PPGP"  # from the left, G makes and P passes, try "PKGP"

carry = False
for what in reversed(columns):
    # K swallows whatever arrives from the right.
    carry = what == "G" or (what == "P" and carry)
print("comes out:", "yes" if carry else "no", "for", columns)`,
          'Swallow it on the way: use `"PKGP"`.',
          'columns = "PPGP" ~> columns = "PKGP"',
          'comes out: no',
        ),
      ),
      page(
        'The price of speed',
        `Double the width, and the simple adder takes twice as long. With lookahead, only one more level is added each time.

It takes more gates and more wires for that. This trade comes up again and again in this course: you can buy time with space.`,
        lengths('Ripple:64|Lookahead:6', 'steps', '64 columns against 6 levels of groups.'),
      ),
    ],
    [],
    [
      'In this column, there’s exactly one 1. So what happens if a carry comes in from the right, and what happens if it doesn’t?',
      'You’re looking for columns that simply pass the carry on. Try each of them once with a carry and once without.',
    ],
    [
      'A column with exactly one 1 passes the carry on unchanged, whatever it is.',
      'To know whether a carry gets through, you don’t have to wait for it. Looking at the inputs is enough.',
    ],
  ),
  lesson(
    [
      page(
        'Turning the clock back',
        `It’s 5 o’clock, and you want to know what time it was 3 hours ago. You could count back. Or you could count 9 hours *forward*: 5 + 9 is 14, and on a clock face that’s 2.

With a fixed number of hours, going back 3 is the same as going forward 9. A processor with a fixed number of bits does the same.`,
        formula('5:o’clock|+|9:hours forward|=|2:o’clock'),
      ),
      page(
        'How do you get the negative?',
        `You're looking for the number that gives zero when you add it. Take 5, and flip all the bits. If you add the two, every column has exactly one 1 in it. That's all ones, or −1.

So *flipped* is nearly right, and one more makes it exact. Behind it is the two's complement you know from the first unit. Try the same with −5, and you're back at 5.`,
        sim('bits', { kind: 'signed', value: 5 }, 'Turn 5 into −5 with only two buttons.', 'value=-5'),
      ),
    ],
    [
      page(
        'One adder for both',
        `In the circuit, that’s wonderfully easy. In front of B, there’s an XOR for each bit. Do you remember? An XOR can flip.

The *add one* is free as well: it’s fed into the empty carry input on the far right.`,
        compare(
          'Add=The control wire is 0. B goes through unchanged, and the first carry is 0.',
          'Subtract=The control wire is 1. Every bit of B is flipped, and the first carry is 1.',
          machine('A|B|0', 'ADDER', 'A + B'),
          machine('A|B flipped|1', 'ADDER', 'A − B'),
        ),
      ),
      page(
        'Comparing is subtracting',
        `How does a processor find out whether two numbers are equal, or which one is larger?

It subtracts them and throws the result away. Only a few notes are kept: *was it zero? was it negative?* These notes are called *flags*. Every *if* in your programs ends up as a question to one of them.`,
        branch('A − B{zero?~They’re equal;negative?~A is smaller}'),
      ),
    ],
    [],
    [
      'A computer doesn’t need a circuit for subtraction. It adds the negative instead. So first, the 2 has to become a −2.',
      'A is 9, and the result should be 3. What do you have to take away? The machine does the flipping for you.',
    ],
    [
      'Flip and add one, and you have the negative. Subtracting is just adding, then.',
      'The adder didn’t notice that it was subtracting. It got different inputs, that’s all.',
    ],
    'This is what we want to take away.|Every 0 becomes 1, and every 1 becomes 0.|Now it’s the pattern for −2.|What falls out on the left doesn’t matter.',
  ),
  lesson(
    [
      page(
        'Not enough digits',
        `A scoreboard has two digits. It shows 99, and someone scores once more. Now it says 00.

Computers have that, too. With a fixed number of bits, there’s a highest number, and behind it, it goes on at the other end. If a result doesn’t fit, that’s an [[overflow]]. In 2014, a music video on YouTube got so many views that the counter had to be enlarged. Its limit was 2,147,483,647.`,
        machine('99|+ 1', 'SCOREBOARD', '00'),
      ),
      page(
        'Two borders',
        `With four bits, there isn’t *one* border. There are two, depending on whether the first bit counts as a sign.

The adder doesn’t know what you mean. It just adds. So it reports both: *carry* for numbers without a sign, and *overflow* for those with one.`,
        compare(
          'Without a sign=It goes from 0 to 15. The jump is between **15 and 0**.',
          'With a sign=It goes from −8 to 7. The jump is between **7 and −8**.',
          ruler('0:lowest|15:highest'),
          ruler('-8:lowest|0:zero|7:highest'),
        ),
      ),
    ],
    [
      page(
        'How do you notice it?',
        `You can’t see it in the result alone. But the signs give it away.

So the circuit has to look at only three bits: the first one of A, of B and of the result.`,
        python(
          `a = 6
b = 4  # try -3

result = (a + b + 8) % 16 - 8  # what's left in four bits
# Two of the same sign can't end up with the other one.
strange = (a >= 0) == (b >= 0) and (result >= 0) != (a >= 0)
print(a, "+", b, "=", result, "- wrong!" if strange else "- fine")`,
          'Add a negative one: `b = -3`.',
          'b = 4 ~> b = -3',
          'fine',
        ),
      ),
      page(
        'What languages do with it',
        `And what happens then? It depends on the language you’re programming in.

Java and Go just carry on with the wrong number. Python takes as many bits as it needs. Rust stops the program while you’re testing. C says that anything at all may happen. A famous mistake of this kind sat unnoticed in the *search function of Java* for nine years.`,
        table(
          'Language,With an overflow/Java,wraps around/Python,the number grows/Rust,stops when testing/C,anything may happen',
        ),
      ),
    ],
    [],
    [
      '',
      'Read each sum twice, with a sign and without one. Where does it only go wrong without a sign?',
    ],
    [
      'Whether a sum fits depends on how the bits are read, not on the bits themselves.',
      'The same addition can be fine with a sign and wrong without one.',
    ],
    'Seven is just barely possible.|They pull in opposite directions.|Minus eight is just barely possible.|Eight is one too many.|Minus eleven is far below.',
  ),
  lesson(
    [
      page(
        'Move the digits',
        `How do you multiply 42 by 10? You don’t calculate. You put a zero at the end and have 420. Every digit has moved one place to the left.

In binary, the same trick multiplies by *two*. It’s called a [[shift]], and it’s one of the cheapest things a processor can do. It only needs a few wires that lead to the place next door.`,
        links('0|0|1|1 ', '0 |1|1 |0  ', '1>0|2>1|3>2', '3|6'),
      ),
      page(
        'How far would you like to go?',
        `Take 3, or 11 in binary, and shift it to the left. Each time, all the digits move one place further, and a zero fills the gap. What does that do to the number?

It doubles, just as adding a zero makes a number ten times as large for us. That's why compilers never multiply by 8 if they can help it. They shift by three. If you go too far, the first digits fall off the edge.`,
        sim(
          'bits',
          { kind: 'plain', value: 3 },
          'Turn 3 into 96 without touching a single bit yourself.',
          'value=96',
        ),
      ),
    ],
    [
      page(
        'To the right, it halves',
        `If you shift to the right, one bit falls out, and there’s an empty place on the left. What goes in there?

Your programming language usually picks the right one by looking at the type of the number.`,
        tiles(
          'Zero=For numbers **without** a sign. 1100 is 12, and 0110 is 6.|Copy of the sign=For numbers **with** a sign. 1100 is −4, and 1110 is −2.',
        ),
      ),
      page(
        'A small oddity',
        `Half of 7 is 3.5. A shift gives 3, so the rest is simply dropped. And half of −7? The shift gives −4, not −3.

It always rounds *down*, toward the smaller number. A normal division usually rounds *toward zero*. For positive numbers, it’s the same. For negative ones, it isn’t, and it’s surprised quite a few people.`,
        ruler('-4:shift|-3:division|0:zero|3:both'),
      ),
    ],
    [],
    [
      'The number is negative, so its first bit is 1. What’s put in on the left when you shift to the right and copy the sign?',
      'There are three ways to shift. Which one keeps a negative number negative, and fills in the right bit on the left?',
    ],
    [
      'Copying the sign keeps a negative number negative.',
      'With zeros on the left, −5 would suddenly have become a positive number.',
    ],
  ),
  lesson(
    [
      page(
        'Long multiplication',
        `Do you remember how you multiplied 23 by 12 in school? Once 23 times 2, once 23 times 1, moved one place to the left, and then you added them up.

In binary, it’s even easier. A digit is either 0 or 1, so you never have to multiply at all. Either you copy the number, or you leave it out.`,
        code(
          '      1 1 0     6\n  x   1 0 1     5\n  ---------\n      1 1 0     copy\n    0 0 0       leave out\n  1 1 0         copy, shifted\n  ---------\n  1 1 1 1 0    30',
          [3, 5],
        ),
      ),
      page(
        'Which copies does it take?',
        `Here, 6 is multiplied by a number that you choose. Watch which copies are switched on.

So the second number is a kind of control panel: each bit switches one copy on or off.`,
        dial(
          'Multiplier',
          [0, 7, 5],
          (n) =>
            '6 × {} = ' +
            ([4, 2, 1]
              .filter((b) => n & b)
              .map((b) => 6 * b)
              .join(' + ') || 'nothing') +
            ' = **' +
            6 * n +
            '**.',
          (n) =>
            strip(
              [4, 2, 1].map((b) => (n & b ? String(6 * b) : '-')).join('|'),
              [],
              '6 × 4|6 × 2|6 × 1',
            ),
        ),
      ),
    ],
    [
      page(
        '64 numbers at once',
        `With 64 bits, up to 64 copies come together. One after the other, it would take 63 additions.

In a real chip, they’re added in a tree. That’s why multiplying takes only 3 or 4 cycles nowadays, and not 63.`,
        compare(
          'In a row=One adder after the other. The last one waits for all the others.',
          'In a tree=Pairs first, then pairs of pairs. Eight numbers are done after three steps.',
          runs('Adder:1 2 3 4 5 6 7', [], true),
          runs('A:1 5 7|B:2 6 -|C:3 - -|D:4 - -', [], true),
        ),
      ),
      page(
        'And dividing?',
        `Dividing can’t be split up like that. Each digit of the result depends on what’s left after the one before.

So it’s by far the slowest of the four basic operations, often ten times slower than a multiplication. If a program divides by the same number again and again, a compiler looks for a way around it, for example by multiplying with its inverse.`,
        bars('Add|Multiply|Divide', [1, 3, 15], 'Cycles, typical for whole numbers'),
      ),
    ],
    [],
    [
      'For each 1 in the second number, a shifted copy of the first one is added. At which places does 0101 have a one?',
      'The first number is 3. Shifted copies of it are 3, 6, 12 and 24. Which of them add up to 33?',
    ],
    [
      'The ones in the second number decide which copies are added.',
      'Multiplying is nothing but shifting and adding, a few times over.',
    ],
  ),
  lesson(
    [
      page(
        'The volume knob',
        `Turn up the volume on an old radio. At some point, the knob won’t go any further. That’s what you’d expect.

Now imagine that after 10, it went back to 0. For sound, brightness and color, that would be awful. That’s why there are special instructions that stop at the edge. It’s called [[saturation]].`,
        lines('Stops:8 9 10 10 10 10|Wraps:8 9 10 0 1 2', 'Turns', 'Volume'),
      ),
      page(
        'Try it with a pixel',
        `A pixel has a brightness of 12, and 15 is the maximum. Make it brighter.

From 4 on, the two part ways. Wrapping around, it’s nearly black.`,
        dial(
          'Brighter by',
          [0, 8, 2],
          (n) =>
            'With {} more, it wraps around to ' +
            ((12 + n) % 16) +
            '. If it stops at the top, it’s **' +
            Math.min(15, 12 + n) +
            '**.',
          (n) => bars('Wraps|Stops', [(12 + n) % 16, Math.min(15, 12 + n)], 'Brightness', '', 15),
        ),
      ),
    ],
    [
      page(
        'Built from parts you know',
        `You need no new part for it. An adder, a multiplexer, and the carry as a switch.

It’s a nice example of how chips are designed: you take a few known blocks and find a new use for a wire that used to lead nowhere.`,
        labels(
          'row',
          'Adder=Adds both numbers and gives four bits plus a carry.|Carry=Is it 1? Then the true sum was larger than 15.|Multiplexer=Picks 1111 if there was a carry, and the sum otherwise.|Result=Never wraps around.',
        ),
      ),
      page(
        'When it’s the wrong choice',
        `So why don’t we always do it like this? Because wrapping around has its uses.

A clock *should* go from 59 back to 0. Checksums and random numbers count on it, too. And with a bank account, neither would be acceptable: there, you want an error message. The hardware offers the tools. You have to know what your number means.`,
        table(
          'Number,What should happen/Volume,stop at the top/Minutes on a clock,wrap around/Bank balance,report an error',
        ),
      ),
    ],
    [
      page(
        'The calculator is ready',
        `Adding, subtracting, comparing, shifting, multiplying: it’s all there, built from gates.

But so far, there are only whole numbers. What about 0.5, or the distance to the Sun? For that, we need a new idea.`,
        tiles(
          'Subtract=Flip, add one, and **add**.|Multiply=**Shift** and add, once for each 1.|Compare=**Subtract** and look only at the notes.|Overflow=The result needs **more bits** than there are.',
        ),
      ),
    ],
    [
      '',
      'First, there has to be a sum with room for one more bit. Only then can anyone see whether it’s too large.',
    ],
    [
      'Wrapping around turns bright into dark. Stopping at the top looks right.',
      'The carry isn’t waste here. It’s the signal that the limit has been passed.',
    ],
  ),
]
