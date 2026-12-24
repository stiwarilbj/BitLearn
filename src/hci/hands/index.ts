import seeing from './seeing.ts'
import type { Page } from '../../read/model.ts'

export const tries: Record<number, [Page, Page]> = { ...seeing }
