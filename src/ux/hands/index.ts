import seeing from './seeing.ts'
import doing from './doing.ts'
import flowing from './flowing.ts'
import everyone from './everyone.ts'
import testing from './testing.ts'
import type { Page } from '../../read/model.ts'

export const tries: Record<number, [Page, Page]> = {
  ...seeing,
  ...doing,
  ...flowing,
  ...everyone,
  ...testing,
}
