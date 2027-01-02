import test from 'node:test'
import assert from 'node:assert/strict'
import { allLessons, systems, machine, isLast, courseOf } from '../src/courses.ts'
import { validate, merge, empty } from '../src/progress.ts'
import { destinations, fastest, snapshot } from '../src/drills.ts'

test('independent courses, stable IDs, fourteen complete systems units and distinct goals', () => {
  assert.equal(systems.units.length, 14)
  assert.equal(systems.lessons.length, 111)
  assert.deepEqual(
    allLessons.map((l) => l.id),
    Array.from({ length: 3156 }, (_, i) => i + 1),
  )
  assert.deepEqual(
    allLessons.filter((l) => isLast(l.id)).map((l) => l.id),
    [
      88, 184, 272, 400, 544, 704, 816, 880, 1024, 1056, 1152, 1192, 1264, 1320, 1392, 1509, 1556,
      1632, 1650, 1702, 1804, 1860, 1932, 1980, 1998, 2124, 2256, 2264, 2386, 2463, 2518, 2543, 2565, 2635, 2685, 2722, 2772, 2860, 2982, 3093, 3156,
    ],
  )
  assert.equal(courseOf(88), machine)
  for (const key of ['title', 'prompt', 'why', 'display'])
    assert.equal(new Set(systems.lessons.map((l) => l[key])).size, 111, key)
  const models = systems.lessons.filter((l) => l.drill)
  assert.equal(models.length, 35)
  assert.equal(new Set(models.map((l) => l.drill.goal)).size, 35)
  systems.units.forEach((_, unit) => {
    const group = systems.lessons.filter((l) => l.unit === unit)
    assert.equal(group.length, unit === 11 ? 7 : 8)
    assert.match(group.at(-1).title, /^Put it together/)
  })
})
test('every goal is reachable and saved work survives serialized backup validation', () => {
  const p = empty()
  for (const l of systems.lessons) {
    assert.equal(courseOf(l.id), systems)
    assert.equal(l.display.split('|').length, 3)
    const d = l.drill
    if (d) {
      assert.ok(d.goal && d.answer && d.why)
      assert.equal(d.answer, l.task[2])
    } else assert.equal(l.task, undefined)
    if (d?.type === 'dial') {
      assert.ok(+d.answer > d.min && +d.answer <= d.max)
      for (let n = d.min; n <= d.max; n++) assert.doesNotMatch(d.preview(n), /NaN|Infinity/)
    } else if (d?.type === 'route') {
      assert.equal(d.runs.length, d.answer.length)
      d.runs.forEach((r, i) => {
        const eligible = r.versions.map((v, k) => (r.delays[k] && v >= r.floor ? r.delays[k] : Infinity))
        const best = Math.min(...eligible)
        assert.equal(+d.answer[i], best === Infinity ? 3 : eligible.indexOf(best))
      })
    }
    p.work[l.id] = { step: 1, at: l.id, answer: d?.answer, finished: l.id, passed: true }
    p.last = { id: l.id, at: l.id }
    p.stars[l.id] = l.id
  }
  const previous = { ...empty(), work: { 88: { step: 1, at: 1, finished: 1 } } }
  const combined = validate(JSON.parse(JSON.stringify(merge(previous, p))))
  assert.equal(Object.keys(combined.work).length, 112)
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
  const way = (id) => [...allLessons[id - 1].drill.answer].map((i) => destinations[i]).join(' → ')
  assert.equal(way(112), 'C → B → Wait → C')
  assert.equal(way(184), 'C → C → Wait → C')
})
