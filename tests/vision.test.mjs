import test from 'node:test'
import assert from 'node:assert/strict'
import { vision, courseOf } from '../src/courses.ts'
import { visionLinks } from '../src/vision/course.ts'
import { investigations } from '../src/vision/investigations.ts'
import { processFrame, presets } from '../src/vision/filter.ts'
import { examples, target } from '../src/vision/experiments.ts'

import { overlap, stereo, suppress } from '../src/vision/geometry.ts'
import { cases, homes } from '../src/vision/cases.ts'
import { taught } from '../src/vision/pages.ts'
import { pagesOf } from '../src/read/screens.ts'
import { touches } from '../src/read/model.ts'
import { meets } from '../src/sims/goal.ts'
import { inviting, printed } from '../src/run/model.ts'
import { run } from './engines.mjs'

test('All 77 Computer Vision lessons have a different editor, investigation and reachable experiment', () => {
  const mix = [0, 0, 0],
    units = new Set([0])
  for (const i of units) for (const j of visionLinks[i]) units.add(j)
  assert.equal(units.size, 10)
  assert.equal(vision.lessons.length, 77)
  for (const list of [
    examples.map((e) => e.probe),
    investigations.map((i) => i.prompt),
    vision.lessons.map((l) => l.title),
    ...['source', 'why', 'risk'].map((key) => examples.map((e) => e[key])),
  ]) {
    assert.equal(list.length, 77)
    assert.equal(new Set(list).size, 77)
  }
  for (const [k, l] of vision.lessons.entries()) {
    assert.equal(l.id, 2387 + k)
    assert.equal(courseOf(l.id), vision)
    const pages = pagesOf(taught[l.id])
    assert.equal(pages.length, 7)
    for (const p of pages) mix[p.hands ? 2 : touches(p).length ? 1 : 0]++
    const r = pages[2].act,
      e = examples[k]
    assert(r.code.split('\n').filter(inviting)[0].includes(r.fix[0][0]))
    assert(pages[2].text.includes(e.probe))
    const lab = pages[5].act,
      goal = target(k)
    assert(!meets(lab.reach, { column: e.i, row: e.j }))
    assert(Number.isFinite(e.grid[goal.row]?.[goal.column]), l.title)
    assert(meets(lab.reach, goal))
  }
  assert.deepEqual(mix, [231, 154, 154])
})
test('The editor reproduces all 6237 surface cells to the displayed precision', async () => {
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
    assert.equal(output.length, 81, vision.lessons[i].title + ' ' + printed(events).slice(0, 100))
    e.grid
      .flat()
      .forEach((v, k) =>
        assert(
          Math.abs(output[k] - v) < 0.00006,
          vision.lessons[i].title + ' sample ' + k + ' ' + v + ' vs ' + output[k],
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
    assert.equal(vision.lessons[c.model.set.index], homes[unit])
    for (const [j, y] of e.ys.entries())
      for (const [i, x] of e.xs.entries()) assert.equal(+c.math([x, y])[0][1], e.grid[j][i])
  }
})
test('Local image operations preserve flat fields and move boundaries correctly', () => {
  const source = new Uint8ClampedArray([0, 0, 0, 255, 252, 252, 252, 255, 0, 0, 0, 255])
  const read = (mode, weights = presets.Blur) =>
    Array.from(processFrame(source, 3, mode, weights, 110, 1)).filter((_, i) => i % 4 === 0)
  assert.deepEqual(read('Kernel'), [63, 126, 63])
  assert.deepEqual(read('Kernel', presets.Identity), [0, 252, 0])
  assert.deepEqual(read('Kernel', presets.Sharpen), [0, 255, 0])
  assert.deepEqual(read('Mask'), [0, 255, 0])
  assert.deepEqual(read('Dilate'), [255, 255, 255])
  assert.deepEqual(read('Erode'), [0, 0, 0])
  assert.deepEqual(read('Edges'), [255, 0, 255])
  assert.deepEqual(read('Posterize'), [0, 255, 0])
  assert.deepEqual(read('Sample'), [0, 252, 0])
  for (const k of Object.values(presets))
    assert.deepEqual(
      processFrame(new Uint8ClampedArray([80, 60, 20, 255]), 1, 'Kernel', k, 110, 1),
      new Uint8ClampedArray([80, 60, 20, 255]),
    )
})
test('A suppressed box cannot suppress another proposal', () => {
  const boxes = [0, 3, 6].map((x, i) => ({ x, y: 0, w: 10, h: 12, score: 90 - i }))
  assert.equal(overlap(boxes[0], boxes[2]), 0.25)
  assert.deepEqual(suppress(boxes, 0.5), [
    { i: 0, by: undefined },
    { i: 1, by: 0 },
    { i: 2, by: undefined },
  ])
  boxes[1].score = 99
  assert.deepEqual(
    suppress(boxes, 0.5).map((x) => x.by),
    [undefined, 1, 1],
  )
})
test('A stereo mismatch can invalidate a depth reading', () => {
  assert.equal(stereo(12, 180, 180, 0).estimate, 180)
  assert.equal(stereo(2, 800, 180, 0).estimate, null)
  assert.equal(stereo(12, 180, 180, -2).estimate, 216)
})
