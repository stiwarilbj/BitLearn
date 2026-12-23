import test from 'node:test'
import assert from 'node:assert/strict'
import { databases, courseOf, isLast } from '../src/courses.ts'
import { empty, validate } from '../src/progress.ts'
import { presets } from '../src/db/presets.ts'
import { cards, goals, unitOf } from '../src/db/cards.ts'
import { passes, valid, run } from '../src/db/missions.ts'
import { engines } from '../src/db/engines.ts'
import { matchingSQL } from '../src/db/matching.ts'
import { execute } from '../src/db/query.ts'
import initSqlJs from 'sql.js'
import { taught } from '../src/db/pages/index.ts'
import { touches } from '../src/read/model.ts'

test('80 database lessons, 240 information, 160 mixed and 160 exploration screens', () => {
  const p = empty()
  let info = 0,
    mixed = 0,
    active = 0
  assert.equal(databases.lessons.length, 80)
  assert.equal(new Set(cards.map((s) => s[8])).size, 80)
  for (const [i, l] of databases.lessons.entries()) {
    const t = taught[l.id]
    assert.equal(courseOf(l.id), databases)
    assert.equal(l.id, i + 945)
    assert.equal(isLast(l.id), i === 79)
    const pages = [...t.before, ...t.between, ...t.after]
    for (const page of pages) {
      assert.ok(page.show || page.act)
      if (touches(page).length) mixed++
      else info++
    }
    active += 2
    assert.deepEqual(t.between[1].show, { database: 'sql', index: i })
    assert.ok(passes(i, l.task[2]))
    p.work[l.id] = { step: 1, answer: l.task[2], at: 1 }
  }
  assert.deepEqual([info, mixed, active], [240, 160, 160])
  assert.deepEqual(JSON.parse(JSON.stringify(validate(p))), p)
  p.work[1024].answer = '9999'
  assert.throws(() => validate(p))
})
test('every graded and optional goal starts open, is reachable, and accepts valid settings only', () => {
  assert.equal(goals.length, 90)
  assert.equal(new Set(goals.map((m) => m[0])).size, 90)
  const states = engines.map((e) =>
    e.controls.reduce((rows, [, options]) => rows.flatMap((s) => options.map((_, j) => s + j)), ['']),
  )
  for (const [i, [initial, sample]] of presets.entries()) {
    const goal = goals[i][0]
    assert.ok(valid(i, initial) && !passes(i, initial), goal)
    assert.ok(passes(i, sample), goal)
    assert.ok(!passes(i, '') && !passes(i, sample + '0'))
    let matches = 0
    for (const s of states[unitOf(i)]) {
      const r = run(i, s)
      assert.ok(Object.values(r.values).every(Number.isFinite))
      assert.doesNotMatch(JSON.stringify(r), /undefined|NaN/)
      for (const f of r.frames)
        for (const row of f.rows) assert.equal(row.length, f.cols.length, f.title)
      if (passes(i, s)) matches++
    }
    assert.ok(matches, goal)
  }
})
test('counterexamples distinguish lost sales, cache hits, spill and replica lag', () => {
  assert.equal(run(56, '0000').values.over, 1)
  assert.equal(run(56, '0021').values.sales, 1)
  assert.equal(run(56, '1021').values.sales, 2)
  assert.equal(run(40, '2211').values.reads, 2)
  assert.equal(run(40, '2200').values.reads, 9)
  assert.equal(run(48, '3301').values.spent, 24)
  assert.equal(run(48, '3300').values.spent, 12)
  assert.equal(run(72, '0341').values.ms, 8)
  assert.equal(run(72, '0351').values.ms, 4)
})
const engine = await initSqlJs()
function query(sql) {
  const db = new engine.Database()
  try {
    return execute(db, sql)
  } finally {
    db.close()
  }
}
test('all examples execute and respect arbitrary SQL edits in the shipped SQLite engine', () => {
  for (const [title, , , , , , , , example] of cards) {
    const { sets } = query(example + '\nSELECT 11 * 9 AS changed;')
    assert.ok(sets.length > 1, title)
    assert.deepEqual(sets.at(-1).rows, [['99']])
  }
})
test('SQL constraints, rollback, fresh databases and output limits', () => {
  assert.throws(() => query("INSERT INTO orders VALUES (999,44,50,'paid',1)"), /FOREIGN KEY/)
  assert.throws(() => query('UPDATE stock SET units=-1'), /CHECK/)
  assert.throws(() => query('SELECT 1;'.repeat(33)), /32 statements/)
  assert.throws(() => query('  '), /Enter a SQL statement/)
  const balance = "SELECT units FROM stock WHERE sku='tea'"
  assert.deepEqual(
    query('BEGIN;UPDATE stock SET units=0;' + balance + ';ROLLBACK;' + balance).sets.map((s) => s.rows),
    [[['0']], [['5']]],
  )
  assert.equal(query('DELETE FROM stock').changes, 2)
  assert.equal(query(balance).sets[0].rows[0][0], '5')
  const big = query('SELECT * FROM orders a, orders b, orders c, orders d, orders e').sets[0]
  assert.equal(big.clipped, true)
  assert.equal(big.rows.length, 60)
  assert.equal(big.columns.length, 24)
})
test('SQLite reproduces every filter, join and report setting in the visual models', () => {
  let cases = 0
  for (const unit of [1, 2, 3]) {
    const states = engines[unit].controls.reduce(
      (rows, [, options]) => rows.flatMap((s) => options.map((_, j) => s + j)),
      [''],
    )
    for (const settings of states) {
      const sql = matchingSQL(unit, settings)
      const actual = query(sql).sets[0].rows
      const model = run(unit * 8, settings)
        .frames.at(-1)
        .rows.map((row) => row.map(String))
      // Only the filter simulator specifies an output order. Preserve duplicates in the other two.
      if (unit !== 1) {
        actual.sort()
        model.sort()
      }
      assert.deepEqual(actual, model, sql)
      cases++
    }
  }
  assert.equal(cases, 312)
})
