import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  balance,
  branch,
  cloud,
  code,
  compare,
  dial,
  flip,
  lesson,
  lines,
  loop,
  page,
  shelf,
  sim,
  stack,
  story,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const design = [
  lesson(
    [
      page(
        'First ask, then buy',
        `Someone comes to you: *my computer’s too slow, which one should I buy?* The right answer is a question: *what do you do with it?*

For video editing, you need something different than for a database. So before you build a faster computer, look at the work. What does it do, how often, and with how much data?`,
        branch('What’s it waiting for?{calculating~More units;data~More bandwidth}'),
      ),
      page(
        'What kind of work is it?',
        `Four typical programs. What do they spend most of their time on?

Two programs can do the same number of calculations and still need completely different computers.`,
        tiles(
          'Copying a file=**Zero** operations per byte. It’s all just moving.|Adding two lists=One operation for **24 bytes**.|Multiplying matrices=**Dozens** for each byte, with good tiles.|Searching for a password=**Thousands** for each byte.',
        ),
      ),
    ],
    [
      page(
        'Measure it, don’t guess',
        `How many operations per byte does your own program do? You can hardly tell from the code.

Experienced people get this wrong as well. That’s why they measure first.`,
        python(
          `size = 8  # bytes in each number, try 1

# total = total + list[i] is one addition for each number.
print("operations per byte:", 1 / size)`,
          'Use small numbers: `size = 1`.',
          'size = 8 ~> size = 1',
          '1.0',
        ),
      ),
      page(
        'Even the same program changes',
        `A list with 1,000 elements is in the cache. The connection to memory isn’t needed at all, and more units would help.

With 100 million elements, nothing’s in the cache. Now it’s all about bandwidth. It’s the same program, but the best computer for it is a different one. So always test with data that’s as large as in real life.`,
        bars('Fits in the cache|Doesn’t fit', [100, 12], 'Speed, as an example'),
      ),
    ],
    [],
    [
      'Some programs compute a lot with each byte they load. Others mostly move data around. For each one, divide the operations by the bytes.',
      'The bytes stay the same. How many operations do you need so that dividing them by 8 gives 2.5?',
    ],
    [
      'It isn’t the number of operations that counts, but how many there are for each byte.',
      'If the traffic stays the same, more work per byte is the only way up.',
    ],
    '64 ÷ 8 = 8.|16 ÷ 8 = 2.|8 ÷ 8 = 1.|2 ÷ 16 is only an eighth.',
  ),
  lesson(
    [
      page(
        'A roof over your program',
        `Imagine a roof: on the left, it slopes upward, and on the right, it’s flat. Your program lives underneath and can’t get through it.

The slope is the memory. The more you do with each byte, the higher you get. The flat part is the chip itself. This picture is called the [[roofline]], and you can see at a glance what’s missing.`,
        lines('Best speed:10 20 40 50 50 50', 'Operations per byte', 'Speed'),
      ),
      page(
        'Where are you standing?',
        `A chip can do 60. Memory delivers 15 bytes in the same time.

Below 4, more bandwidth helps. Above it, more units do. At exactly 4, both are fully used, and that’s where the bend is.`,
        dial(
          'Operations per byte',
          '1|*2|4|8',
          (n) =>
            'With {}, memory allows ' +
            15 * n +
            ' and the chip 60. The limit is **' +
            Math.min(60, 15 * n) +
            '**.',
          (n) => bars('Memory allows|Chip can do', [15 * n, 60], '', '', 120),
        ),
      ),
    ],
    [
      page(
        'What to do about it?',
        `Your program is under the roof. There are three ways to get higher.

The third is the cheapest, since you don’t have to buy anything.`,
        story(
          'Raise the slope=More bandwidth: wider or faster memory.|Raise the roof=More units, a faster clock.|Move right=Change the program so that it does **more with each byte**.',
        ),
      ),
      page(
        'The roof isn’t the truth',
        `You’ve calculated that 60 is possible, and you measure 25. What now? The roof only says what’s *not* possible. In between, there’s a lot: bad guesses, cache misses, long chains.

But it does tell you if it’s worth looking. If you’re at 55 of 60, leave it. If you’re at 5, there’s probably something wrong, and finding it will be fun.`,
        bars('Possible|Measured', [60, 25], 'Billions of operations per second'),
      ),
    ],
    [],
    [
      'A program runs only as fast as the tighter of two limits: how fast you compute, and how fast data arrives. Multiply first, then compare it with 80.',
      'At first, 40 is the limit, and it comes from memory. Which change moves exactly this limit?',
    ],
    [
      'First, the data sets the limit, and then the chip does. In between, there’s a sharp bend.',
      'Improve what’s holding you back. Everything else changes nothing.',
    ],
  ),
  lesson(
    [
      page(
        'Where does the money go?',
        `You want to save money. So you cancel the magazine for 5 dollars. But the rent’s 1,200. If you want to change something, look at the largest item first.

With slow programs, it’s the same. Most people start with what they happen to know how to improve. It’s better to look at where the time goes.`,
        bars('Memory|Computing|Wrong guesses|Other', [55, 25, 15, 5], 'Time, in percent'),
      ),
      page(
        'How much can it bring?',
        `You’ve got two ideas. One makes wrong guesses disappear completely. The other halves the time for memory.

Even perfect work on a small piece can lose against so-so work on a large one.`,
        compare(
          'No wrong guesses at all=100 − 15 = **85**. That’s 1.18 times as fast.',
          'Half the memory time=100 − 27.5 = **72.5**. That’s 1.38 times as fast.',
          bars('Before|After', [100, 85], 'Time'),
          bars('Before|After', [100, 72.5], 'Time'),
        ),
      ),
    ],
    [
      page(
        'What does the profiler say?',
        `A profiler shows where the time goes. It can even tell you *why* a line is slow.

You now know all of these causes. When you started this course, they’d have been just strange words in a table.`,
        python(
          `misses = 40  # for every 1000 instructions, try 1
per_tick = 0.3 if misses > 10 else 2.5

# Few instructions and many misses: it's standing around.
print("instructions per tick:", per_tick)
print("it", "waits for memory" if misses > 10 else "has enough to do")`,
          'Let it find its data: `misses = 1`.',
          'misses = 40 ~> misses = 1',
          'has enough to do',
        ),
      ),
      page(
        'When are you done?',
        `The loop was 55% of the time. You’ve made it ten times faster. Great! But now it’s only 11%, and something else is on top.

After every improvement, the picture changes. So measure again before you go on. And stop when it’s fast enough. A program that’s done in 10 milliseconds doesn’t need to be done in 5.`,
        loop('Measure|Find the biggest|Improve it|Fast enough?'),
      ),
    ],
    [],
    [
      'Before you improve a program, look at where the time goes. Half of the stalls disappear. What about the computing?',
      'The computing stays at 40. How many of the 60 stall cycles may be left if it should be done in 65?',
    ],
    [
      'Take the biggest piece. A small one can’t save much, however good you are.',
      'The goal tells you how much has to go. Everything beyond that is extra.',
    ],
  ),
  lesson(
    [
      page(
        'Going up the stairs two at a time',
        `If you take two steps at a time, you lift your leg half as often. Three at a time might work, too. With five, you fall.

A loop has something it does in every round: add one to the counter, check if it’s finished, jump back. If you do two rounds in one go, you save half of that. It’s called [[unrolling]].`,
        code(
          'while i < n:          while i < n:\n    s += x[i]             s += x[i]\n    i += 1                s += x[i+1]\n                          i += 2',
          [],
        ),
      ),
      page(
        'What does it bring?',
        `This loop adds up eight numbers. In each round, two instructions do the work, and three only keep the loop going. It takes 43 steps. If you handle two numbers per round, the loop goes around half as often.

There's a second advantage: the copies are often independent, so a real processor can do several at the same time. The program gets longer, though, and it needs more registers.`,
        sim(
          'cpu',
          {
            code: `MOV R1, 0
MOV R2, 0
again:
LOAD R3, [R2]
ADD R1, R1, R3
ADD R2, R2, 1
CMP R2, 8
BLT again`,
            memory: '1 2 3 4 5 6 7 8',
          },
          'Get the same sum, 36, in 31 steps or fewer. The second number of a round is in `[R2 + 1]`.',
          'r1=36 steps<=31 halted=1',
        ),
      ),
    ],
    [
      page(
        'When it’s too much',
        `Each copy needs registers for its values. At some point, there are no more.

Then a value has to be put into memory and fetched again later. That’s [[spilling]], and it quickly eats up everything you’ve gained.`,
        story(
          '2 copies=6 of 16 registers are used. Lots of room.|4 copies=12 of 16. Still fine.|5 copies=15 of 16. It’s getting tight.|6 copies=18 of 16. **Two values have to go to memory**, in every round.',
        ),
      ),
      page(
        'There’s one more price',
        `Larger loops need more room, in the instruction cache as well. If the loop no longer fits there, the instructions themselves have to be fetched again and again.

So a compiler has to weigh it all: fewer jumps against more registers, more parallelism against more code. It usually chooses 2, 4 or 8. And if you tell it to optimize for *size*, it doesn’t do it at all.`,
        balance('Fewer jumps', 'More registers', 0),
      ),
    ],
    [],
    [
      'Five are taken, and each copy needs three more. How many copies fit, if there are 16 in total?',
      'Now there are 20 registers. Take away the five that are always needed, and divide the rest.',
    ],
    [
      'More copies are good, until the registers run out.',
      'With more registers, the loop can be made wider.',
    ],
  ),
  lesson(
    [
      page(
        'The bigger backpack',
        `You take a bigger backpack so that you have to go to the store less often. That’s smart. But it’s so heavy that you walk more slowly. Are you faster in the end? It depends.

A larger cache means fewer misses. But if it’s so large that reading takes longer, the whole clock may have to slow down.`,
        balance('Fewer misses', 'Slower clock', 0),
      ),
      page(
        'Try it out',
        `A program with 100 instructions. The original needs 2 cycles for each at 3 gigahertz, so 67 nanoseconds.

The large cache loses, although it has fewer misses. And that’s exactly the point.`,
        flip(
          'Larger cache=1.8 cycles at 2.5 GHz: 180 ÷ 2.5 = **72 ns**. Slower!',
          'Medium cache=1.85 cycles at 2.9 GHz: 185 ÷ 2.9 = **64 ns**. A little faster.',
          bars('Original|This one', [67, 72], 'Nanoseconds', '', 80),
          bars('Original|This one', [67, 64], 'Nanoseconds', '', 80),
        ),
      ),
    ],
    [
      page(
        'It’s always about the product',
        `Many decisions in this course were trades of this kind.

There’s hardly any improvement that costs nothing. If someone promises you one, ask where the price is hidden.`,
        tiles(
          'Deeper pipeline=A faster clock, but **wrong guesses cost more**.|More ways=Fewer conflicts, but **more comparing** at each hit.|Wider core=More at once, but **four times** as much wiring.|Longer lines=Better for neighbors, but **more waste**.',
        ),
      ),
      page(
        'How do people decide?',
        `Nobody builds ten chips to see which one’s best. They’re *simulated*. A program acts as if it were the chip, and runs real software on it, only thousands of times more slowly.

This is how teams try out hundreds of variants before a single one is built. Out of these numbers comes the decision: 48 kilobytes, 12 ways, 5 cycles. Behind every number on a data sheet, there’s a hundred that lost.`,
        cloud(
          '2 9 0|3 6.5 0|4.5 4.5 0|6.5 3.2 0|9 2.6 0|5 7 1|7 5.5 1|8 7 1|6 8.5 1',
          [],
          'Cost',
          'Time',
        ),
      ),
    ],
    [],
    [
      'An improvement in one place can cost you something elsewhere. Only the total time counts. For each one, divide the cycles by the clock rate.',
      'For each design, multiply cycles by 100 and divide by the clock. Which one stays below 95?',
    ],
    [
      'Fewer cycles are no help if each of them takes longer.',
      'The best design isn’t the best at any one thing. It has the smallest product.',
    ],
    '2 ÷ 2 = 1.|1.5 ÷ 1.5 = 1.|1.5 ÷ 2 = 0.75.|2 ÷ 4 = 0.5.',
  ),
  lesson(
    [
      page(
        'Moving with friends',
        `Your friends help you move. Carrying boxes goes four times as fast with four people. But the drive takes an hour, whether there are two of you or ten.

The drive is the part that can’t be shared. With enough friends, it’s the only thing left. This is known as [[Amdahl’s law|amdahl’s law]], and it’s been around since 1967.`,
        bars('Alone|4 people|20 people', [5, 2, 1.2], 'Hours, 1 of them driving'),
      ),
      page(
        'How much is possible?',
        `5% of a program can’t be shared. That sounds like nothing.

Even with infinitely many cores, it can’t be more than 20 times as fast. The 5% have won.`,
        dial(
          'Cores',
          '1|4|*16|64|1024',
          (n) =>
            'With {} core' +
            (n > 1 ? 's' : '') +
            ', it’s **' +
            Math.round(10 / (0.05 + 0.95 / n)) / 10 +
            ' times** as fast.',
          (n) =>
            bars(
              'Hoped for|Reached',
              [Math.min(n, 64), Math.round(10 / (0.05 + 0.95 / n)) / 10],
              n > 64 ? 'Times as fast (the first bar is cut off)' : 'Times as fast',
              '',
              64,
            ),
        ),
      ),
    ],
    [
      page(
        'More people, more meetings',
        `In reality, it’s even worse. The cores have to coordinate: hand out work, wait, collect the results.

Then an extra core makes everything *slower*. In projects with people, it’s the same: *adding people to a late project makes it later*.`,
        lines('Time:100 57 47 45 46 49 54 60', 'Cores', 'Time'),
      ),
      page(
        'An objection',
        `Is it all in vain, then? No. In 1988, John Gustafson pointed something out: people don’t use a faster computer to do the *same thing* in less time. They do *more* with it.

A weather forecast still takes an hour, but now with a grid ten times finer. The fixed part stays the same, and the shared part grows with it. And suddenly, a thousand cores are worth it after all.`,
        versus('Amdahl: Same work; Less time', 'Gustafson: Same time; More work'),
      ),
    ],
    [],
    [
      'Extra cores help only with the part that can be shared. Split the 100 into two parts, and divide only one of them.',
      'For each number of cores, add three things: the fixed part, the divided part, and the talking. Where’s the smallest sum?',
    ],
    [
      'What can’t be shared is left over in the end, no matter how many are helping.',
      'At some point, talking to each other costs more than the help is worth.',
    ],
  ),
  lesson(
    [
      page(
        'All the way back to the start',
        `Remember the tiny computer from the beginning? 64 bytes of memory, one register, four instructions. Back then, it was a row of riddles. Now you can read it like a book.

We’ll go through it one last time, with a different program: 7 plus 5.`,
        code(
          '0  LOAD 12     # ACC = 7\n1  ADD 13      # ACC = 12\n2  STORE 14    # RAM[14] = 12\n3  HALT',
          [],
        ),
      ),
      page(
        'Instruction by instruction',
        `This program should add the numbers in cells 0 and 1 and put the sum in cell 2. But something's wrong. Step through it: what's in the registers, and what's in memory?

At every step, only a single thing changes. That's how you check a computer, and it's how you find errors in your own programs. You don't have to be clever. You only have to look closely, one step at a time.`,
        sim(
          'cpu',
          {
            code: `LOAD R1, 0
LOAD R2, 0
ADD R3, R1, R2
STORE R3, 2
HALT`,
            memory: '12 21',
          },
          'Find the wrong line and correct it, so that R3 ends at 33.',
          'r3=33 halted=1',
        ),
      ),
    ],
    [
      page(
        'When it no longer fits',
        `What if you add 250 and 10?

The register has eight bits, and the ninth falls off the edge. You’ve known that since the first unit. It hasn’t lost any of its importance.`,
        python(
          `a, b = 200, 100  # try 50

# Eight bits go up to 255 and then start over at 0.
total = (a + b) % 256
print("register:", total, "- it fits" if total == a + b
      else "- something fell off")`,
          'Add less: `50`.',
          'a, b = 200, 100 ~> a, b = 200, 50',
          'it fits',
        ),
      ),
      page(
        'What’s proof, and what isn’t?',
        `The program counter has moved on. The lamp for *write* was on for a moment. Is that proof that it worked?

No. What counts is what’s there in the end: the right value at the right address. It’s called the *architectural state*, everything that a program can see. How the processor got there, with guesses, detours and shortcuts, is its own business.`,
        versus(
          'Visible: Registers; Memory; Program counter',
          'Nobody’s business: Guesses; Caches; Order inside',
        ),
      ),
    ],
    [],
    [
      'The program adds two numbers and stores the result. Eight bits aren’t enough for 300. What’s left of it?',
      'After ADD, the accumulator has the result, but memory doesn’t know about it yet. When is it there as well?',
    ],
    [
      'It’s only finished when the result is in its place.',
      'First the register, and then memory: each instruction changes only one of them.',
    ],
  ),
  lesson(
    [
      page(
        'From bits to a result',
        `You started out with a single switch: on or off. Now you can follow an instruction from its bits to its result, through every gate it passes.

Each layer of this course rests on the one below it, and each one hides it a little. That’s why you can write a program without ever thinking about electrons.`,
        stack('Programs|Instructions|Processor|Adders, registers|Gates|Switches'),
      ),
      page(
        'One instruction, step by step',
        `Let’s look at 01001101 in our tiny computer: 01 is ADD, and 001101 is 13.

Even the fastest processor in the world does exactly these steps for each instruction. It just does hundreds of them at once.`,
        walk(
          'Address=The PC goes to memory.|Fetch=01001101 comes back.|Decode=Add, address 13.|Read=The value at address 13 is fetched.|Add=The ALU adds it to the ACC.|Save=At the clock edge, the result is stored.',
        ),
      ),
    ],
    [
      page(
        'The same idea, over and over',
        `A few ideas have come up again and again, in every size.

You’ll find them in operating systems, in databases, and in networks. If you’ve understood them once, you’ll recognize them everywhere.`,
        tiles(
          'Keep it close=Registers, caches, TLB. What’s needed often should be **near**.|Overlap it=Pipelines, banks, groups. While one waits, **another works**.|Guess and check=Branches, prefetching. **Bet**, but be able to go back.|Agree on it=Instruction sets, protocols. A **contract** lets both sides change.',
        ),
      ),
      page(
        'What’s next?',
        `Chips aren’t getting much faster on their own any more. For decades, you just had to wait two years, and every program ran twice as fast. That’s over. In the picture, each step up means ten times more.

What’s left is being clever: special chips, more cores, better use of caches. For that, you need people who know both sides, the software *and* what’s underneath. You’re now one of them.`,
        lines('Transistors:1 2 3 4 5 6 7|Clock:1 2 3 3.6 3.8 3.9 4', '1980 to today', 'Growth'),
      ),
    ],
    [
      page(
        'Look at your computer',
        `Somewhere under your fingers, a few billion switches are working right now so that you can read this sentence. You know what they’re doing.

They’re fetching instructions, guessing at branches, keeping copies, waiting for memory. All of it for a few letters on a screen. There’s no magic in there. But it’s a wonder all the same.`,
        shelf('Switches:12|Gates:9|Cores:4|You:1'),
      ),
    ],
    [
      'The first two bits say *what*, and the other six say *where*. 01 stands for ADD. What’s still missing for the calculation?',
      'Go through the seven stages for ADD, and then for STORE. What has to have happened before the 44 can be stored?',
    ],
    [
      'You can’t add something that you haven’t fetched yet.',
      'Every step needs the result of the one before. That’s the whole secret of a computer.',
    ],
  ),
]
