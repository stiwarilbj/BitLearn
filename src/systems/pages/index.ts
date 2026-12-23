import { withExamples } from '../../run/lessons.ts'
import { examples } from './examples.ts'
import type { Taught } from '../../read/model.ts'
import { failure } from './failure.ts'
import { time } from './time.ts'
import { replication } from './replication.ts'
import { consistency } from './consistency.ts'
import { partitions } from './partitions.ts'
import { quorums } from './quorums.ts'
import { raft } from './raft.ts'
import { transactions } from './transactions.ts'
import { streams } from './streams.ts'
import { updates } from './updates.ts'
import { operations } from './operations.ts'
import { design } from './design.ts'

const first = 89
const units: Taught[][] = [
  failure,
  time,
  replication,
  consistency,
  partitions,
  quorums,
  raft,
  transactions,
  streams,
  updates,
  operations,
  design,
]
export const taught: Record<number, Taught> = withExamples(
  Object.fromEntries(units.flatMap((unit, u) => unit.map((t, i) => [first + u * 8 + i, t]))),
  examples,
)
export { terms } from './terms.ts'
