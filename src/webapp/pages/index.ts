import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import render from './render.ts'
import events from './events.ts'
import state from './state.ts'
import talk from './talk.ts'
import strangers from './strangers.ts'
import swift from './swift.ts'
export { terms } from './terms.ts'

export const taught = withHands(
  { ...render, ...events, ...state, ...talk, ...strangers, ...swift },
  tries,
)
