import seeing from './seeing.ts'
import attention from './attention.ts'
import memory from './memory.ts'
import type { Page } from '../../read/model.ts'

export const tries: Record<number, [Page, Page]> = { ...seeing, ...attention, ...memory }
