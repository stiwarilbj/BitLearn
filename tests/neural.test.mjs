import test from 'node:test'
import assert from 'node:assert/strict'
import { neural, courseOf } from '../src/courses.ts'
import { neuralLinks } from '../src/neural/course.ts'
import { investigations } from '../src/neural/investigations.ts'
import { probes } from '../src/neural/probes.ts'
import { examples, target } from '../src/neural/experiments.ts'
import { batch, build, update } from '../src/neural/network.ts'
import { cases, homes } from '../src/neural/cases.ts'
import { taught } from '../src/neural/pages.ts'
import { pagesOf } from '../src/read/screens.ts'
import { touches } from '../src/read/model.ts'
import { meets } from '../src/sims/goal.ts'
import { inviting, printed } from '../src/run/model.ts'
import { run } from './engines.mjs'

test('All 122 Neural Networks lessons have a different editor, investigation and reachable experiment', () => {
  const mix = [0, 0, 0],
    units = new Set([0])
  for (const i of units) for (const j of neuralLinks[i]) units.add(j)
  assert.equal(units.size, 15)
  assert.equal(neural.lessons.length, 122)
  for (const list of [
    probes,
    investigations.map((i) => i.prompt),
    neural.lessons.map((l) => l.title),
    ...['source', 'why', 'risk'].map((key) => examples.map((e) => e[key])),
  ]) {
    assert.equal(list.length, 122)
    assert.equal(new Set(list).size, 122)
  }
  for (const [k, l] of neural.lessons.entries()) {
    assert.equal(l.id, 2265 + k)
    assert.equal(courseOf(l.id), neural)
    const pages = pagesOf(taught[l.id])
    assert.equal(pages.length, 7)
    for (const p of pages) mix[p.hands ? 2 : touches(p).length ? 1 : 0]++
    const r = pages[2].act,
      e = examples[k]
    assert(r.code.split('\n').filter(inviting)[0].includes(r.fix[0][0]))
    assert(pages[2].text.includes(probes[k]))
    const lab = pages[5].act,
      goal = target(k)
    assert(!meets(lab.reach, { column: e.i, row: e.j }))
    assert(Number.isFinite(e.grid[goal.row]?.[goal.column]), l.title)
    assert(meets(lab.reach, goal))
  }
  assert.deepEqual(mix, [366, 244, 244])
})
test('The editor reproduces all 9882 surface cells to the displayed precision', async () => {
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
    assert.equal(output.length, 81, neural.lessons[i].title + ' ' + printed(events).slice(0, 100))
    e.grid
      .flat()
      .forEach((v, k) =>
        assert(
          Math.abs(output[k] - v) < 0.00006,
          neural.lessons[i].title + ' sample ' + k + ' ' + v + ' vs ' + output[k],
        ),
      )
  }
})
test('Backprop matches centered differences including a disabled connection', () => {
  const model = build(2, 3)
  model[0][1].inputs[0].enabled = false
  const { gradients } = batch(model, 'XOR')
  const check = (obj, key, g) => {
    const old = obj[key],
      h = 1e-5
    obj[key] = old + h
    const upper = batch(model, 'XOR').loss
    obj[key] = old - h
    const lower = batch(model, 'XOR').loss
    obj[key] = old
    assert(Math.abs((upper - lower) / (2 * h) - g) < 1e-7)
  }
  model.forEach((layer, l) =>
    layer.forEach((n, k) => {
      check(n, 'bias', gradients[l][k].bias)
      n.inputs.forEach((e, h) => check(e, 'weight', gradients[l][k].weights[h]))
    }),
  )
  assert.equal(gradients[0][1].weights[0], 0)
  let net = build(1, 3)
  for (let i = 0; i < 100; i++) net = update(net, 'XOR', 0.5)
  assert.equal(batch(net, 'XOR').correct, 4)
  assert(batch(net, 'XOR').loss < 0.1)
})
test('All fifteen case calculators stay consistent with their linked lesson', () => {
  assert.equal(cases.length, 15)
  assert.equal(new Set(cases.map((c) => c.title)).size, 15)
  for (const [unit, c] of cases.entries()) {
    assert.equal(homes[unit].unit, unit)
    assert.equal(c.asks.length, 3)
    assert.equal(c.twists.length, 2)
    const e = examples[c.model.set.index]
    assert.equal(neural.lessons[c.model.set.index], homes[unit])
    for (const [j, y] of e.ys.entries())
      for (const [i, x] of e.xs.entries()) assert.equal(+c.math([x, y])[0][1], e.grid[j][i])
  }
})
