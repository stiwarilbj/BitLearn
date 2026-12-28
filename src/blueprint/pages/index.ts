import { withHands, type Told } from '../../read/model.ts'
import { tries } from '../hands/index.ts'

const told: Record<number, Told> = {}
export { terms } from './terms.ts'
export const taught = withHands(told, tries)
