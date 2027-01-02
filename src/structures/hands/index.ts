import type { Page } from '../../read/model.ts'
import where from './where.ts'
import shelf from './shelf.ts'
import chain from './chain.ts'

export const tries: Record<number, [Page, Page]> = { ...where, ...shelf, ...chain }
