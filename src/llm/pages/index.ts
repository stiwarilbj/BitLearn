import { withHands, type Taught } from '../../read/model.ts'
import { withExamples } from '../../run/lessons.ts'
import { tries } from '../hands/index.ts'
import { examples } from './examples.ts'
import { notes } from './notes.ts'
import { adaptation } from './adaptation.ts'
import { advanced } from './advanced.ts'
import { attention } from './attention.ts'
import { blocks } from './blocks.ts'
import { cases } from './cases.ts'
import { decoding } from './decoding.ts'
import { evaluation } from './evaluation.ts'
import { feedback } from './feedback.ts'
import { inference } from './inference.ts'
import { position } from './position.ts'
import { prediction } from './prediction.ts'
import { retrieval } from './retrieval.ts'
import { scale } from './scale.ts'
import { tokens } from './tokens.ts'
import { training } from './training.ts'
import { vectors } from './vectors.ts'

const first = 273
const units: Taught[][] = [
  prediction,
  tokens,
  vectors,
  position,
  attention,
  blocks,
  decoding,
  training,
  scale,
  adaptation,
  feedback,
  inference,
  advanced,
  retrieval,
  evaluation,
  cases,
]
export const taught: Record<number, Taught> = withHands(
  withExamples(
    Object.fromEntries(
      units.flatMap((unit, u) =>
        unit.map((t, i) => {
          const id = first + u * 8 + i
          return [id, { ...t, ...notes[id] }]
        }),
      ),
    ),
    examples,
  ),
  tries,
)
export { terms } from './terms.ts'
