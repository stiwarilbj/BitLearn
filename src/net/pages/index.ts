import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import click from './click.ts'
import routes from './routes.ts'
import names from './names.ts'
import delivery from './delivery.ts'
import letters from './letters.ts'
import trust from './trust.ts'
import quick from './quick.ts'
export { terms } from './terms.ts'

export const taught = withHands(
  { ...click, ...routes, ...names, ...delivery, ...letters, ...trust, ...quick },
  tries,
)
