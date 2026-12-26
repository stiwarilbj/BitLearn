import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import render from './render.ts'
export { terms } from './terms.ts'

export const taught = withHands({ ...render }, tries)
