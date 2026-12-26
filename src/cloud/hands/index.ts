import type { Page } from '../../read/model.ts'
import rent from './rent.ts'
import places from './places.ts'
import bytes from './bytes.ts'
import boxes from './boxes.ts'
import helpers from './helpers.ts'
import badges from './badges.ts'
import bill from './bill.ts'
import recipe from './recipe.ts'
import others from './others.ts'
import moving from './moving.ts'

export const tries: Record<number, [Page, Page]> = {
  ...rent,
  ...places,
  ...bytes,
  ...boxes,
  ...helpers,
  ...badges,
  ...bill,
  ...recipe,
  ...others,
  ...moving,
}
