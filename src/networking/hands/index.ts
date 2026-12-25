import type { Page } from '../../read/model.ts'
import wire from './wire.ts'

export const tries: Record<number, [Page, Page]> = { ...wire }
