import { tries } from '../hands/index.ts'
import { withHands } from '../../read/model.ts'
import loop from './loop.ts'
import tools from './tools.ts'
import reasoning from './reasoning.ts'
import plans from './plans.ts'
import memory from './memory.ts'
import approval from './approval.ts'
import injection from './injection.ts'
import recovery from './recovery.ts'
import teams from './teams.ts'
import makers from './makers.ts'
import evals from './evals.ts'
import costs from './costs.ts'
export { terms } from './terms.ts'

export const taught = withHands(
  {
    ...loop,
    ...tools,
    ...reasoning,
    ...plans,
    ...memory,
    ...approval,
    ...injection,
    ...recovery,
    ...teams,
    ...makers,
    ...evals,
    ...costs,
  },
  tries,
)
