import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import where from './where.ts'

export { terms } from './terms.ts'
export const taught = withHands({ ...where }, tries)
