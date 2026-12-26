import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import breath from './breath.ts'
import cut from './cut.ts'
import data from './data.ts'
import news from './news.ts'
import road from './road.ts'
import run from './run.ts'
import talk from './talk.ts'
export { terms } from './terms.ts'

export const taught = withHands({ ...cut, ...talk, ...news, ...data, ...breath, ...road, ...run }, tries)
