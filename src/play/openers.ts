import { architecture } from './architecture.ts'
import { concepts } from './concepts.ts'
import { dsa } from './dsa.ts'
import { machine } from './machine.ts'
import type { Play } from './model.ts'
import { operating } from './operating.ts'
import { systems } from './systems.ts'

// New first questions for the courses without explanation pages, keyed by lesson ID.
export const openers: Record<number, Play> = {
  ...machine,
  ...systems,
  ...dsa,
  ...operating,
  ...architecture,
  ...concepts,
}
