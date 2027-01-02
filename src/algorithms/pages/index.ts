import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import trick from './trick.ts'

export { terms } from './terms.ts'
export const taught = withHands({ ...trick }, tries)
