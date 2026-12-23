import test from 'node:test'
import assert from 'node:assert/strict'
import { allLessons, systems, machine, isLast, courseOf } from '../src/courses.ts'
import { validate, merge, empty } from '../src/progress.ts'
import { describe, fastest, snapshot, coach } from '../src/drills.ts'

test('independent courses, stable IDs, twelve complete systems units and distinct exercises', () => {
  assert.equal(systems.units.length, 12)
  assert.equal(systems.lessons.length, 96)
  assert.deepEqual(
    allLessons.map((l) => l.id),
    Array.from({ length: 1024 }, (_, i) => i + 1),
  )
  assert.deepEqual(
    allLessons.filter((l) => isLast(l.id)).map((l) => l.id),
    [88, 184, 272, 400, 544, 704, 816, 880, 944, 1024],
  )
  assert.equal(courseOf(88), machine)
  for (const key of ['title', 'prompt', 'why', 'display', 'hint'])
    assert.equal(new Set(systems.lessons.map((l) => l[key])).size, 96, key)
  assert.equal(new Set(systems.lessons.map((l) => l.drill.goal)).size, 96)
  systems.units.forEach((_, unit) => {
    const group = systems.lessons.filter((l) => l.unit === unit)
    assert.equal(group.length, 8)
    assert.match(group.at(-1).title, /Challenge/)
  })
})
test('every solution is reachable, has feedback and survives serialized backup validation', () => {
  const p = empty()
  for (const l of systems.lessons) {
    assert.equal(courseOf(l.id), systems)
    assert.equal(l.display.split('|').length, 3)
    assert.equal(new Set(l.choices).size, 3)
    const d = l.drill
    assert.ok(d.goal && d.hint && d.answer && d.why)
    assert.doesNotMatch(describe(d), /undefined|NaN/)
    assert.ok(coach(d, ''))
    assert.equal(d.answer, l.task[2])
    if (d.type === 'dial') {
      assert.ok(+d.answer > d.min && +d.answer <= d.max)
      for (let n = d.min; n <= d.max; n++) assert.doesNotMatch(d.preview(n), /NaN|Infinity/)
    } else if (d.type === 'route') {
      assert.equal(d.runs.length, d.answer.length)
      d.runs.forEach((r, i) => {
        const eligible = r.versions.map((v, k) => (r.delays[k] && v >= r.floor ? r.delays[k] : Infinity))
        const best = Math.min(...eligible)
        assert.equal(+d.answer[i], best === Infinity ? 3 : eligible.indexOf(best))
      })
    } else {
      const opts = d.type === 'cluster' ? d.nodes : d.items
      assert.equal(new Set(opts).size, opts.length)
      assert.equal(new Set(d.answer).size, d.answer.length)
      assert.ok([...d.answer].every((i) => opts[i]))
      if (d.type === 'order') {
        assert.equal(d.answer.length, d.items.length)
        assert.notEqual(d.answer, [...d.answer].sort().join(''))
      } else assert.equal(d.answer, [...d.answer].sort().join(''))
    }
    p.work[l.id] = { step: 1, at: l.id, answer: d.answer, finished: l.id, passed: true }
    p.last = { id: l.id, at: l.id }
    p.stars[l.id] = l.id
  }
  const previous = { ...empty(), work: { 88: { step: 1, at: 1, finished: 1 } } }
  const combined = validate(JSON.parse(JSON.stringify(merge(previous, p))))
  assert.equal(Object.keys(combined.work).length, 97)
  assert.equal(combined.work[88].finished, 1)
  assert.equal(combined.last.id, 184)
  assert.equal(combined.stars[184], 184)
  assert.throws(() => validate({ ...p, last: { id: allLessons.length + 1, at: 10 } }))
})
test('routing excludes stale and unreachable replicas, waits when necessary and solves the incident traces', () => {
  assert.equal(fastest(snapshot(8, 8, 7, 8)), 2)
  assert.equal(fastest(snapshot(8, 8, 7, 7, 0)), 3)
  assert.equal(fastest(snapshot(8, 8, 8, 7, 1, 2, 3)), 0)
  assert.equal(fastest(snapshot(7, 8, 7, 8)), 1)
  assert.equal(describe(allLessons[111].drill), 'C → B → Wait → C')
  assert.equal(describe(allLessons[183].drill), 'C → C → Wait → C')
})
