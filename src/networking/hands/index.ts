import type { Page } from '../../read/model.ts'
import wire from './wire.ts'
import lan from './lan.ts'
import blocks from './blocks.ts'
import paths from './paths.ts'
import queues from './queues.ts'
import reliable from './reliable.ts'
import sockets from './sockets.ts'
import cloud from './cloud.ts'
import faults from './faults.ts'

export const tries: Record<number, [Page, Page]> = {
  ...wire,
  ...lan,
  ...blocks,
  ...paths,
  ...queues,
  ...reliable,
  ...sockets,
  ...cloud,
  ...faults,
}
