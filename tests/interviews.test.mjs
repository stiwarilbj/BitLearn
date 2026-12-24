import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { loadMicroPython } from '@micropython/micropython-webassembly-pyscript'
import { courseOf, dsa, isInterview } from '../src/courses.ts'
import { program, readTrace } from '../src/dsa/python.ts'
import { experiments } from '../src/dsa/experiments.ts'

test('eleven DSA units have unique topics, programs and experiments', () => {
  assert.equal(dsa.units.length, 11)
  assert.equal(dsa.lessons.length, 88)
  for (const items of [
    dsa.lessons.map((l) => l.title),
    dsa.lessons.map((l) => l.prompt),
    dsa.lessons.map((l) => experiments[l.id]),
    dsa.lessons.map((l) => l.code),
  ]) {
    assert.equal(new Set(items).size, 88)
    assert.ok(items.every(Boolean))
  }
  dsa.lessons.forEach((l, i) => {
    assert.equal(l.id, 185 + i)
    assert.equal(l.unit, Math.floor(i / 8))
    assert.equal(courseOf(l.id), dsa)
    assert.ok(isInterview(l))
    if (i % 8 === 7) assert.match(l.title, /^Put it together/)
    assert.ok(l.cost && l.why)
  })
})

test('diagrams have a drawable shape, and the values to adjust reach their goal', () => {
  const models = dsa.lessons.filter((l) => l.action)
  assert.equal(models.length, 6)
  for (const b of [...dsa.lessons.map((l) => l.board), ...models.map((l) => l.action.board)]) {
    assert.ok(b.cells.length && b.cells.length <= 10)
    if (b.kind === 'tree') assert.ok(b.cells.length <= 7)
    if (b.kind === 'graph') {
      assert.ok([4, 5, 6].includes(b.cells.length))
      for (const e of b.edges) assert.ok([...e].every((i) => b.cells[+i]))
    }
    if (b.kind === 'grid') assert.equal(b.cells.length % b.columns, 0)
  }
  for (const { action: a, task } of models) {
    assert.ok(a.goal && a.reason)
    assert.equal(task[2], a.answer)
    assert.ok(+a.answer > 0 && +a.answer <= a.max)
    for (let i = 0; i <= a.max; i++) assert.ok(a.preview(i))
  }
})

test('each Python solution produces a trace and passes three cases in the bundled runtime', async () => {
  const pkg = dirname(
    createRequire(import.meta.url).resolve('@micropython/micropython-webassembly-pyscript'),
  )
  let lines = []
  const mp = await loadMicroPython({ url: join(pkg, 'micropython.wasm'), stdout: (x) => lines.push(x) })
  for (const l of dsa.lessons) {
    assert.equal(l.examples.length, 3)
    lines = []
    mp.runPython(program(l, l.code, l.examples[0].args, false))
    const { steps, output } = readTrace(lines.join('\n'))
    assert.ok(steps.length && output, l.title)
    lines = []
    mp.runPython(program(l, l.code, '', true))
    assert.equal(lines.filter((s) => s.includes('PASS')).length, 3, l.title + ' ' + lines.join('\n'))
  }
})
