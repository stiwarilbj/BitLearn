import type { Page } from '../../read/model.ts'
import where from './where.ts'

export const tries: Record<number, [Page, Page]> = { ...where }
