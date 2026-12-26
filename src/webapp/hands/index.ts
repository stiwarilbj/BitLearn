import type { Page } from '../../read/model.ts'
import render from './render.ts'
import events from './events.ts'
import state from './state.ts'

export const tries: Record<number, [Page, Page]> = { ...render, ...events, ...state }
