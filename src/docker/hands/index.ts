import type { Page } from '../../read/model.ts'
import boxes from './boxes.ts'
import crew from './crew.ts'
import running from './running.ts'

export const tries: Record<number, [Page, Page]> = { ...boxes, ...crew, ...running }
