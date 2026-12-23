import { schema } from './pages/schema.ts'
import { filters } from './pages/filters.ts'
import { joins } from './pages/joins.ts'
import { reports } from './pages/reports.ts'
import { buffers } from './pages/buffers.ts'
import { indexes } from './pages/indexes.ts'
import { plans } from './pages/plans.ts'
import { transactions } from './pages/transactions.ts'
import { recovery } from './pages/recovery.ts'
import { replicas } from './pages/replicas.ts'
export const cards = [
  schema,
  filters,
  joins,
  reports,
  buffers,
  indexes,
  plans,
  transactions,
  recovery,
  replicas,
].flat()
export const probes = [
  [
    'Allow a two-seat second class with only a pair key, leaving reference checks off.',
    'key=2 fk=0 seats=2 row=1 accepted=1',
  ],
  [
    'Ignore status. Use the twenty dollar floor and sort ascending to return the cheapest two qualifying orders.',
    'status=0 filter=1 sort=2 limit=2 first=103',
  ],
  [
    'Demonstrate the lost left rows. Put the paid test in WHERE on a left join over all customers with details.',
    'buyer=0 join=1 test=2 distinct=0 count=3',
  ],
  [
    'Count every receipt in each buyer group and keep only groups of two or more across all statuses.',
    'part=1 mode=0 min=2 paid=0 count=2',
  ],
  [
    'Force a writeback with two FIFO frames reading ABACAB. Mark A dirty.',
    'slots=2 pattern=0 fifo=1 writes=1',
  ],
  [
    'Find the cost of reading all keys with two per leaf, a warm root and no coverage.',
    'range=3 cap=2 warm=1 cover=0 reads=18',
  ],
  [
    'Force a scan with one actual and one predicted row and no spill. Observe twenty units of waste.',
    'actual=1 estimate=1 strategy=1 spill=0 gap=20',
  ],
  [
    'With one unit and no guard, reproduce overselling by overlapping the purchases without retry.',
    'units=1 guard=0 retry=0 over=1',
  ],
  [
    'Start without a checkpoint and try to reach record four from an intact log ending at three.',
    'base=0 goal=2 end=3 gap=0 ready=0',
  ],
  [
    'Keep East online, require version 100 and let Auto serve the request immediately without any catch-up.',
    'floor=100 down=0 route=0 ticks=0 site=1',
  ],
]
export const keys = [
  'enroll',
  'pipelineRows',
  'pairing',
  'report',
  'pool',
  'leaves',
  'costs',
  'checkout',
  'restore',
  'routing',
] as const
export const unitOf = (i: number) => (i < 80 ? Math.floor(i / 8) : i - 80)
export const goals = [...cards.map((c) => [c[9], c[10]]), ...probes]
