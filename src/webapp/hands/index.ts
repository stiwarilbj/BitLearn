import type { Page } from '../../read/model.ts'
import render from './render.ts'

export const tries: Record<number, [Page, Page]> = { ...render }
