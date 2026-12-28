import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import plan from './plan.ts'

export { terms } from './terms.ts'
export const taught = withHands({ ...plan }, tries)
