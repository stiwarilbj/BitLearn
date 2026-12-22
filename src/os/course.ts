import type { Lesson } from '../course.ts'
import type { Demo } from '../llm/model.ts'
import { kernel } from './kernel.ts'
import { cpu } from './cpu.ts'
import { threads } from './threads.ts'
import { memory } from './memory.ts'
import { paging } from './paging.ts'
import { ipc } from './ipc.ts'
import { devices } from './devices.ts'
import { files } from './files.ts'
import { isolation } from './isolation.ts'
export const osUnits = [
  'Inside the Kernel',
  'Processes and Context Switches',
  'CPU Scheduling',
  'Multicore and Real Time',
  'Threads and Races',
  'Locks and Synchronization',
  'Deadlock and Progress',
  'Virtual Address Spaces',
  'Page Tables and the TLB',
  'Demand Paging and Reclaim',
  'Memory Allocation',
  'Pipes and Communication',
  'Devices and Interrupts',
  'Disks, Flash and RAID',
  'Files and Directories',
  'Journaling and Recovery',
  'Isolation and Virtualization',
  'Diagnose a Running System',
]
export const osLinks = [
  [1, 7, 12],
  [2, 4, 11],
  [3, 6],
  [16, 17],
  [5, 11],
  [6, 11],
  [17],
  [8, 10],
  [9, 16],
  [10, 14, 17],
  [16],
  [14, 17],
  [13],
  [14, 15],
  [15, 16],
  [17],
  [17],
  [],
]
export type OperatingLesson = Lesson & { demo: Demo; os: true }
export const osLessons: OperatingLesson[] = [
  kernel,
  cpu,
  threads,
  memory,
  paging,
  ipc,
  devices,
  files,
  isolation,
]
  .flat()
  .map(({ title, prompt, choices, hint, why, demo, goal, reason }, i) => ({
    id: i + 401,
    title,
    unit: Math.floor(i / 8),
    minutes: [6, 7, 8, 7, 9, 8, 9, 11][i % 8],
    prompt,
    choices,
    hint,
    why,
    demo,
    os: true,
    display: demo.label,
    task: [goal, 'operating', demo.key, reason],
  }))
export const osLabs = [
  [
    'scheduler',
    'CPU scheduling studio',
    'Run three jobs on one core. Compare response, turnaround and switches across four scheduling policies.',
  ],
  [
    'race',
    'The lost update',
    'Step two workers through the same increment. Change their order or add a mutex to see when an update disappears.',
  ],
  [
    'locks',
    'Deadlock detective',
    'Control two workers as they acquire two locks. Try to create a cycle, then prevent it with one lock order.',
  ],
  [
    'address',
    'Address translator',
    'Split a virtual address, inspect the page table, and compare a translation miss, a hit and a page fault.',
  ],
  [
    'reclaim',
    'Page replacement',
    'Replay a reference string under FIFO, LRU, Clock or optimal replacement. Change the frame count and watch the victims.',
  ],
  [
    'pipe',
    'Pipe simulator',
    'Send and drain a byte stream. Explore backpressure, waiting readers and a forgotten writer.',
  ],
  [
    'disk',
    'Disk head planner',
    'Reorder a queue of track requests and trace the distance traveled by a disk head.',
  ],
  [
    'journal',
    'Crash the filesystem',
    'Cut power between durable writes, then inspect the recovered inode and bitmap with and without a redo journal.',
  ],
] as const
export const osLabByUnit = [0, 0, 0, 0, 1, 1, 2, 3, 3, 4, 3, 5, 5, 6, 7, 7, 0, 7]
