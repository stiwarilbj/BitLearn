import assert from 'node:assert/strict'
import test from 'node:test'
import { catalog, short } from '../src/catalog.ts'
import { lessons, units } from '../src/course.ts'
import { scenario } from '../src/experiments.ts'

test('the catalog has fifty distinct courses and marks the requested short courses', () => {
  const titles = Object.values(catalog).flat()
  assert.equal(titles.length, 50)
  assert.equal(new Set(titles).size, titles.length)
  for (const name of short) assert.ok(titles.includes(name))
  for (const name of ['Docker and Kubernetes', 'Terminal Commands', 'Cloud-Native Architecture'])
    assert.ok(short.has(name))
})
test('eleven full units, with a distinct question and follow-up per lesson', () => {
  assert.equal(units.length, 11)
  assert.equal(lessons.length, 88)
  assert.equal(new Set(lessons.map((l) => l.prompt)).size, 88)
  assert.equal(new Set(lessons.map((l) => l.task[0])).size, 88)
  units.forEach((_, i) => {
    const group = lessons.filter((l) => l.unit === i)
    assert.equal(group.length, 8)
    assert.match(group.at(-1).title, /Challenge/)
  })
  for (const lesson of lessons) {
    const { display, choices, task, why, hint } = lesson
    assert.ok(hint && why && task[3])
    assert.equal(new Set(display.split('/').map((row) => row.split(',').length)).size, 1)
    assert.equal(new Set(choices).size, choices.length)
    if (task[1].includes('|')) {
      const options = task[1].split('|')
      assert.equal(new Set(options).size, options.length)
      assert.equal([...new Set(task[2])].sort().join(''), task[2])
      for (const index of task[2]) assert.ok(options[Number(index)])
    }
  }
})
test('each interactive lesson has a reachable, mathematically valid solution', () => {
  const labs = lessons.filter((l) => !l.task[1].includes('|'))
  assert.equal(labs.length, 33)
  for (const {
    task: [, code, correct],
  } of labs) {
    const { mode, a, b, start, end, step, seed, inspect, loss, isError, label } = scenario(code)
    const values = Array.from({ length: (end - start) / step + 1 }, (_, i) => start + i * step)
    const chosen = Number(correct)
    assert.ok(label && values.includes(chosen), code)
    assert.notEqual(seed, chosen, code)
    for (const v of values) assert.doesNotMatch(inspect(v), /NaN|undefined/)
    if (isError) assert.equal(loss(chosen), Math.min(...values.map(loss)), code)
    if (mode === 'boundary') assert.equal(inspect(chosen), 'Errors · 0')
    if (mode === 'margin') assert.equal(chosen, (a + b) / 2)
    if (mode === 'line') assert.equal(chosen, a)
    if (mode === 'votes')
      assert.equal(inspect(chosen), a ? 'Blue 2   ·   Coral 3' : 'Blue 2   ·   Coral 1')
    if (mode === 'cut') assert.equal(chosen, a ? 8 : 6)
  }
})
