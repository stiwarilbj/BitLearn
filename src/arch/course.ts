import type { Lesson } from '../course.ts'
import type { Demo } from '../llm/model.ts'
import { logic } from './logic.ts'
import { arithmetic } from './arithmetic.ts'
import { numbers } from './numbers.ts'
import { processor } from './processor.ts'
import { speed } from './speed.ts'
import { execution } from './execution.ts'
import { locality } from './locality.ts'
import { storage } from './storage.ts'
import { sharing } from './sharing.ts'
import { parallel } from './parallel.ts'
export const archUnits = [
  'Bits and Binary',
  'Switches and Logic Gates',
  'Clocks and State',
  'Inside the ALU',
  'Floating-Point Arithmetic',
  'The Instruction Set',
  'Building a Processor',
  'Calls, Stacks and Exceptions',
  'Measuring Performance',
  'Pipelines and Hazards',
  'Branch Prediction',
  'Out-of-Order Execution',
  'Cache Anatomy',
  'Cache Policies and Locality',
  'DRAM and Memory Systems',
  'Address Translation and I/O',
  'Multicore Coherence',
  'Memory Ordering and Atomics',
  'SIMD, GPUs and Accelerators',
  'Design a Faster Computer',
]
export const archLinks = [
  [1, 3, 4, 5],
  [2, 3],
  [6, 9],
  [4, 6],
  [18],
  [6, 7],
  [7, 8, 9],
  [15],
  [9, 12, 19],
  [10, 11],
  [11],
  [17, 19],
  [13, 14, 15],
  [16, 19],
  [15, 18],
  [17],
  [17, 18],
  [19],
  [19],
  [],
]
export type ArchLesson = Lesson & { demo: Demo; arch: true }
export const archLessons: ArchLesson[] = [
  logic,
  arithmetic,
  numbers,
  processor,
  speed,
  execution,
  locality,
  storage,
  sharing,
  parallel,
]
  .flat()
  .map(({ title, prompt, choices, hint, why, demo, goal, reason }, i) => ({
    id: 545 + i,
    unit: Math.floor(i / 8),
    title,
    prompt,
    choices,
    hint,
    why,
    demo,
    minutes: [6, 7, 7, 8, 8, 9, 9, 11][i % 8],
    arch: true,
    display: demo.label,
    task: [goal, 'architecture', demo.key, reason],
  }))
export const archLabs = [
  [
    'gates',
    'Logic gate workbench',
    'Toggle two switches. Compare six gates and see how XOR and AND together add two bits.',
  ],
  [
    'clock',
    'Clock and register',
    'Draw a data signal and decide which clock edges can write. Compare a latch with a flip-flop.',
  ],
  [
    'alu',
    'Ripple-carry adder',
    'Flip operand bits, then follow each carry from right to left. Try subtraction with the same adder.',
  ],
  [
    'float',
    'Floating-point explorer',
    'Edit an eight-bit teaching format. Explore signed zero, tiny fractions, rounding gaps and infinity.',
  ],
  [
    'cpu',
    'Run a tiny CPU',
    'Step through a four-byte program. Watch each instruction move data between memory, the accumulator and the adder.',
  ],
  [
    'pipeline',
    'Pipeline simulator',
    'Send three instructions through five stages. Add a dependency, change forwarding and count the stalls.',
  ],
  [
    'branch',
    'Branch predictor',
    'Train a predictor on your own sequence of branch outcomes. See how one surprise affects the next prediction.',
  ],
  [
    'cache',
    'Cache explorer',
    'Replay a stream of byte addresses. Split each address into fields and see which block gets evicted.',
  ],
  [
    'dram',
    'Inside a DRAM bank',
    'Choose a row and column. Watch the bank open a row, reuse its buffer or close it for another request.',
  ],
  [
    'coherence',
    'Two cores, one line',
    'Read and write one shared word. Follow ownership, invalidations and writebacks under a three-state coherence protocol.',
  ],
  [
    'roofline',
    'Find the bottleneck',
    'Vary compute throughput, memory bandwidth and work per byte. Find the point where a faster processor stops helping.',
  ],
] as const
export const archLabByUnit = [0, 0, 1, 2, 3, 4, 4, 4, 10, 5, 6, 5, 7, 7, 8, 8, 9, 9, 10, 4]
