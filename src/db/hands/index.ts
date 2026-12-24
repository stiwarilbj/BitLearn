import buffers from './buffers.ts'
import filters from './filters.ts'
import indexes from './indexes.ts'
import joins from './joins.ts'
import plans from './plans.ts'
import recovery from './recovery.ts'
import replicas from './replicas.ts'
import reports from './reports.ts'
import schema from './schema.ts'
import transactions from './transactions.ts'

export const tries = {
  ...buffers,
  ...filters,
  ...indexes,
  ...joins,
  ...plans,
  ...recovery,
  ...replicas,
  ...reports,
  ...schema,
  ...transactions,
}
