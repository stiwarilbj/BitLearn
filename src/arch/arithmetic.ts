import {
  positive,
  p,
  tune,
  signal,
  scope,
  reg,
  line,
  budget,
  swap,
  order,
  tracks,
  bin,
  pick,
  signed,
  bits,
  bars,
} from './tools.ts'
export const arithmetic = [
  p(
    'When a Wire Remembers',
    'A combinational circuit sees the same settled inputs twice. Can it distinguish the two visits?',
    'A sequential circuit also uses history. Feeding a stored result into the next computation lets a counter advance even with a constant enable.',
    tune('Tick', 6, 4, (x) =>
      signal(
        'Old state|Increment|Next state',
        [String(x % 4), '+1', String((x + 1) % 4)],
        2,
        'Two-bit counter · each edge stores the next state.',
      ),
    ),
    'Find the first tick after zero where the old state is zero again.',
    'The counter wraps after four edges. Feedback through a register keeps successive updates separate.',
  ),
  p(
    'A Transparent Latch',
    'A high-level latch is open. Its input rises halfway through this high interval. What happens after the gate delay?',
    'An open latch tracks its input. Closing it captures the last stable value until the next open interval.',
    tune('Sample', 7, 4, (x) =>
      scope(
        'Open|Input|Output',
        ['01110011', '00101110', '00100010'],
        x,
        'Ideal latch · levels within each time slot.',
      ),
    ),
    'Find the first sample with a high input held out by a closed latch.',
    'At sample 4 the latch retains zero, even though the input has risen. At sample 6 it opens again.',
  ),
  p(
    'Capture on an Edge',
    'A rising-edge flip-flop sees a falling clock edge. With no asynchronous controls, what does it do?',
    'The input can change many times between rising edges. The stored output waits for a sampling event.',
    tune('Sample', 7, 3, (x) =>
      reg(
        '00111100',
        '11111111',
        x,
        'Data is established before the indicated edge. High is the upper level.',
      ),
    ),
    'Find the first rising edge that stores 1.',
    'Clock rises at 1, 3, 5 and 7. Data was still zero at 1, then settled high before 3.',
  ),
  p(
    'A Write Enable',
    'A register receives new data at a rising edge with enable low. What is visible afterward?',
    'An enable chooses between a fresh value and the register’s previous contents. This lets many registers share one clock.',
    tune('Sample', 7, 5, (x) =>
      reg('11000011', '11001111', x, 'Enable and data are stable before each rising edge.'),
    ),
    'Find the first edge that successfully clears the stored 1.',
    'At 3 the low input is ignored. At 5 the input is still low and writing is enabled.',
  ),
  p(
    'Setup and Hold',
    'A flip-flop requires data stable for 2 ns before an edge and 1 ns after. What is that total window?',
    'Setup protects the approach to the edge. Hold protects the departure. Violating either can leave a flip-flop temporarily undecided.',
    tune('Arrival in ns', 10, 6, (x) =>
      line(
        'Time',
        '0 1 2 3 4 5 6 7 8 9 10',
        'Edge at 8 ns · ' + (x <= 6 ? 'setup met' : 'too late for this edge'),
        x,
      ),
    ),
    'Choose the latest safe arrival for the edge at 8 ns, assuming data stays stable afterward.',
    '8 − 2 = 6 ns. A faster clock reduces setup time available along a path.',
  ),
  p(
    'The Critical Path',
    'Two parallel paths take 3 and 7 ns to settle. Ignoring register overhead, which limits the clock?',
    'The latest required value sets the minimum period. Serial delays add, while independent parallel paths compete for the maximum.',
    positive(
      'Period in ns',
      12,
      9,
      (x) =>
        budget('Launch|Logic|Setup', [1, 7, 1], x, 'Allow one nanosecond at each register boundary.'),
      4,
    ),
    'Find the shortest period covering all three delays.',
    'Clock-to-output, propagation and setup sum to 9 ns. A separate minimum-delay check is needed for hold.',
  ),
  p(
    'A State Machine',
    'A door unlocks only after the sequence A then B. What must survive the pause between presses?',
    'A finite state machine compresses the past into a state. Logic uses that state and the current input to choose the next state.',
    swap('B B|A A|B A|A B', 3, (x) =>
      line(
        'State',
        ['Idle Idle Idle', 'Idle Armed Armed', 'Idle Idle Armed', 'Idle Armed Open'][x],
        'One state before input and one after each key.',
      ),
    ),
    'Reach Open in exactly two key presses from Idle.',
    'A moves Idle to Armed. Only B arriving while Armed opens the door.',
  ),
  p(
    'Put it together · Cross a Clock Boundary',
    'A slow status bit arrives from an unrelated clock domain. Why pass it through two destination flip-flops?',
    'A second stage reduces the probability of an unsettled level reaching logic. It cannot guarantee zero risk or preserve an arbitrary multi-bit word.',
    order(
      'Use stable output|Sample in first stage|Wait for settling|Sample in second stage',
      '1230',
      tracks(
        'Source|First|Second',
        ['0 1 1 1', '0 ? 1 1', '0 0 0 1'],
        'A single persistent level crosses into the new domain.',
      ),
    ),
    'Arrange the synchronizer events for a persistent status bit.',
    'Sample, leave resolution time, resample, then consume. Short events may need a handshake to remain visible.',
  ),
  p(
    'Three Bits Enter',
    'A full adder takes two inputs and a carry-in. If all three equal 1, what pair comes out as carry and sum?',
    'The sum bit records parity. The carry bit records whether at least two inputs are high.',
    tune('Input code', 7, 6, (x) => {
      const n = (x >> 2) + ((x >> 1) & 1) + (x & 1)
      return signal(
        'A B Cin|Total|Carry|Sum',
        [bin(x, 3), String(n), String(n >> 1), String(n & 1)],
        2,
        'The last input is the carry from the previous column.',
      )
    }),
    'Set A and B high and Cin low to generate a carry with zero sum.',
    '110 supplies two ones. The value 2 becomes carry 1 and sum 0.',
  ),
  p(
    'A Ripple of Carries',
    'Adding 1 to 0111 changes how many of the four result bits?',
    'Each trailing one turns to zero and passes a carry left. The first zero absorbs it and becomes one.',
    tune('Addend', 15, 15, (x) =>
      tracks(
        'Input|Add one|Result',
        [
          bin(x).split('').join(' '),
          '0 0 0 1',
          bin(x + 1)
            .split('')
            .join(' '),
        ],
        'Carry out = ' + Number(x === 15),
      ),
    ),
    'Send a carry all the way out of a four-bit incrementer.',
    '1111 + 1 needs five bits. The four stored bits wrap to zero.',
  ),
  p(
    'Carry Lookahead',
    'A column has A = 1 and B = 0. What happens to its incoming carry?',
    'With propagate P = A XOR B and generate G = A AND B, the next carry is G OR (P AND Cin). Groups can compute these signals in parallel.',
    pick(
      '00|10|11|01',
      '13',
      tracks(
        'Pair|Action',
        ['00 01 10 11', 'Kill Pass Pass Make'],
        'Each action describes the outgoing carry.',
      ),
    ),
    'Select every pair whose carry out equals carry in for both possible inputs.',
    'Exactly one high operand makes P true and G false. Lookahead trades extra wiring for a shorter dependency chain.',
  ),
  p(
    'Subtract by Adding',
    'What turns a binary word into its additive inverse at the same width?',
    'Adding one more wraps that all-ones sum to zero. The ALU can invert B and set the first carry-in to perform A − B.',
    tune('B', 15, 6, (x) =>
      signal(
        'A|Invert B|Carry in|Low sum',
        ['1001', bin(15 - x), '1', bin(9 - x)],
        1,
        'Four-bit result = ' + ((9 - x) & 15),
      ),
    ),
    'Use subtraction to turn 9 into 3.',
    'Invert 0110 to get 1001. Adding 9 + 9 + 1 gives 19, whose low four bits are 3.',
  ),
  p(
    'Two Kinds of Overflow',
    'Four-bit 0111 + 0001 produces 1000. Which warning applies?',
    'Unsigned eight fits. Signed seven plus one crosses the positive limit, so the resulting sign is inconsistent with both operands.',
    swap('7 + 1|15 + 1|2 + 1', 1, (x) => {
      const a = [7, 15, 2][x]
      return signal(
        'A|B|Result|Carry',
        [bin(a), '0001', bin(a + 1), String(+(a === 15))],
        2,
        'Signed inputs · ' + signed(a) + ' and 1. Signed result · ' + signed((a + 1) & 15),
      )
    }),
    'Cause an unsigned carry without signed overflow.',
    '1111 is −1 when signed. Adding one gives zero, while unsigned 15 + 1 loses a high bit.',
  ),
  p(
    'Shift and Fill',
    'Arithmetic right shift copies the sign bit. What does one such shift do to signed 1100?',
    'Signed −4 becomes −2. A logical right shift instead fills zeros, useful for unsigned quantities and field extraction.',
    swap('Logical right|Left|Arithmetic right', 2, (x) =>
      bits([5, 6, 13][x], 'Input 1011 · signed output ' + signed([5, 6, 13][x])),
    ),
    'Shift signed −5 right by one while preserving its sign.',
    '1101 equals −3. Arithmetic right shift rounds down, which differs from division rounded toward zero.',
  ),
  p(
    'Multiply in Pieces',
    'A multiplier sees 0101 as the second operand. Which shifted copies of the first operand does it add?',
    'Binary multiplication forms one partial product per set bit. A tree of adders can reduce several partial products concurrently.',
    tune('Multiplier', 15, 11, (x) =>
      bars(
        '×1|×2|×4|×8',
        [1, 2, 4, 8].map((k) => (x & k ? 3 * k : 0)),
        'Multiplicand 3 · partial products total ' + 3 * x,
      ),
    ),
    'Make the partial products sum to 33.',
    '1011 selects 3, 6 and 24. Four-bit factors can need eight result bits.',
  ),
  p(
    'Put it together · Build a Saturating ALU',
    'An unsigned four-bit brightness control is already at 14. Adding 5 should clamp at maximum. Which result is correct?',
    'Wraparound would turn a bright pixel dark. Saturation uses the carry signal to select all ones when the true sum exceeds 15.',
    order(
      'Select maximum on carry|Compute widened sum|Write four bits|Inspect carry',
      '1302',
      signal(
        'Input|Boost|Wide sum|Ceiling',
        ['1110', '0101', '10011', '1111'],
        2,
        'The carry drives a selector before writeback.',
      ),
    ),
    'Order the data dependencies of the saturating addition.',
    'The widened sum supplies both the low result and its carry. The selector chooses the ceiling before the result is stored.',
  ),
]
