import capacity from './capacity.ts'
import freshness from './freshness.ts'
import guarantees from './guarantees.ts'
import http from './http.ts'
import identity from './identity.ts'
import networking from './networking.ts'
import objects from './objects.ts'
import processes from './processes.ts'
import rounds from './rounds.ts'
import sql from './sql.ts'
import structures from './structures.ts'
import testing from './testing.ts'
import threads from './threads.ts'
import transactions from './transactions.ts'

export const tries = {
  ...capacity,
  ...freshness,
  ...guarantees,
  ...http,
  ...identity,
  ...networking,
  ...objects,
  ...processes,
  ...rounds,
  ...sql,
  ...structures,
  ...testing,
  ...threads,
  ...transactions,
}
