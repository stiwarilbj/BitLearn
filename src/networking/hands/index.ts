import type { Page } from '../../read/model.ts'
import wire from './wire.ts'
import lan from './lan.ts'

export const tries: Record<number, [Page, Page]> = { ...wire, ...lan }
