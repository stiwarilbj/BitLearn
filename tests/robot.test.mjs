import * as lab from '../src/robot/models.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { robot, courseOf } from '../src/courses.ts'
import { robotLinks } from '../src/robot/course.ts'
import { examples, target } from '../src/robot/experiments.ts'

import { cases, homes } from '../src/robot/cases.ts'
import { taught } from '../src/robot/pages.ts'
import { pagesOf } from '../src/read/screens.ts'
import { touches } from '../src/read/model.ts'
import { meets } from '../src/sims/goal.ts'
import { inviting, printed } from '../src/run/model.ts'
import { run } from './engines.mjs'

test('All 88 Robotics and Embedded Systems lessons have a different editor, investigation and reachable experiment', () => {
  const mix = [0, 0, 0],
    units = new Set([0])
  for (const i of units) for (const j of robotLinks[i]) units.add(j)
  assert.equal(units.size, 11)
  assert.equal(robot.lessons.length, 88)
  for (const list of [
    examples.map((e) => e.probe),
    examples.map((i) => i.challenge),
    robot.lessons.map((l) => l.title),
    ...['source', 'why', 'risk'].map((key) => examples.map((e) => e[key])),
  ]) {
    assert.equal(list.length, 88)
    assert.equal(new Set(list).size, 88)
  }
  for (const [k, l] of robot.lessons.entries()) {
    assert.equal(l.id, 2773 + k)
    assert.equal(courseOf(l.id), robot)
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
  assert.deepEqual(mix, [264, 176, 176])
})
test('The editor reproduces all 7128 surface cells to the displayed precision', async () => {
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
    assert.equal(output.length, 81, robot.lessons[i].title + ' ' + printed(events).slice(0, 100))
    e.grid
      .flat()
      .forEach((v, k) =>
        assert(
          Math.abs(output[k] - v) < 0.00006,
          robot.lessons[i].title + ' sample ' + k + ' ' + v + ' vs ' + output[k],
        ),
      )
  }
})
test('All eleven case calculators stay consistent with their linked lesson', () => {
  assert.equal(cases.length, 11)
  assert.equal(new Set(cases.map((c) => c.title)).size, 11)
  for (const [unit, c] of cases.entries()) {
    assert.equal(homes[unit].unit, unit)
    assert.equal(c.asks.length, 3)
    assert.equal(c.twists.length, 2)
    const e = examples[c.model.set.index]
    assert.equal(robot.lessons[c.model.set.index], homes[unit])
    for (const [j, y] of e.ys.entries())
      for (const [i, x] of e.xs.entries()) assert.equal(+c.math([x, y])[0][1], e.grid[j][i])
  }
})
const close = (a, b) => assert(Math.abs(a - b) < 1e-8, a + ' vs ' + b)
test('Polling phases, FIFO wrap, and deadline misses depend on timing and capacity', () => {
  assert.equal(lab.polls(3, 5, 4).hits, 0)
  assert.equal(lab.polls(3, 5, 2).hits, 4)
  let ring = lab.fresh(),
    lost = 0,
    serial = 1
  const reference = [],
    read = []
  for (let i = 0; i < 600; i++) {
    const count = ((i * 17) % 23) - 9
    for (let j = 0; j < Math.abs(count); j++) {
      if (count < 0) {
        if (reference.length) read.push(reference.shift())
      } else {
        if (reference.length === 7) lost++
        else reference.push(serial)
        serial++
      }
    }
    ring = lab.transfer(ring, count)
    assert.deepEqual(ring.read, read.slice(-8))
    assert.equal(ring.lost, lost)
    assert.deepEqual(
      [...ring.slots.slice(ring.tail), ...ring.slots.slice(0, ring.tail)].filter((v) => v !== null),
      reference,
    )
  }
  assert.deepEqual(lab.schedule(1, 6, false).late, [30])
  assert.deepEqual(lab.schedule(1, 6, true).late, [])
  for (const mode of [true, false]) assert(lab.schedule(4, 7, mode).late.length > 0)
})
test('Forward and inverse kinematics agree across both elbow branches and the whole target grid', () => {
  for (let x = -11; x <= 11; x++)
    for (let y = -11; y <= 11; y++)
      for (const flip of [true, false]) {
        const pose = lab.solve(x, y, flip)
        if (x * x + y * y < 4 || x * x + y * y > 100) {
          assert.equal(pose, null)
          continue
        }
        close(pose.tipX, x)
        close(pose.tipY, y)
        close(Math.hypot(pose.x, pose.y), 6)
        close(Math.hypot(pose.x - x, pose.y - y), 4)
        assert(flip ? pose.elbow <= 0 : pose.elbow >= 0)
      }
  const arc = lab.drive(0, 20, Math.PI / 2)
  close(arc.x, 10)
  close(arc.y, 10)
  close(arc.angle, Math.PI / 2)
  close(lab.drive(-9, -9, 3).x, -27)
  close(lab.drive(-4, 4, 7).y, 0)
})
test('Delayed feedback respects motor limits, gating skips the echo, and belief conserves probability', () => {
  for (const delay of [0, 1, 4, 6])
    for (const guard of [true, false]) {
      const trace = lab.control(2, 0.5, 2, delay, guard)
      assert(trace.effort.every((u) => Math.abs(u) <= 3))
      assert(trace.path.every(Number.isFinite))
    }
  const gated = lab.fuse(0.5, 3, true, true),
    raw = lab.fuse(0.5, 3, true, false)
  assert.deepEqual(
    gated.filter((p) => !p.used).map((p) => p.truth),
    [13],
  )
  close(gated[12].estimate, gated[11].estimate + 1.15)
  close(gated[12].variance, gated[11].variance + 0.5)
  assert(gated[12].estimate < raw[12].estimate)
  let p = lab.uniform()
  for (let i = 0; i < 500; i++) {
    p = lab.belief(p, ['Landmark', 'Move', 'Empty'][i % 3], 0.99)
    assert(p.every((n) => n >= 0))
    close(
      p.reduce((a, b) => a + b),
      1,
    )
  }
})
test('Grid searches agree with independent breadth-first distances on 150 seeded maps', () => {
  let seed = 2718
  for (let i = 0; i < 150; i++) {
    const blocks = []
    for (let j = 0; j < 60; j++) {
      seed = (seed * 16807) % 2147483647
      if (j !== 20 && j !== 39 && seed % 100 < i % 60) blocks.push(j)
    }
    const dist = new Map([[20, 0]])
    for (const [k, d] of dist)
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const x = (k % 10) + dx,
          y = Math.floor(k / 10) + dy,
          n = x + y * 10
        if (x >= 0 && x < 10 && y >= 0 && y < 6 && !dist.has(n) && !blocks.includes(n))
          dist.set(n, d + 1)
      }
    for (const mode of [true, false]) {
      const { path, closed } = lab.route(blocks, mode)
      assert.equal(path.length, (dist.get(39) ?? -1) + 1)
      assert.equal(closed.length, new Set(closed).size)
      for (const [idx, node] of path.entries()) {
        assert.equal(dist.get(node), idx)
        if (idx)
          assert.equal(
            Math.abs((node % 10) - (path[idx - 1] % 10)) +
              Math.abs(Math.floor(node / 10) - Math.floor(path[idx - 1] / 10)),
            1,
          )
      }
      assert.deepEqual(lab.route(blocks, mode, 3).closed, closed.slice(0, 3))
    }
  }
})
test('A detour consumes reserve before driving, and docking consumes the committed charge once', () => {
  for (let attempts = 0; attempts <= 4; attempts++) {
    let s = lab.missionStart
    for (let j = 0; j < attempts; j++) s = lab.mission(s, 'Survey')
    assert.equal(s.scans, Math.min(3, attempts))
    const headroom = lab.surplus(s)
    s = lab.mission(s, 'Detour')
    for (let i = 0; i < 7; i++) {
      assert.equal(lab.surplus(s), headroom - 4)
      s = lab.mission(s, 'Drive')
    }
    s = lab.mission(s, 'Dock')
    assert(s.docked)
    assert.equal(s.energy, headroom - 4 + 5)
    assert.equal(lab.mission(s, 'Dock'), s)
  }
})
