import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import wire from './wire.ts'
export { terms } from './terms.ts'

export const taught = withHands({ ...wire }, tries)
