import type { Page } from '../../read/model.ts'
import bowl from './bowl.ts'
import caller from './caller.ts'
import clock from './clock.ts'
import office from './office.ts'
import patterns from './patterns.ts'
import recipe from './recipe.ts'
import streets from './streets.ts'
import tables from './tables.ts'
import yard from './yard.ts'

export const tries: Record<number, [Page, Page]> = {
  ...office,
  ...recipe,
  ...caller,
  ...yard,
  ...bowl,
  ...patterns,
  ...clock,
  ...tables,
  ...streets,
}
