import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import click from './click.ts'
export { terms } from './terms.ts'

export const taught = withHands({ ...click }, tries)
