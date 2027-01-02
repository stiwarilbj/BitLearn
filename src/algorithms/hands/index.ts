import type { Page } from '../../read/model.ts'
import count from './count.ts'
import search from './search.ts'
import sort from './sort.ts'
import mirror from './mirror.ts'
import half from './half.ts'
import quick from './quick.ts'
import apart from './apart.ts'
import after from './after.ts'
import rooms from './rooms.ts'
import quickest from './quickest.ts'
import greedy from './greedy.ts'
import undo from './undo.ts'
import notes from './notes.ts'
import trick from './trick.ts'

export const tries: Record<number, [Page, Page]> = {
  ...count,
  ...search,
  ...sort,
  ...mirror,
  ...half,
  ...quick,
  ...apart,
  ...after,
  ...rooms,
  ...quickest,
  ...greedy,
  ...undo,
  ...notes,
  ...trick,
}
