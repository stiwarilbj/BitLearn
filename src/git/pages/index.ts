import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import lines from './lines.ts'
import songs from './songs.ts'

export { terms } from './terms.ts'
export const taught = withHands({ ...songs, ...lines }, tries)
