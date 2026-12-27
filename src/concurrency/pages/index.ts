import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import below from './below.ts'
import crowns from './crowns.ts'
import cues from './cues.ts'
import hands from './hands.ts'
import knots from './knots.ts'
import letters from './letters.ts'
import many from './many.ts'
import solo from './solo.ts'
export { terms } from './terms.ts'

export const taught = withHands(
  {
    ...hands,
    ...crowns,
    ...knots,
    ...cues,
    ...solo,
    ...letters,
    ...below,
    ...many,
  },
  tries,
)
