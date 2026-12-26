import type { Page } from '../../read/model.ts'
import render from './render.ts'
import events from './events.ts'
import state from './state.ts'
import talk from './talk.ts'
import strangers from './strangers.ts'
import swift from './swift.ts'

export const tries: Record<number, [Page, Page]> = {
  ...render,
  ...events,
  ...state,
  ...talk,
  ...strangers,
  ...swift,
}
