import type { Page } from '../../read/model.ts'
import border from './border.ts'
import doors from './doors.ts'
import letters from './letters.ts'
import forget from './forget.ts'
import line from './line.ts'
import night from './night.ts'
import trail from './trail.ts'
import page from './page.ts'
import strangers from './strangers.ts'

export const tries: Record<number, [Page, Page]> = {
  ...doors,
  ...letters,
  ...strangers,
  ...page,
  ...border,
  ...line,
  ...night,
  ...trail,
  ...forget,
}
