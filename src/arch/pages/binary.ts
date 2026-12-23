import { python, js, c } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  choose,
  compare,
  dial,
  labels,
  lesson,
  links,
  page,
  ruler,
  runs,
  sim,
  story,
  strip,
  table,
  tiles,
  versus,
} from '../../read/model.ts'

const weights = (w: number) => Array.from({ length: w }, (_, i) => 2 ** (w - 1 - i)).join('|')
const switches = (n: number, w = 4) =>
  strip([...n.toString(2).padStart(w, '0')].join('|'), [], weights(w))
export const binary = [
  lesson(
    [
      page(
        'Paying without change',
        `Imagine a country that has only four bills: 8, 4, 2 and 1 dollar, and you own one of each. Can you pay 5 dollars exactly? Yes: 4 and 1. And 12? 8 and 4.

Each bill is either on the table or in your pocket. That’s [[binary]] in a nutshell. One such decision, yes or no, is a [[bit]].`,
        switches(5),
      ),
      page(
        'Our own numbers do that, too',
        `Take 507. The 5 isn’t worth five. It’s worth five hundred, because of where it stands. This is called [[place value]].

Ten fingers gave us ten digits. A computer has switches, and a switch has two positions. The idea behind it is the same.`,
        compare(
          'Our way=Each place is worth ten times as much as the one to its right.',
          'The computer’s way=Each place is worth *twice* as much as the one to its right.',
          strip('5|0|7', [], '100|10|1'),
          strip('1|0|1', [], '4|2|1'),
        ),
      ),
    ],
    [
      page(
        'Try all sixteen',
        `With four switches, you can make any number from 0 to 15. Eight of them already reach 255, and here they are. Each one has its worth written on it, and the number is simply the sum of all that are on.

Watch the last switch. For every odd number it's on, and for every even number it's off. So a computer can tell whether a number is odd by looking at a single wire.`,
        sim('bits', { kind: 'plain', value: 6 }, 'Set the switches so that they show 77.', 'value=77'),
      ),
      page(
        'Why only two?',
        `You could build a computer with ten voltages, one for each digit. People have tried it. What went wrong?

Two states are the most robust choice. Everything else in this course is built on top of it, layer by layer.`,
        python(
          `levels = 10  # try 2
noise = 0.08  # volts that come on top

step = 1.0 / (levels - 1)
wrong = 0
for digit in range(levels):
    # The reader takes the nearest level.
    read = round((digit * step + noise) / step)
    wrong += read != digit
print("read wrong:", wrong, "of", levels)`,
          'Use only `2` levels.',
          'levels = 10 ~> levels = 2',
          'wrong: 0',
        ),
      ),
    ],
    [
      page(
        'One bill, one decision',
        `You’ll meet powers of two on every page from now on: 1, 2, 4, 8, 16, 32, 64. It’s worth knowing them by heart, up to 1,024.

Not because anyone will test you. You’ll simply recognize them, like the faces of old friends: 32 registers, 64 bytes, 4,096 bytes per page.`,
        strip('1|2|4|8|16|32|64|128'),
      ),
    ],
    [
      '',
      'Start with the largest switch that isn’t too big. Then ask the same question about what’s left.',
    ],
    [
      'Every number is a sum of powers of two, and there’s exactly one way to put it together.',
      'The switches that stay off matter as much as the ones that are on.',
    ],
  ),
  lesson(
    [
      page(
        'Lanterns in the tower',
        `Two lanterns hang in a church tower. *None* means all quiet. *One* means they’re coming by land. With two of them, how many messages can you send?

Four, if it matters which one is lit: none, left, right, both. Each lantern doubles the number, since every old message now exists twice: once with the new light and once without.`,
        table('Left,Right,Message/off,off,all quiet/off,on,by land/on,off,by sea/on,on,both'),
      ),
      page(
        'Keep doubling',
        `What does it take to give everyone something of their own?

The numbers explode. This is good news: a few more bits, and you’ll never run out.`,
        dial(
          'Bits',
          '1|4|*8|16|32',
          (n) =>
            'With {} bit' +
            (n > 1 ? 's' : '') +
            ', you can tell **' +
            (2 ** n).toLocaleString('en-US') +
            '** things apart.',
        ),
      ),
    ],
    [
      page(
        'The other way around',
        `More often, you know how many things there are and look for the number of bits. A year has 366 days at most. How many bits does a day need?

Mathematicians call this the *logarithm to the base 2*. You can just call it: how many times do I have to double?`,
        c(
          `#include <stdio.h>

int main() {
  int things = 300; // try 366, then 513
  int bits = 0;

  // Double it until everything has a number.
  for (int room = 1; room < things; room *= 2) bits++;
  printf("%d bits for %d things\\n", bits, things);
  return 0;
}`,
          'Store a full year of days: `366`.',
          'int things = 300; ~> int things = 366;',
          '9 bits for 366',
        ),
      ),
      page(
        'When it runs out',
        `In the 1980s, internet addresses were given 32 bits. That’s four billion, more than enough for everyone, it seemed. Today, there are more devices than addresses.

The successor has 128 bits. That’s four times as many bits, but not four times as many addresses. It’s a number with 39 digits.`,
        bars('32 bits|128 bits', [10, 39], 'Digits in the number of addresses'),
      ),
    ],
    [
      page(
        'Codes nobody needs',
        `There are 26 letters and 32 codes, so six are left over. What do you do with them?

Real systems use the spare ones for a space, a period or a *shift* key. The telegraph code used around 1900 had five bits as well. Two of its patterns meant: *from now on, letters* and *from now on, digits*. That way, everything fit after all.`,
        runs('Signal:abc H I 123 2 3', [0, 3], true),
      ),
    ],
    ['', 'Count how many patterns you get with each number of wires. It has to be at least 26.'],
    [
      'Each additional bit doubles what you can tell apart.',
      'If the number of things isn’t a power of two, a few codes are left over.',
    ],
  ),
  lesson(
    [
      page(
        'Nobody reads that',
        `Compare these two: 1101 1110 1010 1101, and DEAD. It’s the same number. You’ll remember one of them until tomorrow.

Long rows of zeros and ones are fine for a machine and terrible for people. So programmers cut them into groups of four and give each group a name. That’s [[hexadecimal]].`,
        links('1101|1110|1010|1101 ', 'D|E|A|D ', '0>0|1>1|2>2|3>3'),
      ),
      page(
        'Sixteen digits',
        `Four bits have sixteen patterns. Our ten digits aren't enough for that, so after 9 come the letters A to F. Below, the left four bits make the first digit, and the right four make the second.

If you see something like *0x2F*, the 0x only means: what follows is hexadecimal. Notice that each half minds its own business. You can change one digit without ever touching the other.`,
        sim('bits', { kind: 'hex', value: 0x2f }, 'Flip bits until the byte reads *3C*.', 'value=60'),
      ),
    ],
    [
      page(
        'You’ve seen it before',
        `On websites, colors are written like this: #FF8800. That’s three [[bytes|byte]], for red, green and blue.

Two hex digits are exactly one byte, 0 to 255. That’s why this notation fits computers so well.`,
        labels(
          'row',
          'FF=Red at full power: 255.|88=A medium green: 136.|00=No blue at all. Together, that’s orange.',
        ),
      ),
      page(
        'How do you get back?',
        `To find out what 2F is as an ordinary number, take the first digit times 16, plus the second.

You rarely need this. In practice, you mostly want to know which bits are on, and for that, hex is quicker.`,
        story(
          'Read=2F has two digits: 2 and F.|First digit=2 × 16 = 32.|Second digit=F is 15.|Add up=32 + 15 = **47**.',
        ),
      ),
    ],
    [
      page(
        'Why four and not three?',
        `In the past, some machines used groups of three bits, with the digits 0 to 7. That’s called *octal*, and you’ll still find it here and there.

But a byte has eight bits, and eight can’t be divided by three. It can be divided by four, though. So since bytes have eight bits, hex has won.`,
        versus('Groups of 3: 11 · 101 · 010; A rest is left', 'Groups of 4: 1110 · 1010; Fits exactly'),
      ),
    ],
    [
      'Hexadecimal is shorthand for binary. Each digit stands for exactly four bits, so you can translate piece by piece.',
      'Split the byte into two halves of four bits. A is ten, so which switches make ten? And which make five?',
    ],
    [
      'One hex digit and four bits are two spellings of the same thing.',
      'You never have to look at the whole number. Each half can be translated on its own.',
    ],
    'A is ten: 8 and 2.|All four on, fifteen, the last digit.|4 + 2 + 1, below ten.|8 + 1, still an ordinary digit.',
  ),
  lesson(
    [
      page(
        'What does “gift” mean?',
        `In English, a *gift* is something nice. In German, *Gift* is poison. The same four letters, and it all depends on who’s reading.

Bits are like that. A [[byte]] doesn’t say: *I’m a letter*. It’s just a pattern. The reader brings the meaning along, and we call that an [[encoding]].`,
        links('gift|gift ', 'A present|Poison', '0>0|1>1', 'Letters|Read as'),
      ),
      page(
        'A table for letters',
        `Computers can’t store letters, only numbers. So in the 1960s, people agreed on a list. It’s called *ASCII*.

Notice the trick: capital and small letters differ by exactly 32. That’s a single bit.`,
        choose(
          'A|a|7|?',
          [
            'The character {} has the number **65**.',
            'The character {} has the number **97**.',
            'The character {} has the number **55**, not 7!',
            'The character {} has the number **63**.',
          ],
          (i) => strip([...[65, 97, 55, 63][i].toString(2).padStart(8, '0')].join('|')),
        ),
      ),
    ],
    [
      page(
        'When readers disagree',
        `You’ve probably received a message with strange characters in it, such as *CafÃ©*. What happened?

Nothing was lost. If you read it with the right table, everything’s there again.`,
        js(
          `const table = 'latin1' // try 'utf-8'
const bytes = new TextEncoder().encode('café')

console.log(bytes.length, 'bytes for 4 letters')
// The bytes are fine. Only the table is the wrong one.
console.log('reads:', new TextDecoder(table).decode(bytes))`,
          "Read it with the right table: `'utf-8'`.",
          "const table = 'latin1' ~> const table = 'utf-8'",
          'reads: café',
        ),
      ),
      page(
        'Not only letters',
        `A picture, a song, a program: they’re all long rows of bytes. The end of the file name, such as *.jpg*, is only a hint about how they should be read.

If you change the ending, nothing changes in the file. You’ve only put a different label on the jar.`,
        table(
          'Bytes,Read as,You get/72 105,text,Hi/72 105,numbers,72 and 105/72 105,pixels,two shades of gray',
        ),
      ),
    ],
    [],
    [
      'The pattern stays exactly the same. What changes is only the agreement by which it’s read, so each reader sees something else.',
      'You’re looking for the reader that has a table with letters. Try all three and see what comes out.',
    ],
    [
      'The meaning isn’t in the bits. It’s in the agreement about how to read them.',
      'The same byte is a number, a code and a letter, and only one of the readers shows it as a letter.',
    ],
    '64 and 1 are on, that’s 65.|In the table, 65 is the capital A.|0100 is 4, 0001 is 1.|About a quarter of full brightness.',
  ),
  lesson(
    [
      page(
        'What’s the date today?',
        `04/07 is April 7 in Chicago and July 4 in London. Neither is wrong. They just start at different ends.

A number with several [[bytes|byte]] has the same problem. Memory cells hold one byte each. Which part goes first? If the smallest one does, it’s [[little-endian]]. If the largest one does, it’s [[big-endian]].`,
        versus('Chicago: Month; Day', 'London: Day; Month'),
      ),
      page(
        'The same number, stored twice',
        `The number 0x0102 has two bytes: 01 is the big part, worth 256, and 02 is the small one.

The names come from *Gulliver’s Travels*. There, two nations go to war over which end of the egg to crack.`,
        compare(
          'Little-endian=The small part first. It looks backward.',
          'Big-endian=The large part first, as we write it.',
          strip('02|01', [], 'cell 20|cell 21'),
          strip('01|02', [], 'cell 20|cell 21'),
        ),
      ),
    ],
    [
      page(
        'What if you mix them up?',
        `A machine stores 0x0102, which is 258, the small part first. The other one reads the cells the other way around.

There’s no error message. It’s just the wrong number, and that’s what makes it nasty.`,
        js(
          `const reads = false // is the big end first? try true
const memory = new DataView(new ArrayBuffer(2))

memory.setUint16(0, 258, false) // false: the big end first
// The other machine starts at the other end.
console.log('reads', memory.getUint16(0, !reads))`,
          'Agree on one order: set `reads` to `true`.',
          'const reads = false ~> const reads = true',
          'reads 258',
        ),
      ),
      page(
        'Who uses what?',
        `Nearly all laptops and phones today are little-endian. On the internet, however, it was agreed long ago that numbers travel big end first.

Most of the time, a library takes care of it. But if you ever see a number that’s absurdly large, think of the egg.`,
        story(
          'Computer=The port number 80 is in memory as 50 00.|Turn=Before sending, the bytes are swapped: 00 50.|Travel=On the network, the large part comes first.|Turn back=The receiver swaps them again if it needs to.',
        ),
      ),
    ],
    [],
    [
      '',
      'Compare both orders. In which one does the first memory cell, the one with the lower address, hold CA?',
    ],
    [
      'The number stays the same. Only the order of the bytes in memory is different.',
      'As long as everybody uses the same order, nobody notices. It only matters when two of them meet.',
    ],
    'The smallest part goes first.|Next comes the second smallest.|Then the second largest.|The largest part ends up last.',
  ),
  lesson(
    [
      page(
        'A debt in your pocket',
        `In one pocket, you have an IOU for 8 dollars. In the others, there’s money: 4, 2 and 1. If the IOU counts, you start at minus 8 and work your way up.

The IOU and 5 dollars make minus 3. That’s how computers store negative numbers. It’s called [[two’s complement]].`,
        strip('1|1|0|1', [0], '−8|4|2|1'),
      ),
      page(
        'The whole circle',
        `Count upward one by one, and watch the bit on the far left. As long as it's off, everything's as usual. As soon as it's on, it counts −128, and the number suddenly drops.

It's like the mileage counter in an old car: after the highest number, it jumps. Here it jumps to the lowest. With four bits, the edge is between 7 and −8, and with eight, it's a bit further away.`,
        sim(
          'bits',
          { kind: 'signed', value: 125 },
          'Count up until you fall off the edge.',
          'value=-128',
        ),
      ),
    ],
    [
      page(
        'Why not just a minus sign?',
        `The simple way would be to use the first bit as a sign: 0 for plus, 1 for minus. Early computers did that. Then 0000 is zero, and 1000 is *minus* zero.

And there’s a second advantage, which you’ll see when we get to adding: the circuit doesn’t have to know about signs at all.`,
        python(
          `own_sign = True  # the first bit only says "minus", try False

zeros = []
for n in range(16):
    bits = "".join(str(n >> i & 1) for i in (3, 2, 1, 0))
    size = n & 7
    value = size if own_sign else size - (n & 8)
    if value == 0:
        zeros.append(bits)
print("zeros:", zeros)`,
          'Use the other way: set `own_sign` to `False`.',
          'own_sign = True ~> own_sign = False',
          "zeros: ['0000']",
        ),
      ),
      page(
        'One more on the left',
        `Four bits reach from −8 to 7. There’s no +8. Why this imbalance?

There are sixteen patterns, an even number. Zero takes one of them. Of the remaining fifteen, eight are negative and seven positive. So if you turn −8 into its opposite, you get −8 again. This has already crashed a few programs.`,
        ruler('-8:lowest|0:zero|7:highest'),
      ),
    ],
    [
      page(
        'One pattern, two readings',
        `Up to 7, both ways of reading agree. From 1000 on, they drift apart, and the difference is always exactly 16.

That’s no coincidence. With a sign, the first bit counts −8 instead of +8, and that makes a difference of 16. So you can always convert: if the first bit is on, subtract 16.`,
        table('Pattern,Without a sign,With a sign/0111,7,7/1000,8,−8/1100,12,−4/1111,15,−1'),
      ),
    ],
    [
      'To allow negative numbers, the first bit gets a negative weight. All the others stay as they were.',
      'Switch on the −8 first, since only that one makes numbers negative. How much do you have to add to get to −6?',
    ],
    [
      'The first bit pulls down, and the others pull back up.',
      'The same bits would be 10 without a sign. The pattern doesn’t change, only the way it’s counted.',
    ],
  ),
  lesson(
    [
      page(
        'Moving to a bigger house',
        `A number lived in 4 bits and moves into 8. There are four empty rooms on the left. What goes in there?

With 5, or 0101, it’s easy: zeros. *005* is still five. But 1101 is −3. If you put zeros in front of it, you suddenly get 13.`,
        strip('?|?|?|?|1|1|0|1', [0, 1, 2, 3]),
      ),
      page(
        'Repeat the first one',
        `The rule is short: fill up with copies of the first bit. That’s called [[sign extension]].

It works because of the weights. The old −8 becomes +8, but in front of it −16 is added, and that makes −8 again. You can continue like this as long as you like.`,
        compare(
          '4 bits=−8 + 4 + 1 = **−3**',
          '5 bits=−16 + 8 + 4 + 1 = **−3**',
          strip('1|1|0|1', [0], '−8|4|2|1'),
          strip('1|1|1|0|1', [0, 1], '−16|8|4|2|1'),
        ),
      ),
    ],
    [
      page(
        'When are zeros right?',
        `Not every number has a sign. A brightness, a length or an address is never negative.

The processor can’t tell from the bits. That’s why there are two separate instructions, and the programming language picks the right one.`,
        tiles(
          'A temperature=May be negative. Repeat the **first bit**.|The brightness of a pixel=Never negative. Fill up with **zeros**.|A bank balance=Unfortunately, it may be negative. Repeat the **first bit**.',
        ),
      ),
      page(
        'And the way back?',
        `If a big number has to move into a small house, bits are cut off on the left. What can go wrong?

In 1996, a European rocket exploded 40 seconds after its launch. A large number had been squeezed into 16 bits.`,
        python(
          `keep = 4  # try 5
number = 0b00010011  # 19

# What sticks out in front is simply gone.
print("is left:", number % 2 ** keep)`,
          'Keep more: cut it down to `5` bits.',
          'keep = 4 ~> keep = 5',
          'is left: 19',
        ),
      ),
    ],
    [],
    [
      'A number in two’s complement gets more room. What has to be in the new places on the left, so that its value stays the same?',
      'Look at the first bit of 1110. It’s a 1, so the number is negative. What has to be in the new places?',
    ],
    [
      'If you repeat the first bit, the value stays the same.',
      'Zeros would turn a small negative number into a large positive one.',
    ],
  ),
  lesson(
    [
      page(
        'A drawer with dividers',
        `A drawer can hold one large thing. Or you put in dividers, and then there are scissors, tape and pens side by side.

A [[byte]] can have dividers, too. Old computers put the color of a pixel into a single one: 3 bits for red, 3 for green, 2 for blue. All together, that’s 256 colors.`,
        strip('R|R|R|G|G|G|B|B'),
      ),
      page(
        'How do you put things in?',
        `Red is at the front of the drawer, so its number has to be pushed to the left first. Then the pieces are put together.

Pushing is called *shifting*, and putting together is an *or*. The processor has an instruction for each.`,
        story(
          'Red=Red is 6, that’s 110. Push it five places to the left: 110 000 00.|Green=Green is 1, or 001. Push it two places: 000 001 00.|Blue=Blue is 3, or 11. It stays where it is.|Together=110 001 11. A bright purple.',
        ),
      ),
    ],
    [
      page(
        'And how do you get them out?',
        `You want to know only the green part. The others are in the way.

This trick is found wherever space is tight: in network packets, in file permissions, in the instructions of the processor itself.`,
        labels(
          'row',
          'Push right=Two places. Now green is at the end, and blue has fallen out.|Mask=Keep only the last three bits. Red is gone as well.|Done=What’s left is the number for green, from 0 to 7.',
        ),
      ),
      page(
        'Why does blue get less?',
        `It’s not a mistake. Your eyes are much better at telling apart shades of green than shades of blue. If one of them has to save, blue is noticed the least.

Today, each color gets a whole byte. That’s 16.7 million colors, more than you can distinguish.`,
        dial(
          'Bits per color',
          '1|2|3|*8',
          (n) =>
            'With {} bit' +
            (n > 1 ? 's' : '') +
            ' per color, there are ' +
            2 ** n +
            ' levels each, and **' +
            (2 ** (3 * n)).toLocaleString('en-US') +
            ' colors** in total.',
        ),
      ),
    ],
    [
      page(
        'Bits don’t know anything',
        `You now know the most important trick in computing: a pattern can stand for *anything*, as long as everyone agrees.

So far, the bits were just there. But who switches them? For that, we have to go one floor down, to the electricity.`,
        tiles(
          '1000001 as a number=It’s **65**.|1000001 as a letter=It’s a capital **A**.|1001 with a sign, in 4 bits=It’s −8 + 1, so **−7**.|1001 without a sign=It’s 8 + 1, so **9**.',
        ),
      ),
    ],
    [
      'The byte is divided into three pieces. How many patterns do 3 bits have, and how many do 2?',
      'The three pieces have nothing to do with each other. Set one after the other, each to its own number.',
    ],
    [
      'The number of bits decides how fine the steps are. Whoever gets fewer has coarser ones.',
      'Several small numbers can share one byte, as long as everybody knows where each of them lives.',
    ],
  ),
]
