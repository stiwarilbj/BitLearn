import deep from './deep.ts'
import files from './files.ts'
import flows from './flows.ts'
import type { Page } from '../../read/model.ts'

export const tries: Record<number, [Page, Page]> = { ...files, ...flows, ...deep }
