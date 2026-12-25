import type { Page } from '../../read/model.ts'
import load from './load.ts'
import sharing from './sharing.ts'
import caching from './caching.ts'
import stores from './stores.ts'
import growth from './growth.ts'

export const tries: Record<number, [Page, Page]> = {
  ...load,
  ...sharing,
  ...caching,
  ...stores,
  ...growth,
}
