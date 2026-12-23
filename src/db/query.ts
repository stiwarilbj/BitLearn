import type { Database } from 'sql.js'
import { seed, type Grid, type Output } from './data.ts'

// Bound the response as well as the lifetime of the caller's worker.
export function execute(db: Database, sql: string): Output {
  db.run(seed)
  const base = db.exec('SELECT total_changes()')[0].values[0][0]
  const sets: Grid[] = []
  let count = 0
  for (const statement of db.iterateStatements(sql)) {
    if (++count > 32) throw Error('Keep this experiment to 32 statements or fewer.')
    const rows: string[][] = []
    let clipped = false
    while (statement.step()) {
      if (rows.length === 60) {
        clipped = true
        break
      }
      rows.push(
        statement
          .get()
          .slice(0, 24)
          .map((v) =>
            v === null
              ? 'NULL'
              : v instanceof Uint8Array
                ? 'Blob · ' + v.length + ' bytes'
                : String(v).slice(0, 350),
          ),
      )
    }
    const names = statement.getColumnNames()
    if (names.length)
      sets.push({ columns: names.slice(0, 24), rows, clipped: clipped || names.length > 24 })
  }
  if (!count) throw Error('Enter a SQL statement to run.')
  return { sets, changes: Number(db.exec('SELECT total_changes()')[0].values[0][0]) - Number(base) }
}
