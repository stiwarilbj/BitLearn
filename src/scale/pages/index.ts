import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import load from './load.ts'
import sharing from './sharing.ts'
export { terms } from './terms.ts'

export const taught = withHands({ ...load, ...sharing }, tries)
