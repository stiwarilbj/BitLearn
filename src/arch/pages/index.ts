import { withExamples } from '../../run/lessons.ts'
import { examples } from './examples.ts'
import { withHands, type Taught } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import { binary } from './binary.ts'
import { gates } from './gates.ts'
import { clocks } from './clocks.ts'
import { alu } from './alu.ts'
import { floats } from './floats.ts'
import { instructions } from './instructions.ts'
import { processor } from './processor.ts'
import { calls } from './calls.ts'
import { performance } from './performance.ts'
import { pipelines } from './pipelines.ts'
import { branches } from './branches.ts'
import { reorder } from './reorder.ts'
import { caches } from './caches.ts'
import { policies } from './policies.ts'
import { dram } from './dram.ts'
import { translation } from './translation.ts'
import { coherence } from './coherence.ts'
import { ordering } from './ordering.ts'
import { vectors } from './vectors.ts'
import { design } from './design.ts'

const first = 545
const units: Taught[][] = [
  binary,
  gates,
  clocks,
  alu,
  floats,
  instructions,
  processor,
  calls,
  performance,
  pipelines,
  branches,
  reorder,
  caches,
  policies,
  dram,
  translation,
  coherence,
  ordering,
  vectors,
  design,
]
export const taught: Record<number, Taught> = withHands(
  withExamples(
    Object.fromEntries(units.flatMap((unit, u) => unit.map((t, i) => [first + u * 8 + i, t]))),
    examples,
  ),
  tries,
)
export { terms } from './terms.ts'
