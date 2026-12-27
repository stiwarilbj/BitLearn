import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import bowl from './bowl.ts'
import caller from './caller.ts'
import clock from './clock.ts'
import office from './office.ts'
import patterns from './patterns.ts'
import recipe from './recipe.ts'
import streets from './streets.ts'
import tables from './tables.ts'
import yard from './yard.ts'
export { terms } from './terms.ts'

export const taught = withHands(
  {
    ...office,
    ...recipe,
    ...caller,
    ...yard,
    ...bowl,
    ...patterns,
    ...clock,
    ...tables,
    ...streets,
  },
  tries,
)
