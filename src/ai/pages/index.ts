import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import worlds from './worlds.ts'
import ways from './ways.ts'
import guesses from './guesses.ts'
import hills from './hills.ts'
import games from './games.ts'
import fitting from './fitting.ts'
import logic from './logic.ts'
import planning from './planning.ts'
import doubt from './doubt.ts'
import tracking from './tracking.ts'
import rewards from './rewards.ts'
import learning from './learning.ts'
export { terms } from './terms.ts'

export const taught = withHands(
  {
    ...worlds,
    ...ways,
    ...guesses,
    ...hills,
    ...games,
    ...fitting,
    ...logic,
    ...planning,
    ...doubt,
    ...tracking,
    ...rewards,
    ...learning,
  },
  tries,
)
