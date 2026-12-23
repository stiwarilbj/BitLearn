import { withExamples } from '../../run/lessons.ts'
import { examples } from './examples.ts'
import type { Taught } from '../../read/model.ts'
import { foundations } from './foundations.ts'
import { arrays } from './arrays.ts'
import { pointers } from './pointers.ts'
import { searching } from './searching.ts'
import { stacks } from './stacks.ts'
import { trees } from './trees.ts'
import { greedy } from './greedy.ts'
import { graphs } from './graphs.ts'
import { choices } from './choices.ts'
import { dynamic } from './dynamic.ts'
import { rounds } from './rounds.ts'

const first = 185
const units: Taught[][] = [
  foundations,
  arrays,
  pointers,
  searching,
  stacks,
  trees,
  greedy,
  graphs,
  choices,
  dynamic,
  rounds,
]
export const taught: Record<number, Taught> = withExamples(
  Object.fromEntries(units.flatMap((unit, u) => unit.map((t, i) => [first + u * 8 + i, t]))),
  examples,
)
export { terms } from './terms.ts'
