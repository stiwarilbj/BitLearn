import test from 'node:test'
import assert from 'node:assert/strict'
import { picks, courseOf } from '../src/courses.ts'
import { picksLinks } from '../src/picks/course.ts'
import { examples, target } from '../src/picks/experiments.ts'

import { cases, homes } from '../src/picks/cases.ts'
import { taught } from '../src/picks/pages.ts'
import { pagesOf } from '../src/read/screens.ts'
import { touches } from '../src/read/model.ts'
import { meets } from '../src/sims/goal.ts'
import { inviting, printed } from '../src/run/model.ts'
import { run } from './engines.mjs'

test('All 55 Recommendation Systems lessons have a different editor, investigation and reachable experiment', () => {
  const mix = [0, 0, 0],
    units = new Set([0])
  for (const i of units) for (const j of picksLinks[i]) units.add(j)
  assert.equal(units.size, 8)
  assert.equal(picks.lessons.length, 55)
  for (const list of [
    examples.map((e) => e.probe),
    examples.map((i) => i.challenge),
    picks.lessons.map((l) => l.title),
    ...['source', 'why', 'risk'].map((key) => examples.map((e) => e[key])),
  ]) {
    assert.equal(list.length, 55)
    assert.equal(new Set(list).size, 55)
  }
  for (const [k, l] of picks.lessons.entries()) {
    assert.equal(l.id, 2464 + k)
    assert.equal(courseOf(l.id), picks)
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
  assert.deepEqual(mix, [165, 110, 110])
})
test('The editor reproduces all 4455 surface cells to the displayed precision', async () => {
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
    assert.equal(output.length, 81, picks.lessons[i].title + ' ' + printed(events).slice(0, 100))
    e.grid
      .flat()
      .forEach((v, k) =>
        assert(
          Math.abs(output[k] - v) < 0.00006,
          picks.lessons[i].title + ' sample ' + k + ' ' + v + ' vs ' + output[k],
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
    assert.equal(picks.lessons[c.model.set.index], homes[unit])
    for (const [j, y] of e.ys.entries())
      for (const [i, x] of e.xs.entries()) assert.equal(+c.math([x, y])[0][1], e.grid[j][i])
  }
})

import {
  trial,
  seedFactors,
  rank,
  fit,
  predict,
  rmse,
  metrics,
  historySeed,
  neighbors,
  cosine,
} from '../src/picks/models.ts'
test('Reranking respects the shortlist, separates evaluation from training and handles empty profiles', () => {
  assert.equal(cosine([0, 0], [1, 1]), 0)
  const order = (items) => items.map((x) => x.id)
  assert.deepEqual(order(rank([0, 0, 0], 100, 4, 0)), [0, 2, 1, 3])
  const base = rank([8, 2, 1], 70, 9, 0),
    varied = rank([8, 2, 1], 70, 9, 65)
  assert.equal(base[0].id, varied[0].id)
  assert(metrics(order(varied), []).distance > metrics(order(base), []).distance)
  assert.equal(metrics(order(varied), []).recall, null)
  assert.equal(metrics([0, 1, 2, 3], [0, 2, 8, 9]).precision, 0.5)
  for (const p of [0, 30, 100])
    for (let cost = 0; cost <= 100; cost += 5) {
      const items = rank([5, 9, 2], p, 4, cost)
      assert.equal(new Set(order(items)).size, 4)
      assert.deepEqual(order(items).sort(), order(rank([5, 9, 2], p, 4, 0)).sort())
    }
})
test('Collaborative votes ignore saved books and respond to low support', () => {
  const raw = neighbors(historySeed, 0),
    adjusted = neighbors(historySeed, 3)
  assert.deepEqual(
    raw.results.map((x) => x.i),
    [2, 3, 4],
  )
  assert.equal(raw.results[0].score, 2 / 3)
  assert(adjusted.results[0].score < raw.results[0].score)
  assert.deepEqual(
    neighbors(
      [
        [1, 1],
        [1, 1],
      ],
      0,
    ).results,
    [],
  )
  assert.equal(
    neighbors(
      [
        [0, 0],
        [0, 0],
      ],
      0,
    ).results[0].score,
    0,
  )
})
test('Simultaneous gradient steps learn covarying ratings and ignore unobserved entries', () => {
  for (const rate of [0.01, 0.1, 0.15])
    for (const penalty of [0, 0.05, 1]) {
      let f = seedFactors
      for (let i = 0; i < 100; i++) f = fit(f, rate, penalty)
      assert(rmse(f) < rmse(seedFactors))
      const m = predict(f)
      assert(m[0][0] > m[0][2] && m[1][0] < m[1][2])
    }
  assert.deepEqual(
    fit(
      seedFactors,
      0.1,
      0,
      Array.from({ length: 3 }, () => [0, 0, 0, 0]),
    ),
    seedFactors,
  )
})
test('Bandit counterfactuals use common random draws with stable prefixes', () => {
  const a = trial(60, 20, 70, 4),
    b = trial(120, 20, 70, 4)
  assert.deepEqual(a.trail, b.trail.slice(0, 60))
  assert.equal(
    a.counts.reduce((x, y) => x + y),
    60,
  )
  assert.equal(
    a.saves.reduce((x, y) => x + y),
    a.trail.filter((t) => t.reward).length,
  )
  assert(a.regret < trial(60, 0, 70, 4).regret)
  assert.equal(trial(60, 0, 70, 4).trail.filter((t) => t.explore).length, 0)
  assert.notDeepEqual(a, trial(60, 20, 70, 5))
})
