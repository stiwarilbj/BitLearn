import type { Page } from '../../read/model.ts'
import load from './load.ts'

export const tries: Record<number, [Page, Page]> = {
  ...load,
}
