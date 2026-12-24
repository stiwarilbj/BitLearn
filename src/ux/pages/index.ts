import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import seeing from './seeing.ts'
import doing from './doing.ts'
import flowing from './flowing.ts'
import everyone from './everyone.ts'
import testing from './testing.ts'
export { terms } from './terms.ts'

export const taught = withHands({ ...seeing, ...doing, ...flowing, ...everyone, ...testing }, tries)
