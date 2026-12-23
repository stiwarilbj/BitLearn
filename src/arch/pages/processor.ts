import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  choose,
  compare,
  dial,
  flip,
  formula,
  labels,
  lanes,
  lesson,
  lines,
  links,
  loop,
  machine,
  page,
  runs,
  sim,
  stack,
  strip,
  table,
  tiles,
  walk,
  waves,
} from '../../read/model.ts'

export const processor = [
  lesson(
    [
      page(
        'The cook without an overview',
        `Imagine a cook who can follow recipes perfectly but remembers nothing. Read a line. Understand it. Do it. Read the next line. The cook doesn’t know what’s being cooked, or why.

That’s a processor. It repeats this circle from the moment you switch it on until you switch it off. All the intelligence is in the recipe.`,
        loop('Fetch|Decode|Execute'),
      ),
      page(
        'Two halves of the machine',
        `Inside, there are two teams. One moves numbers, the other gives orders.

You’ll build both of them in this unit, with parts you know: registers, an [[ALU]], a few multiplexers.`,
        labels(
          'row',
          'Control unit=The one that gives orders. It reads the instruction and sets the switches.|Datapath=The one that does the work. Numbers run through it: from a register to the ALU and back.',
        ),
      ),
    ],
    [
      page(
        'One round, in slow motion',
        `Let’s follow a single instruction, *ADD 5*. It’s in cell 1 of the memory.

Each part does one small thing. Not one of them knows the whole story.`,
        walk(
          'PC=The program counter says 1. This number goes to the memory.|Fetch=Memory returns the byte 0100 0101. It’s kept in a register of its own.|Decode=01 means ADD. The switches are set.|Execute=The value from cell 5 and the accumulator meet in the ALU.|Finish=The sum goes into the accumulator, and the PC becomes 2.',
        ),
      ),
      page(
        'Four billion rounds per second',
        `At 4 gigahertz, a processor could go around four billion times a second. If each round were one step of a walk, you’d circle the Earth 70 times in that one second.

It’s never *thinking*. It’s only very, very fast at doing very simple things. This is worth remembering when a computer seems clever.`,
        formula('4 billion:rounds|÷|1:second|=|0.25:billionths each'),
      ),
    ],
    [
      page(
        'What’s missing',
        `In principle, you could now build a processor. It would be slow, but it’d work.

Everything that follows in this course answers a single question: how can this circle go faster, without anyone noticing that something has changed?`,
        python(
          `memory = 80  # ns for each trip, try 4
compute = 2  # ns for the work itself

# A lot of a chip is there just to make this smaller.
print("waiting:", round(100 * memory / (memory + compute)), "%")`,
          'Use a faster memory: `memory = 4`.',
          'memory = 80 ~> memory = 4',
          'waiting: 67 %',
        ),
      ),
    ],
    [
      '',
      'Compare the first two bits of each byte. Which one writes the result to memory? The PC has to point there.',
    ],
    [
      'Every instruction goes through the same steps, whatever it does.',
      'The program counter is only a number. Whatever is at that address becomes the next instruction.',
    ],
    'First, you need to know where.|Now the instruction is there.|Its bits are taken apart.|Here’s where the work is done.|Only now has something changed for good.',
  ),
  lesson(
    [
      page(
        'The conductor',
        `In an orchestra, the conductor doesn’t play a single note. They only show who’s next: strings now, trumpets not yet.

The [[control unit]] does that in a processor. For each instruction, it turns on certain wires, and leaves others off. They’re called [[control signals|control signal]].`,
        table('Command,Write accumulator,Write memory/LOAD,on,off/ADD,on,off/STORE,off,on/HALT,off,off'),
      ),
      page(
        'Just a few gates',
        `How does it know which switches to set? It’s not looking anything up in a book. It’s ordinary logic, with the first two bits as its input.

Such a table with a handful of rows can always be turned into gates. That’s how a command becomes an action.`,
        choose('00|01|10|11', [
          'With {} for LOAD, *write accumulator* is **on** and *write memory* is **off**.',
          'With {} for ADD, *write accumulator* is **on** and *write memory* is **off**.',
          'With {} for STORE, *write accumulator* is **off** and *write memory* is **on**.',
          'With {} for HALT, **both are off**, and the program counter stands still.',
        ]),
      ),
    ],
    [
      page(
        'The adder never rests',
        `During a LOAD, the adder is still connected. It adds the old accumulator and whatever comes from memory, and a sum comes out that nobody has asked for.

In hardware, it’s often easier to let everything calculate and pick the right result at the end.`,
        python(
          `register, other = 12, 7
take = 0  # the signal for the register, try 1

result = register + other  # it always calculates something
if take:
    register = result
# Without the signal, the result just disappears.
print("adder:", result, " register:", register)`,
          'Let the register take it: `take = 1`.',
          'take = 0 ~> take = 1',
          'register: 19',
        ),
      ),
      page(
        'When one wire is broken',
        `What would happen if *write memory* were always on? Every LOAD would also overwrite a cell. The program would destroy its own data, and probably itself.

This shows how important it is *not* to do something. In processors, a good part of all the care goes into making sure that nothing happens at the wrong time.`,
        compare(
          'As it should be=LOAD 8 reads cell 8 and leaves it alone.',
          'With a stuck wire=LOAD 8 reads cell 8 and writes the old accumulator over it.',
          strip('250|9|0', [], '8|9|10'),
          strip('0|9|0', [0], '8|9|10'),
        ),
      ),
    ],
    [],
    [
      '',
      'Only the memory should change. So which command writes there, and leaves the accumulator alone?',
    ],
    [
      'Each instruction may change only what it’s supposed to change.',
      'Writing to memory and writing to the accumulator are two separate switches.',
    ],
    'The value from memory goes there.|The sum goes there.|It writes to the outside.|It changes nothing at all.',
  ),
  lesson(
    [
      page(
        'One counter, two customers',
        `At a small post office, there’s one counter. First, someone comes to pick up a letter, then someone who wants to mail a package. Both can be served, just not at the same time.

Memory with one door is like that. In each round, it’s needed twice: once for the instruction and once for the data.`,
        lanes(
          'Processor|Memory',
          '0>1 Give me cell 1|1>0 It says ADD 5|0>1 Give me cell 5|1>0 It says 7',
        ),
      ),
      page(
        'Who’s speaking?',
        `The memory just gets an address. It has no idea whether that’s for an instruction or a number.

You know this part. It’s a multiplexer, and the control unit operates its select bit.`,
        flip(
          'In the first half=The address comes from the **program counter**. What comes back is an instruction.',
          'In the second half=The address comes from the **instruction itself**. What comes back is a number.',
          links('PC|Operand', 'Memory', '0>0'),
          links('PC|Operand', 'Memory', '1>0'),
        ),
      ),
    ],
    [
      page(
        'Or build a second door',
        `With two separate memories, one for instructions and one for data, both could be done at the same time.

Modern chips do both. Outside, there’s one large memory. Inside, right next to the core, there are two small ones.`,
        tiles(
          'One memory=Simple and flexible. But instructions and data **get in each other’s way**.|Two memories=Twice the doors, so **no waiting**. But if one is full, the other can’t help out.',
        ),
      ),
      page(
        'A famous bottleneck',
        `This narrow door has a name of its own: the *von Neumann bottleneck*, after the mathematician who described the design in 1945.

Processors have become many thousands of times faster since then. The door to the memory has become faster too, but not nearly as much. So the line in front of it has kept growing. Half of this course is about ways around it.`,
        lines('Processor:1 2 4 8 16 32|Memory:1 1.1 1.3 1.5 1.7 2', 'Years', 'Speed'),
      ),
    ],
    [],
    [
      'Two parts want to give the memory an address, but it has only one input for it. Which part lets exactly one of them through?',
      'The instruction is already there. Now the number itself is needed. So whose address does the memory have to get?',
    ],
    [
      'One input, two wishes: something has to choose.',
      'First, the memory gets the address of the instruction, then the address of the data.',
    ],
  ),
  lesson(
    [
      page(
        'The running total',
        `At the grocery store, the cashier scans one item after another. On the display, there’s only ever *one* number: the total so far.

The [[accumulator]] is this display. Each ADD takes what’s there, adds something, and writes the result back to the same place. The old total is gone.`,
        runs('Display:0 3 8 10|Item:- 3 5 2', [], true),
      ),
      page(
        'Around in a circle',
        `The output of the adder leads back to the register, and the register leads into the adder. Isn’t that an endless loop?

It’s the clock that saves us. Between two ticks, the sum can only get as far as the door of the register.`,
        python(
          `clock = True  # try False
total = 0

# Without a clock, the new total runs right back into the adder.
rounds = 1 if clock else 100
for _ in range(rounds):
    total += 7
print("total:", total, "after one instruction")`,
          'Take away the clock: set `clock` to `False`.',
          'clock = True ~> clock = False',
          'total: 700',
        ),
      ),
    ],
    [
      page(
        'Adding up a list',
        `Four numbers are in memory, and you want their sum. Run the program and follow R1. Each time, it goes out into the adder and comes back a little larger. That's the [[accumulator]].

Nothing else is needed: a place where the result grows, and a bit of patience. Our machine from the last unit had only this one register, so it didn't even have to say which one it meant.`,
        sim(
          'cpu',
          {
            code: `LOAD R1, 0
LOAD R2, 1
ADD R1, R1, R2
LOAD R2, 2
ADD R1, R1, R2`,
            memory: '4 8 15 16',
          },
          'The number in cell 3 was forgotten. Add two lines, so that R1 ends at 43.',
          'r1=43 halted=1',
        ),
      ),
      page(
        'Why modern chips have more',
        `With only one register, there’s constant traffic. If you want to calculate (a + b) × (c + d), you have to put the first sum somewhere while you work on the second. The only place for that is memory.

With 32 registers, both sums stay close at hand. That’s why the single accumulator died out, except in very small and very cheap chips.`,
        table('Registers,Trips to memory/just one,7 trips/a few,5 trips'),
      ),
    ],
    [],
    [
      'The sum has to go somewhere. Our little machine has just one place where it collects results. Which one?',
      'The accumulator holds 12, and the memory cell is added to it. What has to be in the cell to make 26?',
    ],
    [
      'The old value goes in, and the new one takes its place. That’s how it accumulates.',
      'The cell in memory is only read. It keeps its number.',
    ],
  ),
  lesson(
    [
      page(
        'Several offers, one place',
        `On a construction site, there’s one spot for unloading. Three trucks are waiting. Someone at the gate waves one of them in.

For the accumulator, it’s the same. The value from memory is there, the sum from the adder is there, and only one of them may be stored. This last step is called [[writeback]].`,
        links('Memory|Adder|PC', 'Accumulator', '0>0', 'Offers|Taken'),
      ),
      page(
        'The path of a value',
        `Here’s the whole datapath of our machine, from left to right.

Two multiplexers, one adder, two registers. You could draw it on the back of an envelope.`,
        labels(
          'row',
          'Address switch=PC or operand? It chooses who may talk to the memory.|Memory=Returns what’s in that cell.|Adder=Adds this to the accumulator, always, even if nobody needs it.|Result switch=Memory or adder? It chooses what’s kept.|Accumulator=Takes it in at the next tick, if it’s allowed to.',
        ),
      ),
    ],
    [
      page(
        'Recycling',
        `You want a new command: SUBTRACT. What do you have to build?

That’s how instruction sets grow. A new command is often just a new combination of old switches.`,
        python(
          `a, b = 9, 4
minus = 0  # a single extra signal, try 1

# XOR flips all the bits of b, and the signal adds the 1.
other = b ^ (15 * minus)
result = (a + other + minus) % 16
print(a, "-" if minus else "+", b, "=", result)`,
          'Subtract: set `minus` to `1`.',
          'minus = 0 ~> minus = 1',
          '9 - 4 = 5',
        ),
      ),
      page(
        'The longest way',
        `Which command takes the longest? Follow the arrows: LOAD goes through the address switch, the memory and the result switch. ADD goes through all of that, plus the adder.

So ADD has the longest path here, and it sets the clock for everyone, even for HALT. It’s a waste, and you’ll see in a moment what can be done about it.`,
        bars('HALT|STORE|LOAD|ADD', [2, 6, 7, 9], 'Nanoseconds, as an example'),
      ),
    ],
    [],
    [
      'The loaded byte should end up in the accumulator. The adder also has something to offer. Which of the two may go through?',
      'Now the sum should be kept, not the byte from memory. Which source has to be switched on?',
    ],
    [
      'Several results are waiting at the door. The command decides which one gets in.',
      'For another command, only the switch changes. The wires stay the same.',
    ],
  ),
  lesson(
    [
      page(
        'The stamp',
        `In an office, a letter goes out only with a stamp and a signature. With just one of the two, it stays on the desk.

A cell in memory needs both, too: the edge of the clock and *write enable*. That’s because in between, there’s nonsense on the wires. While the adder is still calculating, its output changes several times before it settles.`,
        waves('Clock:00110011|Write:00001110|Data:01101111|Cell:00000011', [6]),
      ),
      page(
        'Why so strict?',
        `A register that has the wrong value for a moment gets a new one at the next tick. In memory, a mistake stays.

So a STORE is a serious matter. It’s the only one of our four commands that leaves a mark outside.`,
        compare(
          'A wrong READ=The value isn’t used. Nobody will ever know.',
          'A wrong WRITE=The old value is **gone**. There’s no way back.',
        ),
      ),
    ],
    [
      page(
        'Reading is free',
        `Reading works without an edge. You give an address, and a moment later, the value is there.

In this respect, memory is like a book: a thousand people can read a page at the same time, but only one may write on it.`,
        python(
          `memory = {4: "a letter"}
write = False  # try True

on_the_wires = "garbage"  # there's always something there
if write:
    memory[4] = on_the_wires
print("memory:", memory[4],
      "" if memory[4] == "a letter" else "- the letter is gone")`,
          'Write by accident: `write = True`.',
          'write = False ~> write = True',
          'is gone',
        ),
      ),
      page(
        'What’s left when the power goes',
        `The edge is over, the value is stored. And if you pull the plug?

Then it’s gone, both in registers and in main memory. Only what’s on a disk or in flash memory survives. That’s why programs *save*. A STORE writes to memory, but it doesn’t write to the disk. People often mix up these two.`,
        stack('Register: gone|Main memory: gone|SSD: still there', 2),
      ),
    ],
    [],
    [
      '',
      'Three things have to be right at the same moment: a rising edge, permission to write, and a 1 on the data wire. Go through the slots.',
    ],
    [
      'An edge alone isn’t enough, and permission alone isn’t either.',
      'After the edge, the cell holds on to its value, even when permission is taken away.',
    ],
    'The edge comes, but writing isn’t allowed.|Writing is allowed, but there’s no edge.|Both come together here.|Nothing happens at all.',
  ),
  lesson(
    [
      page(
        'One bus, or three?',
        `You need to go from A to D. Either you take a direct bus that takes the whole time. Or you change twice, and each bus leaves exactly on the hour. If one leg takes 20 minutes, you wait for 40.

A processor has this choice as well. Do everything in one long [[cycle]], or in several short ones?`,
        runs('One long:F F D E E E|Three short:F F - D - - E E E'),
      ),
      page(
        'Choose the tick',
        `Fetching takes 3 ns, decoding 1 ns, and executing 5 ns. With separate steps, each gets one tick.

At first glance, that’s a loss. But not every instruction needs all the steps. And something else becomes possible.`,
        dial('Tick, ns', '3|4|*5|6', (n) =>
          n < 5
            ? 'With a tick of {} ns, executing **doesn’t fit**.'
            : 'With a tick of {} ns, everything fits. Three ticks take **' +
              3 * n +
              ' ns**, and ' +
              (3 * n - 9) +
              ' of them are idle.',
        ),
      ),
    ],
    [
      page(
        'So why bother?',
        `A single cycle with 9 ns would be faster than three with 5. Still, all fast processors work with short steps.

This idea is so good that it gets a unit of its own: the *pipeline*. Until then, just remember that short steps are the condition for it.`,
        python(
          `overlap = False  # try True
instructions, steps, tick = 100, 3, 4

# While one is being decoded, the next is already being fetched.
ticks = steps + instructions - 1 if overlap else instructions * steps
print("done after", ticks * tick, "ns")`,
          'Overlap them: set `overlap` to `True`.',
          'overlap = False ~> overlap = True',
          '408',
        ),
      ),
      page(
        'How deep can you go?',
        `In the early 2000s, *more steps* seemed to be the answer to everything. One famous processor cut its work into 31 stages, so that each was tiny and the clock could run very fast.

It got hot, and after a wrong guess, there were 30 half-finished instructions to throw away. Today, 10 to 20 stages are common. As so often, the best place is somewhere in the middle.`,
        bars('Simple chip|Typical today|The record holder', [5, 15, 31], 'Stages'),
      ),
    ],
    [],
    [
      '',
      'The three steps get their own ticks, and all ticks are equally long. Which of the steps needs the longest one?',
    ],
    [
      'In one single cycle, everything has to fit, one after the other.',
      'The longest step decides. The others finish early and wait.',
    ],
    'This has to happen in any case.|Without it, nobody knows what to do.|The actual work is part of it.|No instruction ever asked for that.',
  ),
  lesson(
    [
      page(
        'Your first program run',
        `We have a machine and a program. Let’s switch it on. In cells 0 to 3, there are the instructions, and further back, there are two numbers.

And that’s it. Any program you’ve ever used runs like this, only with a few billion steps more.`,
        walk(
          'PC 0=LOAD 8. The accumulator is now 20.|PC 1=ADD 9. The number there is 15, so the accumulator says 35.|PC 2=STORE 10. Cell 10 now holds 35.|PC 3=HALT. The machine stops.',
          (i) =>
            strip(['20|15|0', '20|15|0', '20|15|35', '20|15|35'][i], [[0], [1], [2], []][i], '8|9|10'),
        ),
      ),
      page(
        'Where’s the border?',
        `Program and data live next door to each other. In our machine, nothing separates them, apart from the HALT.

If you left it out, the machine would simply go on and take the number 20 for an instruction. In binary, that’s 0001 0100, so *LOAD 20*. It wouldn’t complain. It never does.`,
        strip('LOAD|ADD|STORE|HALT|20|15|0', [3], '0|1|2|3|8|9|10'),
      ),
    ],
    [
      page(
        'When the sum gets too large',
        `The accumulator has 8 bits. What’s 200 + 100?

Whether that’s right or wrong isn’t up to the machine. A clock *should* wrap around. A bank account shouldn’t.`,
        dial(
          'Added',
          '40|50|*60|100',
          (n) =>
            '200 + {} = ' +
            (200 + n) +
            '. ' +
            (200 + n > 255
              ? 'That’s too much for 8 bits, so **' + (200 + n - 256) + '** is stored.'
              : 'It fits, and **' + (200 + n) + '** is stored.'),
        ),
      ),
      page(
        'What makes it a computer',
        `Our toy has four commands, and it can’t jump yet. If you give it just one more, *go back if the accumulator isn’t zero*, something surprising happens.

From then on, it can calculate anything that any computer in the world can calculate. It’d be slower and need more memory, but in principle, there’s nothing it couldn’t do. Alan Turing showed that in 1936, before a single such machine existed.`,
        machine('a few simple commands|a jump|memory', 'ANY COMPUTER', 'anything computable'),
      ),
    ],
    [
      page(
        'You’ve built a processor',
        `Step by step, from a switch to a machine that follows orders.

So far, it runs straight ahead. But real programs are made of functions that call each other. How does it find its way back?`,
        tiles(
          'Fetch=Get the instruction that the **PC** points to.|Decode=Turn its bits into **switches**.|Execute=Let the **ALU** calculate.|Writeback=Keep the result at the **next tick**.',
        ),
      ),
    ],
    [
      'A tiny program: load a number, add another, store the result, stop. The accumulator has only 8 bits, so watch what happens to a sum above 255.',
      'The program can add only what it has loaded before. So where does it start, and what’s the last thing it does?',
    ],
    [
      'With eight bits, 255 is the end. Everything above it wraps around.',
      'Each value has to be there before anyone can work with it. That fixes the order.',
    ],
  ),
]
