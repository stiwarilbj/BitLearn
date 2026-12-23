import test from 'node:test'
import assert from 'node:assert/strict'
import { agents, courseOf, isLast } from '../src/courses.ts'
import { empty, validate } from '../src/progress.ts'
import { missions, unitOf, passes, valid, run } from '../src/agents/missions.ts'
import { engines } from '../src/agents/engines.ts'
import { snippets } from '../src/agents/pages/code.ts'
import { taught } from '../src/agents/pages/index.ts'
import { touches } from '../src/read/model.ts'

test('64 agent lessons, 192 information, 128 mixed and 128 exploration screens', () => {
  const p = empty()
  let info = 0,
    mixed = 0,
    active = 0
  assert.equal(agents.lessons.length, 64)
  assert.equal(new Set(snippets.map((s) => s[1])).size, 32)
  for (const [i, l] of agents.lessons.entries()) {
    const t = taught[l.id]
    assert.equal(courseOf(l.id), agents)
    assert.equal(l.id, i + 881)
    assert.equal(isLast(l.id), i === 63)
    const pages = [...t.before, ...t.between, ...t.after]
    for (const page of pages) {
      assert.ok(page.show || page.act)
      if (touches(page).length) mixed++
      else info++
    }
    active += 2
    if (i % 2) assert.equal(t.between[1].act.set.index, 64 + Math.floor(i / 2))
    assert.ok(passes(i, l.task[2]))
    p.work[l.id] = { step: 1, answer: l.task[2], at: 1 }
  }
  assert.deepEqual([info, mixed, active], [192, 128, 128])
  assert.deepEqual(JSON.parse(JSON.stringify(validate(p))), p)
  p.work[944].answer = '9999'
  assert.throws(() => validate(p))
})
test('every graded and optional goal starts open, is reachable, and accepts valid settings only', () => {
  assert.equal(missions.length, 96)
  assert.equal(new Set(missions.map((m) => m[1])).size, 96)
  const states = engines.map((e) =>
    e.controls.reduce((rows, [, options]) => rows.flatMap((s) => options.map((_, j) => s + j)), ['']),
  )
  for (const [i, [initial, goal, , sample]] of missions.entries()) {
    assert.ok(valid(i, initial) && !passes(i, initial), goal)
    assert.ok(passes(i, sample), goal)
    assert.ok(!passes(i, '') && !passes(i, sample + '0'))
    let matches = 0
    for (const s of states[unitOf(i)]) {
      const r = run(i, s)
      assert.ok(Object.values(r.values).every(Number.isFinite))
      assert.doesNotMatch(JSON.stringify(r), /undefined|NaN/)
      if (passes(i, s)) matches++
    }
    assert.ok(matches, goal)
  }
})
test('service and model boundaries survive counterexamples', () => {
  assert.equal(run(0, '2310').values.calls, 2)
  assert.equal(run(8, '2133').values.booked, 0)
  assert.equal(run(16, '1200').values.minutes, 7)
  assert.equal(run(16, '1000').values.minutes, 6)
  assert.equal(run(24, '11001').values.spare, 5)
  assert.equal(run(32, '11111').values.paid, 0)
  assert.equal(run(40, '11000').values.cost, 40)
  assert.equal(run(40, '11100').values.cost, 20)
  assert.equal(run(48, '11001').values.publish, 0)
  assert.equal(run(56, '6110').values.wrong, 0)
})
