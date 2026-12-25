import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import seeing from './seeing.ts'
import attention from './attention.ts'
import memory from './memory.ts'
import models from './models.ts'
import safety from './safety.ts'
import beyond from './beyond.ts'
import studies from './studies.ts'
export { terms } from './terms.ts'

export const taught = withHands(
  { ...seeing, ...attention, ...memory, ...models, ...safety, ...beyond, ...studies },
  tries,
)
