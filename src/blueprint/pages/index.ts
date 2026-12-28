import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import plan from './plan.ts'
import shapes from './shapes.ts'
import store from './store.ts'

export { terms } from './terms.ts'
export const taught = withHands({ ...plan, ...shapes, ...store }, tries)
