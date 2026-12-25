import click from './click.ts'
import routes from './routes.ts'
import names from './names.ts'
import delivery from './delivery.ts'
import letters from './letters.ts'
import trust from './trust.ts'
import quick from './quick.ts'
import type { Page } from '../../read/model.ts'

export const tries: Record<number, [Page, Page]> = {
  ...click,
  ...routes,
  ...names,
  ...delivery,
  ...letters,
  ...trust,
  ...quick,
}
