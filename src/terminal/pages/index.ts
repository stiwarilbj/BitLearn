import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import deep from './deep.ts'
import files from './files.ts'
import flows from './flows.ts'
export { terms } from './terms.ts'

export const taught = withHands({ ...files, ...flows, ...deep }, tries)
