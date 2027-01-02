import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import doors from './doors.ts'
import letters from './letters.ts'

export { terms } from './terms.ts'
export const taught = withHands(
  {
    ...doors,
    ...letters,
  },
  tries,
)
