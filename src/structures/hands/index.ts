import type { Page } from '../../read/model.ts'
import where from './where.ts'
import shelf from './shelf.ts'
import chain from './chain.ts'
import counter from './counter.ts'
import locker from './locker.ts'
import work from './work.ts'
import tree from './tree.ts'
import level from './level.ts'
import urgent from './urgent.ts'
import letters from './letters.ts'
import stretch from './stretch.ts'
import map from './map.ts'
import groups from './groups.ts'
import nearly from './nearly.ts'
import cellar from './cellar.ts'

export const tries: Record<number, [Page, Page]> = {
  ...where,
  ...shelf,
  ...chain,
  ...counter,
  ...locker,
  ...work,
  ...tree,
  ...level,
  ...urgent,
  ...letters,
  ...stretch,
  ...map,
  ...groups,
  ...nearly,
  ...cellar,
}
