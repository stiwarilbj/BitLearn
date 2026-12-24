import {
  positive,
  p,
  swap,
  signal,
  tune,
  trace,
  line,
  predict,
  tracks,
  pick,
  budget,
  bars,
  order,
} from './tools.ts'
export const execution = [
  p(
    'The Next Fetch',
    'A conditional branch might jump or fall through. What does fetch need before the comparison has finished?',
    'A conditional branch creates a control hazard. Waiting for the outcome loses fetch opportunities. Prediction risks work on a path that might be discarded.',
    swap('Fall through|Taken', 1, (x) =>
      signal(
        'Branch|Guess|Fetch',
        ['40', x ? 'T' : 'N', x ? '16' : '44'],
        2,
        'Four-byte branch at 40 · loop starts at 16.',
      ),
    ),
    'Fetch the loop body again before the branch resolves.',
    'A taken prediction and target 16 send fetch back to the loop start.',
  ),
  p(
    'A Fixed Guess',
    'A loop branch is taken seven times and then falls through once. How many correct guesses does always taken make?',
    'Loops often repeat the same direction many times. A fixed direction can do well on one pattern and badly on another.',
    tune('Taken prefix', 7, 5, (x) => trace('T'.repeat(x) + 'N'.repeat(8 - x), 0)),
    'Give an always-fall-through predictor exactly three correct guesses in eight tries.',
    'It succeeds only on N. Five taken outcomes leave three fall-through outcomes.',
  ),
  p(
    'One Bit of History',
    'A last-outcome predictor sees T, T, T, N. What will it predict for the next loop entry?',
    'A single bit remembers the outcome of the last visit. An exit can cause both an exit miss and a miss when the loop runs again.',
    tune('Index', 7, 4, (x) => trace('TTTNTTTN', 1, x, 1)),
    'Find the first incorrect guess immediately after an exit.',
    'Index 3 is the exit. Its N flips the stored direction, making the T at 4 a surprise.',
  ),
  p(
    'Two Bits of Patience',
    'A two-bit counter predicts taken in states 2 and 3. It starts at 3 and sees one N. What does it predict next?',
    'A saturating counter moves one step toward the observed direction and stops at either end. Two consecutive misses can overturn a strong prediction.',
    tune('Outcomes seen', 5, 2, (x) => {
      const s = predict('NNNTT'.slice(0, x), 2, 3).at(-1)?.state ?? 3
      return line('State', '0 1 2 3', 'Stream N N N T T · next guess ' + (s >= 2 ? 'T' : 'N'), s)
    }),
    'Find the earliest point when the next prediction becomes N.',
    'State 3 becomes 2, then 1. Only the second N crosses the threshold.',
  ),
  p(
    'Pattern Versus Last Outcome',
    'A branch alternates T and N forever. What goes wrong with predicting the last outcome?',
    'A history-based predictor can learn different decisions after T and after N. A single direction bit cannot express that correlation by simply repeating the last result.',
    swap('Last outcome|Always N|Two-bit', 1, (x) => trace('TNTNTN', [1, 0, 2][x], -1, x === 2 ? 1 : 0)),
    'Select the predictor that gets exactly three correct here. The last-outcome bit starts N and the two-bit counter starts at 1.',
    'Always N gets each N. The two-bit counter oscillates across its threshold and misses every time in this starting state.',
  ),
  p(
    'Where to Jump',
    'A prediction says taken. What other value allows fetch to redirect immediately?',
    'A branch target buffer associates a fetch address with a likely destination. An entry needs enough identity information to distinguish competing branch addresses.',
    tune('PC', 7, 5, (x) =>
      tracks(
        'PC|Target',
        ['0 1 2 3 4 5 6 7', '4 9 6 2 0 3 1 7'],
        'Lookup returns ' + [4, 9, 6, 2, 0, 3, 1, 7][x] + '.',
        x,
      ),
    ),
    'Find the branch whose cached target is address 3.',
    'The entry keyed by 5 supplies target 3. The CPU still verifies that prediction later.',
  ),
  p(
    'Discard the Wrong Path',
    'A branch resolves taken while two younger instructions from the other path are in flight. Which instructions must lose permission to retire?',
    'A flush invalidates younger speculative results. The processor restarts at the correct PC while preserving work preceding the branch.',
    pick(
      'Older ADD|Branch|Wrong LOAD|Wrong SUB',
      '23',
      line('Age', 'ADD BR LD SUB', 'Oldest on left · BR redirects.', 1),
    ),
    'Select exactly the entries to squash after BR redirects.',
    'LD and SUB came from the incorrect path. Neither may update architectural state.',
  ),
  p(
    'Put it together · Price a Prediction',
    'Twenty branches each have a 10% miss probability and each miss costs five cycles. How many extra cycles are expected?',
    'Misprediction cost depends on branch frequency, accuracy and recovery latency. A longer pipeline can turn rare mistakes into a large penalty.',
    tune('Misses', 10, 4, (x) =>
      budget('Base|Recovery', [100, 5 * x], 120, 'Twenty branches · five cycles per miss.'),
    ),
    'Find the greatest number of misses that fits 120 total cycles.',
    'Twenty spare cycles cover four recoveries. With twenty branches that requires at least 80% accuracy.',
  ),
  p(
    'Issue More Than One',
    'A core can issue two independent operations per cycle. With enough units, what is the minimum issue time for seven independent adds?',
    'Superscalar cores exploit instruction-level parallelism. Width is an upper bound because dependencies and resources can leave slots empty.',
    positive(
      'Issue width',
      6,
      3,
      (x) => bars('Operations|Slots', [11, 4 * x], 'Four issue cycles · eleven independent operations.'),
      1,
    ),
    'Find the smallest width that issues eleven operations in four cycles.',
    'Three slots per cycle give twelve positions. One slot is unused.',
  ),
  p(
    'Dataflow Beats Width',
    'Four dependent adds each take two cycles. Can four adders finish the chain in two cycles?',
    'Dataflow sets a lower bound on execution time. Four serial two-cycle operations still need eight cycles even with abundant resources.',
    positive(
      'Independent chains',
      4,
      2,
      (x) =>
        bars(
          'Serial|Split',
          [8, 2 * Math.ceil(4 / x)],
          'Distribute four adds evenly across independent chains.',
        ),
      1,
    ),
    'Use the fewest chains that cut the critical path to four cycles.',
    'Two chains of two adds each can proceed together when two units are available.',
  ),
  p(
    'Remove a False Dependency',
    'Two instructions write R5 but the second never reads the first result. What can remove the name conflict?',
    'Register renaming maps one architectural name to different physical destinations. It removes write-after-write and write-after-read constraints while preserving true dataflow.',
    swap('Reuse P2|Allocate P6|Erase P2', 1, (x) =>
      signal(
        'Earlier R5|Later R5|Old reader',
        [x === 2 ? 'Lost' : 'P2', x ? 'P6' : 'P2', x === 2 ? 'Lost' : 'P2'],
        1,
        'P2 holds a live old version. P6 is free.',
      ),
    ),
    'Give the new writer a free destination and preserve the old version.',
    'Fresh P6 receives the second result. Earlier consumers continue to refer to P2.',
  ),
  p(
    'Wake a Waiting Instruction',
    'A multiply needs physical registers P3 and P8. Only P3 is ready. What event supplies its missing operand?',
    'An issue queue tracks operand readiness. A matching completion wakes dependents that can compete for a suitable execution unit.',
    tune('Cycle', 5, 3, (x) =>
      tracks(
        'P3|P8|Ready',
        ['0 1 1 1 1 1', '0 0 0 1 1 1', '0 0 0 1 1 1'],
        'Both operands must be available.',
        x,
      ),
    ),
    'Find the earliest cycle the multiply is ready to issue.',
    'P3 arrives in cycle 1. P8 completes the pair in cycle 3.',
  ),
  p(
    'Finish Early, Retire Later',
    'A long load is oldest. A younger add has finished. Why can the add still be waiting?',
    'A reorder buffer holds speculative outcomes in age order. A delay at the head can block retirement while younger operations continue to execute.',
    tune('Cycle', 6, 5, (x) =>
      tracks(
        'Load|Add',
        [x >= 5 ? 'Done' : 'Wait', x >= 2 ? 'Done' : 'Wait'],
        'Retire in order, up to two per cycle.',
      ),
    ),
    'Find the first cycle when both results may retire together.',
    'The add has been ready since 2. Retirement must wait for the older load in cycle 5.',
  ),
  p(
    'Forward from a Store',
    'An older store has address 12 and data 7 buffered. A younger load reads the exact same word. What value must it receive if there are no other writers?',
    'Store-to-load forwarding supplies data before a buffered store reaches cache. Unknown addresses or partial overlaps may require waiting.',
    tune('Address', 7, 4, (x) =>
      line(
        'Buffered',
        '· · 9 · 6 · · ·',
        'Cache holds zero everywhere · load gets ' + (x === 2 ? 9 : x === 4 ? 6 : 0),
        x,
      ),
    ),
    'Read the value 6 directly from a pending store.',
    'Address 4 has a matching older store. Reading the cache alone would return stale zero.',
  ),
  p(
    'A Precise Exception',
    'The third instruction faults. Two older instructions finished, and a younger one also completed speculatively. What state should the handler see?',
    'In-order retirement can make an exception appear at a precise instruction boundary. Speculative completion by itself does not authorize a visible update.',
    pick(
      'First ADD|Second SUB|Faulting load|Younger OR',
      '01',
      line('Order', 'ADD SUB Fault OR', 'The faulting load has no partial effects.', 2),
    ),
    'Select the results allowed to commit before handling the fault.',
    'Both older operations belong to the committed prefix. The load and OR can be retried or discarded.',
  ),
  p(
    'Put it together · Reconstruct Retirement',
    'A two-wide retire unit sees entries A, B, C and D. A is done, B waits and C and D are done. How many can retire now?',
    'A can leave, but the blocked B prevents younger entries from passing. This is head-of-line blocking.',
    order(
      'Retire B and C|Retire D|Retire A|B becomes ready',
      '2301',
      tracks(
        'Entry|State',
        ['A B C D', 'Done Wait Done Done'],
        'B finishes just after the first retirement cycle.',
      ),
    ),
    'Retire as early as possible with two slots per cycle. Include B’s completion.',
    'Retire A alone, mark B ready, retire B and C together, then retire D.',
  ),
]
