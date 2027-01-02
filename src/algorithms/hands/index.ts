import type { Page } from '../../read/model.ts'
import count from './count.ts'
import search from './search.ts'
import sort from './sort.ts'
import mirror from './mirror.ts'
import trick from './trick.ts'

export const tries: Record<number, [Page, Page]> = { ...count, ...search, ...sort, ...mirror, ...trick }
