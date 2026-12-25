import click from './click.ts'
import routes from './routes.ts'
import names from './names.ts'
import type { Page } from '../../read/model.ts'

export const tries: Record<number, [Page, Page]> = {
  ...click,
  ...routes,
  ...names,
}
