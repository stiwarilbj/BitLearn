import {
  p,
  tune,
  bin,
  signal,
  word,
  field,
  mini,
  bars,
  swap,
  line,
  bits,
  pick,
  ribbon,
  budget,
  order,
  tracks,
} from './tools.ts'
export const numbers = [
  p(
    'Fractions in Binary',
    'The first two places after a binary point weigh one half and one quarter. What is 0.11 in base two worth?',
    'Every position to the right halves the previous weight. A fixed number of places gives a uniform grid of representable values.',
    tune('Sixteenths', 15, 10, (x) =>
      signal(
        'Binary fraction|Decimal',
        ['0.' + bin(x), String(x / 16)],
        0,
        'Weights are ½, ¼, ⅛ and 1/16.',
      ),
    ),
    'Represent five eighths exactly.',
    '0.1010 combines ½ and ⅛. Ten sixteenths is another name for that same fraction.',
  ),
  p(
    'Float the Point',
    'Which normalized binary expression equals 110.1₂?',
    'A floating-point number separates significant digits from scale. Normalization makes that leading one predictable, so a format can omit it.',
    tune('Exponent', 5, 3, (x) =>
      signal(
        'Significand|Scale|Value',
        ['1.101₂', '× ' + 2 ** x, String(1.625 * 2 ** x)],
        1,
        'The significand is fixed at 1.625.',
      ),
    ),
    'Make the same significand represent 13.',
    'Scaling 1.625 by eight moves the binary point three places right.',
  ),
  p(
    'Decode an Exponent',
    'Our tiny format uses a three-bit exponent with bias 3. What power does stored exponent 5 select for a normal number?',
    'A bias allows unsigned exponent codes to name negative and positive powers. The two extreme codes have special meanings.',
    tune('Stored exponent', 7, 2, (x) =>
      word(
        [field(0, 1, 'Sign'), field(x, 3, 'Scale'), field(8, 4, 'Fraction')],
        '1.5 significand for normals · ' + mini(x * 16 + 8).kind + ' · ' + mini(x * 16 + 8).label,
      ),
    ),
    'Scale the normal significand 1.5 to 0.75.',
    'Stored exponent 2 means a true exponent of −1. Multiplication by one half gives 0.75.',
  ),
  p(
    'Distance Between Neighbors',
    'With four stored fraction bits, what happens to normal spacing when the binary exponent rises by one?',
    'Floating point spends more absolute precision near zero. Within a normal exponent range the gap is constant, then it doubles at the next power of two.',
    tune('Exponent', 3, 2, (x) =>
      bars('Lower|Next', [2 ** x, (2 ** x * 17) / 16], 'One step = ' + 2 ** x / 16),
    ),
    'Find a spacing of exactly one quarter.',
    'Around 4 the next number is 4.25. Four bits of fraction resolve sixteenths of a scale of four.',
  ),
  p(
    'When Addition Loses a Bit',
    'A machine rounds to the nearest representable value. What can happen to a tiny positive increment smaller than half the next gap?',
    'The adder aligns exponents first. A small operand may fall almost entirely below the precision retained when rounding the sum.',
    swap('4 + 0.1|4 + 0.125|4 + 0.2', 2, (x) =>
      line(
        'Grid',
        '4 4.25 4.5',
        'Exact sum ' + [4.1, 4.125, 4.2][x] + ' · nearest, ties to even',
        x === 2 ? 1 : 0,
      ),
    ),
    'Choose the addition that rounds up to 4.25.',
    '4.2 is closer to 4.25. The midpoint 4.125 rounds to 4 because its retained low bit is even.',
  ),
  p(
    'Gradual Underflow',
    'Our smallest normal is 0.25. How can the format represent smaller positive numbers?',
    'Subnormals replace the implicit leading one with zero. The step stays fixed as significant bits gradually disappear near zero.',
    tune('Raw code', 20, 15, (x) => bits(x, mini(x).kind + ' · ' + mini(x).label, 8)),
    'Find the largest positive subnormal before the first normal.',
    'With exponent code zero and fraction 1111, the value is 15/64. Code 16 starts the normal range at 16/64.',
  ),
  p(
    'Exceptional Patterns',
    'With IEEE-style reserved exponents, all exponent bits are 1 and the fraction is nonzero. What does the word represent?',
    'NaN represents an invalid numerical result such as zero divided by zero under default IEEE behavior. A sign and a zero fraction with the maximal exponent encode infinity.',
    swap('01101111|11110000|01110001', 1, (x) => {
      const v = [111, 240, 113][x]
      return word(
        [field(v >> 7, 1, 'Sign'), field(v >> 4, 3, 'Exponent'), field(v, 4, 'Fraction')],
        mini(v).label,
      )
    }),
    'Choose the pattern for negative infinity.',
    'A sign of 1, exponent 111 and fraction 0000 produce negative infinity in this teaching format.',
  ),
  p(
    'Put it together · Encode a Negative Fraction',
    'How do you change the sign of a normal floating-point number while keeping its magnitude?',
    'The sign multiplies the magnitude by +1 or −1. Exponent and stored fraction are unchanged.',
    tune(
      'Raw byte',
      255,
      200,
      (x) =>
        word(
          [field(x >> 7, 1, 'Sign'), field(x >> 4, 3, 'Exponent'), field(x, 4, 'Fraction')],
          mini(x).kind + ' · value ' + mini(x).label,
          true,
        ),
      48,
    ),
    'Build −3 using one sign bit, bias 3 and four fraction bits.',
    '−1.5 × 2¹ uses sign 1, exponent code 100 and fraction 1000. The packed byte is 11001000.',
  ),
  p(
    'What an ISA Promises',
    'Two processors execute the same instruction set architecture. What must agree for a defined integer add with identical inputs?',
    'An ISA specifies registers, operations and visible effects. Different microarchitectures can honor it with different pipelines or circuitry.',
    pick(
      'Register effects|Cache size|Instruction meaning|Number of adders',
      '02',
      ribbon(
        'One program, two implementations',
        'Program|ISA|Core A or B',
        'Both cores run the same supported instructions.',
        [1],
        true,
      ),
    ),
    'Choose the two properties that software can rely on from this ISA contract.',
    'Register updates and instruction semantics are visible. Cache capacity and adder count can change between cores.',
  ),
  p(
    'Instruction Fields',
    'A teaching CPU uses an eight-bit instruction with a two-bit opcode. How many primary operations can it name?',
    'The opcode directs the control circuit. The remaining six bits can name any of 64 byte locations.',
    tune('Instruction', 255, 137, (x) =>
      word(
        [field(x >> 6, 2, 'Operation'), field(x, 6, 'Operand')],
        ['LOAD', 'ADD', 'STORE', 'HALT'][x >> 6] + ' · operand ' + (x & 63),
        true,
      ),
    ),
    'Encode STORE with opcode 10 and operand 9.',
    '10 followed by 001001 gives 10001001. Decoding splits the byte at the same boundary.',
  ),
  p(
    'Registers Close to the ALU',
    'A register file contains 32 named registers. How many bits select one register?',
    'Five bits name 32 entries. An instruction with two source fields and one destination field may spend 15 bits on register names alone.',
    tune('Bits per name', 7, 4, (x) =>
      budget(
        'Source A|Source B|Target|Opcode',
        [x, x, x, 4],
        16,
        'A separate 16-bit instruction format.',
      ),
    ),
    'Use the widest equal register fields that fit beside a four-bit opcode.',
    'Twelve bits remain, enough for three four-bit names. This format can name 16 registers.',
  ),
  p(
    'Literal or Address?',
    'An ADD-immediate instruction contains the number 6. Where does the second operand come from?',
    'Embedding a small constant avoids a data lookup. Its range depends on field width and the extension rule.',
    swap('Memory|Register|Immediate', 2, (x) =>
      signal(
        'Accumulator|Source|Sum',
        ['10', ['23', '7', '6'][x], String([33, 17, 16][x])],
        1,
        'Memory[6] = 23 · R6 = 7 · literal = 6',
      ),
    ),
    'Add six to the accumulator without another operand lookup.',
    'The literal reaches the adder directly, giving 16. The other interpretations fetch different values.',
  ),
  p(
    'Base Plus Offset',
    'A load reads four-byte elements from a byte-addressed array. Which offset selects element 3, counting from zero?',
    'Address arithmetic scales an index into bytes, then adds a base address. A load reads the value found there.',
    tune('Element index', 7, 5, (x) =>
      signal(
        'Base|Byte offset|Address',
        ['64', String(4 * x), String(64 + 4 * x)],
        1,
        'Each element occupies four consecutive bytes.',
      ),
    ),
    'Reach the element beginning at byte 84.',
    '84 − 64 gives 20 bytes, or five four-byte strides.',
  ),
  p(
    'An Instruction Pointer',
    'A machine fetches one four-byte instruction at address 100. Without a jump, which instruction address follows?',
    'The program counter, or PC, selects the next instruction to fetch. Sequential execution advances by the encoded length.',
    tune('Instructions', 6, 4, (x) =>
      line('PC', '100 104 108 112 116 120 124', 'Next fetch at ' + (100 + 4 * x), x),
    ),
    'Advance from 100 until the next fetch is at 116.',
    'Four instructions consume 16 bytes. A variable-length instruction set must determine each length before advancing.',
  ),
  p(
    'Relative Branches',
    'An ISA adds a signed byte displacement to the current instruction address. Which displacement goes from 40 back to 28?',
    'Relative addressing lets a loop move with the program. Architectures differ on the base and the unit of displacement.',
    swap('−4|−8|−16|+16', 2, (x) =>
      signal(
        'PC|Offset|Target',
        ['40', String([-4, -8, -16, 16][x]), String([36, 32, 24, 56][x])],
        2,
        'Use the current PC as the base.',
      ),
    ),
    'Jump back four instructions of four bytes each.',
    'A displacement of −16 bytes reaches address 24. Counting instructions without scaling would land at 36.',
  ),
  p(
    'Put it together · Decode a Program',
    'The teaching CPU uses 00 for LOAD, 01 for ADD, 10 for STORE and 11 for HALT. What does 01001001 do?',
    'The six low bits are 001001, or address 9. ADD reads that byte and combines it with the accumulator.',
    order(
      'STORE 10|HALT|ADD 9|LOAD 8',
      '3201',
      tracks(
        'PC|Byte',
        ['0 1 2 3', '08 49 8A C0'],
        'Program bytes in hexadecimal · start at address 0.',
      ),
    ),
    'Decode the four bytes into execution order.',
    '08 loads byte 8, 49 adds byte 9, 8A stores at 10, then C0 stops the processor.',
  ),
]
