import approval from './approval.ts'
import dispatch from './dispatch.ts'
import evals from './evals.ts'
import memory from './memory.ts'
import plans from './plans.ts'
import recovery from './recovery.ts'
import teams from './teams.ts'
import tools from './tools.ts'

export const tries = {
  ...approval,
  ...dispatch,
  ...evals,
  ...memory,
  ...plans,
  ...recovery,
  ...teams,
  ...tools,
}
