import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import seeing from './seeing.ts'
import attention from './attention.ts'
export { terms } from './terms.ts'

export const taught = withHands({ ...seeing, ...attention }, tries)
