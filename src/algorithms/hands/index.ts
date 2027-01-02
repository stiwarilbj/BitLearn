import type { Page } from '../../read/model.ts'
import trick from './trick.ts'

export const tries: Record<number, [Page, Page]> = { ...trick }
