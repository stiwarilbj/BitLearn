import type { Page } from '../../read/model.ts'
import doors from './doors.ts'
import letters from './letters.ts'
import strangers from './strangers.ts'

export const tries: Record<number, [Page, Page]> = {
  ...doors,
  ...letters,
  ...strangers,
}
