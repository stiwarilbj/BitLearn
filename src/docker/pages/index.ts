import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import boxes from './boxes.ts'
import crew from './crew.ts'
import running from './running.ts'
export { terms } from './terms.ts'

export const taught = withHands({ ...boxes, ...crew, ...running }, tries)
