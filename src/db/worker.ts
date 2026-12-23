import initSqlJs from 'sql.js'
import { execute } from './query'
self.onmessage = async ({ data: { sql, url } }) => {
  try {
    const engine = await initSqlJs({ locateFile: () => url })
    const db = new engine.Database()
    try {
      self.postMessage(execute(db, sql))
    } finally {
      db.close()
    }
  } catch (e) {
    self.postMessage({ error: e instanceof Error ? e.message : String(e), sets: [], changes: 0 })
  }
}
