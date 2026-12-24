import { positive, p, tune, budget, nums, tracks, bars, swap, sum, signal, fmt, order } from './tools.ts'
export const parallel = [
  p(
    'One Instruction, Many Lanes',
    'A 128-bit vector contains 32-bit integers. How many additions can one full vector add express?',
    'SIMD applies one operation to several lanes. Actual execution throughput depends on the hardware behind that architectural vector.',
    positive('Lanes', 8, 6, (x) => budget('Elements', [32 * x], 192, 'Each lane uses 32 bits.')),
    'Fill exactly 192 bits with equal-width 32-bit lanes.',
    'Six lanes fill the vector. Halving the element width would double the lane count.',
  ),
  p(
    'The Tail of a Vector',
    'Ten elements are processed four at a time. How many lanes are useful in the last group?',
    'A mask can disable lanes beyond the valid range. Correct masked memory operations must avoid unwanted accesses in disabled lanes.',
    tune('Elements', 8, 5, (x) =>
      tracks(
        'Lane|Mask',
        [
          '0 1 2 3 4 5 6 7',
          nums(8)
            .map((i) => Number(i < x))
            .join(' '),
        ],
        'An active lane has mask 1.',
      ),
    ),
    'Enable exactly the five valid lanes at the beginning of this group.',
    'A prefix mask of 11111000 activates lanes zero through four and excludes the remaining three.',
  ),
  p(
    'A Horizontal Reduction',
    'Eight independent numbers must become one sum. With enough parallel adders, how many pairwise levels suffice?',
    'A balanced tree performs seven additions but only three dependent stages. Floating-point reassociation can change rounding.',
    tune('Level', 5, 4, (x) =>
      bars(
        'Values left|Goal',
        [16 / 2 ** Math.min(x, 4), 1],
        'Start with sixteen values and combine pairs at each level.',
      ),
    ),
    'Find the first level with just one value remaining.',
    'The counts are 16, 8, 4, 2 and 1. The fourth level produces the result.',
  ),
  p(
    'A Group of GPU Threads',
    'A group issues one instruction for all currently active threads. What happens when threads take different paths?',
    'In a simple SIMT execution model, divergent paths run under different masks. Reconvergence lets lanes execute a shared path together again.',
    tune('Threads taking A', 8, 4, (x) =>
      tracks(
        'A mask|B mask',
        [
          nums(8)
            .map((i) => +(i < x))
            .join(' '),
          nums(8)
            .map((i) => +(i >= x))
            .join(' '),
        ],
        'Eight threads · equal work per path.',
      ),
    ),
    'Split the group so both paths use the same nonzero number of lanes.',
    'Four lanes take each path. Running both under masks uses half of the lane slots on each pass.',
  ),
  p(
    'Coalescing Requests',
    'Four GPU lanes read consecutive four-byte words starting at an aligned 16-byte boundary. How many 16-byte segments do they touch?',
    'A coalescer combines lane requests touching the same segment. Stride or misalignment can increase the number of transactions.',
    swap('Stride 4 words|Stride 2 words|Stride 1 word', 2, (x) => {
      const a = nums(4).map((i) => i * [16, 8, 4][x])
      return tracks(
        'Byte|Segment',
        [a.join(' '), a.map((v) => v >> 4).join(' ')],
        'Aligned base zero · 16-byte segments.',
      )
    }),
    'Make every lane access the same segment using distinct words.',
    'Addresses 0, 4, 8 and 12 all fall inside bytes 0–15.',
  ),
  p(
    'Hide a Memory Wait',
    'A GPU group waits on a long load. What lets the scheduler keep issuing useful work?',
    'Resident groups can take turns while others wait. Keeping many groups resident requires enough registers and local storage, and readiness still matters.',
    tune('Resident groups', 8, 4, (x) =>
      budget('Registers', [x * 32], 128, 'Each group reserves 32 registers in this small model.'),
    ),
    'Fit as many groups as the 128-register file permits.',
    'Four groups fit, assuming no other resource limit. A fifth would exceed capacity.',
  ),
  p(
    'Multiply and Accumulate',
    'A dot product multiplies four pairs and adds them into an initial accumulator. Counting a multiply and an add separately, how many operations do four multiply-accumulates represent?',
    'A fused multiply-add performs both operations with one final rounding for floating point. An accelerator can arrange many such units to reuse operands.',
    tune('Pairs', 4, 3, (x) =>
      signal(
        'Pairs used|Products|Sum',
        [String(x), [2, 6, 4, 8].slice(0, x).join('+') || '—', String(sum([2, 6, 4, 8].slice(0, x)))],
        2,
        'A = [1,3,2,4] · B = [2,2,2,2] · initial sum 0.',
      ),
    ),
    'Stop at the first prefix whose dot product is 12.',
    'The products 2, 6 and 4 sum to 12. The fourth pair would raise the sum to 20.',
  ),
  p(
    'Put it together · Feed the Accelerator',
    'A compute unit can execute 100 operations per second. Its link supplies ten bytes per second with two operations per byte. Which limit binds?',
    'The roofline model bounds throughput by the smaller of peak compute and bandwidth times arithmetic intensity. Reusing data raises that intensity.',
    tune('Operations per byte', 15, 10, (x) =>
      bars(
        'Compute|Link limit|Achievable',
        [100, 10 * x, Math.min(100, 10 * x)],
        'Throughput in operations per second.',
      ),
    ),
    'Find the smallest intensity that can reach the compute ceiling.',
    'At ten operations per byte the link supplies enough work for all 100 operations per second. Actual throughput can be lower.',
  ),
  p(
    'Decode the Workload',
    'A filter reads four bytes and writes four bytes for every sixteen operations. What is its arithmetic intensity at this memory interface?',
    'Arithmetic intensity depends on where traffic is measured. Cache reuse may change the bytes transferred at a deeper level.',
    tune('Operations', 24, 20, (x) =>
      bars('Work|Bytes', [x, 8], 'Intensity ' + fmt(x / 8) + ' operations per byte.'),
    ),
    'Reach 2.5 operations per byte while holding traffic fixed.',
    'Twenty operations divided by eight transferred bytes gives 2.5.',
  ),
  p(
    'Choose the Upgrade',
    'A kernel needs two operations per byte on a core with peak 80 GOP/s and 20 GB/s. What is the ideal throughput bound?',
    'Even perfect arithmetic utilization cannot outrun input delivery. An increase in compute peak alone cannot improve this bound.',
    swap('Double compute|Double bandwidth|Add 25% compute', 1, (x) =>
      bars(
        'Compute|Memory|Bound',
        [
          [160, 40, 40],
          [80, 80, 80],
          [100, 40, 40],
        ][x],
        'Same workload · rates in GOP/s.',
      ),
    ),
    'Choose the change that doubles the original 40 GOP/s limit.',
    'Doubling bandwidth raises the memory ceiling to 80 GOP/s. It now meets the existing compute peak.',
  ),
  p(
    'Inspect a Slow Loop',
    'A loop takes 100 cycles. Sixty are exposed cache stalls. If those stalls are halved and nothing overlaps, what time remains?',
    'Separating useful computation from exposed stalls prevents crediting a speedup to work it cannot affect. Overlapping delays require more careful accounting.',
    tune('Stalls removed', 60, 35, (x) =>
      budget('Compute|Remaining stalls', [40, 60 - x], 65, 'Target 65 cycles per iteration.'),
    ),
    'Eliminate the fewest stall cycles needed for the target.',
    'A 35-cycle reduction leaves 25 stall cycles plus 40 compute cycles.',
  ),
  p(
    'Unroll Without Spilling',
    'Unrolling a loop creates independent work but each copy needs three extra live registers. Five are already occupied. How many copies fit in 16 registers?',
    'Unrolling may expose instruction-level parallelism and reduce branch overhead. Too much increases register pressure and can introduce spills to memory.',
    positive('Copies', 8, 5, (x) =>
      budget('Fixed|Per copy', [5, 3 * x], 20, 'A second design has twenty registers available.'),
    ),
    'Maximize the unroll factor under the new register limit.',
    'Five copies consume fifteen additional registers. The fixed five bring the total to twenty.',
  ),
  p(
    'Cache or Clock?',
    'A cache upgrade lowers CPI from 2 to 1.5 but reduces clock rate from 2 to 1.5 GHz. How does time change at fixed instruction count?',
    'Both designs take one ns per instruction. A lower miss rate can be offset by a longer hit path that slows the entire clock.',
    swap('Original|Larger cache|Split lookup', 2, (x) =>
      signal(
        'CPI|GHz|100 instructions',
        [String([2, 1.5, 1.8][x]), String([2, 1.5, 2][x]), [100, 100, 90][x] + ' ns'],
        2,
        'Assume equal dynamic instruction counts.',
      ),
    ),
    'Choose the design completing 100 instructions in less than 95 ns.',
    'Split lookup needs 180 cycles. At two cycles per nanosecond that is 90 ns.',
  ),
  p(
    'How Many Cores Help?',
    'A 100 ms task has 20 ms of serial preparation. Four cores divide the other 80 ms evenly. How long does the run take without overhead?',
    'Additional cores reduce parallel time but can increase synchronization and communication costs. More cores can even extend runtime.',
    tune('Extra cores', 7, 3, (x) =>
      bars(
        'Serial|Parallel|Coordination',
        [20, 80 / (x + 1), 5 * x],
        'Total ' + fmt(20 + 80 / (x + 1) + 5 * x) + ' ms on ' + (x + 1) + ' cores.',
      ),
    ),
    'Minimize total time when each extra core adds 5 ms of coordination.',
    'Three extra cores give 20 + 20 + 15 = 55 ms. A fifth core saves 4 ms of parallel work but costs another 5 ms.',
  ),
  p(
    'Trace the Sum',
    'Our tiny CPU runs LOAD 8, ADD 9, STORE 10, HALT. Bytes 8 and 9 are 200 and 100. Which architectural value proves the program stored its result?',
    'The adder produces 300. An eight-bit latch keeps 44, and the store must place that byte at the destination before halt.',
    tune('Instructions retired', 4, 3, (x) =>
      tracks(
        'ACC|Byte 10',
        ['0 200 44 44 44', '0 0 0 44 44'],
        'Initial state followed by four retirements.',
        x,
      ),
    ),
    'Locate the first boundary where RAM and ACC both contain 44.',
    'The second instruction updates the accumulator alone. The third retires the store into memory.',
  ),
  p(
    'Put it together · From Bits to a Result',
    'The tiny CPU has finished LOAD 8. Its next instruction byte is 01001001. Which operation must happen before the accumulator can hold the sum?',
    'The high two bits select ADD and the low six name the data byte. Keep instruction fetch separate from operand access on this single-port CPU.',
    order(
      'Store ACC at 10|Read byte 9|Fetch HALT|Decode ADD|Latch low sum|Fetch ADD|Fetch and decode STORE|Add to ACC',
      '53174602',
      signal(
        'PC|Byte|ACC|Goal',
        ['1', '01001001', '200', '44'],
        1,
        'RAM[9] = 100 · each fetch uses the same port as data.',
      ),
    ),
    'Reconstruct the non-overlapping CPU trace after LOAD, ending at the fetch of HALT.',
    'Fetch and decode ADD, read 100, add it to 200 and latch 44. Only then fetch and decode STORE, write 44 to byte 10 and fetch HALT.',
  ),
]
