import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  branch,
  choose,
  compare,
  dial,
  flip,
  gate,
  lesson,
  lines,
  links,
  machine,
  page,
  ruler,
  sim,
  stack,
  story,
  strip,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const gates = [
  lesson(
    [
      page(
        'Loud and quiet',
        `You agree with a friend: if I whistle, come. If it’s quiet, stay. Then the wind blows. Was that a whistle?

In a chip, there’s always wind. A wire doesn’t carry a 0 or a 1. It carries a voltage, and it trembles. So we agree: everything clearly low is 0, everything clearly high is 1. In between, there’s a safety gap.`,
        ruler('0:0 volts|0.3:end of low|0.7:start of high|1:1 volt'),
      ),
      page(
        'Room for mistakes',
        `A sender aims for 0.9 volts. The receiver is satisfied with 0.7. The difference is the [[noise margin]].

So a disturbance of 0.2 volts does no harm. And better still: the next gate sends out a fresh, clean 0.9 again. Mistakes don’t add up.`,
        dial(
          'Disturbance',
          '0|0.1|*0.2|0.3',
          (n) =>
            'The sender delivers 0.9 V, and {} V get lost on the way. ' +
            (0.9 - n).toFixed(1) +
            ' V arrive. ' +
            (n <= 0.2 ? '**Still a clean 1.**' : '**Nobody can rely on that.**'),
        ),
      ),
    ],
    [
      page(
        'Copies of copies',
        `Do you remember copying tapes? Each copy was a bit noisier. A digital file, however, can be copied a million times.

That’s the real reason why everything’s digital today. It isn’t more precise. It *stays* the way it is.`,
        compare(
          'Analog=Each copy adds a bit of noise. After ten copies, you hear mostly noise.',
          'Digital=Each copy is cleaned up again: nearly 1 becomes exactly 1.',
          lines('Noise:0 1 2 3 4 5 6', 'Copies', 'Noise'),
          lines('Noise:0 0 0 0 0 0 0', 'Copies', 'Noise'),
        ),
      ),
      page(
        'Why not a larger gap?',
        `The larger the gap, the safer it is. So why don’t chips use 5 volts, as they did in 1980?

Because every switch from 0 to 1 costs energy, and it grows with the *square* of the voltage. Half the voltage means a quarter of the energy. Your phone would be hot and empty after an hour. So engineers go as low as they dare.`,
        bars('5 volts|2.5 volts|1 volt', [25, 6.25, 1], 'Energy per switch, compared'),
      ),
    ],
    [],
    [
      '',
      'Go through the voltages from below. Where does the area begin in which nobody can object to a 1?',
    ],
    [
      'Between low and high there’s a gap in which nobody promises anything.',
      'The limit applies to the receiver. A good sender stays well above it.',
    ],
    'Well below the limit.|Right on the limit, and that still counts.|Above 0.7, so it’s certain.|In the middle of no man’s land.|Close to high, but not there yet.',
  ),
  lesson(
    [
      page(
        'A switch without a finger',
        `A light switch needs a finger. A [[transistor]] is a switch that’s operated by *another wire*. If there’s voltage on it, it’s on.

This sounds unspectacular, but everything depends on it. A switch can now operate the next one. There are tens of billions of them in your phone, each a few dozen atoms wide.`,
        machine('control', 'SWITCH', 'on or off'),
      ),
      page(
        'Two kinds, one team',
        `There are two types. One closes when the control wire is high, and the other when it’s low. Put one of each on top of the other, and you get [[CMOS]].

The output is the opposite of the input. So with two switches, you’ve built a *NOT*.`,
        compare(
          'Input is 1=The lower switch closes and pulls the output down to 0. The upper one is open.',
          'Input is 0=The upper switch closes and pulls the output up to 1. The lower one is open.',
          gate('NOT', '1', 'In'),
          gate('NOT', '0', 'In'),
        ),
      ),
    ],
    [
      page(
        'Why always two?',
        `You could save one of the switches and put a resistor in its place. Early chips did that. What was the price?

In CMOS, one path is always blocked. Current flows only for a moment, when it’s switched.`,
        python(
          `pair = False  # try True
inputs = [1, 0, 1, 1, 0, 1, 0, 1, 1, 1]

# With one switch and a resistor, current flows at every 1.
flows = 0 if pair else sum(inputs)
print("current flows:", flows * 100 // len(inputs), "% of the time")`,
          'Use both switches: set `pair` to `True`.',
          'pair = False ~> pair = True',
          'current flows: 0 %',
        ),
      ),
      page(
        'Switching takes time',
        `The output isn’t suddenly 1. It’s more like a small bucket that has to be filled: the wire and everything connected to it.

A few trillionths of a second per gate. That’s nothing, until you put fifty of them in a row and want to do it billions of times per second.`,
        walk(
          'At rest=The bucket is empty. The output is 0.|Switch=The upper switch closes. Charge flows in.|Halfway=The voltage is in no man’s land. Nobody should look now.|Full=The bucket is full. The output is a clean 1.',
        ),
      ),
    ],
    [
      page(
        'Billions of tiny buckets',
        `You now know why a processor gets warm. Each time an output changes, a bucket is filled or emptied, and the energy turns into heat.

One of them is nothing. But billions of buckets, billions of times per second, make a chip that needs a fan. And a wire that *doesn’t* change costs almost nothing. That’s why your phone lasts longer when it’s doing less.`,
        versus('Changes: Fills a bucket; Costs energy', 'Stays: Nothing flows; Almost free'),
      ),
    ],
    [
      'One switch leads up to the supply, and the other one leads down to ground. Which one is open, and which one is closed?',
      'The output should be high. So which of the two switches has to be closed? And what must the input be for that?',
    ],
    [
      'The output is always connected to exactly one side, up or down.',
      'A low input connects the output to the upper side and cuts off the lower one. So the output is turned around.',
    ],
  ),
  lesson(
    [
      page(
        'Two keys for the safe',
        `At the bank, the safe has two locks. The manager has one key, the customer has the other. It opens only if *both* are there.

Built with switches, that’s two in a row. The current has to pass through both. The rule is called AND, and a small circuit with such a fixed rule is a [[logic gate]].`,
        gate('AND', '10', 'A|B'),
      ),
      page(
        'Try it',
        `Four combinations are possible. Go through all of them.

There’s a second way to see it: B decides whether A may pass. An AND gate is also a *gate* in the literal sense.`,
        choose(
          '0 and 0|0 and 1|1 and 0|1 and 1',
          [
            'With {}, the lamp stays **off**.',
            'With {}, the lamp stays **off**.',
            'With {}, the lamp stays **off**.',
            'With {}, the lamp is **on**. The only case!',
          ],
          (i) => gate('AND', ['00', '01', '10', '11'][i]),
        ),
      ),
    ],
    [
      page(
        'More than two',
        `What if three people have to agree? Or eight?

You can build a tree: two pairs, then a pair of pairs. That’s faster than a long row.`,
        dial(
          'Inputs',
          '2|4|*8|64',
          (n) =>
            'With {} inputs, a tree needs ' +
            Math.log2(n) +
            ' level' +
            (n > 2 ? 's' : '') +
            ' of AND gates. A row would need **' +
            (n - 1) +
            '**.',
        ),
      ),
      page(
        'The stubborn detail',
        `In a real chip, the simple circuit with two switches in a row doesn’t give you an AND but its opposite. They pull the output *down* when both are on.

To get a real AND, you add a NOT at the end. So in silicon, the odd-looking gate is the cheaper one.`,
        compare(
          'NAND=4 transistors. This is what comes naturally.',
          'AND=6 transistors: a NAND with a NOT behind it.',
          gate('NAND', '11'),
          gate('AND', '11'),
        ),
      ),
    ],
    [],
    ['', 'The path leads through both switches. What has to be true for each of them?'],
    [
      'In a row means: everyone has to agree.',
      'A single open switch breaks the whole path, wherever it is.',
    ],
    'No path anywhere.|A blocks the way.|B blocks the way.|The path is complete from end to end.',
  ),
  lesson(
    [
      page(
        'Two doorbells',
        `Your house has a front door and a back door, each with a button. Whichever is pressed, the bell rings. And if two visitors press at the same time, it rings as well.

That’s OR. The switches are next to each other this time, so the current has two ways to choose from.`,
        gate('OR', '01', 'Front|Back'),
      ),
      page(
        'Coffee or tea?',
        `In everyday life, *or* often means *one of them, please*. In logic, it doesn’t.

Notice the last case. The strict version, *exactly one*, exists as well. We’ll get to it in the next lesson.`,
        choose(
          '0 and 0|0 and 1|1 and 0|1 and 1',
          [
            'With {}: **silence**.',
            'With {}: it **rings**.',
            'With {}: it **rings**.',
            'With {}: it **rings**, and not any louder.',
          ],
          (i) => gate('OR', ['00', '01', '10', '11'][i]),
        ),
      ),
    ],
    [
      page(
        'Two sides of one coin',
        `*The lamp is off if A is off AND B is off.* Doesn’t that describe the OR as well?

It’s known as De Morgan’s law. You’ll need it in programming, whenever an *if* with several *nots* gives you a headache.`,
        compare(
          'Seen from the 1=It’s on if A **or** B is on.',
          'Seen from the 0=It’s off if A **and** B are off. The same table, read from the other side.',
          table('A,B,Out/0,0,off/0,1,on/1,0,on/1,1,on'),
          table('A,B,Out/0,0,OFF/0,1,on/1,0,on/1,1,on'),
        ),
      ),
      page(
        'Where do you find an OR?',
        `Alarms are the classic case. One sensor is enough: window, door or smoke. In a processor, it’s the same.

Many small signals become one large one.`,
        python(
          `number = 0b00010000  # try 0b00000000

any_bit = 0
for place in range(8):
    # One single 1 is enough to turn it on.
    any_bit |= number >> place & 1
print("zero:", "no" if any_bit else "yes")`,
          'Set all the bits to zero: `0b00000000`.',
          '0b00010000 ~> 0b00000000',
          'zero: yes',
        ),
      ),
    ],
    [],
    [
      'There are two ways for the current, and one of them is enough. What happens if both are complete at the same time?',
      'B stays off, so its path is cut. Who has to complete the other path so that the bell rings?',
    ],
    [
      'Side by side means: one is enough. It doesn’t have to be exactly one.',
      'As long as one path is complete, it doesn’t matter what happens on the other.',
    ],
  ),
  lesson(
    [
      page(
        'The switch on the stairs',
        `There’s a light switch at the bottom of the stairs and another one at the top. Flip either of them, and the light changes, whatever the other one is doing.

If both are in the same position, it’s dark. If they differ, it’s bright. That’s [[XOR]]: one or the other, but not both.`,
        gate('XOR', '10', 'Down|Up'),
      ),
      page(
        'Three uses in one',
        `Look at the table from three sides, and you’ll find three tools.

That’s why this gate shows up so often, although it needs more transistors than the others.`,
        tiles(
          'Compare=It gives 1 when two bits are **different**.|Flip=If B is 1, the output is A **turned around**. If B is 0, A goes straight through.|Add=1 and 1 give 0. That’s the last digit of a **sum**.',
        ),
      ),
    ],
    [
      page(
        'A secret message',
        `Take a letter in bits and a key that’s just as long. XOR the two, and you get gibberish. How do you get the letter back?

Many real ciphers end with exactly this step. The hard part is finding a good key.`,
        python(
          `key = 42
number = ord("i")

for k in [key, key]:  # try [key]
    # The second time, it cancels itself out.
    number ^= k
print("reads:", chr(number))`,
          'Add the key only once: use `[key]`.',
          '[key, key] ~> [key]',
          'reads: C',
        ),
      ),
      page(
        'Build one yourself',
        `How do you make this gate from the ones you already know? Say it in words first: *at least one is on, but not both*. The first half is an OR. The second half is an AND, turned around.

And the *but* in the middle is another AND, because both halves have to be true. That's how most circuits come about. Someone puts a rule into words, and each word becomes a gate.`,
        sim(
          'gates',
          { circuit: 'xor', miss: 'g3' },
          'The NOT is missing. Put it in and wire it up, so that the lamp follows the rule in every row.',
          'match=100',
        ),
      ),
    ],
    [],
    ['', 'The first one is low, and the lamp is supposed to glow. So what must the second one be?'],
    [
      'The result marks exactly the places where something’s different.',
      'It’s not about how much is on. It’s about whether the two disagree.',
    ],
    'Both are 1, no difference.|Both are 0, no difference.|One is 1, the other isn’t.|The same again.|No difference here either.|Here they differ, too.|Both are 1 here.|Both are 0 here.',
  ),
  lesson(
    [
      page(
        'One brick for everything',
        `With one kind of LEGO brick, you can build a house, a car and a dragon. You need a few more bricks, but only one mold.

For circuits, there’s a brick like that: [[NAND]], an AND that’s turned upside down. Everything a computer can do can be built from it.`,
        gate('NAND', '11'),
      ),
      page(
        'Build a NOT',
        `A NOT has only one input, and a NAND has two. What do you do with the second one? Connect the same wire to both. Then the gate sees either 0 and 0, which gives 1, or 1 and 1, which gives 0.

Two gates in this circuit do only that: they turn an input around. The third one does the rest. So three identical bricks make an OR.`,
        sim(
          'gates',
          { circuit: 'nand', miss: 'g2' },
          'One brick is missing. Put it back, so that the lamp is on whenever *a* or *b* is on.',
          'match=100',
        ),
      ),
    ],
    [
      page(
        'Is that practical?',
        `If one brick is enough, why are there others in modern chips?

The computer that flew to the Moon was built from a single type of gate, a NOR with three inputs. Fewer types meant fewer things that could break.`,
        python(
          `only_nand = True  # try False

# What a full adder needs, for one column
gates = {"xor": 2, "and": 2, "or": 1}
nands = {"xor": 4, "and": 2, "or": 3}

total = sum(n * (nands[g] if only_nand else 1)
            for g, n in gates.items())
print("gates:", total)`,
          'Use every kind of gate: set `only_nand` to `False`.',
          'only_nand = True ~> only_nand = False',
          'gates: 5',
        ),
      ),
      page(
        'From bricks to buildings',
        `It’s a remarkable thought: there’s nothing in a computer but this. No magic part for *understanding*, no special brick for *numbers*.

There are only switches that turn two bits into one. What makes the difference is the plan by which they’re connected. The rest of this course is about that plan.`,
        stack('A processor|Adders and registers|Logic gates|Transistors', 2),
      ),
    ],
    [],
    [
      '',
      'The output should be 0. In the table, there’s only one row like that. What do both inputs have to be?',
    ],
    [
      'With nothing but this one gate, you can build all the others.',
      'The output is 0 only if both are 1. Everything else leaves it at 1.',
    ],
    'Two equal inputs, turned around.|Turned around twice, so it’s a plain AND.|It’s 0 only if both are 0.',
  ),
  lesson(
    [
      page(
        'The remote control',
        `A TV receives a hundred channels at once. You see only one. With the remote control, you say which.

A [[multiplexer]] is the remote control of a chip. Several numbers arrive, one goes on, and a few *select bits* say which. Processors are full of them.`,
        machine('news|sports|film|music', 'CHANNEL 2', 'film'),
      ),
      page(
        'Turn the dial',
        `Four inputs, so two select bits are enough.

The three others are still there. Nobody has turned them off. They’re just not being listened to.`,
        choose(
          '00|01|10|11',
          [
            'With the select bits {}, input 0 gets through: **news**.',
            'With the select bits {}, input 1 gets through: **sports**.',
            'With the select bits {}, input 2 gets through: **film**.',
            'With the select bits {}, input 3 gets through: **music**.',
          ],
          (i) => links('0: news|1: sports|2: film|3: music', 'Output', i + '>0'),
        ),
      ),
    ],
    [
      page(
        'Built from what you know',
        `Two inputs and one select bit. How would you build it with AND, OR and NOT?

The trick is the gatekeeper you’ve already met: an AND lets something pass, or it doesn’t.`,
        story(
          'Gate for A=A may pass if the select bit is 0.|Gate for B=B may pass if the select bit is 1.|Only one=Never both. The blocked one gives 0.|Together=An OR joins the two. A zero doesn’t disturb it.',
        ),
      ),
      page(
        'The opposite',
        `A multiplexer turns many into one. A [[decoder]] turns a number into *one of many*: number 5 comes in, and wire 5 lights up.

You’ll meet both when we build a processor. The decoder finds the right register, and the multiplexer brings its value out.`,
        flip(
          'Decoder=Two bits in, four wires out. Exactly one is lit.',
          'Multiplexer=Four values in, one out.',
          links('10', 'Wire 0|Wire 1|Wire 2|Wire 3', '0>2'),
          links('0: a|1: b|2: c|3: d', 'c', '2>0'),
        ),
      ),
    ],
    [
      page(
        'Choosing costs time, too',
        `A multiplexer with 32 inputs is a tree of small ones, five levels deep. The larger it gets, the longer a value takes to get through.

You’ll come across this often: *more to choose from* always means *a bit slower*. That’s one reason why a processor has 32 registers and not 32,000.`,
        branch('Output{0~Left half{0~Input 0;1~Input 1};1~Right half{0~Input 2;1~Input 3}}'),
      ),
    ],
    ['', 'The port has the number 6 on it. But the select bits want the position. Count from zero.'],
    [
      'The number of select bits grows slowly: double the tracks, one bit more.',
      'The select bits name the position of an input, not what’s in it.',
    ],
  ),
  lesson(
    [
      page(
        'Can a gate do math?',
        `So far, gates have answered questions with yes or no. Now they’re supposed to add. How’s that possible?

Look at the smallest sums there are: 0 + 0 = 0, 0 + 1 = 1, 1 + 1 = 10. In binary, two is written as 10. You need two digits for the result, and each of them is just a table with four rows.`,
        table('Input,Carry,Sum,Means/0 + 0,0,0,zero/0 + 1,0,1,one/1 + 0,0,1,one/1 + 1,1,0,two'),
      ),
      page(
        'Do you recognize them?',
        `Cover up the *Sum* column and look at only the carry. Then do it the other way around.

No new circuit is needed. The two gates were already there, and nobody had told them that they could add.`,
        python(
          `column = [0, 0, 0, 1]  # try [0, 1, 1, 0]
gates = {"and": lambda a, b: a & b, "or": lambda a, b: a | b,
         "xor": lambda a, b: a ^ b}

for name, gate in gates.items():
    # Every gate has its own column of four results.
    if [gate(a, b) for a in (0, 1) for b in (0, 1)] == column:
        print("it's", name)`,
          'Look at the second column: use `[0, 1, 1, 0]`.',
          '[0, 0, 0, 1] ~> [0, 1, 1, 0]',
          'xor',
        ),
      ),
    ],
    [
      page(
        'A half adder',
        `Put both gates next to each other and give them the same inputs. That's a [[half adder]]. One lamp shows the sum, and the other shows the [[carry]].

From each switch, two wires go out. Electricity doesn't get used up like water, so both gates see the full signal. Try all four combinations with the switches, and you've watched a circuit do its first math.`,
        sim(
          'gates',
          { circuit: 'half', miss: 'g2' },
          'The gate for the carry is missing. Which one is it? Put it in and connect it.',
          'match=100',
        ),
      ),
      page(
        'Why only half?',
        `If you add longer numbers on paper, there’s often something carried over from the right. Then *three* digits have to be added in one column.

A half adder has no input for that. But two of them and an OR do the job. We’ll build it in the unit on the ALU.`,
        compare(
          'The first column=Two digits. A half adder is enough.',
          'Every other column=Two digits and a carry. It takes a full adder.',
          strip('1|1', [], 'A|B'),
          strip('1|1|1', [2], 'A|B|carry'),
        ),
      ),
    ],
    [
      page(
        'From a switch to a sum',
        `Think about where you started: with a voltage that trembles.

All of this works without any memory. As soon as the inputs change, the result is gone. How does a circuit remember something? That’s next.`,
        tiles(
          'A transistor=A switch, operated by a wire.|A gate=A few switches with a fixed rule.|A half adder=Two gates that can calculate 1 + 1.|A multiplexer=Gates that choose.',
        ),
      ),
    ],
    [
      'The sum of 1 and 1 has two digits. Look at only the last one. Which gate gives a 0 for two ones and a 1 for exactly one?',
      'The sum should be 1 and the carry 0. So how many ones may come in?',
    ],
    [
      'The last digit is an XOR, and the carry is an AND.',
      'Two gates look at the same two bits and answer different questions.',
    ],
  ),
]
