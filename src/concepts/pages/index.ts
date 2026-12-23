import { withExamples } from '../../run/lessons.ts'
import { examples } from './examples.ts'
import { withHands, type Taught } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import { processes } from './processes.ts'
import { threads } from './threads.ts'
import { structures } from './structures.ts'
import { objects } from './objects.ts'
import { networking } from './networking.ts'
import { http } from './http.ts'
import { sql } from './sql.ts'
import { transactions } from './transactions.ts'
import { freshness } from './freshness.ts'
import { guarantees } from './guarantees.ts'
import { capacity } from './capacity.ts'
import { identity } from './identity.ts'
import { testing } from './testing.ts'
import { rounds } from './rounds.ts'

const first = 705
const units: Taught[][] = [
  processes,
  threads,
  structures,
  objects,
  networking,
  http,
  sql,
  transactions,
  freshness,
  guarantees,
  capacity,
  identity,
  testing,
  rounds,
]
export const taught: Record<number, Taught> = withHands(
  withExamples(
    Object.fromEntries(units.flatMap((unit, u) => unit.map((t, i) => [first + u * 8 + i, t]))),
    examples,
  ),
  tries,
)
export { terms } from './terms.ts'
