import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import click from './click.ts'
import routes from './routes.ts'
import names from './names.ts'
import delivery from './delivery.ts'
import letters from './letters.ts'
export { terms } from './terms.ts'

export const taught = withHands({ ...click, ...routes, ...names, ...delivery, ...letters }, tries)
