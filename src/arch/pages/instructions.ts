import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  chips,
  code,
  compare,
  dial,
  labels,
  lengths,
  lesson,
  links,
  page,
  ruler,
  runs,
  sim,
  stack,
  story,
  strip,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const instructions = [
  lesson(
    [
      page(
        'A car you already know',
        `Get into a rental car, and you can drive it right away. Wheel, gas, brake: they’re always where you expect them. Whether there’s a gas engine or an electric motor under the hood doesn’t matter.

Processors have an agreement like this, too. It’s called the [[instruction set]]. It says which commands there are and what each one does. What’s under the hood is the [[microarchitecture]].`,
        stack('Your program|Instruction set: the agreement|Microarchitecture: this chip|Transistors', 1),
      ),
      page(
        'Two big families',
        `Nearly every computer in the world speaks one of two languages.

A program for one of them can’t run on the other. It’s like handing a French cookbook to someone who reads only Finnish.`,
        tiles(
          'x86=Intel and AMD. Most **PCs and servers**. It goes back to a chip from 1978.|ARM=Almost all **phones**, and Apple’s computers. The designs are licensed by a company in England.|RISC-V=The newcomer. It’s **free**, and anyone may build it.',
        ),
      ),
    ],
    [
      page(
        'How new chips stay compatible',
        `A program from 1995 still runs on a PC you buy today. How’s that possible, with completely different technology inside?

It’s a blessing and a burden: even mistakes from back then have to be kept, because someone might rely on them.`,
        python(
          `old = {"load", "add", "store"}
new = old | {"addFour"}  # try {"addFour"}

# Everything from before has to be in there.
print("old programs", "still run" if old <= new
      else "don't run anymore")`,
          'Drop the old ones: use `new = {"addFour"}`.',
          'new = old | {"addFour"} ~> new = {"addFour"}',
          "don't run",
        ),
      ),
      page(
        'The same command, two chips',
        `*Add two numbers.* A tiny chip in a washing machine does it in one step after the other, using very little power. A server chip does eight of them at the same time.

Both are right. Both fulfill the same contract. One of them costs 50 cents, and the other 5,000 dollars.`,
        versus(
          'Small chip: One at a time; Hardly any power',
          'Large chip: Eight at a time; Needs a fan',
        ),
      ),
    ],
    [],
    [
      '',
      'Which of these four would a program notice if it changed? It can’t see speed or power, only results.',
    ],
    [
      'The contract fixes the results. How the chip gets there is its own business.',
      'Software may rely on what’s in the contract, and on nothing else.',
    ],
    'Otherwise, programs would calculate wrong.|Programs call them by name.|That’s a question of speed.|The program can’t see it.|The contract says nothing about it.',
  ),
  lesson(
    [
      page(
        'Orders by number',
        `In some restaurants, you order *number 24 with number 3*. The kitchen knows: 24 is the noodle soup, 3 is extra spicy.

A processor gets its orders like this, too. An instruction is a single number that’s divided into fields. The first says *what* to do, and it’s called the [[opcode]]. The rest says *with what*, and that’s the [[operand]].`,
        strip('0|1|0|0|0|1|0|1', [0, 1], 'code|code|with|with|with|with|with|with'),
      ),
      page(
        'Taking one apart',
        `Here’s our tiny processor. It knows only four commands: LOAD, ADD, STORE and HALT.

That’s all decoding is. The circuit for it doesn’t *read*. It simply leads the first two wires in one direction and the other six in another.`,
        story(
          'Byte=Memory returns 0100 0101.|Cut=After two bits: 01 and 000101.|What=01 is ADD.|With what=000101 is 5. So: **add what’s in cell 5**.',
        ),
      ),
    ],
    [
      page(
        'Bits are precious',
        `Every bit can be used only once. Give the command more, and there’s less for the address.

Real instructions have 32 bits. Even that’s tight, and designers fight over each of them.`,
        dial(
          'Bits for the command',
          [1, 6, 2],
          (n) =>
            'With {} of 8 bits, there are ' +
            2 ** n +
            ' commands, and they can reach **' +
            2 ** (8 - n) +
            ' memory cells**.',
          (n) => bars('Commands|Cells', [2 ** n, 2 ** (8 - n)], 'What eight bits can name', '', 128),
        ),
      ),
      page(
        'Always the same length?',
        `On ARM, every instruction is 4 bytes long. On x86, it’s anything between 1 and 15.

Fixed lengths are like parking spaces: you know right away where the next one starts. Variable lengths save space, but the chip has to look at each instruction to find out where it ends. With eight at the same time, that’s hard work.`,
        runs('Fixed:A A A A B B B B C C C C|Varying:A B B B C C D D D D D E'),
      ),
    ],
    [],
    [
      'Two bits are reserved for the command. How many different patterns do two bits have?',
      'STORE is 10, so the byte starts with that. Then comes 9 in six bits. Switch on what’s needed.',
    ],
    [
      'The number of bits for the command limits how many commands there can be.',
      'An instruction is just a number. Only the agreement makes it a command.',
    ],
  ),
  lesson(
    [
      page(
        'On the desk or in the basement',
        `You’re writing a paper. The three books you need right now are on your desk. All the others are in the basement.

A processor has a desk like that: its *registers*. There are only a few of them, and they’re right next to the ALU. [[Memory|memory]] is the basement. Fetching something from there can take hundreds of times as long.`,
        lengths('Register:1|Memory:200', 'cycles', 'A register is within reach. Memory is a trip.'),
      ),
      page(
        'Why only 32?',
        `If registers are so fast, why not have a thousand?

Another reason is speed. With a thousand of them, the multiplexer behind them would be huge, and slow.`,
        dial(
          'Registers',
          '8|16|*32|64|1024',
          (n) =>
            'With {} registers, one name takes ' +
            Math.log2(n) +
            ' bits, and three names take **' +
            3 * Math.log2(n) +
            '**.',
        ),
      ),
    ],
    [
      page(
        'Three names in one line',
        `Most instructions have the form *c = a + b*. Two registers are read, and one is written.

Some instruction sets save one name: there, it’s *a = a + b*. It’s shorter, but the old a is gone. If you still need it, you have to copy it first.`,
        labels(
          'row',
          'ADD=The command. What should be done?|R3=The target. The result goes here.|R1=The first source.|R2=The second source.',
        ),
      ),
      page(
        'Who decides what goes where?',
        `A program has a hundred variables, and there are 32 registers. Who picks the lucky ones?

The compiler does. It looks at how long each value is needed. Two values that are never needed at the same time can share a register. If there still aren’t enough, some have to go to memory for a while. That’s called *spilling*.`,
        runs('R1:a a a c c c|R2:b b b b d d|R3:e e - f f f'),
      ),
    ],
    [],
    [
      'An instruction has to name its registers, and each name costs bits. How many bits does it take to tell 32 of them apart?',
      'Four of the 16 bits are taken by the command. Three names have to share what’s left. How many bits does each get?',
    ],
    [
      'Each name costs bits in every single instruction. So the number of registers has a price.',
      'The names have to fit in the instruction. One bit more for each would be three bits more in total.',
    ],
  ),
  lesson(
    [
      page(
        'Give me 20',
        `*Give me 20* can mean: 20 dollars. Or: what’s in locker 20. Or: what’s written on the note in locker 20, which is another number.

In an instruction, the number itself doesn’t tell you. The command does. If the value is written right there, it’s called an [[immediate]].`,
        links(
          'The number itself|The register|The memory cell',
          '6|40|7',
          '0>0|1>1|2>2',
          '6 means|Value',
        ),
      ),
      page(
        'Why three kinds?',
        `Each has a job of its own. You need all three of them in almost every program.

In the last case, the address itself can be in a register. Then it’s called a *pointer*.`,
        tiles(
          'x + 1=The 1 never changes. It’s written **into the instruction**.|x + y=Both are in use right now. They’re in **registers**.|A list with a million names=Far too large for registers. It’s in **memory**.',
        ),
      ),
    ],
    [
      page(
        'How large may it be?',
        `An immediate has to fit into the instruction, next to everything else. On many processors, 12 bits are left for it.

If you need a larger number, the compiler builds it from two instructions, or puts it in memory.`,
        dial(
          'Bits',
          '6|8|*12|20',
          (n) =>
            'With {} bits, it reaches from −' +
            (2 ** (n - 1)).toLocaleString('en-US') +
            ' to **' +
            (2 ** (n - 1) - 1).toLocaleString('en-US') +
            '**.',
        ),
      ),
      page(
        'Small numbers are everywhere',
        `Would 12 bits really be enough? Someone counted, in lots of real programs.

Most constants are tiny: 0, 1, 4, 8, 100. The 0 alone is so common that some processors have a register that’s *always* zero. You can’t change it. It’s just there, like a wall you can lean on.`,
        bars(
          'Up to 8 bits|Up to 16 bits|Larger',
          [55, 30, 15],
          'Constants in programs, in percent, roughly',
        ),
      ),
    ],
    [],
    [
      'The same number in an instruction can mean three different things. Where does the processor have to look, so that a 6 becomes a value?',
      'The six should be added directly. Compare what the ALU gets in each of the three cases.',
    ],
    [
      'The command decides whether a number is meant literally or as a place.',
      'A value inside the instruction is there at once. All the others have to be fetched first.',
    ],
    'The value is already in the instruction.|6 is the name of a register here.|6 is a place in memory here.',
  ),
  lesson(
    [
      page(
        'Row houses',
        `A row of houses starts 100 feet from the corner, and each one is 20 feet wide. Where does the fourth one begin? You don’t have to walk past them. 100 plus three times 20.

A list in memory works like that. You know where it starts and how large each element is. The distance from the start is called the [[offset]].`,
        strip('100|120|140|160|180', [3], '0|1|2|3|4'),
      ),
      page(
        'Any element, same effort',
        `Element 5 or element 5,000: the calculation is the same. A multiplication and an addition.

With a linked list, you’d have to go from one to the next. That’s the reason why arrays are so popular.`,
        dial(
          'Element',
          '0|1|*2|10|1000',
          (n) =>
            'Element {} starts at 400 + ' +
            n +
            ' × 8 = **' +
            (400 + n * 8).toLocaleString('en-US') +
            '**.',
        ),
      ),
    ],
    [
      page(
        'A single instruction',
        `This calculation is needed so often that it's built in. An instruction can read *base plus index* in one go. In this program, the list starts at cell 4, and R2 says which element you want.

The first one has the number 0, which is why so many languages count like that. In this little machine, each number fills one cell. If it's 4 or 8 bytes long, the index has to be multiplied first, and that's only a shift.`,
        sim(
          'cpu',
          {
            code: `MOV R1, 4
MOV R2, 1
LOAD R3, [R1 + R2]`,
            memory: '0 0 0 0 10 20 30 40 50',
          },
          'Run it once. Then change the index so that R3 gets the 50.',
          'r3=50 halted=1',
        ),
      ),
      page(
        'Records, too',
        `It isn’t only for lists. A record with name, age and height is a block in memory, and each field has a fixed distance from the start.

*person.age* turns into: *take the start of person and go 32 bytes further*. The name “age” is gone by then. For the processor, there’s only the 32.`,
        table('Field,Offset,Size/name,0,32 bytes/age,32,4 bytes/height,36,4 bytes'),
      ),
    ],
    [],
    [
      '',
      'The array starts at 64, and you want to get to 84. How many bytes is that? And how many elements of 4 bytes?',
    ],
    [
      'The start plus number times size: that’s how every element is found, however long the list is.',
      'The element number isn’t the address. Its size has to be taken into account.',
    ],
  ),
  lesson(
    [
      page(
        'A finger on the recipe',
        `When you’re cooking, you keep a finger on the line you’re at. When it’s done, the finger moves down one line.

A processor has a finger like that. It’s a register, and it’s called the [[program counter]], or PC. It holds the address of the instruction that’s up next. Without it, the machine would have no idea where it is.`,
        code(
          '100  LOAD  R1, price\n104  LOAD  R2, tax\n108  ADD   R3, R1, R2\n112  STORE R3, total',
          [2],
          'The PC says 108',
        ),
      ),
      page(
        'Program and data in one place',
        `Here’s something remarkable: instructions are in the same [[memory]] as the numbers they work on.

This idea is from 1945. It means that a computer can load a new program without anyone having to change its wiring. And a program can write another one, which is what a compiler does.`,
        python(
          `memory = [0b00000011, 0b11000000, 65]  # two instructions, one "A"
counter = 0  # try 2

code = memory[counter]
names = ["LOAD", "ADD", "STORE", "HALT"]
# It doesn't ask. Whatever is here gets run.
print("runs:", names[code >> 6], code & 63)`,
          'Start at the data: `counter = 2`.',
          'counter = 0 ~> counter = 2',
          'runs: ADD 1',
        ),
      ),
    ],
    [
      page(
        'What if it points to nonsense?',
        `If the finger slips onto a shopping list, a cook would notice. A processor wouldn’t.

Attackers have used exactly that. So today, areas with data are marked *not to be executed*.`,
        walk(
          'A mistake=A wrong address ends up in the PC.|Fetch=There, someone’s text is stored. The processor reads it.|Decode=The letter “H” happens to be a valid command.|Execute=It’s carried out. After that, anything can happen.',
        ),
      ),
      page(
        'Straight ahead most of the time',
        `Most of the time, the PC just moves on. On average, there’s a jump after every five or six instructions, for a loop, an *if* or a function call.

That’s worth knowing. A processor can fetch the next few instructions ahead of time, because they’re very likely the ones that will be needed. We’ll build a whole unit on that.`,
        chips('ADD|LOAD|ADD|STORE|CMP|JUMP', [5]),
      ),
    ],
    [],
    [
      'Each cell in memory has one byte, and an instruction takes up four of them. So where does the next one start?',
      'Each instruction moves the pointer four bytes ahead. How many does it take to get from 100 to 116?',
    ],
    [
      'The pointer moves on by the length of an instruction, not by one.',
      'As long as nothing jumps, it goes straight on, step by step.',
    ],
  ),
  lesson(
    [
      page(
        '“Three doors down”',
        `You can describe the way to the bakery in two ways. *It’s at 212 Main Street.* Or: *three doors down*. The second one works on any street.

A [[branch]] nearly always says it like that: *12 bytes back*. So the program can be anywhere in memory. When it’s moved, all its parts move together, and the distances stay the same.`,
        compare(
          'Loaded at 0=The loop starts at 28, and the jump is at 40. **12 back.**',
          'Loaded at 1,000=The loop starts at 1,028, and the jump is at 1,040. **12 back.**',
          ruler('0:start|28:loop|40:jump'),
          ruler('1000:start|1028:loop|1040:jump'),
        ),
      ),
      page(
        'Jump, but only if',
        `Most jumps are tied to a condition. *If the counter isn’t zero yet, go back.* That’s how a loop is made.

If the condition isn’t met, simply nothing happens, and the [[program counter]] moves on as usual. An *if*, a *while*, a *for*: in the end, they’re all the same instruction.`,
        code(
          '28  loop: ADD  R1, R1, R2\n32        SUB  R3, R3, 1\n36        CMP  R3, 0\n40        BNE  loop    # -12',
          [3],
          'BNE: branch if not equal',
        ),
      ),
    ],
    [
      page(
        'It’s stored with a sign',
        `Backward is negative, so the distance is stored in two’s complement. With 16 bits, you get 32,768 in each direction.

And if it’s further away? Then the compiler puts the full address in a register and jumps to that.`,
        python(
          `bits = 8  # try 16

# Half of the patterns go back, the other half go forward.
low, high = -(2 ** (bits - 1)), 2 ** (bits - 1) - 1
print("from", low, "to", high)`,
          'Allow `16` bits for the distance.',
          'bits = 8 ~> bits = 16',
          '-32768 to 32767',
        ),
      ),
      page(
        'The most important line',
        `Think of a program that adds up a million numbers. It has perhaps ten instructions. Without a jump back, there'd have to be millions of them. Here's a small one that adds 1, 2 and 3.

The ability to go back is what makes a computer more than a calculator. *Do this until* is a very small idea with very large consequences. The program doesn't get a single line longer, no matter how far it counts.`,
        sim(
          'cpu',
          {
            code: `MOV R1, 0
MOV R2, 1
again:
ADD R1, R1, R2
ADD R2, R2, 1
CMP R2, 3
BLE again`,
          },
          'Change a single number so that it adds everything from 1 to 10. That makes 55.',
          'r1=55 halted=1',
        ),
      ),
    ],
    [],
    [
      '',
      'Four instructions back, and each is four bytes long. What’s the distance in bytes, and which sign does it have?',
    ],
    [
      'The distance says how far, the sign says in which direction.',
      'The distance counts bytes here, not instructions. If you forget that, you land in the middle of nowhere.',
    ],
    'The sign is minus, so it goes back.|All the way to the start.|Plus means further down.|Far ahead, past the loop.',
  ),
  lesson(
    [
      page(
        'Read like a machine',
        `You now know enough to read a program the way a processor does. You only need this table, and a cut after the second bit.

In the beginning, people wrote programs like this, bit by bit, with switches on the front of the machine. Whoever made a mistake started over.`,
        table(
          'First two bits,Command,What it does/00,LOAD,memory → accumulator/01,ADD,adds memory to it/10,STORE,accumulator → memory/11,HALT,stop',
        ),
      ),
      page(
        'A small example',
        `Two numbers are in the cells 4 and 5, and the sum should go to cell 6. The [[accumulator]] is the only register this machine has.

Now you see why it’s called that. Everything accumulates in it.`,
        walk(
          'LOAD 4=0000 0100: the accumulator gets what’s in cell 4.|ADD 5=0100 0101: the number from cell 5 is added.|STORE 6=1000 0110: the sum goes to cell 6.|HALT=1100 0000: done.',
        ),
      ),
    ],
    [
      page(
        'From your language to bits',
        `In Python, all of that would be a single line: *c = a + b*. How does it get to the processor?

Each step is a translation that someone wrote a program for. The first ones were written by hand, in bits.`,
        labels(
          'stack',
          'Your line=c = a + b. Easy to read, but no processor understands it.|LOAD, ADD, STORE=Assembly language. One line for each instruction.|00000100 …=Machine code. The same, as numbers.|Voltages=What’s really going on.',
        ),
      ),
      page(
        'Not only our toy',
        `Your processor has more commands and more registers, but it works on the same principle. Here’s what a compiler makes of *c = a + b* for a real ARM chip.

LDR is *load register*, STR is *store register*. The square brackets mean: *what’s at this address*. If you look at it for a moment, you can read it.`,
        code(
          'ldr  w1, [x0]        // load a\nldr  w2, [x0, 4]     // load b\nadd  w1, w1, w2      // a + b\nstr  w1, [x0, 8]     // store c',
          [2],
          'ARM assembly',
        ),
      ),
    ],
    [
      page(
        'Someone has to do it',
        `You can now read orders. But an order doesn’t carry itself out.

Who fetches the byte, cuts it up and flips the right switches? In the next unit, we’ll put the machine together.`,
        tiles(
          'Instruction set=The **contract** between program and chip.|Opcode=**What** should be done.|Operand=**With what** it should be done.|Program counter=**Where** we are.',
        ),
      ),
    ],
    [
      'The first two bits name the command, and the other six the address. Split the byte in the right place.',
      'Take one byte after the other and look at its first two bits: 00, 01, 10, 11. A program has to load something first.',
    ],
    [
      'Two bits say what to do, and six say with what. Once you know that, the byte is easy to read.',
      'Four bytes are a complete program. Each of them is one simple step.',
    ],
  ),
]
