import { withExamples } from '../../run/lessons.ts'
import { examples } from './examples.ts'
import { withHands, type Taught } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import { kernel } from './kernel.ts'
import { processes } from './processes.ts'
import { scheduling } from './scheduling.ts'
import { cores } from './cores.ts'
import { threads } from './threads.ts'
import { locks } from './locks.ts'
import { deadlock } from './deadlock.ts'
import { addresses } from './addresses.ts'
import { tables } from './tables.ts'
import { paging } from './paging.ts'
import { allocation } from './allocation.ts'
import { pipes } from './pipes.ts'
import { devices } from './devices.ts'
import { disks } from './disks.ts'
import { files } from './files.ts'
import { journal } from './journal.ts'
import { isolation } from './isolation.ts'
import { diagnosis } from './diagnosis.ts'

const first = 401
const units: Taught[][] = [
  kernel,
  processes,
  scheduling,
  cores,
  threads,
  locks,
  deadlock,
  addresses,
  tables,
  paging,
  allocation,
  pipes,
  devices,
  disks,
  files,
  journal,
  isolation,
  diagnosis,
]
export const taught: Record<number, Taught> = withHands(
  withExamples(
    Object.fromEntries(units.flatMap((unit, u) => unit.map((t, i) => [first + u * 8 + i, t]))),
    examples,
  ),
  tries,
)
export { terms } from './terms.ts'
