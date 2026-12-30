import test from 'node:test'
import assert from 'node:assert/strict'
import { vectors, courseOf } from '../src/courses.ts'
import { vectorsLinks } from '../src/vectors/course.ts'
import { examples, target } from '../src/vectors/experiments.ts'

import { cases, homes } from '../src/vectors/cases.ts'
import { taught } from '../src/vectors/pages.ts'
import { pagesOf } from '../src/read/screens.ts'
import { touches } from '../src/read/model.ts'
import { meets } from '../src/sims/goal.ts'
import { inviting, printed } from '../src/run/model.ts'
import { run } from './engines.mjs'

test('All 25 Vector Databases lessons have a different editor, investigation and reachable experiment', () => {
  const mix = [0, 0, 0],
    units = new Set([0])
  for (const i of units) for (const j of vectorsLinks[i]) units.add(j)
  assert.equal(units.size, 5)
  assert.equal(vectors.lessons.length, 25)
  for (const list of [
    examples.map((e) => e.probe),
    examples.map((i) => i.challenge),
    vectors.lessons.map((l) => l.title),
    ...['source', 'why', 'risk'].map((key) => examples.map((e) => e[key])),
  ]) {
    assert.equal(list.length, 25)
    assert.equal(new Set(list).size, 25)
  }
  for (const [k, l] of vectors.lessons.entries()) {
    assert.equal(l.id, 2519 + k)
    assert.equal(courseOf(l.id), vectors)
    const pages = pagesOf(taught[l.id])
    assert.equal(pages.length, 7)
    for (const p of pages) mix[p.hands ? 2 : touches(p).length ? 1 : 0]++
    const r = pages[2].act,
      e = examples[k]
    assert(r.code.split('\n').filter(inviting)[0].includes(r.fix[0][0]))
    assert(pages[2].text.includes(e.probe))
    assert.equal(e.comparison.length, 2)
    const points = e.comparison.map(({ column, row, heading, note }) => {
      assert(heading && note)
      assert(Number.isFinite(e.grid[row]?.[column]), l.title)
      return [column, row]
    })
    assert.notDeepEqual(points[0], points[1])
    const lab = pages[5].act,
      goal = target(k)
    assert(!meets(lab.reach, { column: e.i, row: e.j }))
    assert(Number.isFinite(e.grid[goal.row]?.[goal.column]), l.title)
    assert(meets(lab.reach, goal))
  }
  assert.deepEqual(mix, [75, 50, 50])
})
test('The editor reproduces all 2025 surface cells to the displayed precision', async () => {
  for (const [i, e] of examples.entries()) {
    const start = e.source.indexOf(e.x + ' = ')
    const lines = e.source.slice(start).split('\n').slice(2)
    const code =
      e.source.slice(0, start) +
      'for ' +
      e.y +
      ' in ' +
      JSON.stringify(e.ys) +
      ':\n    for ' +
      e.x +
      ' in ' +
      JSON.stringify(e.xs) +
      ':\n' +
      lines.map((line) => '        ' + line).join('\n')
    const events = await run({ lang: 'python', before: '', code })
    const output = printed(events).trim().split('\n').map(Number)
    assert.equal(output.length, 81, vectors.lessons[i].title + ' ' + printed(events).slice(0, 100))
    e.grid
      .flat()
      .forEach((v, k) =>
        assert(
          Math.abs(output[k] - v) < 0.00006,
          vectors.lessons[i].title + ' sample ' + k + ' ' + v + ' vs ' + output[k],
        ),
      )
  }
})
test('All five case calculators stay consistent with their linked lesson', () => {
  assert.equal(cases.length, 5)
  assert.equal(new Set(cases.map((c) => c.title)).size, 5)
  for (const [unit, c] of cases.entries()) {
    assert.equal(homes[unit].unit, unit)
    assert.equal(c.asks.length, 3)
    assert.equal(c.twists.length, 2)
    const e = examples[c.model.set.index]
    assert.equal(vectors.lessons[c.model.set.index], homes[unit])
    for (const [j, y] of e.ys.entries())
      for (const [i, x] of e.xs.entries()) assert.equal(+c.math([x, y])[0][1], e.grid[j][i])
  }
})

