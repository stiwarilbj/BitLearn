import approval from './approval.ts'
import costs from './costs.ts'
import dispatch from './dispatch.ts'
import evals from './evals.ts'
import injection from './injection.ts'
import makers from './makers.ts'
import memory from './memory.ts'
import plans from './plans.ts'
import reasoning from './reasoning.ts'
import recovery from './recovery.ts'
import teams from './teams.ts'
import tools from './tools.ts'

export const tries = {
  ...approval,
  ...costs,
  ...dispatch,
  ...evals,
  ...injection,
  ...makers,
  ...memory,
  ...plans,
  ...reasoning,
  ...recovery,
  ...teams,
  ...tools,
}
