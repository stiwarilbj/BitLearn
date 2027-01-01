import test from 'node:test'
import assert from 'node:assert/strict'
import { unix, courseOf } from '../src/courses.ts'
import { unixLinks } from '../src/unix/course.ts'
import { examples, target } from '../src/unix/experiments.ts'

import { cases, homes } from '../src/unix/cases.ts'
import { taught } from '../src/unix/pages.ts'
import { pagesOf } from '../src/read/screens.ts'
import { touches } from '../src/read/model.ts'
import { meets } from '../src/sims/goal.ts'
import { inviting, printed } from '../src/run/model.ts'
import { run } from './engines.mjs'

test('All 50 Linux and Unix Internals lessons have a different editor, investigation and reachable experiment', () => {
  const mix = [0, 0, 0],
    units = new Set([0])
  for (const i of units) for (const j of unixLinks[i]) units.add(j)
  assert.equal(units.size, 10)
  assert.equal(unix.lessons.length, 50)
  for (const list of [
    examples.map((e) => e.probe),
    examples.map((i) => i.challenge),
    unix.lessons.map((l) => l.title),
    ...['source', 'why', 'risk'].map((key) => examples.map((e) => e[key])),
  ]) {
    assert.equal(list.length, 50)
    assert.equal(new Set(list).size, 50)
  }
  for (const [k, l] of unix.lessons.entries()) {
    assert.equal(l.id, 2723 + k)
    assert.equal(courseOf(l.id), unix)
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
  assert.deepEqual(mix, [150, 100, 100])
})
test('The editor reproduces all 4050 surface cells to the displayed precision', async () => {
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
    assert.equal(output.length, 81, unix.lessons[i].title + ' ' + printed(events).slice(0, 100))
    e.grid
      .flat()
      .forEach((v, k) =>
        assert(
          Math.abs(output[k] - v) < 0.00006,
          unix.lessons[i].title + ' sample ' + k + ' ' + v + ' vs ' + output[k],
        ),
      )
  }
})
test('All ten case calculators stay consistent with their linked lesson', () => {
  assert.equal(cases.length, 10)
  assert.equal(new Set(cases.map((c) => c.title)).size, 10)
  for (const [unit, c] of cases.entries()) {
    assert.equal(homes[unit].unit, unit)
    assert.equal(c.asks.length, 3)
    assert.equal(c.twists.length, 2)
    const e = examples[c.model.set.index]
    assert.equal(unix.lessons[c.model.set.index], homes[unit])
    for (const [j, y] of e.ys.entries())
      for (const [i, x] of e.xs.entries()) assert.equal(+c.math([x, y])[0][1], e.grid[j][i])
  }
})
import * as lab from '../src/unix/models.ts'
test('Short reads preserve every byte and require one final EOF probe', () => {
  for (let size = 1; size <= 64; size++) {
    for (let cap = 1; cap <= 8; cap++)
      for (let buffer = 1; buffer <= 8; buffer++) {
        const calls = lab.readPlan(size, buffer, cap)
        assert.equal(calls.pop(), 0)
        assert(calls.every((n) => n > 0 && n <= cap && n <= buffer))
        assert.equal(
          calls.reduce((a, b) => a + b, 0),
          size,
        )
      }
  }
})
test('Exec keeps a child identity and wait collects only finished children', () => {
  let kids = lab.family([], 'fork', 21)
  kids = lab.family(kids, 'exec', 21)
  assert.deepEqual(lab.family(kids, 'wait', 21), [{ pid: 21, image: 'worker', status: null }])
  kids = lab.family(kids, 'fail', 21)
  assert.equal(kids[0].status, 7)
  assert.deepEqual(lab.family(kids, 'wait', 21), [])
})
test('Descriptors share a position only by duplication and unnamed files can stay open', () => {
  assert.deepEqual(lab.handles([0, 0], true, 1), [3, 3])
  assert.deepEqual(lab.handles([0, 0], false, 1), [0, 3])
  assert.deepEqual(lab.handles([12, 12], true, 0), [12, 12])
  assert.equal(lab.file(0, 1), 'Held open')
  assert.equal(lab.file(0, 0), 'Released')
})
test('Pipe keeps FIFO order after its last writer closes', () => {
  const step = (state, what) => lab.pipe(state, what)
  let p = lab.emptyPipe
  for (let i = 0; i < 4; i++) p = step(p, 'Send pair')
  assert.equal(p.queue, 'ABCDEF')
  assert.match(p.message, /Blocked/)
  p = step(step(p, 'Close writer'), 'Close writer')
  for (const pair of ['AB', 'CD', 'EF']) {
    p = step(p, 'Read pair')
    assert(p.message.includes(pair))
  }
  assert.match(step(p, 'Read pair').message, /EOF/)
})
test('Service conserves ticks, honors sleep and charges each private page once', () => {
  for (let a = 1; a <= 8; a++)
    for (let b = 1; b <= 8; b++) {
      const trial = lab.service(a, b, a + b, false)
      assert.equal(trial.left, a)
      assert.equal(trial.right, b)
      assert.equal(lab.service(a, b, 20, true).schedule.slice(4, 10).join(''), 'AAAAAA')
    }
  const writes = [0, 3, 3, 1, 0].reduce(lab.memory, [])
  assert.deepEqual(writes, [0, 3, 1])
})
test('Level notification survives a partial drain while edge notification can go quiet', () => {
  for (const edge of [true, false]) {
    const s = lab.notify(lab.notify(lab.socket, 'Push 8 bytes', edge), 'Read 3 bytes', edge)
    assert.equal(s.bytes, 5)
    assert.equal(s.pending, !edge)
    assert.equal(lab.notify(s, 'Drain to EAGAIN', edge).bytes, 0)
  }
})
test('Masks never grant permissions and each quota period replenishes independently', () => {
  for (let mode = 0; mode < 512; mode++)
    for (let mask = 0; mask < 512; mask++) {
      const out = lab.permissions(mode, mask)
      assert.equal(out & mask, 0)
      assert.equal(out, mode - (mode & mask))
    }
  for (let w = 1; w <= 6; w++)
    for (let budget = 10; budget <= 200; budget += 10) {
      const q = lab.quota(w, budget, 200)
      assert(Math.abs(q.spent - 2 * Math.min(budget, w * 100)) < 1e-7)
      assert(Math.abs(q.waiting + q.spent / w - 200) < 1e-7)
    }
  assert.equal(lab.quota(4, 60, 100).waiting, 85)
})
