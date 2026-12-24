import seeing from './seeing.ts'
import attention from './attention.ts'
import memory from './memory.ts'
import models from './models.ts'
import safety from './safety.ts'
import type { Page } from '../../read/model.ts'

export const tries: Record<number, [Page, Page]> = {
  ...seeing,
  ...attention,
  ...memory,
  ...models,
  ...safety,
}
