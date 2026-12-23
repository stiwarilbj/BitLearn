import { withHands, type Taught } from '../../read/model.ts'
import { withExamples } from '../../run/lessons.ts'
import { tries } from '../hands/index.ts'
import { examples } from './examples.ts'
import { basics } from './basics.ts'
import { leakage } from './leakage.ts'
import { regression } from './regression.ts'
import { optimization } from './optimization.ts'
import { classification } from './classification.ts'
import { generalization } from './generalization.ts'
import { trees } from './trees.ts'
import { neighbors } from './neighbors.ts'
import { clusters } from './clusters.ts'
import { evaluation } from './evaluation.ts'
import { practice } from './practice.ts'

const first = 1
const units: Taught[][] = [
  basics,
  leakage,
  regression,
  optimization,
  classification,
  generalization,
  trees,
  neighbors,
  clusters,
  evaluation,
  practice,
]
export const taught: Record<number, Taught> = withHands(
  withExamples(
    Object.fromEntries(units.flatMap((unit, u) => unit.map((t, i) => [first + u * 8 + i, t]))),
    examples,
  ),
  tries,
)
export { terms } from './terms.ts'
