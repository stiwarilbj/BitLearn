import type { Page } from '../../read/model.ts'
import breath from './breath.ts'
import cut from './cut.ts'
import data from './data.ts'
import news from './news.ts'
import road from './road.ts'
import run from './run.ts'
import talk from './talk.ts'

export const tries: Record<number, [Page, Page]> = {
  ...cut,
  ...talk,
  ...news,
  ...data,
  ...breath,
  ...road,
  ...run,
}
