import test from 'node:test'
import assert from 'node:assert/strict'
import { retrieval, courseOf } from '../src/courses.ts'
import { retrievalLinks } from '../src/retrieval/course.ts'
import { examples, target } from '../src/retrieval/experiments.ts'

import { cases, homes } from '../src/retrieval/cases.ts'
import { taught } from '../src/retrieval/pages.ts'
import { pagesOf } from '../src/read/screens.ts'
import { touches } from '../src/read/model.ts'
import { meets } from '../src/sims/goal.ts'
import { inviting, printed } from '../src/run/model.ts'
import { run } from './engines.mjs'

test('All 22 Information Retrieval and Search Engines lessons have a different editor, investigation and reachable experiment', () => {
  const mix = [0, 0, 0],
    units = new Set([0])
  for (const i of units) for (const j of retrievalLinks[i]) units.add(j)
  assert.equal(units.size, 5)
  assert.equal(retrieval.lessons.length, 22)
  for (const list of [
    examples.map((e) => e.probe),
    examples.map((i) => i.challenge),
    retrieval.lessons.map((l) => l.title),
    ...['source', 'why', 'risk'].map((key) => examples.map((e) => e[key])),
  ]) {
    assert.equal(list.length, 22)
    assert.equal(new Set(list).size, 22)
  }
  for (const [k, l] of retrieval.lessons.entries()) {
    assert.equal(l.id, 2544 + k)
    assert.equal(courseOf(l.id), retrieval)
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
  assert.deepEqual(mix, [66, 44, 44])
})
test('The editor reproduces all 1782 surface cells to the displayed precision', async () => {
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
    assert.equal(output.length, 81, retrieval.lessons[i].title + ' ' + printed(events).slice(0, 100))
    e.grid
      .flat()
      .forEach((v, k) =>
        assert(
          Math.abs(output[k] - v) < 0.00006,
          retrieval.lessons[i].title + ' sample ' + k + ' ' + v + ' vs ' + output[k],
        ),
      )
  }
})
test('All five case calculators stay consistent with their linked lesson', () => {
  assert.equal(cases.length, 5)
  assert.equal(new Set(cases.map((c) => c.title)).size, 5)
  for (const [unit, c] of cases.entries()) {
    assert.equal(homes[unit].unit, unit)
    assert.equal(c.asks.length, 3)
    assert.equal(c.twists.length, 2)
    const e = examples[c.model.set.index]
    assert.equal(retrieval.lessons[c.model.set.index], homes[unit])
    for (const [j, y] of e.ys.entries())
      for (const [i, x] of e.xs.entries()) assert.equal(+c.math([x, y])[0][1], e.grid[j][i])
  }
})

