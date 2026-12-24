import type { Lesson } from '../course.ts'
import type { Demo } from '../llm/model.ts'
import { process } from './process.ts'
import { runtime } from './runtime.ts'
import { network } from './network.ts'
import { data } from './data.ts'
import { service } from './service.ts'
import { quality } from './quality.ts'
import { rounds } from './rounds.ts'
export const conceptUnits = [
  'Processes and Memory',
  'Threads and Concurrency',
  'Complexity and Data Structures',
  'Objects and Runtime Behavior',
  'DNS, TCP and Networking',
  'HTTP, Browsers and APIs',
  'SQL and Indexes',
  'Transactions and Isolation',
  'Caching and Freshness',
  'Distributed Guarantees',
  'Capacity and Reliability',
  'Identity and Data Protection',
  'Testing and Debugging',
  'Mixed Interview Rounds',
]
export const conceptLinks = [
  [1, 2, 3],
  [4, 7, 10],
  [3, 6, 8],
  [5, 12],
  [5, 9],
  [8, 11],
  [7, 8],
  [9, 12],
  [9, 10],
  [10, 11, 13],
  [12, 13],
  [12, 13],
  [13],
  [],
]
export type ConceptLesson = Lesson & { demo: Demo; answer: string; followup: string; sample: string }
export const conceptLessons: ConceptLesson[] = [
  process,
  runtime,
  network,
  data,
  service,
  quality,
  rounds,
]
  .flat()
  .map(({ title, prompt, answer, why, demo, goal, reason, followup, sample }, i) => ({
    id: 705 + i,
    unit: Math.floor(i / 8),
    title,
    prompt,
    answer,
    why,
    demo,
    followup,
    sample,
    minutes: [6, 6, 7, 7, 8, 7, 8, 10][i % 8],
    display: demo.label,
    task: [goal, 'concepts', demo.key, reason],
  }))
export const conceptLabs = [
  [
    'mock-interview',
    'Interview guide',
    'All 112 questions of the course, each with an answer you could give and what to say when somebody wants to know more. There’s room to draw along.',
  ],
  [
    'last-seat',
    'The last seat',
    'Two customers want one seat. Choose how their operations interleave, then change the reservation rule and replay the same order.',
  ],
  [
    'request-path',
    'Where did the time go?',
    'Trace a browser request. Change the round trip, connection state and server work to see which change saves the most time.',
  ],
  [
    'query-plan',
    'Build an index',
    'Choose an access path for an order history query. Compare the entries examined and the rows returned across different customers and dates.',
  ],
  [
    'freshness',
    'Stale price detective',
    'Read a price through a cache, change the source and see exactly when a reader discovers the update.',
  ],
  [
    'backlog',
    'Queue under pressure',
    'Send a burst through a worker pool. Change the worker count and waiting room size to compare throughput, backlog and dropped work.',
  ],
] as const
export const conceptLabByUnit = [0, 1, 3, 0, 2, 2, 3, 1, 4, 4, 5, 0, 5, 0]
