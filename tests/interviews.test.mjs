import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { loadMicroPython } from '@micropython/micropython-webassembly-pyscript'
import { courseOf, dsa, isInterview } from '../src/courses.ts'
import { guide, solutionText } from '../src/dsa/model.ts'
import { program, readTrace } from '../src/dsa/python.ts'
import { experiments } from '../src/dsa/experiments.ts'
import { empty, validate } from '../src/progress.ts'

test('eleven DSA units have unique predictions, exercises and experiments', () => {
  assert.equal(dsa.units.length, 11)
  assert.equal(dsa.lessons.length, 88)
  for (const items of [
    dsa.lessons.map((l) => l.title),
    dsa.lessons.map((l) => l.prompt),
    dsa.lessons.map((l) => l.action.goal),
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
    if (i % 8 === 7) assert.match(l.title, /^Challenge/)
    assert.equal(l.choices.length, 3)
    assert.equal(new Set(l.choices).size, 3)
    assert.ok(l.cost && l.why && l.hint && l.action.reason)
  })
})

test('visual answers are reachable and partial selections survive backup round trips', () => {
  const p = empty()
  for (const l of dsa.lessons) {
    const a = l.action
    assert.ok(guide(a, '') && solutionText(a))
    assert.equal(l.task[2], a.answer)
    for (const b of [l.board, a.board]) {
      assert.ok(b.cells.length && b.cells.length <= 10)
      if (b.kind === 'tree') assert.ok(b.cells.length <= 7)
      if (b.kind === 'graph') {
        assert.ok([4, 5, 6].includes(b.cells.length))
        for (const e of b.edges) assert.ok([...e].every((i) => b.cells[+i]))
      }
      if (b.kind === 'grid') assert.equal(b.cells.length % b.columns, 0)
    }
    if (a.mode === 'dial') {
      assert.ok(+a.answer > 0 && +a.answer <= a.max)
      for (let i = 0; i <= a.max; i++) assert.ok(a.preview(i))
    } else {
      assert.ok([...a.answer].every((i) => a.board.cells[+i]))
      if (a.mode === 'select') assert.equal(a.answer, [...a.answer].sort().join(''))
      if (a.mode === 'span') assert.ok(a.answer.length === 2 && +a.answer[0] <= +a.answer[1])
      else assert.equal(new Set(a.answer).size, a.answer.length)
      const indices =
        a.mode === 'span'
          ? Array.from({ length: +a.answer[1] - a.answer[0] + 1 }, (_, i) => i + Number(a.answer[0]))
          : Array.from(a.answer, Number)
      if (a.observe)
        assert.doesNotMatch(
          a.observe(
            indices,
            indices.map((i) => Number(a.board.cells[i])),
          ),
          /NaN|undefined|conflict|Overlapping/,
        )
    }
    p.work[l.id] = { step: 1, answer: a.answer, at: l.id }
  }
  const saved = validate(JSON.parse(JSON.stringify(p)))
  for (const l of dsa.lessons) assert.equal(saved.work[l.id].answer, l.action.answer)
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
