import { build, fill, match, place, primer, rank, sketch, sort, spot, type Play } from './model.ts'

export const architecture: Record<number, Play> = {
  // Bits and Binary
  545: primer(
    'Binary works with switches. Each one stands for a fixed amount, and a number is the sum of those that are on.',
    build(
      'Flip the switches that make 11.',
      'Eight:8|Four:4|Two:2|One:1',
      11,
      '',
      'Start with the largest one that fits.',
      '8 + 2 + 1, written 1011. There’s only one way to do it, and that is true for every number.',
    ),
  ),
  546: primer(
    'Every extra bit can go with each pattern you already have, once as 0 and once as 1.',
    sketch(
      'Sketch the number of patterns as you go from 1 bit to 5.',
      '1|2|3|4|5',
      '11259',
      ['Bits', 'Patterns'],
      'It doubles each time: 2, 4, 8, 16, 32.',
      'Doubling looks harmless at first. Thirty-two bits make over four billion patterns, and 64 bits number every grain of sand on Earth.',
      1,
    ),
  ),
  547: primer(
    'Hexadecimal is shorthand for binary. Each digit stands for exactly four bits.',
    match(
      'Match each group of four bits with its hex digit.',
      '1010=A|1111=F|0111=7|1001=9',
      'A is ten, and F is fifteen.',
      'So 1010 1111 is simply AF. You can translate one digit at a time, without ever working out that it means 175.',
    ),
  ),
  548: primer(
    'A byte doesn’t know what it means. The program that reads it decides.',
    match(
      'The same byte, 01000001, read in four ways. What does each reader see?',
      'As a number=65|As a letter=A|In hexadecimal=41|As the brightness of a pixel=A dark gray',
      '01000001 is 64 + 1.',
      'Four answers, and the bits never changed. Open a picture in a text editor and you’ll see this mix-up in full.',
    ),
  ),
  549: primer(
    'A number that takes up several bytes has to be laid out in some order. Little-endian machines put the smallest part first.',
    rank(
      'Store 0x12345678 on a little-endian machine. Which byte goes where?',
      '78|56|34|12',
      ['Lowest address', 'Highest address'],
      'Which byte counts least?',
      'It looks backward to us. Send it to a big-endian machine without swapping and 0x12345678 arrives as 0x78563412.',
    ),
  ),
  550: primer(
    'To allow negative numbers, two’s complement gives the first bit a negative weight.',
    build(
      'Four bits, where the first one is worth −8. Make −3.',
      'First bit:-8|Second bit:4|Third bit:2|Fourth bit:1',
      -3,
      '',
      'You need the −8. How do you climb back up to −3?',
      '−8 + 4 + 1 = −3, so the pattern is 1101. Read without a sign, the very same bits mean 13.',
    ),
  ),
  // Switches and Logic Gates
  553: primer(
    'Wires carry voltages, not bits. Low counts as 0 and high as 1, with a no man’s land in between.',
    sort(
      'Up to 0.3 V counts as 0, and from 0.7 V as 1. How is each voltage read?',
      'Surely 0|Surely 1|No guarantee',
      '0.1 V>0|0.3 V>0|0.8 V>1|0.45 V>2|0.6 V>2',
      'What do the rules say about the middle?',
      'The gap is there on purpose. A little noise can shift 0.1 to 0.2 without anyone reading it wrong.',
    ),
  ),
  555: primer(
    'Two switches in a row light the lamp only when both are closed. That’s an AND gate.',
    spot(
      'Two switches in a row, A and B. Tap every setting that lights the lamp.',
      'A off, B off|A off, B on|A on, B off|A on, B on',
      '3',
      2,
      'The current has to get past both.',
      'One case out of four. Put the switches side by side instead, and three of the four settings would do. That’s OR.',
    ),
  ),
  557: primer(
    'XOR, the exclusive or, is a difference detector. It answers 1 when its two inputs disagree.',
    spot(
      'Compare 1011 0010 with 1001 0110, bit by bit. Tap the positions where XOR gives 1.',
      '1 / 1|0 / 0|1 / 0|1 / 1|0 / 0|0 / 1|1 / 1|0 / 0',
      '25',
      4,
      'Look for the pairs that aren’t the same.',
      'Two bits differ. Backups, encryption and error checks all lean on this little gate.',
    ),
  ),
  558: primer(
    'NAND is AND turned upside down. It’s the only gate you really need, since you can build all the others from it.',
    match(
      'NAND gives 0 only when both inputs are 1. What does each circuit do?',
      'Both inputs tied together=Turns 1 into 0 and 0 into 1|NAND followed by that=AND|Each input flipped, then NAND=OR',
      'Try each one with 1 and 1, then with 0 and 1.',
      'A NOT, an AND and an OR, all from one part. Early computers for the Moon were built from a single kind of gate too.',
    ),
  ),
  559: primer(
    'A multiplexer is like a railway switch: many tracks come in, one goes out. Select bits choose which.',
    fill(
      'How many select bits does a multiplexer need?',
      'For 4 inputs, [2] bits. For 8 inputs, [3] bits. For 32 inputs, [5] bits.',
      '4|8|16',
      'How many patterns can that many bits make?',
      'One more bit doubles the number of tracks. A thousand inputs need just ten.',
    ),
  ),
  // Clocks and State
  561: primer(
    'Some circuits just compute. Others remember. Only the second kind can count.',
    sort(
      'Which of these need memory?',
      'No memory|Needs memory',
      'Add two numbers>0|Compare two bits>0|Count button presses>1|Open a door after a secret sequence>1|A light that each press turns on or off>1',
      'Does the answer depend on what happened earlier?',
      'The light switch is a sneaky one. The same press does opposite things, so something must remember whether the light is on.',
    ),
  ),
  562: primer(
    'A latch is a door that stays open while the clock is high. A flip-flop is a camera that takes one picture at the edge.',
    match(
      'The input changes in the middle of the high part of the clock. What does each output do?',
      'Latch=Follows right away|Rising-edge flip-flop=Waits for the next edge|A plain wire=Follows at any time',
      'Which of them can still see the change?',
      'With flip-flops, everything in a chip changes in step. That makes a billion transistors a good deal easier to reason about.',
    ),
  ),
  565: primer(
    'A flip-flop needs a calm input when it takes its picture: a little before the edge, and a little after.',
    sort(
      'The edge comes at 10 ns. Data must be stable from 8 to 11 ns. Which changes are safe?',
      'Safe|Trouble',
      'Changes at 5 ns>0|Changes at 13 ns>0|Changes at 9 ns>1|Changes at 10.5 ns>1',
      'Is the change inside the window?',
      'A change after the edge can still do harm. People forget the hold time because it feels as if the moment has already passed.',
    ),
  ),
  566: primer(
    'The clock can tick only as fast as the slowest path allows.',
    build(
      'One path runs through three gates in a row, and it’s the slowest. Which gates make up its 9 ns?',
      'Adder:5|Selector:3|Inverter:1|Comparator, on another path:7',
      9,
      ' ns',
      'Gates in a row add up. The comparator isn’t in this row.',
      'The clock needs at least 9 ns. Speeding up the comparator would change nothing, because nobody is waiting for it.',
    ),
  ),
  567: primer(
    'A state machine doesn’t remember everything. It remembers just enough to know what to do next.',
    fill(
      'A door opens after A and then B. Follow the presses A, A, B.',
      'Start: waiting for A. After A: waiting for [B]. After A again: waiting for [B]. After B: [open].',
      'A|closed',
      'A second A is still an A right before the B.',
      'Two states and the door are enough. The machine doesn’t need to know how many times you pressed A.',
    ),
  ),
  // Inside the ALU
  569: primer(
    'Adding in binary works like adding on paper. When a column gets too big, you carry.',
    match(
      'A column adds two bits and a carry. Match the number of ones coming in with what comes out.',
      'No ones=0, carry 0|One=1, carry 0|Two=0, carry 1|Three=1, carry 1',
      'Write the count in binary: 0, 1, 10, 11.',
      'That’s all a full adder does. Put 64 of them side by side and you can add numbers up to eighteen quintillion.',
    ),
  ),
  570: primer(
    'A carry can travel. Add 1 to a row of ones and it topples them like dominoes.',
    spot(
      'Add 1 to 0010 0111. Tap every bit that changes.',
      '0|0|1|0|0|1|1|1',
      '4567',
      8,
      'Each 1 at the right end flips and passes the carry on, until a 0 takes it.',
      'Four bits change and the rest never notice. In the worst case, the carry travels the whole width, and the clock has to allow for that.',
    ),
  ),
  572: primer(
    'A computer doesn’t need a circuit for subtraction. It adds the negative instead.',
    rank(
      'Work out 6 − 2 with four bits, using only addition. Put the steps in order.',
      'Write 2 as 0010|Flip every bit: 1101|Add one: 1110|Add 6 and drop the carry: 0100',
      ['First', 'Last'],
      'First make −2, then add it.',
      '0100 is 4. Flipping and adding one gives you the negative of any number, and one adder does both jobs.',
    ),
  ),
  573: primer(
    'With a fixed number of bits, a sum can fail to fit. Whether it does depends on how you read the bits.',
    sort(
      'Four bits, read with a sign, reach from −8 to 7. Which sums fit?',
      'Fits|Overflows',
      '3 + 4>0|7 + (−8)>0|−4 + (−4)>0|7 + 1>1|−5 + (−6)>1',
      'Just compute the true sum and look at the limits.',
      'A positive and a negative number can never overflow, because the sum lies between them.',
    ),
  ),
  576: primer(
    'When a value goes past its limit, it can wrap around or it can stop at the top. For brightness, stopping is much nicer.',
    fill(
      'Brightness goes from 0 to 15 and is at 14. Add 5.',
      'The true sum is 19. Wrapping around gives [3], nearly black. Saturating gives [15], the brightest there is.',
      '19|4|14',
      'Wrapping takes away 16.',
      'You can see wraparound in old games and bad photo filters: the brightest spots suddenly turn dark.',
    ),
  ),
  // Floating-Point Arithmetic
  577: primer(
    'Behind the binary point, places are worth a half, a quarter, an eighth, and so on.',
    build(
      'Make 0.6875.',
      'One half:0.5|One quarter:0.25|One eighth:0.125|One sixteenth:0.0625',
      0.6875,
      '',
      'Start with the half. How much is missing?',
      'A half, an eighth and a sixteenth make 0.1011 in binary. A simple number like 0.1 can never be hit exactly this way, and that explains many odd rounding errors.',
    ),
  ),
  578: primer(
    'Floating point is scientific notation in binary: one digit, the point, and a power of two.',
    match(
      'Match each binary number with its normalized form.',
      '110.1=1.101 × 2²|11.01=1.101 × 2¹|0.1101=1.101 × 2⁻¹',
      'By how many places does the point move?',
      'All three have the same digits, just at a different scale. The number in front of the point is always 1, so nobody bothers to store it.',
    ),
  ),
  580: primer(
    'Floating-point numbers are dense near zero and get sparser as you go up.',
    sketch(
      'Sketch the gap between neighboring numbers as you pass each power of two.',
      '1|2|4|8|16',
      '11259',
      ['Size of the number', 'Gap to the next'],
      'The gap doubles at each power of two.',
      'You always get about the same number of correct digits. For very large numbers, the gap can be larger than 1.',
      1,
    ),
  ),
  581: primer(
    'If you add something tiny to something huge, it may fall right through the gap.',
    sort(
      'Around this large number, neighbors are 4 apart, and results are rounded to the nearest. What does adding each amount do?',
      'Nothing at all|Moves to a neighbor',
      '0.5>0|1>0|3>1|4>1',
      'Is it more than half of the gap?',
      'Add 1 a million times and the sum may still not have moved. Add up small numbers first, and they get a chance.',
    ),
  ),
  583: primer(
    'A few patterns are set aside for special results, like infinity and “not a number”.',
    match(
      'Match each calculation with its floating-point result.',
      '1 ÷ 0=Infinity|0 ÷ 0=NaN, not a number|−1 ÷ 0=Minus infinity|1 ÷ infinity=0',
      'Which one has no sensible answer at all?',
      'NaN is contagious: whatever you add to it is NaN as well. And it isn’t even equal to itself.',
    ),
  ),
  // The Instruction Set
  585: primer(
    'An instruction set is a contract. It says what an instruction does, but not how the chip goes about it.',
    sort(
      'Two chips share an instruction set. What must be the same?',
      'Must be the same|May differ',
      'The result of an addition>0|Names of the registers>0|Cycles per instruction>1|Size of the cache>1|Power consumption>1',
      'Could a program tell from its results?',
      'That’s why old programs run on new chips. The contract stays, and everything behind it can be rebuilt.',
    ),
  ),
  587: primer(
    'An instruction has to name its registers, and each name costs bits.',
    fill(
      'A chip has 32 registers. An instruction adds two of them into a third.',
      'One register name takes [5] bits, so three names take [15]. Out of 32 bits, that leaves [17] for everything else.',
      '32|6|96',
      'Two to the power of what is 32?',
      'With 64 registers you’d spend three more bits in every single instruction. More isn’t free.',
    ),
  ),
  588: primer(
    'The same number in an instruction can mean three different things.',
    match(
      'An instruction contains a 6. Where does the value come from?',
      'ADD immediate 6=The number 6 itself|ADD register 6=Whatever register 6 holds|ADD from address 6=Whatever memory holds at 6',
      'Is the 6 a value, a name or a place?',
      'The first is quickest, since the value is already there. The last has to make a trip to memory.',
    ),
  ),
  589: primer(
    'To find an element of an array, start at the beginning and step over the ones before it.',
    place(
      'An array starts at address 100, and each element takes 4 bytes. Where is element 3, counting from zero?',
      [100, 132, 112],
      '',
      'How many elements come before it?',
      'Three elements of 4 bytes make 12, so it’s at 112. Counting from zero is what makes this sum so tidy.',
      4,
    ),
  ),
  591: primer(
    'A loop jumps back by a distance, not to a fixed address. That way, the program can be loaded anywhere.',
    sort(
      'The jump is at address 40. Does each distance go forward or back?',
      'Lands before 40|Lands after 40',
      '−12, to 28>0|−40, to 0>0|+8, to 48>1|+60, to 100>1',
      'Look at the sign.',
      'Load the program 1,000 bytes higher and every address changes, but the distances don’t. Nothing has to be rewritten.',
    ),
  ),
  // Building a Processor
  593: primer(
    'Every instruction goes through the same routine: get it, work out what it says, do it.',
    rank(
      'Put the life of one instruction in order.',
      'The program counter says where to look|Memory returns the instruction|The control unit works out what to do|The arithmetic unit computes|The result goes into a register',
      ['First', 'Last'],
      'You can’t decode what you haven’t fetched.',
      'A modern chip runs through this billions of times per second. Nearly everything else in a processor is about doing it faster.',
    ),
  ),
  594: primer(
    'Control signals are the switches that decide what gets written. An instruction flips only those it needs.',
    sort(
      'Which destination should each instruction be allowed to change?',
      'Accumulator|Memory|Neither',
      'LOAD 8>0|ADD 9>0|STORE 10>1|HALT>2',
      'Where does the result of each one end up?',
      'One wrong switch and a LOAD would also overwrite memory. Preventing writes is just as important as making them.',
    ),
  ),
  598: primer(
    'Memory changes only if two things come together: a clock edge and permission to write.',
    spot(
      'Address and data are ready in each case. Tap the ones in which memory really changes.',
      'Edge, write off|No edge, write on|Edge, write on|No edge, write off',
      '2',
      2,
      'Both conditions have to hold.',
      'Wires show all kinds of values in between, some of them nonsense. The edge makes sure that only settled ones count.',
    ),
  ),
  599: primer(
    'You can do everything in one long clock cycle, or split it into short ones.',
    build(
      'Fetching, decoding and executing happen in one single cycle. How long must it be?',
      'Fetch:4|Decode:2|Execute:4|Coffee break:3',
      10,
      ' ns',
      'All three steps have to fit in, one after the other.',
      '10 ns per instruction. Split it into three steps and the clock could tick every 4 ns, although one instruction would then take 12.',
    ),
  ),
  600: primer(
    'A tiny program: load a number, add another, store the result, stop.',
    fill(
      'The accumulator has 8 bits, so 256 becomes 0. The program loads 250 and adds 9.',
      'The true sum is [259]. What is kept is 259 − 256 = [3], and STORE writes [3] to memory.',
      '255|250',
      'Eight bits can’t hold more than 255.',
      'The processor did exactly what it was told. Whether that’s a bug depends on whether anyone expected 259.',
    ),
  ),
  // Calls, Stacks and Exceptions
  601: primer(
    'A function call is a jump with a bookmark. Without the bookmark, nobody would know where to go back to.',
    fill(
      'The call is at address 80 and takes 4 bytes. The function starts at 200.',
      'The program counter jumps to [200], and the bookmark says [84].',
      '80|204|280',
      'Where would the program have gone on without the call?',
      'If the bookmark said 80, the function would return to the call itself and be called again, forever.',
    ),
  ),
  602: primer(
    'A stack grows downward in memory on most machines. Pushing makes the address smaller.',
    place(
      'The stack pointer is at 128. You push three values of 8 bytes each. Where does it point now?',
      [80, 128, 104],
      '',
      'Each push takes away 8.',
      '128 − 24 = 104. Popping adds it back. The old values stay in memory, but nobody counts on them any more.',
      8,
    ),
  ),
  603: primer(
    'Every call gets its own patch of memory for its variables, even if a function calls itself.',
    spot(
      'countdown(3) calls countdown(2), which calls countdown(1). Tap the frame that disappears first.',
      'main|countdown, n = 3|countdown, n = 2|countdown, n = 1',
      '3',
      1,
      'Who gets to finish first?',
      'The last one in is the first one out. Three copies of n existed at the same time, and none of them got in the way of another.',
    ),
  ),
  604: primer(
    'Functions share the registers, so they need an agreement about who tidies up.',
    sort(
      'You need a value after calling a function. Is it safe where it is?',
      'Safe|Might be gone',
      'In a callee-saved register>0|On your own stack frame>0|In a caller-saved register>1',
      'Who promised to restore it?',
      '“Caller-saved” means that it’s your job to save it. The function you call is free to use it for scratch.',
    ),
  ),
  607: primer(
    'After an interruption, a program may need to run the same instruction again, or go on with the next one.',
    match(
      'Where should the program continue after each event?',
      'A page was missing and has now been loaded=At the same instruction|A system call has been completed=At the next instruction|It divided by zero, with no handler=Nowhere, the program is ended',
      'Did the instruction get its work done?',
      'The load never got its data, so it has to try again. Repeating the system call would do the job twice.',
    ),
  ),
  // Measuring Performance
  609: primer(
    'Clock rate and clock period are two sides of the same thing. A faster clock leaves less time for each tick.',
    match(
      'Match each clock rate with the length of one tick.',
      '1 GHz=1 ns|2 GHz=0.5 ns|4 GHz=0.25 ns|500 MHz=2 ns',
      'One billion ticks per second makes one nanosecond each.',
      'In a quarter of a nanosecond, light travels about 7.5 cm. At such speeds, even the size of a chip starts to matter.',
    ),
  ),
  610: primer(
    'CPI is the average number of cycles for each instruction. Lower is better.',
    fill(
      'A program runs 100 instructions at 1.5 cycles each, on a 1 GHz clock.',
      'That is [150] cycles, and it takes [150] ns. At 2 GHz it would take [75].',
      '100|67|300',
      'At 1 GHz, a cycle takes one nanosecond.',
      'Three things set the time: how many instructions, how many cycles each, how long a cycle is. An ad usually mentions only the last.',
    ),
  ),
  613: primer(
    'A higher clock rate doesn’t make a faster computer if every instruction needs more ticks.',
    rank(
      'All of them run the same program. Rank them from fastest to slowest.',
      '2 GHz, 1 cycle each|3 GHz, 2 cycles each|4 GHz, 4 cycles each|3 GHz, 6 cycles each',
      ['Fastest', 'Slowest'],
      'Divide the gigahertz by the cycles.',
      'They manage 2, 1.5, 1 and 0.5 billion instructions per second. The lowest clock rate wins the race.',
    ),
  ),
  614: primer(
    'If you speed up one part of a program, the rest stays as slow as ever.',
    sketch(
      'A program takes 100 seconds, 25 of which can’t be sped up. Sketch the total time as the rest gets faster.',
      '1×|2×|4×|8×|∞',
      '96432',
      ['Speedup of the other part', 'Total time'],
      'It can never drop below 25 seconds.',
      '100, 62.5, 43.75, 34.4 and at best 25. No amount of effort on the fast part gets you past 4 times.',
      1,
    ),
  ),
  615: primer(
    'Power grows with the square of the voltage. Lowering it a little saves a lot.',
    place(
      'A chip uses 80 W. You cut the voltage in half and keep the clock as it is. How much dynamic power is left?',
      [0, 80, 20],
      ' W',
      'Half of a half.',
      'A quarter, 20 W. This is why phones drop their voltage whenever you aren’t asking much of them.',
      5,
    ),
  ),
  // Pipelines and Hazards
  617: primer(
    'A pipeline works like a laundry. While one load dries, the next one is already in the wash.',
    match(
      'An instruction has five stages of 1 cycle each. How long does each thing take?',
      'One instruction, start to finish=5 cycles|From one finished instruction to the next=1 cycle|Two instructions without a pipeline=10 cycles',
      'Nobody waits for the whole laundry to be done.',
      'A single instruction isn’t any faster. The machine as a whole is, because all five stages are busy.',
    ),
  ),
  618: primer(
    'A pipeline needs some time to fill up. After that, something is finished in every cycle.',
    sketch(
      'Five stages, one new instruction per cycle. Sketch how many are finished after each cycle.',
      '4|5|6|7|8|9',
      '024579',
      ['Cycles passed', 'Finished'],
      'Nothing is finished before cycle 5. After that, one more in each cycle.',
      '0, 1, 2, 3, 4, 5. The first four cycles are the price of admission, and for a million instructions they don’t matter at all.',
      1,
    ),
  ),
  621: primer(
    'An instruction may need a result that isn’t ready yet. That is a data hazard.',
    spot(
      'ADD writes R3. Tap every instruction after it that has to wait for that result.',
      'R3 = R1 + R2|R4 = R3 − R5|R6 = R7 + R8|R9 = R3 × R6',
      '13',
      1,
      'Look for R3 on the right-hand side.',
      'The third one could slip past, as it has nothing to do with R3. Processors make good use of that.',
    ),
  ),
  622: primer(
    'Results don’t have to go through the register file first. A shortcut can hand them straight to whoever needs them.',
    rank(
      'ADD computes a value that the next instruction needs. Rank these ways of getting it, quickest first.',
      'Forward it from the ALU output|Wait until it is in the register file|Write it to memory and load it back',
      ['Quickest', 'Slowest'],
      'When does the value first exist?',
      'It exists the moment the addition is done. Everything afterward is just paperwork, and the shortcut skips it.',
    ),
  ),
  624: primer(
    'If an instruction would have to wait, a clever compiler puts something useful in the gap.',
    sort(
      'After “load R1”, one slot has to pass before R1 can be used. Which instructions could fill it?',
      'Fits the gap|Needs R1',
      'R7 = R8 + R9>0|R2 = R3 × R4>0|R5 = R1 × 2>1|R6 = R1 + R1>1',
      'Which ones don’t touch R1?',
      'Same instructions, same result, one cycle less. Your compiler does this all the time without telling you.',
    ),
  ),
  // Branch Prediction
  625: primer(
    'When a program reaches a fork, the processor doesn’t know yet which way it will go. So it guesses and keeps running.',
    match(
      'It guesses. Match each situation with what happens to the work already done.',
      'The guess was right=Kept, no time lost|The guess was wrong=Thrown away, start over|It waited and didn’t guess=None was done, always slow',
      'What is the worst that a wrong guess can do?',
      'Guessing wrong costs about as much as waiting. Guessing right is free, so it pays to guess.',
    ),
  ),
  626: primer(
    'A loop goes around many times and leaves once. That makes it easy to predict.',
    fill(
      'A loop jumps back 7 times and then moves on. The processor always guesses “jump back”.',
      'It is right [7] times out of [8]. If the loop ran 99 times before leaving, it would still be wrong just [once].',
      '1|9|never',
      'Only the exit surprises it.',
      'The longer the loop, the better the simplest guess does. Decisions that depend on random data are the hard ones.',
    ),
  ),
  627: primer(
    'The simplest predictor remembers one thing: what happened last time.',
    spot(
      'It predicts a repeat of the last outcome. T is taken, N is not. Tap every outcome that it gets wrong, after the first T.',
      'T|T|T|N|T|T|T|N',
      '347',
      8,
      'It’s wrong whenever the outcome changes.',
      'One exit costs two mistakes: at the N, and again at the T after it. A second bit of memory gets rid of the latter.',
    ),
  ),
  628: primer(
    'With two bits, a predictor needs two surprises in a row before it changes its mind.',
    sketch(
      'The counter starts at 3 and sees T, N, T, N, N. Up for T, down for N, never beyond 3. Sketch it. The top of the chart means 3.',
      'Start|T|N|T|N|N',
      '996963',
      ['Outcome', 'Counter'],
      'It can’t go above 3.',
      '3, 3, 2, 3, 2, 1. It says “taken” as long as it’s at 2 or 3, so only the last N changes its mind.',
      1,
    ),
  ),
  632: primer(
    'A wrong guess costs a few cycles. How much it hurts depends on how often it happens.',
    place(
      '20 branches, 10% guessed wrong, 5 cycles lost each time. How many cycles are lost?',
      [0, 100, 10],
      ' cycles',
      'How many wrong guesses are there?',
      'Two wrong guesses at 5 cycles each. Halve the errors or halve the penalty, and you save the same.',
      5,
    ),
  ),
  // Out-of-Order Execution
  633: primer(
    'A processor can start several instructions at once, as long as they don’t depend on each other.',
    sort(
      'It can start two per cycle. Which pairs can start together?',
      'Together|One after the other',
      'a = b + c and d = e + f>0|x = 1 and y = 2>0|a = b + c and d = a + 1>1|p = load(q) and r = p × 2>1',
      'Does the second need the result of the first?',
      'Being able to start two only helps if the program has two independent things to do. Often it doesn’t.',
    ),
  ),
  634: primer(
    'A chain of steps that depend on each other can’t be hurried by adding workers.',
    match(
      'An addition takes 2 cycles and there are four adders. How long does each job take?',
      'Four independent additions=2 cycles|A chain of two=4 cycles|A chain of four=8 cycles',
      'Can the second step begin before the first has finished?',
      'Four adders, and in the longest chain three of them are always idle. The shape of the problem sets the limit.',
    ),
  ),
  635: primer(
    'Two instructions may use the same register name for entirely different things. Renaming gives each its own storage.',
    fill(
      'Rename the results so that nothing gets in the way.',
      'R5 = a + b becomes P1 = a + b. Then c = R5 × 2 reads [P1]. R5 = d + e becomes [P2] = d + e, and f = R5 − 1 reads [P2].',
      'P3|R5',
      'Which value does each reader mean?',
      'The two halves now have nothing in common and can run side by side. Only the name was shared.',
    ),
  ),
  637: primer(
    'Instructions may finish in any order. But they become official in the order in which the program listed them.',
    spot(
      'The list is in program order. Tap every instruction that can become official right now.',
      'load: done|add: done|load: waiting for memory|multiply: done|store: done',
      '01',
      1,
      'Go from the top and stop at the first one that isn’t done.',
      'The last two are ready and must wait. If the slow load turns out to be an error, it has to look as if they never happened.',
    ),
  ),
  // Cache Anatomy
  641: primer(
    'A cache keeps recently used data close by. Just how much closer is easy to underestimate.',
    rank(
      'Rank these places by how quickly the processor can get data from them.',
      'Register|L1 cache|Main memory|SSD',
      ['Quickest', 'Slowest'],
      'The closer to the core, the quicker.',
      'If a register took a second, L1 would take a few, memory a few minutes, and an SSD more than a day.',
    ),
  ),
  642: primer(
    'When a byte is fetched, its neighbors come along. A cache moves whole lines.',
    spot(
      'Lines are 4 bytes long: 8 to 11, 12 to 15. The cache is empty and you read address 9. Tap every byte that is now in the cache.',
      '7|8|9|10|11|12',
      '1234',
      6,
      'Which line contains 9?',
      'Three bytes came for free. If you go through an array in order, you profit from that at every step.',
    ),
  ),
  644: primer(
    'In a direct-mapped cache, each block has exactly one place it can go. That makes it quick to find, and easy to push out.',
    sort(
      'The cache has 4 lines, and a block goes to line (block mod 4). Where does each block go?',
      'Line 0|Line 1|Line 2',
      'Block 4>0|Block 8>0|Block 5>1|Block 10>2|Block 2>2',
      'Divide by 4 and take what is left over.',
      '4 and 8 fight over the same line while line 3 sits empty. That’s called a conflict.',
    ),
  ),
  645: primer(
    'Many blocks share the same line in a cache. A label, the tag, tells you which of them is in there right now.',
    match(
      'You’re looking for tag 5. What does each cache line tell you?',
      'Valid, tag 5=Hit|Valid, tag 3=Miss, someone else is here|Not valid, tag 5=Miss, only leftovers',
      'Check two things: valid, and the right tag.',
      'The third one is a trap. After switching on, the cache is full of random bits, and some of them happen to look right.',
    ),
  ),
  647: primer(
    'Misses are rare, but they are so slow that they shape the average.',
    fill(
      'Every access takes 2 cycles. 10% miss and take 50 more.',
      'On average: 2 + 0.1 × 50 = [7] cycles. With only 5% misses, it would be [4.5].',
      '52|5.2|3.5',
      'Everybody pays the 2 cycles.',
      'Going from 90% hits to 95% makes memory more than a third faster. It sounds like a small step, and it isn’t.',
    ),
  ),
  // Cache Policies and Locality
  649: primer(
    'When a cache is full, something has to go. LRU picks whatever hasn’t been used for the longest time.',
    spot(
      'The set held A, B, C and D, and then they were used in this order: C, A, D, B, A. Tap the one that goes next.',
      'A|B|C|D',
      '2',
      4,
      'Find the last time each one was used.',
      'C was used first and never again. It’s a bet that the recent past looks like the near future, and usually it does.',
    ),
  ),
  650: primer(
    'Cache misses have different causes, and each has a different cure.',
    match(
      'Match each miss with its cause.',
      'You have never touched this data before=First visit|Your data is larger than the whole cache=Not enough room|Two blocks keep throwing each other out=Conflict over one place',
      'Would a bigger cache have helped?',
      'A larger cache helps the second. More places per set help the third. For the first, you would have to load data before anyone asks.',
    ),
  ),
  651: primer(
    'When you change something in the cache, memory can be updated right away, or later.',
    place(
      'A program writes to the same line 20 times before it leaves the cache. Write-through needs 20 trips to memory. How many are saved by write-back?',
      [0, 20, 19],
      ' trips',
      'Write-back writes the line once, at the end.',
      'It needs one trip. In exchange, it has to remember that memory is out of date, and that is what the dirty bit is for.',
    ),
  ),
  654: primer(
    'A matrix is stored row by row. How you walk through it decides how often the cache can help.',
    sort(
      'A line holds 8 numbers. How well does each way of reading a large matrix use the cache?',
      'Uses the whole line|Wastes most of it',
      'Along each row>0|Along each row, from right to left>0|Down each column>1|Every eighth number>1',
      'How far away is the next number you need?',
      'The same sum, and it can take ten times as long, just because two loops are in the wrong order.',
    ),
  ),
  656: primer(
    'If you know what will be needed next, you can fetch it before anybody asks. The timing has to be right.',
    fill(
      'The program uses one line every 4 cycles. Fetching takes 12.',
      'So start [3] lines ahead. With only 2 lines, data would arrive [4] cycles late.',
      '12|8|1',
      'How many lines does it use up during one fetch?',
      'Too late and you still wait. Too early and it may be thrown out before it’s needed.',
    ),
  ),
  // DRAM and Memory Systems
  657: primer(
    'There are two common kinds of memory. One is fast and takes up space, the other is compact and needs care.',
    sort(
      'Which kind does each statement describe?',
      'SRAM|DRAM',
      'About six transistors per bit>0|Used for caches>0|A tiny charge that leaks away>1|Used for main memory>1|Has to be refreshed>1',
      'The S stands for static, the D for dynamic.',
      'A gigabyte of SRAM would be huge and very expensive. So you get a little of the fast kind and a lot of the other.',
    ),
  ),
  658: primer(
    'A DRAM cell is like a tiny leaky bucket. Before it runs dry, somebody has to top it up.',
    sketch(
      'A cell is refreshed at 0 and again at 60 ms. Sketch its charge.',
      '0 ms|20|40|just before 60|60 ms',
      '97539',
      ['Time', 'Charge'],
      'It drains slowly, and then?',
      'Reading and rewriting fills it up again. If the refresh came too late, a 1 could no longer be told from a 0.',
    ),
  ),
  660: primer(
    'DRAM opens a whole row at a time. As long as you stay in that row, reading is quick.',
    match(
      'Row 5 is open. What does each request need?',
      'Row 5, column 9=Just read|Row 6, column 2=Close row 5, open row 6, read|Row 5 in a bank with nothing open=Open the row, then read',
      'Is the right row already open in that bank?',
      'It’s like a book: another line on the same page is quick, and another page takes some leafing.',
    ),
  ),
  661: primer(
    'Memory is divided into banks. While one bank opens a row, another can do the same.',
    rank(
      'Two requests arrive together. Rank these cases from fastest to slowest.',
      'Same bank, same open row|Two banks, new rows in both|Same bank, two different rows',
      ['Fastest', 'Slowest'],
      'Which work can overlap, and which has to queue?',
      'In the last case, the second row can’t open until the first is closed. Spreading data over banks avoids that.',
    ),
  ),
  663: primer(
    'A long pipe holds a lot of water. To keep a fast but distant memory busy, many requests must be under way at once.',
    place(
      'A request takes 60 ns, and memory can deliver one line every 10 ns. How many requests must be under way to keep it busy?',
      [1, 12, 6],
      ' requests',
      'How many lines could be delivered while you wait for one?',
      'Six. With a single request at a time, you’d use a sixth of what you paid for.',
    ),
  ),
  // Address Translation and I/O
  665: primer(
    'A virtual address is split in two. The page part gets translated, and the offset is left alone.',
    fill(
      'Pages are 4,096 bytes long. In hex, the last three digits are the offset.',
      'Virtual address 0x5A3C is page [5], offset [A3C]. If page 5 is in frame 9, the real address is 0x[9A3C].',
      '5A3|95A3|3C',
      'Three hex digits are 12 bits, and 2¹² is 4,096.',
      'Just swap the front part. The offset stays the same, because pages and frames are the same size.',
    ),
  ),
  666: primer(
    'Translating an address takes several steps. The TLB remembers recent answers so that they can be skipped.',
    rank(
      'Rank these reads by how long they take.',
      'TLB hit, data in the cache|TLB hit, data in memory|TLB miss, data in memory|Page is on disk',
      ['Quickest', 'Slowest'],
      'Count the trips to memory. The disk is far slower than all of them.',
      'A TLB hit and a cache hit are different kinds of luck. You need both for a really fast read.',
    ),
  ),
  667: primer(
    'A page table with several levels saves space. The price is one trip to memory for each level.',
    sketch(
      'Nothing is cached. Sketch the number of memory reads for one load, by the number of table levels. The top of the chart means 6.',
      '1|2|3|4|5',
      '35689',
      ['Levels', 'Memory reads'],
      'One for each level, plus the data itself.',
      '2, 3, 4, 5, 6. With four or five levels, a machine without a TLB would spend most of its time looking up addresses.',
      1,
    ),
  ),
  669: primer(
    'Some addresses don’t lead to memory. They lead to a device, and writing to them makes something happen.',
    sort(
      'Which of these behave like ordinary memory, and which like a device?',
      'Memory|Device',
      'You read back what you wrote>0|Reading twice gives the same value>0|Writing a 1 starts a motor>1|Each read returns the next key press>1',
      'Would skipping or repeating an access change anything?',
      'That’s why such addresses must not be cached. A remembered answer would hide the next key press.',
    ),
  ),
  671: primer(
    'Should the processor keep asking a device, or wait to be told? It depends on how often something happens.',
    match(
      'Match each device with a good approach.',
      'A sensor that reports once an hour=An interrupt|A network card at full speed=Asking in a loop|A disk that finishes in bunches=One interrupt for several results',
      'How many questions would go unanswered? How many interrupts would there be?',
      'Asking an hourly sensor would mean billions of pointless questions. A million interrupts a second would be no better.',
    ),
  ),
  // Multicore Coherence
  673: primer(
    'If two cores each keep a copy of the same value, one of them can change without the other noticing.',
    spot(
      'Without any coherence, tap the first moment at which a core works with an outdated value.',
      'A reads x, gets 0|B reads x, gets 0|A writes x = 1 in its cache|B reads x, gets 0|B writes x + 1',
      '3',
      1,
      'What should x be by then?',
      'B asked its own cache and got an old answer. Coherence means that A has to clear B’s copy before writing.',
    ),
  ),
  674: primer(
    'Each cache line has a state that says what a core may do with it: Modified, Shared or Invalid.',
    match(
      'Match each state with what is allowed.',
      'Modified=Read and write freely|Shared=Read only, others have it too|Invalid=Nothing, ask for it first',
      'Who else might have a copy?',
      'The rule behind it: many readers, or one writer, but never both. Libraries and locks work the same way.',
    ),
  ),
  675: primer(
    'Before a core may write to a shared line, all the other copies have to go.',
    rank(
      'A and B both hold a shared copy, and A wants to write. Put the steps in order.',
      'A asks for sole ownership|B throws its copy away|B confirms|A writes',
      ['First', 'Last'],
      'What could go wrong if A wrote before B had confirmed?',
      'The wait for confirmation is the real cost of sharing data between cores. Reading together is cheap, writing isn’t.',
    ),
  ),
  678: primer(
    'Cores own whole lines, not single variables. Two unrelated counters on one line can get in each other’s way.',
    sort(
      'Lines are 64 bytes long. Two threads write constantly. Which pairs slow each other down?',
      'Fight over a line|Leave each other alone',
      'Counters at bytes 0 and 8>0|Counters at bytes 40 and 56>0|Counters at bytes 0 and 64>1|Counters at bytes 60 and 128>1',
      'Divide each address by 64. Is it the same line?',
      'It’s called false sharing. The program is correct, and mysteriously slow. A few unused bytes in between fix it.',
    ),
  ),
  679: primer(
    'With many cores, you don’t want to ask everybody. A directory keeps track of who has a copy.',
    fill(
      'There are 64 cores. Cores 1 and 3 have a copy, and core 0 wants to write.',
      'Asking everyone means [63] messages. With the directory, [2] are enough.',
      '64|3|1',
      'Core 0 doesn’t have to ask itself.',
      'The bigger the machine, the more it saves. The directory itself takes up memory for every line, though.',
    ),
  ),
  // Memory Ordering and Atomics
  682: primer(
    'Threads can interleave in many ways. But each thread’s own steps stay in order.',
    sort(
      'A does X, then Y. B does Z. Which orders are possible under sequential consistency?',
      'Possible|Impossible',
      'X Y Z>0|X Z Y>0|Z X Y>0|Y X Z>1|Y Z X>1',
      'X has to come before Y. Z can go anywhere.',
      'Three valid orders out of six. With more steps, the number explodes, and that’s why bugs like these are so hard to catch.',
    ),
  ),
  683: primer(
    'A write doesn’t reach the other cores at once. It waits in a small buffer first, and only its own core can see it there.',
    match(
      'Core A has written x = 1, and it is still in A’s buffer. Before that, x was 0. Who sees what?',
      'A reads x=1, from its own buffer|B reads x=0, the old value|B reads x after the buffer is emptied=1, from the cache',
      'Who can look into A’s buffer?',
      'For a moment, two cores disagree about x. Most of the time it doesn’t matter. When it does, you need a fence.',
    ),
  ),
  684: primer(
    'Two threads each write one variable and then read the other. On real hardware, the result can be a surprise.',
    sort(
      'x and y start at 0. A: x = 1, then read y. B: y = 1, then read x. Which results are possible if there is one single order for everything?',
      'Possible|Impossible',
      'A reads 1, B reads 1>0|A reads 0, B reads 1>0|A reads 1, B reads 0>0|A reads 0, B reads 0>1',
      'Someone’s read comes last. What has already happened by then?',
      'By the last read, both writes are done, so it can’t return 0. Many real processors allow it anyway, because of store buffers.',
    ),
  ),
  685: primer(
    'To hand over a message, write it first and raise the flag afterward. The reader looks at the flag first.',
    rank(
      'Put the safe handover in order.',
      'Write the message|Raise the flag, with release|See the flag, with acquire|Read the message',
      ['First', 'Last'],
      'When does the reader know that the message is complete?',
      'Release and acquire tell the hardware not to reorder these steps. Without them, the flag may be seen before the message.',
    ),
  ),
  686: primer(
    'Adding one consists of a read, an addition and a write. Unless they are welded together, someone can slip in between.',
    fill(
      'A counter is at 5, and two cores each add one.',
      'With separate steps, the result may be [6]. With atomic additions, it is always [7].',
      '5|8|10',
      'What if both read 5?',
      'The plain version works nearly every time. That’s the nasty part, because your tests will pass.',
    ),
  ),
  // SIMD, GPUs and Accelerators
  689: primer(
    'One instruction can work on several numbers at once. Smaller numbers mean that more of them fit.',
    match(
      'A register is 256 bits wide. How many numbers of each size does it hold?',
      '64-bit numbers=4|32-bit numbers=8|16-bit numbers=16|8-bit numbers=32',
      'Divide 256 by the size.',
      'Half the precision, twice the speed. It’s the main reason why AI models like to run on 8-bit numbers.',
    ),
  ),
  690: primer(
    'The data rarely divides evenly. The last group has a few empty seats.',
    place(
      '18 numbers are processed eight at a time. How many seats stay empty in the last group?',
      [0, 8, 6],
      ' seats',
      'How many numbers are left after two full groups?',
      'Two numbers sit in a group of eight. A mask switches the six empty seats off. Without it, the program would read past the end of its data.',
    ),
  ),
  691: primer(
    'To add up many numbers in parallel, pair them off, then pair off the results, and so on.',
    place(
      '16 numbers, and as many adders as you like. How many rounds until there’s one sum?',
      [1, 15, 4],
      ' rounds',
      '16, 8, 4, …',
      '16 → 8 → 4 → 2 → 1. One after the other, it would take 15 additions in a row. With a million numbers, it’s only 20 rounds.',
    ),
  ),
  692: primer(
    'GPU threads march in step. If they want to go different ways at a fork, they have to take turns.',
    fill(
      'Eight threads reach an “if”. Five take one side and three the other. Each side takes 10 cycles.',
      'The first side runs with [5] threads working and [3] waiting. Then they swap. Both sides together take [20] cycles.',
      '8|10|15',
      'Can both sides run at once?',
      'If all eight had gone the same way, it would have taken 10 cycles. Graphics cards don’t care for indecision.',
    ),
  ),
  693: primer(
    'When the lanes of a GPU ask for neighboring data, a single trip can serve them all.',
    sort(
      'A trip fetches one aligned block of 16 bytes. How many trips does each group of reads need?',
      '1 trip|2 trips|4 trips',
      'Bytes 0, 4, 8, 12>0|Bytes 32, 36, 40, 44>0|Bytes 8, 12, 16, 20>1|Bytes 0, 16, 32, 48>2',
      'Blocks begin at 0, 16, 32, 48.',
      'The third one is just as compact, but it straddles a border. The last one wastes three quarters of each trip.',
    ),
  ),
  // Design a Faster Computer
  697: primer(
    'Some programs compute a lot with each byte they load. Others mostly move data around.',
    rank(
      'Rank these by operations per byte.',
      '64 operations, 8 bytes|16 operations, 8 bytes|8 operations, 8 bytes|2 operations, 16 bytes',
      ['Most computing', 'Most moving'],
      'Divide the operations by the bytes.',
      '8, 2, 1 and 0.125. For those at the bottom, a faster processor would do nothing at all. They are waiting for memory.',
    ),
  ),
  698: primer(
    'A program runs only as fast as the tighter of two limits: how fast you compute, and how fast data arrives.',
    sketch(
      'Memory delivers 20 GB/s and the chip can do 80 operations per nanosecond. Sketch the best speed by operations per byte.',
      '1|2|4|8|16',
      '25999',
      ['Operations per byte', 'Speed'],
      'It grows with the operations per byte, until the chip is at its limit.',
      '20, 40, then 80 and no more. Because of its shape, this is called the roofline model.',
      1,
    ),
  ),
  699: primer(
    'Before you improve a program, look at where the time goes.',
    build(
      'A loop takes 100 cycles. You cut the cache stalls in half. Which parts make up the new time?',
      'Computing:40|Stalls, as before:60|Stalls, halved:30',
      70,
      ' cycles',
      'Computing takes as long as it did before.',
      '70 instead of 100. Doubling the computing speed would have given 80. The larger part is usually the better target.',
    ),
  ),
  701: primer(
    'An improvement in one place can cost you something elsewhere. Only the total time counts.',
    match(
      'Time for each instruction is cycles divided by clock rate. Match each design.',
      '2 cycles at 2 GHz=1 ns|1.5 cycles at 1.5 GHz=Also 1 ns, nothing gained|1.5 cycles at 2 GHz=0.75 ns|2 cycles at 4 GHz=0.5 ns',
      'Divide the cycles by the gigahertz.',
      'The second design has fewer cycles and is no faster, because the bigger cache slowed down the clock.',
    ),
  ),
  702: primer(
    'Extra cores help only with the part that can be shared.',
    fill(
      'A task takes 100 ms, and 20 of them can’t be shared. Use 4 cores.',
      'The other 80 ms become [20]. Altogether it takes [40] ms. With endless cores, it would still take [20].',
      '25|100|0',
      'Divide only the 80 by four.',
      'Four cores, and it’s 2.5 times as fast. Beyond that, the lonely 20 ms at the start is all that matters.',
    ),
  ),
}
