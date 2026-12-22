import test from 'node:test'
import assert from 'node:assert/strict'
import { concepts, isConcept, isLanguage, courseOf, isLast } from '../src/courses.ts'
import { conceptLabs, conceptLabByUnit, conceptLinks } from '../src/concepts/course.ts'
import { nums } from '../src/concepts/tools.ts'
import {
  reservations,
  waterfall,
  lookup,
  prices,
  backlog,
  drawRound,
} from '../src/concepts/simulation.ts'
import { empty, validate } from '../src/progress.ts'

const { lessons, units } = concepts
test('Interview concepts curriculum, route boundaries, unique challenges and valid links', () => {
  assert.equal(units.length, 14)
  assert.equal(lessons.length, 112)
  for (const read of [
    (l) => l.title,
    (l) => l.prompt,
    (l) => l.task[0],
    (l) => l.followup,
    (l) => l.sample,
  ])
    assert.equal(new Set(lessons.map(read)).size, 112)
  assert.equal(new Set(conceptLabs.map((l) => l[0])).size, 6)
  for (const i of nums(14)) {
    assert.ok(conceptLabs[conceptLabByUnit[i]])
    assert.ok(conceptLinks[i].every((x) => x > i && x < units.length))
    assert.ok(!i || conceptLinks.some((l) => l.includes(i)))
  }
  for (const [i, l] of lessons.entries()) {
    assert.ok(isConcept(l) && !isLanguage(l))
    assert.equal(l.unit, Math.floor(i / 8))
    assert.equal(l.id, 705 + i)
    assert.equal(courseOf(l.id), concepts)
    assert.equal(l.title.startsWith('Challenge · '), i % 8 === 7)
    assert.equal(isLast(l.id), i === 111)
    assert.ok(l.hint && l.why && l.task[3] && l.minutes <= 15)
    assert.equal(new Set(l.choices).size, 3)
  }
})
test('All diagrams have valid dimensions and all interactive goals are reachable', () => {
  for (const { demo: d, title, task } of lessons) {
    assert.equal(task[2], d.key)
    if (d.max) {
      assert.notEqual(+d.key, d.start, title)
      for (const x of [d.start, +d.key])
        assert.ok(x >= (d.min ?? 0) && nums(d.max + 1).includes(x), title)
    } else {
      assert.equal(new Set(d.key).size, d.key.length)
      assert.ok([...d.key].every((x) => d.items[x]))
      if (d.mode === 'order') assert.equal(d.key.length, d.items.length)
      else assert.equal(d.key, [...d.key].sort().join(''))
    }
    for (const x of nums(d.max + 1).slice(d.min ?? 0)) {
      const f = d.view(x)
      assert.doesNotMatch(JSON.stringify(f), /undefined/, title)
      if (f.kind === 'scene') assert.equal(f.labels.length, f.states.length, title)
      if (f.kind === 'grid') {
        assert.ok(
          f.rows.every((row) => row.length === f.heads.length && row.every(Boolean)),
          title,
        )
        assert.ok(
          f.lit.every((i) => f.rows[i]),
          title,
        )
      }
      assert.ok(f.note, title)
      if (f.kind === 'tracks') {
        assert.equal(f.labels.length, f.data.length, title)
        assert.ok(
          f.data.every((r) => r.length === f.data[0].length && r.every(Boolean)),
          title,
        )
      }
      if (f.kind === 'ribbon')
        assert.ok(
          f.hot.every((i) => f.labels[i]),
          title,
        )
      if (f.kind === 'heat') {
        assert.equal(f.rows.length, f.data.length)
        assert.ok(f.data.every((r) => r.length === f.labels.length))
      }
      if (f.v) {
        assert.ok(f.v.every(Number.isFinite))
        if (f.labels) assert.equal(f.labels.length, f.v.length, title)
        if (f.max) assert.ok(Math.max(...f.v) <= f.max, title)
      }
    }
  }
})
test('Interview concepts attempts survive backup validation, including an eight-step final answer', () => {
  const p = empty()
  for (const l of lessons) p.work[l.id] = { at: l.id, step: 1, answer: l.demo.key }
  const restored = validate(JSON.parse(JSON.stringify(p)))
  for (const l of lessons) assert.equal(restored.work[l.id].answer, l.demo.key)
  assert.equal(restored.work[816].answer, '41356072')
  for (const [id, answer] of [
    [705, '16'],
    [721, '0'],
    [816, '77'],
    [816, '11'],
    [816, 'x'],
  ])
    assert.throws(() => validate({ ...p, work: { [id]: { step: 1, at: 1, answer } } }))
})
test('All valid seat schedules prevent overselling only with a guarded update', () => {
  for (const schedule of ['AABB', 'ABAB', 'ABBA', 'BAAB', 'BABA', 'BBAA']) {
    assert.equal(reservations(schedule, true).at(-1).confirmed.length, 1)
    assert.equal(
      reservations(schedule, false).at(-1).confirmed.length,
      schedule[0] === schedule[1] ? 1 : 2,
    )
  }
})
test('Setup is skipped on warm connections and query paths preserve results', () => {
  assert.deepEqual(
    [0, 1, 2].map((m) => waterfall(50, 20, m).total),
    [220, 170, 70],
  )
  for (const customer of ['A', 'B', 'C'])
    for (let day = 1; day <= 4; day++) {
      const plans = [0, 1, 2].map((p) => lookup(p, customer, day))
      assert.deepEqual(
        plans.map((p) => p.examined),
        [12, 4, 5 - day],
      )
      for (const p of plans) {
        assert.equal(p.returned, 5 - day)
        assert.ok(p.rows.every((r) => !r.hit || r.seen))
      }
    }
})
test('A fixed TTL expires on its boundary and invalidation prevents stale reads in a serial trace', () => {
  assert.deepEqual(
    prices(6, 2, false)
      .filter((r) => r.stale)
      .map((r) => r.time),
    [2, 3, 4, 5],
  )
  for (let ttl = 1; ttl <= 12; ttl++)
    for (let update = 1; update <= 10; update++) {
      assert.ok(prices(ttl, update, true).every((r) => !r.stale))
      assert.ok(prices(ttl, update, false).every((r) => !r.stale || r.time < update + ttl))
    }
})
test('Every job accounted for after each tick, every practice round samples without replacement', () => {
  for (const w of [1, 3, 8])
    for (const limit of [0, 4, 12])
      for (const rate of [1, 6, 12]) {
        let queue = 0
        for (const r of backlog(w, limit, rate)) {
          assert.equal(queue + r.arrivals, r.queued + r.done + r.lost)
          assert.ok(r.done <= w && r.queued <= limit && r.lost >= 0)
          queue = r.queued
        }
      }
  for (const n of [5, 8, 15])
    assert.equal(new Set(drawRound(lessons.slice(0, 8), n)).size, Math.min(n, 8))
})
