import { withHands, type Told } from '../../read/model.ts'
import { withExamples } from '../../run/lessons.ts'
import { tries } from '../hands/index.ts'
import { examples } from './examples.ts'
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
import { liars } from './liars.ts'
import { nobody } from './nobody.ts'

const first = 89
// Two units that came later, with IDs of their own
const laterFirst = 1999
const later: Told[][] = [nobody, liars]
const units: Told[][] = [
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
export const taught = withHands(
  withExamples(
    Object.fromEntries([
      ...units.flatMap((unit, u) => unit.map((t, i) => [first + u * 8 + i, t])),
      ...later.flatMap((unit, u) => unit.map((t, i) => [laterFirst + u * 8 + i, t])),
    ]),
    examples,
  ),
  tries,
)
export { terms } from './terms.ts'
