import test from 'node:test'
import assert from 'node:assert/strict'
import { qa, courseOf } from '../src/courses.ts'
import { qaLinks } from '../src/qa/course.ts'
import { examples, target } from '../src/qa/experiments.ts'

import { cases, homes } from '../src/qa/cases.ts'
import { taught } from '../src/qa/pages.ts'
import { pagesOf } from '../src/read/screens.ts'
import { touches } from '../src/read/model.ts'
import { meets } from '../src/sims/goal.ts'
import { inviting, printed } from '../src/run/model.ts'
import { run } from './engines.mjs'

test('All 37 Software Testing lessons have a different editor, investigation and reachable experiment', () => {
  const mix = [0, 0, 0],
    units = new Set([0])
  for (const i of units) for (const j of qaLinks[i]) units.add(j)
  assert.equal(units.size, 8)
  assert.equal(qa.lessons.length, 37)
  for (const list of [
    examples.map((e) => e.probe),
    examples.map((i) => i.challenge),
    qa.lessons.map((l) => l.title),
    ...['source', 'why', 'risk'].map((key) => examples.map((e) => e[key])),
  ]) {
    assert.equal(list.length, 37)
    assert.equal(new Set(list).size, 37)
  }
  for (const [k, l] of qa.lessons.entries()) {
    assert.equal(l.id, 2686 + k)
    assert.equal(courseOf(l.id), qa)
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
  assert.deepEqual(mix, [111, 74, 74])
})
test('The editor reproduces all 2997 surface cells to the displayed precision', async () => {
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
    assert.equal(output.length, 81, qa.lessons[i].title + ' ' + printed(events).slice(0, 100))
    e.grid
      .flat()
      .forEach((v, k) =>
        assert(
          Math.abs(output[k] - v) < 0.00006,
          qa.lessons[i].title + ' sample ' + k + ' ' + v + ' vs ' + output[k],
        ),
      )
  }
})
test('All eight case calculators stay consistent with their linked lesson', () => {
  assert.equal(cases.length, 8)
  assert.equal(new Set(cases.map((c) => c.title)).size, 8)
  for (const [unit, c] of cases.entries()) {
    assert.equal(homes[unit].unit, unit)
    assert.equal(c.asks.length, 3)
    assert.equal(c.twists.length, 2)
    const e = examples[c.model.set.index]
    assert.equal(qa.lessons[c.model.set.index], homes[unit])
    for (const [j, y] of e.ys.entries())
      for (const [i, x] of e.xs.entries()) assert.equal(+c.math([x, y])[0][1], e.grid[j][i])
  }
})

import {
  fare,
  coverage,
  fixtures,
  mutation,
  duplicate,
  shrink,
  contract,
  race,
  schedule,
} from '../src/qa/models.ts'

test('A saved tariff suite catches exactly the cutoff and clears on repair', () => {
  for (let limit = 8; limit <= 16; limit++)
    for (let age = 8; age <= 16; age++) {
      const { charged, expected, pass } = fare(age, limit, false)
      assert.equal(charged - expected, age === limit ? 4 : 0)
      assert.equal(pass, age !== limit)
      assert(fare(age, limit, true).pass)
    }
})
test('Four launches really are minimal for three binary factors', () => {
  let minimum = 8
  for (let mask = 0; mask < 256; mask++) {
    const selected = Array.from({ length: 8 }, (_, i) => i).filter((i) => mask & (1 << i))
    const pairs = coverage(selected).flat()
    assert.equal(pairs.length, 12)
    assert.equal(
      pairs.reduce((n, p) => n + p.hits, 0),
      3 * selected.length,
    )
    if (pairs.every((p) => p.hits)) minimum = Math.min(minimum, selected.length)
  }
  assert.equal(minimum, 4)
  assert(
    coverage([0, 3, 5, 6])
      .flat()
      .every((p) => p.hits === 1),
  )
})
test('Order and clock changes expose a shared hold only before its fifth minute', () => {
  for (const fresh of [true, false])
    for (const order of [
      ['Inspect', 'Reserve'],
      ['Reserve', 'Inspect'],
    ]) {
      for (let t = 0; t <= 8; t++) {
        const rows = fixtures(order, fresh, t)
        assert.equal(rows[0].pass, true)
        assert.equal(rows[1].pass, fresh || order[0] === 'Inspect' || t >= 5)
      }
    }
})
test('All supported ages distinguish the three meaningful mutants collectively', () => {
  const ages = Array.from({ length: 18 }, (_, age) => age)
  const kills = [0, 1, 2, 3].map((j) => ages.filter((age) => mutation(age)[j]))
  assert.deepEqual(kills, [[12], [13], ages.filter((age) => age !== 12), []])
})
test('Every reduction preserves the first duplicated ID even when several repeat', () => {
  for (let n = 0; n < 729; n++) {
    let list = n.toString(3).padStart(6, '0').split('').map(Number)
    const id = duplicate(list)
    while (list.length > 2) {
      const next = shrink(list, id)
      assert.equal(next.length, list.length - 1)
      assert.equal(duplicate(next), id)
      list = next
    }
    assert.deepEqual(list, [id, id])
    assert.deepEqual(shrink(list, id), list)
  }
})
test('Readers negotiate new fields, check types and reject malformed receipts', () => {
  const ok = (raw, v2 = true, strict = true) =>
    contract(raw, v2, strict).every((r) => !r.issue || r.issue === 'Ignored')
  const v1 = { order: 'A', cents: 0 },
    v2 = { ...v1, currency: 'USD' }
  assert(ok(JSON.stringify(v1), false))
  assert(!ok(JSON.stringify(v1)))
  assert(!ok(JSON.stringify(v2), false))
  assert(ok(JSON.stringify(v2), false, false))
  assert(ok(JSON.stringify(v2)))
  for (const patch of [
    { order: '' },
    { cents: null },
    { cents: -3 },
    { cents: 2.5 },
    { currency: 'usd' },
  ])
    assert(!ok(JSON.stringify({ ...v2, ...patch })))
  for (const raw of ['{', '[]', 'null', '0', '{}']) assert(!ok(raw))
})
test('All six legal buyer schedules conserve stock with an atomic check, four oversell without it', () => {
  let oversold = 0
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++) {
      const moves = [0, 0, 0, 0]
      moves[i] = moves[j] = 1
      for (const atomic of [false, true]) {
        const trace = race(moves, atomic)
        assert.deepEqual(trace.done, [true, true])
        assert.equal(trace.seats, 0)
        if (atomic) assert(trace.log.every((row) => row.sold + row.seats === 1))
        else if (trace.sold > 1) oversold++
      }
    }
  assert.equal(oversold, 4)
})
test('Every pipeline assignment preserves durations and counts setup once per active worker', () => {
  const times = [3, 5, 9, 10, 4, 2]
  for (let n = 0; n < 729; n++) {
    const lanes = n.toString(3).padStart(6, '0').split('').map(Number)
    const { finish, busy, idle, starts } = schedule(lanes, times, 2)
    assert.equal(finish, Math.max(...times.map((t, i) => starts[i] + t)))
    assert.equal(busy, 33 + new Set(lanes).size * 2)
    assert.equal(idle + busy, finish * 3)
  }
})
