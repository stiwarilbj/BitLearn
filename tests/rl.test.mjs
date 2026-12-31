import test from 'node:test'
import assert from 'node:assert/strict'
import { rl, courseOf } from '../src/courses.ts'
import { rlLinks } from '../src/rl/course.ts'
import { examples, target } from '../src/rl/experiments.ts'

import { cases, homes } from '../src/rl/cases.ts'
import { taught } from '../src/rl/pages.ts'
import { pagesOf } from '../src/read/screens.ts'
import { touches } from '../src/read/model.ts'
import { meets } from '../src/sims/goal.ts'
import { inviting, printed } from '../src/run/model.ts'
import { run } from './engines.mjs'

test('All 50 Reinforcement Learning lessons have a different editor, investigation and reachable experiment', () => {
  const mix = [0, 0, 0],
    units = new Set([0])
  for (const i of units) for (const j of rlLinks[i]) units.add(j)
  assert.equal(units.size, 10)
  assert.equal(rl.lessons.length, 50)
  for (const list of [
    examples.map((e) => e.probe),
    examples.map((i) => i.challenge),
    rl.lessons.map((l) => l.title),
    ...['source', 'why', 'risk'].map((key) => examples.map((e) => e[key])),
  ]) {
    assert.equal(list.length, 50)
    assert.equal(new Set(list).size, 50)
  }
  for (const [k, l] of rl.lessons.entries()) {
    assert.equal(l.id, 2636 + k)
    assert.equal(courseOf(l.id), rl)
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
    assert.equal(output.length, 81, rl.lessons[i].title + ' ' + printed(events).slice(0, 100))
    e.grid
      .flat()
      .forEach((v, k) =>
        assert(
          Math.abs(output[k] - v) < 0.00006,
          rl.lessons[i].title + ' sample ' + k + ' ' + v + ' vs ' + output[k],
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
    assert.equal(rl.lessons[c.model.set.index], homes[unit])
    for (const [j, y] of e.ys.entries())
      for (const [i, x] of e.xs.entries()) assert.equal(+c.math([x, y])[0][1], e.grid[j][i])
  }
})

import {
  drive,
  bandit,
  forecast,
  planner,
  credit,
  train,
  network,
  learn,
  replay,
  objective,
  audit,
} from '../src/rl/models.ts'
const close = (x, y) => assert(Math.abs(x - y) < 1e-9, x + ' differs from ' + y)
test('Drive charges blocked steps and pays exactly once on entry to a terminal tile', () => {
  const route = [0, 0, 0, 1, 1, 1, 1]
  assert.equal(drive(route.concat(3), 1).total, 3)
  assert.equal(drive([3, ...route], 1).total, 2)
  const pit = drive([0, 1, 1, 0], 0.8)
  assert.equal(pit.cell, 12)
  assert.deepEqual(pit.rewards, [-1, -1, -6])
  close(pit.total, -1 - 0.8 - 6 * 0.8 ** 2)
})
test('Bandits replay the same prefix, charge expected gaps and shift after 60 pulls', () => {
  for (const rule of ['Greedy', 'Explore', 'UCB']) {
    const r = bandit(rule, 180, 0.2, 6, true)
    assert.deepEqual(r.history.slice(0, 60), bandit(rule, 60, 0.2, 6, false).history)
    assert.deepEqual(r.history, bandit(rule, 180, 0.2, 6, true).history)
    close(
      r.wins,
      r.counts.reduce((s, n, i) => s + n * r.means[i], 0),
    )
    close(
      r.regrets.at(-1),
      r.history.reduce((s, i, t) => s + (t < 60 ? [0.4, 0.2, 0] : [0, 0.25, 0.55])[i], 0),
    )
  }
})
test('Forecast weights terminal outcomes. Planner agrees with driving and accounts for walls', () => {
  close(forecast(0.25, 9, 0.8).bridge, 3.15)
  assert.equal(forecast(1, 9, 0.8).bridge, -6)
  const p = planner([6, 13], 7, 0, 0.9)
  assert.equal(p.path.at(-1), 4)
  close(
    p.v[15],
    drive(
      p.path.slice(0, -1).map((i) => p.policy[i]),
      0.9,
    ).total,
  )
  assert(planner([6, 13], 6, 0, 0.9).v[15] < p.v[15])
  const stuck = planner([10, 16], 60, 0.1, 0.9)
  assert.deepEqual(stuck.path, [15])
  close(stuck.v[15], -10 * (1 - 0.9 ** 60))
  close(planner([], 1, 0.2, 0.9).v[3], 0.8 * 9 - 0.2)
})
test('Credit bootstraps at cutoffs and inside a trip, never beyond a true terminal', () => {
  close(credit([-1, -1, 9], 2, 0.8, true, 5).total, 1.4)
  close(credit([-1, -1], 2, 0.8, true, 5).total, -1.8)
  close(credit([-1, -1], 2, 0.8, false, 5).total, 1.4)
})
test('Both learning rules learn legal greedy routes, with different cliff exposure', () => {
  const [q, s] = [false, true].map((rule) => train(rule, 200, 0.15, 4))
  for (const run of [q, s]) {
    assert.equal(run.returns.length, 200)
    assert.equal(run.path.at(-1), 27)
    assert(run.path.slice(1, -1).every((i) => i < 21))
    assert.deepEqual(run.q[27], [0, 0, 0, 0])
    assert(run.q.flat().every(Number.isFinite))
  }
  assert(q.path.length < s.path.length)
  assert(s.falls < q.falls)
})
test('A shared gradient moves a second state but stays zero on a closed ReLU', () => {
  const w = [1, -1]
  const step = learn(2, 1, w, 1, 6)
  close(network(2, 1, step.weights, step.bias).out, 4.4)
  close(network(1, 1, step.weights, step.bias).out, 2.6)
  assert.deepEqual(learn(0, 2, w, 1, 6), { weights: w, bias: 1 })
})
test('Double DQN gathers the online choice from the target network', () => {
  close(replay([5, 7], [6, 2], true).target, 0.6)
  close(replay([5, 7], [6, 2], false).target, 3.8)
  assert.equal(replay([7, 7], [5, 9], true).action, 0)
})
test('PPO clips favorable changes on opposite sides for gains and losses', () => {
  close(objective(1.3, 4, 0.2).score, 4.8)
  close(objective(1.3, -4, 0.2).score, -5.2)
  close(objective(0.6, -4, 0.2).score, -3.2)
  close(objective(0.6, 4, 0.2).score, 2.4)
})
test('Audit counts effective observations and separates two normalizations', () => {
  const rs = [8, 2, 3, 2, 4, 3, 2, 3, 4, 2]
  const same = audit(0.1, 0.1, rs)
  close(same.ess, 10)
  close(same.ips, 3.3)
  const rare = audit(0.05, 0.8, rs)
  assert(rare.ess < 2)
  assert(rare.ips > 8)
  assert(rare.normalized < 8)
  close(audit(0.1, 1, rs).normalized, 8)
})
