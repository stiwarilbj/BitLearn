import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import plan from './plan.ts'
import shapes from './shapes.ts'
import store from './store.ts'
import log from './log.ts'
import decide from './decide.ts'
import room from './room.ts'
import thousand from './thousand.ts'
import rivers from './rivers.ts'
import mountains from './mountains.ts'
import nearby from './nearby.ts'
import errands from './errands.ts'
import offline from './offline.ts'
import remodel from './remodel.ts'
import hold from './hold.ts'

export { terms } from './terms.ts'
export const taught = withHands(
  {
    ...plan,
    ...shapes,
    ...store,
    ...log,
    ...decide,
    ...room,
    ...thousand,
    ...rivers,
    ...mountains,
    ...nearby,
    ...errands,
    ...offline,
    ...remodel,
    ...hold,
  },
  tries,
)
