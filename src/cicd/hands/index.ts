import type { Page } from '../../read/model.ts'
import ascent from './ascent.ts'
import cabins from './cabins.ts'
import cargo from './cargo.ts'
import gates from './gates.ts'
import robot from './robot.ts'
import summit from './summit.ts'

export const tries: Record<number, [Page, Page]> = {
  ...cabins,
  ...robot,
  ...gates,
  ...cargo,
  ...ascent,
  ...summit,
}
