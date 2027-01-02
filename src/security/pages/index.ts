import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import border from './border.ts'
import doors from './doors.ts'
import letters from './letters.ts'
import forget from './forget.ts'
import line from './line.ts'
import night from './night.ts'
import trail from './trail.ts'
import page from './page.ts'
import strangers from './strangers.ts'

export { terms } from './terms.ts'
export const taught = withHands(
  {
    ...doors,
    ...letters,
    ...strangers,
    ...page,
    ...border,
    ...line,
    ...night,
    ...trail,
    ...forget,
  },
  tries,
)
