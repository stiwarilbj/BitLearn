import type { Page } from '../../read/model.ts'
import plan from './plan.ts'
import shapes from './shapes.ts'

// The two hands-on pages of every lesson
export const tries: Record<number, [Page, Page]> = { ...plan, ...shapes }
