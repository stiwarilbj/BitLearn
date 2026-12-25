import { withHands } from '../../read/model.ts'
import { tries } from '../hands/index.ts'
import wire from './wire.ts'
import lan from './lan.ts'
import blocks from './blocks.ts'
import paths from './paths.ts'
import queues from './queues.ts'
import reliable from './reliable.ts'
import sockets from './sockets.ts'
import cloud from './cloud.ts'
import faults from './faults.ts'
export { terms } from './terms.ts'

export const taught = withHands(
  { ...wire, ...lan, ...blocks, ...paths, ...queues, ...reliable, ...sockets, ...cloud, ...faults },
  tries,
)