import {
  archive,
  tokens,
  indexText,
  retrieve,
  suggest,
  editTable,
  intersect,
  routes,
  jump,
  evaluate,
  replay,
  trace,
} from '../src/retrieval/models.ts'
test('The same text powers live postings, repeated phrases, edits and corrections', () => {
  const idx = indexText(archive)
  assert.deepEqual(tokens('M31, hÉLLo. 银河'), ['m31', 'héllo', '银河'])
  assert.deepEqual(idx.postings.get('moon').get(4), [1, 2, 3])
  const ids = (q, mode = 'Phrase', gap = 0) => retrieve(idx, q, mode, gap).hits.map((h) => h.id)
  assert.deepEqual(ids('blue moon'), [0])
  assert.deepEqual(ids('blue moon', 'Phrase', 1), [0, 1])
  assert.deepEqual(ids('moon moon moon'), [4])
  assert.deepEqual(ids('moon moon moon moon'), [])
  assert.deepEqual(ids('moon blue', 'Phrase', 2), [2])
  assert.deepEqual(ids('   '), [])
  assert.deepEqual(ids('blue moon', 'All'), [0, 2, 1])
  assert.deepEqual(suggest(idx, 'blue telesocpe'), {
    missing: 'telesocpe',
    best: 'telescope',
    query: 'blue telescope',
    cost: 2,
  })
  assert.equal(suggest(idx, 'blue moon'), undefined)
  assert.equal(suggest(idx, 'volcanoes'), undefined)
  assert.equal(suggest(indexText('spoon'), 'spon').cost, 1)
  assert.equal(editTable('', 'map')[0][3], 3)
  const after = indexText('Blue moon\nmoon winter moon\nblue moon moon')
  assert.deepEqual(
    retrieve(after, 'blue moon moon', 'Phrase', 0).hits.map((h) => h.id),
    [2],
  )
  assert.deepEqual(retrieve(indexText('!!!'), 'blue', 'Any', 1).hits, [])
})
test('Advancing sorted pointers returns exactly the shared IDs, including empty intersections', () => {
  for (let a = 0; a < 32; a++)
    for (let b = 0; b < 32; b++) {
      const list = (bits) => [0, 1, 2, 3, 4].filter((i) => bits & (1 << i))
      const left = list(a),
        right = list(b)
      assert.deepEqual(
        intersect(left, right).at(-1)?.common ?? [],
        left.filter((n) => right.includes(n)),
      )
    }
})
test('BM25 separates document rarity, repeated terms and relative length', () => {
  const idx = indexText('moon moon\nmoon sky\nsky star')
  const result = retrieve(idx, 'moon moon', 'All', 0)
  assert.deepEqual(
    result.hits.map((h) => h.id),
    [0, 1],
  )
  const expected = Math.log(1 + 1.5 / 2.5)
  assert(Math.abs(result.hits[0].score - (expected * 4.4) / 3.2) < 1e-12)
  assert(Math.abs(result.hits[1].score - expected) < 1e-12)
  assert.deepEqual(retrieve(idx, 'moon', 'All', 0).hits, result.hits)
  const ranked = indexText('moon sky sky\nmoon')
  assert.equal(retrieve(ranked, 'moon', 'Any', 0).hits[0].id, 1)
  assert.equal(retrieve(ranked, 'moon', 'Any', 0, 1.2, 0).hits[0].id, 0)
  assert.equal(retrieve(idx, 'star moon', 'Any', 0, 0, 0).hits[0].id, 2)
})
test('Link mass is conserved with a sink, teleportation or no outgoing links', () => {
  const start = [0.25, 0.25, 0.25, 0.25]
  for (const d of [0, 0.5, 0.85, 1])
    for (const graph of [routes, [[], ...routes.slice(1)], start.map(() => [])]) {
      let mass = start
      for (let n = 0; n < 100; n++) {
        mass = jump(graph, mass, d)
        assert(Math.abs(mass.reduce((s, t) => s + t) - 1) < 1e-12)
        if (!d || graph.every((r) => !r.length)) assert.deepEqual(mass, start)
      }
    }
  assert.deepEqual(jump(routes, start, 1), [0.375, 0.125, 0.5, 0])
})
test('Judgments give partial AP credit and distinguish ties from misses below the cutoff', () => {
  const report = evaluate([1, 0, 2, 0, 3], 3)
  assert.equal(report.precision, 2 / 3)
  assert.equal(report.recall, 2 / 3)
  assert.equal(report.ap, (1 + 2 / 3) / 3)
  assert.equal(report.ndcg, 2.5 / (7 + 3 / Math.log2(3) + 0.5))
  assert.equal(evaluate([3, 3, 1], 2).ndcg, 1)
  for (const key of ['precision', 'recall', 'ap', 'ndcg']) assert.equal(evaluate([0, 0], 2)[key], 0)
})
test('A hit promotes an entry before the next eviction and replay agrees with the lesson', () => {
  const steps = replay(trace, 2)
  assert.deepEqual(steps[2].queue, ['B', 'A'])
  assert.equal(steps[3].evicted, 'B')
  const e = examples[20]
  e.ys.forEach((length, y) =>
    e.xs.forEach((capacity, x) =>
      assert.equal(replay(trace.slice(0, length), capacity).at(-1).hits, e.grid[y][x]),
    ),
  )
})
