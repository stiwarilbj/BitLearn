import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import ascent from './ascent.ts'
import cabins from './cabins.ts'
import cargo from './cargo.ts'
import gates from './gates.ts'
import robot from './robot.ts'
import summit from './summit.ts'
export { terms } from './terms.ts'

export const taught = withHands(
  {
    ...cabins,
    ...robot,
    ...gates,
    ...cargo,
    ...ascent,
    ...summit,
  },
  tries,
)