import {
  graph,
  search,
  rounding,
  metrics,
  score,
  hybrid,
  passages,
  initial,
  update,
  latest,
} from '../src/vectors/models.ts'
test('IVF can miss across a border, opening all lists recovers the reference for every metric', () => {
  const q = [49, 18]
  assert.deepEqual(
    [1, 2, 3].map((p) => search(q, 'L2', 3, p).recall),
    [1 / 3, 2 / 3, 1],
  )
  assert.throws(() => score([0, 0], q, 'Cosine'), /direction/)
  assert.equal(score([1, 0], [3, 4], 'Cosine'), 0.6)
  for (const m of metrics)
    for (let x = 1; x < 100; x += 7)
      for (let y = 1; y <= 60; y += 5) {
        let prev = 0
        for (let p = 1; p <= 4; p++) {
          const s = search([x, y], m, 5, p)
          assert(s.recall >= prev)
          prev = s.recall
          if (p === 4) assert.deepEqual(s.found, s.exact)
        }
      }
})
test('Upper links and a wider retained set both escape the local minimum', () => {
  const q = [95, 9]
  assert.equal(graph(q, 1, false, 0).winner, 2)
  assert.equal(graph(q, 2, false, 0).winner, 7)
  assert.equal(graph(q, 1, true, 0).winner, 7)
  for (const entry of [0, 6])
    for (const upper of [true, false])
      for (let x = 1; x <= 100; x += 3) {
        const { frames, exact, winner } = graph([x, 37], 9, upper, entry)
        assert.equal(winner, exact)
        assert.equal(frames.at(-1).seen.length, 9)
        assert(frames.length <= 12)
      }
})
test('Rescoring never invents a candidate, and the full pool removes all rounding errors in rank', () => {
  for (let bits = 1; bits <= 8; bits++)
    for (let n = 3; n <= 12; n++) {
      const r = rounding([49, 18], bits, n)
      const prefix = r.approx.slice(0, n).map((h) => h.id)
      assert(r.reranked.every((h) => prefix.includes(h.id)))
      if (n === 12) assert.deepEqual(r.reranked, r.exact)
      if (n === 3 && bits === 1) assert.equal(r.recall, 1 / 3)
    }
})
test('Hybrid rank contributions, early filtering, empty results and parent collapse', () => {
  assert.equal(hybrid(true, false, 1, 10, false).found.length, 0)
  assert.equal(hybrid(true, true, 1, 10, false).found.length, 2)
  for (const pre of [true, false])
    for (let d = 1; d <= 8; d++) {
      const { found } = hybrid(true, pre, d, 10, true)
      assert.equal(new Set(found.map((h) => passages[h.id][0])).size, found.length)
      assert(found.every((h) => passages[h.id][1] === 'FR'))
      for (const [i, h] of found.entries()) {
        assert.equal(h.v + h.w, h.total)
        if (i) assert(h.total <= found[i - 1].total)
      }
    }
})
test('Restoring snapshots and compacting cannot resurrect a withdrawn guide after log replay', () => {
  const apply = (...actions) => actions.reduce(update, initial)
  const s = apply(
    'Publish edit',
    'Apply next',
    'Snapshot',
    'Delete guide',
    'Replay log',
    'Compact',
    'Late copy of v1',
    'Apply next',
  )
  assert.deepEqual(s.visible, { version: 3, deleted: true })
  assert.equal(s.rows, 0)
  const old = update(s, 'Restore')
  assert.equal(old.visible.version, 2)
  assert.equal(latest(old).deleted, true)
  const replay = update(old, 'Replay log')
  assert.deepEqual(replay.visible, s.visible)
  assert.deepEqual(update(replay, 'Replay log'), replay)
  const newCopy = update(update(replay, 'Publish edit'), 'Apply next')
  assert.deepEqual(newCopy.visible, { version: 4, deleted: false })
})

test('Each optional investigation has a reproducible example within its two slider ranges', () => {
  const at = (id, x, y) => {
    const e = examples[id - 2519]
    const v = e.grid[e.ys.indexOf(y)]?.[e.xs.indexOf(x)]
    assert(Number.isFinite(v), 'Missing setting for lesson ' + id + ' at ' + [x, y])
    return v
  }
  assert.deepEqual(
    [0, 20, 40].map((overlap) => at(2519, 700, overlap)),
    [4, 4, 5],
  )
  assert.equal(at(2520, 3, 4), at(2520, 4, 3))
  assert(at(2521, 0.75, 7) > at(2521, 1, 5))
  assert.equal(at(2522, 3, 3), at(2522, 6, 6))
  assert.deepEqual(
    [1, 2, 3, 4, 5].map((k) => at(2523, 4, k)),
    [0, 1, 2, 3, 3],
  )
  assert.equal(at(2524, 60, 640), at(2524, 50, 768))
  assert.equal(at(2525, 5, 6), Math.max(...examples[6].grid.flat()))
  assert(at(2526, 4, 400) < 800)
  assert.equal(at(2527, 8, 7), at(2527, 8, 9))
  assert.equal(at(2528, 32, 32), 50)
  assert.deepEqual(
    [4, 8].map((k) => at(2529, k, 2)),
    [0.5, 0.75],
  )
  assert.deepEqual(
    [4, 8].map((bits) => at(2530, 0.2, bits)),
    [0, 0],
  )
  assert.equal(at(2531, 24, 8), 2 * at(2531, 24, 4))
  assert.deepEqual(
    [5, 6].map((pool) => at(2532, pool, 6)),
    [6, 1],
  )
  assert.deepEqual(
    [5, 6].map((n) => at(2533, n, 70)),
    [8, 70],
  )
  assert.equal(at(2534, 9, 5), 3)
  assert(at(2535, 20, 10) > 5 && at(2535, 30, 10) < 5)
  const term = (n) => at(2536, n, 1.5)
  assert(term(5) - term(4) > 0.1 && term(6) - term(5) < 0.1)
  assert.equal(at(2537, 2, 7), at(2537, 7, 2))
  assert.deepEqual(
    [6, 7].map((n) => at(2538, 3, n)),
    [2, 3],
  )
  assert.equal(at(2539, 7, 5) - at(2539, 7, 3), 14)
  assert.deepEqual(
    [80, 90].map((rate) => at(2540, 90, rate)),
    [300, 0],
  )
  assert.deepEqual([at(2541, 50, 4), at(2541, 40, 5)], [200, 200])
  const log = examples[23]
  assert.equal(log.grid[log.row][log.column], 3 * at(2542, 15, 60))
  assert(at(2543, 80, 250) > 300 && at(2543, 80, 300) < 300)
})
