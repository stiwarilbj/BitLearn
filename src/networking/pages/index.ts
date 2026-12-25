import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import wire from './wire.ts'
import lan from './lan.ts'
import blocks from './blocks.ts'
export { terms } from './terms.ts'

export const taught = withHands({ ...wire, ...lan, ...blocks }, tries)
