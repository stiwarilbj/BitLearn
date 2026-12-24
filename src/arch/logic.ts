import {
  p,
  tune,
  bits,
  bars,
  word,
  field,
  swap,
  tracks,
  signed,
  signal,
  gate,
  line,
  bin,
  pick,
} from './tools.ts'
export const logic = [
  p(
    'Light Up a Number',
    'Each switch stores one bit, either 0 or 1. Flip the switches marked 8 and 2 on. What number lights up?',
    'Binary assigns a power of two to each position. Each active switch contributes its weight exactly once.',
    tune('Number', 15, 13, (x) =>
      bits(x, 'Tap a bit or move the slider. The active weights add up to ' + x + '.', 4, true),
    ),
    'Build 13 by turning on the right bits.',
    '8 + 4 + 1 makes 13. The 2 switch stays off, giving 1101.',
  ),
  p(
    'How Many Patterns?',
    'You add one wire to a bus carrying three independent bits. What happens to its number of patterns?',
    'Every extra bit splits each choice into two. Four wires have 16 possible patterns, including zero.',
    tune('Wires', 8, 5, (x) =>
      bars(
        'Patterns|Required',
        [2 ** x, 26],
        'With ' + x + ' wires, the highest unsigned code is ' + (2 ** x - 1) + '.',
      ),
    ),
    'Use the fewest wires that can name 26 letters.',
    'Four bits cover 16 codes. Five cover 32, leaving six codes unused.',
  ),
  p(
    'From Bits to Hex',
    'A hexadecimal digit runs from 0 through F. How many binary positions does one hex digit replace?',
    'Four bits encode all 16 possibilities. A byte of eight bits therefore fits in two hex digits.',
    tune(
      'Byte',
      255,
      165,
      (x) =>
        word(
          [field(x >> 4, 4, 'High digit'), field(x, 4, 'Low digit')],
          'Hex 0x' + x.toString(16).padStart(2, '0').toUpperCase() + ' · Decimal ' + x,
          true,
        ),
      64,
    ),
    'Flip the bits to build the byte 0xA5.',
    'A is 1010 and 5 is 0101. Their place values give 10 × 16 + 5 = 165.',
  ),
  p(
    'Reading the Same Byte',
    'A register contains 01000001. What determines whether it means the integer 65 or the letter A?',
    'A physical byte has no inherent type. A character decoder and an integer display can give the same pattern different meanings.',
    swap('Unsigned|ASCII|Two hex digits', 1, (x) =>
      bits(65, ['65', 'A', '41'][x] + ' · Same eight bits, different reader.', 8),
    ),
    'Choose the reader that displays an uppercase letter.',
    'ASCII assigns the code 65 to A. Hexadecimal 41 names that same code in base 16.',
  ),
  p(
    'Byte Order',
    'A 16-bit value is 0x1234. A little-endian machine puts which byte at the lower address?',
    'Byte order tells the processor how significance maps onto consecutive addresses. Each byte keeps its internal bit order.',
    swap('Little-endian|Big-endian', 1, (x) =>
      tracks(
        'Address|Byte',
        ['20 21 22 23', x ? 'CA FE 01 23' : '23 01 FE CA'],
        'The register holds 0xCAFE0123. Addresses increase to the right.',
      ),
    ),
    'Place CA at address 20 while preserving the register value.',
    'Big-endian starts with the most significant byte CA. Naming the order matters when machines exchange raw bytes.',
  ),
  p(
    'A Negative Weight',
    'In four-bit two’s complement the top bit has weight −8. What signed value does 1101 encode?',
    'The top bit subtracts 8 when set. The same pattern read unsigned adds 8 instead, a difference of 16.',
    tune('Raw code', 15, 10, (x) =>
      word(
        [field(x >> 3, 1, 'Sign'), field(x, 3, 'Low bits')],
        'Unsigned weights below · signed value ' + signed(x) + ' · unsigned value ' + x,
        true,
      ),
    ),
    'Represent −6 in four-bit two’s complement.',
    'The pattern 1010 combines −8 and 2. A four-bit signed integer spans −8 to 7.',
  ),
  p(
    'Making a Word Wider',
    'How can a processor widen the signed pattern 1011 from four to eight bits without changing its value?',
    'Sign extension preserves a two’s complement value. Zero extension would reinterpret this input as positive eleven.',
    swap('Zero extend|Shift left|Sign extend', 2, (x) =>
      bits([14, 224, 254][x], 'Start at 1110 · signed result ' + signed([14, 224, 254][x], 8), 8),
    ),
    'Widen 1110 while preserving its signed meaning.',
    '11111110 means −2. The extra ones supply exactly the correction required by the heavier sign bit.',
  ),
  p(
    'Put it together · Pack a Pixel',
    'A tiny display packs red, green and blue into 3, 3 and 2 bits. Which channel has the fewest distinct levels?',
    'Packing assigns fields to different parts of one word. Red and green each have eight possible levels while blue has four.',
    tune('Pixel', 255, 177, (x) =>
      word(
        [field(x >> 5, 3, 'Red'), field(x >> 2, 3, 'Green'), field(x, 2, 'Blue')],
        'Red ' + (x >> 5) + ' · Green ' + ((x >> 2) & 7) + ' · Blue ' + (x & 3),
        true,
        'rgb(' +
          Math.round((255 * (x >> 5)) / 7) +
          ', ' +
          Math.round((255 * ((x >> 2) & 7)) / 7) +
          ', ' +
          85 * (x & 3) +
          ')',
      ),
    ),
    'Set red to 5, green to 4 and blue to 1 simultaneously.',
    'Joining 101, 100 and 01 gives 10110001. Shifting each field into position contributes 160, 16 and 1.',
  ),
  p(
    'Voltages Become Bits',
    'A receiver accepts up to 0.3 V as low and at least 0.7 V as high. What can it guarantee about 0.5 V?',
    'Real wires carry continuous voltages. A digital specification reserves a gap where different receivers might disagree.',
    tune('Tenths of a volt', 10, 7, (x) =>
      bars(
        'Input|Low limit|High limit',
        [x / 10, 0.3, 0.7],
        x <= 3 ? 'Guaranteed low' : x >= 7 ? 'Guaranteed high' : 'Outside the guaranteed ranges',
        ' V',
        1,
      ),
    ),
    'Find the smallest input guaranteed to read as 1.',
    'Seven tenths reaches the high threshold. A driver delivering 0.9 V has 0.2 V of high-side noise margin.',
  ),
  p(
    'The CMOS Inverter',
    'A high input closes the nMOS path to ground and opens the pMOS path to supply. Where does the output settle?',
    'A complementary pair pulls toward opposite rails. Charging or discharging the output capacitance takes time even in an inverter.',
    swap('Input 1|Input 0', 1, (x) =>
      signal(
        'Input|Conducting|Rail|Output',
        [String(1 - x), x ? 'pMOS' : 'nMOS', x ? 'Supply' : 'Ground', String(x)],
        1,
        'An ideal settled inverter has one conducting path.',
      ),
    ),
    'Connect the output to the positive supply.',
    'Low gate voltage enables the pMOS pull-up and disables the nMOS pull-down. The output becomes high.',
  ),
  p(
    'Two Switches in Series',
    'A lamp needs a closed path through A and then B. When does it light?',
    'An AND gate implements this rule. In CMOS, series nMOS devices pulling an output low give an inverted AND called NAND.',
    swap('00|01|10|11', 3, (x) => gate('AND', x, 'Green carries 1. The lamp shows the output.')),
    'Energize the AND output.',
    '11 is the only row with a complete series path.',
  ),
  p(
    'Parallel Paths',
    'Two independent buttons can ring a bell. Pressing both still rings it. Which gate fits?',
    'Inclusive OR accepts either input or both. Parallel switches give charge more than one way through.',
    swap('00|01|10|11', 2, (x) => gate('OR', x, 'Left digit controls A. Right digit controls B.')),
    'Ring the bell while keeping B off.',
    '10 completes the upper path alone. Swapping A and B would still ring the bell.',
  ),
  p(
    'A Difference Detector',
    'Two sensors report the same value. What does their exclusive OR produce?',
    'XOR is 1 for 01 and 10. Across a word it marks every position where two inputs differ.',
    swap('11|10|00|01', 3, (x) => gate('XOR', [3, 2, 0, 1][x], 'Watch the lamp as the sensors change.')),
    'Make the lamp glow with the first sensor low.',
    'The second sensor must be high. Each output bit in a bitwise XOR follows this same rule.',
  ),
  p(
    'A Gate That Builds Gates',
    'Connect both inputs of a NAND gate to one switch. What circuit have you made?',
    'AND of identical inputs copies the input. NAND then flips it. Cascading two NAND stages can recover AND, making NAND a useful universal building block.',
    swap('00|01|10|11', 3, (x) => gate('NAND', x, 'Output is the inverse of A AND B.')),
    'Force the NAND output low.',
    'Both nMOS devices must conduct to pull the output down. Every other row leaves a pull-up path.',
  ),
  p(
    'Choose a Wire',
    'A multiplexer routes one of eight data inputs onto a shared output. How many binary select bits does it need?',
    'Three bits choose among eight inputs. Each data input can itself be a whole bundle of wires.',
    tune('Select', 7, 5, (x) =>
      line(
        'Port',
        '9 4 0 7 2 6 8 1',
        'Code ' + bin(x, 3) + ' routes ' + [9, 4, 0, 7, 2, 6, 8, 1][x] + ' to the output.',
        x,
      ),
    ),
    'Route the value 6 to the output using a zero-based port number.',
    'Code 101 selects port five. A decoder could turn that code into one active enable among eight.',
  ),
  p(
    'Put it together · Build a Half Adder',
    'Two single-bit inputs are both 1. Their sum is binary 10. Which gate produces the low bit for every input pair?',
    'XOR gives the low sum and AND gives the carry. Together they form a half adder with no incoming carry.',
    pick(
      '00|01|10|11',
      '12',
      tracks(
        'A|B|Sum|Carry',
        ['0 0 1 1', '0 1 0 1', '0 1 1 0', '0 0 0 1'],
        'Each column describes one input pair.',
      ),
    ),
    'Select every pair giving a one in the sum and zero in the carry.',
    '01 and 10 each total one. The pair 11 moves its contribution into the next column.',
  ),
]
