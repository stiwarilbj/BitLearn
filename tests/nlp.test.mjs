import test from 'node:test'
import assert from 'node:assert/strict'
import { nlp, courseOf } from '../src/courses.ts'
import { nlpLinks } from '../src/nlp/course.ts'
import { examples, target } from '../src/nlp/experiments.ts'

import { cases, homes } from '../src/nlp/cases.ts'
import { taught } from '../src/nlp/pages.ts'
import { pagesOf } from '../src/read/screens.ts'
import { touches } from '../src/read/model.ts'
import { meets } from '../src/sims/goal.ts'
import { inviting, printed } from '../src/run/model.ts'
import { run } from './engines.mjs'

test('All 70 Natural Language Processing lessons have a different editor, investigation and reachable experiment', () => {
  const mix = [0, 0, 0],
    units = new Set([0])
  for (const i of units) for (const j of nlpLinks[i]) units.add(j)
  assert.equal(units.size, 10)
  assert.equal(nlp.lessons.length, 70)
  for (const list of [
    examples.map((e) => e.probe),
    examples.map((i) => i.challenge),
    nlp.lessons.map((l) => l.title),
    ...['source', 'why', 'risk'].map((key) => examples.map((e) => e[key])),
  ]) {
    assert.equal(list.length, 70)
    assert.equal(new Set(list).size, 70)
  }
  for (const [k, l] of nlp.lessons.entries()) {
    assert.equal(l.id, 2566 + k)
    assert.equal(courseOf(l.id), nlp)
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
  assert.deepEqual(mix, [210, 140, 140])
})
test('The editor reproduces all 5670 surface cells to the displayed precision', async () => {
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
    assert.equal(output.length, 81, nlp.lessons[i].title + ' ' + printed(events).slice(0, 100))
    e.grid
      .flat()
      .forEach((v, k) =>
        assert(
          Math.abs(output[k] - v) < 0.00006,
          nlp.lessons[i].title + ' sample ' + k + ' ' + v + ' vs ' + output[k],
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
    assert.equal(nlp.lessons[c.model.set.index], homes[unit])
    for (const [j, y] of e.ys.entries())
      for (const [i, x] of e.xs.entries()) assert.equal(+c.math([x, y])[0][1], e.grid[j][i])
  }
})

import {
  spans,
  nextWords,
  route,
  tag,
  attend,
  interpret,
  decode,
  passages,
  audit,
  queues,
} from '../src/nlp/models.ts'
test('Source positions reconstruct each token in UTF-8 and UTF-16', () => {
  const input = "🚆 Que\u0301bec, don't go!"
  const list = spans(input)
  assert.deepEqual(
    list.map((t) => t.word),
    ['🚆', 'Que\u0301bec', ',', "don't", 'go', '!'],
  )
  for (const t of list) {
    assert.equal(input.slice(t.start, t.end), t.word)
    assert.equal(Buffer.from(input).subarray(t.byte, t.stop).toString(), t.word)
  }
  assert.equal(list[1].start, 3)
  assert.equal(list[1].byte, 5)
})
test('Editable evidence changes predictions and sticks to sentence boundaries', () => {
  const corpus = 'next train\nnext bus\nnext train'
  assert.deepEqual(nextWords(corpus, 'next', 0)[0], { w: 'train', hits: 2, p: 2 / 3 })
  assert.equal(nextWords(corpus, 'bus', 0)[0].w, '∎')
  assert.equal(
    nextWords(corpus, 'missing', 1).reduce((n, t) => n + t.p, 0),
    1,
  )
  assert.equal(route('unknown', 'a', 'b').refund, 0.5)
  assert(route('late', 'late', 'seat').refund > 0.5)
  assert(route('late', 'seat', 'late').refund < 0.5)
  assert.equal(interpret('loan loan')[0].similarity, 0)
  assert.equal(interpret('boat river')[0].shared.length, 2)
  assert.equal(passages('Where is York?', 'London. York train.')[0].line, 'York train.')
  assert.deepEqual(passages('anything', ' '), [])
})
test('Two-state Viterbi paths match exhaustive enumeration for every pair of sliders', () => {
  for (let n = 1; n <= 9; n++)
    for (let s = 1; s <= 9; s++) {
      const weights = [n / 10, 0.85, 0.2],
        p = s / 10
      const { path, score } = tag(weights, p)
      const mass = (seq) =>
        seq.reduce(
          (v, k, i) =>
            v * (k ? 1 - weights[i] : weights[i]) * (i === 0 ? 1 : k === seq[i - 1] ? 1 - p : p),
          0.5,
        )
      const values = Array.from({ length: 8 }, (_, i) => mass([i & 1, (i >> 1) & 1, (i >> 2) & 1]))
      assert(Math.abs(score - Math.max(...values)) < 1e-10)
      assert(Math.abs(mass(path) - score) < 1e-10)
    }
})
test('Attention is normalized over legal positions and the two-slot beam recovers the better path', () => {
  for (let q = 0; q < 7; q++)
    for (const heat of [0.2, 1, 2])
      for (const focus of [-2, 0, 2]) {
        const output = attend(q, heat, true, focus)
        assert(output.every((r, i) => (i > q ? r.weight === 0 : r.weight > 0)))
        assert(Math.abs(output.reduce((s, r) => s + r.weight, 0) - 1) < 1e-10)
      }
  assert.equal(decode(1, 0.6, 0.5).chosen.line, 'take the train')
  assert.equal(decode(2, 0.6, 0.5).chosen.line, 'catch the train')
  for (const list of queues)
    for (let k = 1; k <= 9; k++) {
      const { hits, alarms, misses, correct } = audit(list, k)
      assert.equal(hits + alarms + misses + correct, list.length)
      assert.equal(hits + misses, list.filter((n) => n > 0).length)
    }
})
