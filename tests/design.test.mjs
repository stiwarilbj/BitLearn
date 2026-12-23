import { diagrams } from '../src/design/routes.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { design, courseOf, isDesign, isLanguage, isLast } from '../src/courses.ts'
import { cards } from '../src/design/course.ts'
import { rounds, traffic, designLinks } from '../src/design/cases.ts'
import { taught } from '../src/design/pages/index.ts'
import { boundary, compute, python } from '../src/design/model.ts'
import { replay } from '../src/design/experiments.ts'
import { openers } from '../src/play/openers.ts'
import { touches } from '../src/read/model.ts'
import { screens } from '../src/read/screens.ts'
import { validate, empty } from '../src/progress.ts'
import { solution } from '../src/play/model.ts'
import { solutions } from './design-events.mjs'
test('system design has eight original interviews and exactly 192 illustrated, 128 mixed and 128 exploration screens', () => {
  const count = [0, 0, 0]
  const unique = new Set()
  assert.equal(rounds.length, 8)
  assert.equal(new Set(rounds.map((r) => r.slug)).size, 8)
  assert.equal(design.lessons.length, 64)
  for (const [i, l] of design.lessons.entries()) {
    assert.equal(l.id, 817 + i)
    assert(isDesign(l) && !isLanguage(l))
    assert.equal(courseOf(l.id), design)
    assert.equal(isLast(l.id), l.id === 880)
    assert.equal(l.unit, Math.floor(i / 8))
    assert(!unique.has(l.title))
    unique.add(l.title)
    if (l.id % 8 === 0) assert.match(l.title, /^Challenge/)
    const list = screens(taught[l.id])
    assert.equal(list.length, 7)
    assert(openers[l.id])
    for (const s of list) {
      if ('ask' in s) count[2]++
      else if (touches(s.page).length) count[1]++
      else {
        assert(s.page.show)
        count[0]++
      }
    }
    assert.equal(list[4].page.show.program, python(cards[i][5]))
    assert.ok(designLinks[l.unit].every((j) => j > l.unit && j < 8))
  }
  assert.deepEqual(count, [192, 128, 128])
})
test('every slider has one optimal answer, valid results at every setting and a portable saved attempt', () => {
  const p = empty()
  for (const [i, l] of design.lessons.entries()) {
    const m = cards[i][5],
      { more, target, lowest } = boundary(m)
    const valid = []
    for (let x = 1; x <= 10; x++) {
      const f = l.demo.view(x)
      assert(Number.isInteger(f.value) && f.value >= 0)
      assert.equal(f.value, compute(m, x))
      assert.equal(f.ok, more ? f.value >= target : f.value <= target)
      if (f.ok) valid.push(x)
    }
    assert.equal(String(lowest ? valid[0] : valid.at(-1)), l.demo.key, l.title)
    assert(valid.length > 0 && valid.length < 10)
    p.work[l.id] = { step: 1, at: 10, page: 5, answer: l.demo.key }
  }
  const copy = validate(JSON.parse(JSON.stringify(p)))
  for (const l of design.lessons) assert.equal(copy.work[l.id].answer, l.demo.key)
  for (const l of design.lessons)
    p.work[l.id] = { step: 0, at: 10, page: 2, draft: solution(openers[l.id]) }
  assert.equal(Object.keys(validate(p).work).length, 64)
})
test('undoable incident paths can be recovered and load is conserved across one-node failure', () => {
  for (const [unit, r] of rounds.entries()) {
    const path = solutions[unit]
    assert(!replay(unit, []).success)
    assert(replay(unit, path).success, r.name)
    for (let i = 0; i < path.length; i++) {
      const a = replay(unit, path.slice(0, i))
      assert(!a.success, r.name)
      assert(a.buttons[path[i]])
      assert.deepEqual(a, replay(unit, path.slice(0, i)))
    }
    for (const percent of [0, 25, 75, 100])
      for (const nodes of [1, 3, 10])
        for (const failed of [false, true]) {
          const result = traffic(unit, r.base, percent, nodes, failed)
          assert.equal(result.capacity, (nodes - Number(failed)) * r.rate)
          assert.equal(result.served + result.excess, (r.base * (100 - percent)) / 100)
          assert.equal(result.served, Math.min(result.work, result.capacity))
        }
  }
  assert.equal(replay(4, [0, 1, 2, 3, 4, 4]).values[2], '1')
  assert(!replay(5, [0, 1]).success)
  assert.equal(replay(2, [1]).values[1], '41')
  assert.equal(replay(3, [2, 1]).values[2], '12 s')
})

test('every network hop goes to a neighboring component on the diagram', () => {
  for (const { paths, nodes } of diagrams)
    for (const [name, ...steps] of paths) {
      assert(steps.length >= 3)
      for (const [i, [node, wire, note]] of steps.entries()) {
        assert(nodes[node] && wire && note)
        if (!i) continue
        const prev = steps[i - 1][0]
        assert(
          (Math.floor(prev / 3) === Math.floor(node / 3) && Math.abs(node - prev) === 1) ||
            Math.abs(node - prev) === 3,
          name + ' ' + node,
        )
      }
    }
})
