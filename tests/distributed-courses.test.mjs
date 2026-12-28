import assert from 'node:assert/strict'
import test from 'node:test'
import { blueprints, courseOf, isLast, systems } from '../src/courses.ts'
import { cases as architectureCases } from '../src/blueprint/cases.ts'
import { cases as systemsCases } from '../src/systems/cases.ts'
import { phases } from '../src/interview/model.ts'
import { empty, validate, merge } from '../src/progress.ts'
import { pagesOf } from '../src/read/screens.ts'
import { printed, repaired } from '../src/run/model.ts'
import { sims } from '../src/sims/model.ts'
import { taught } from './lessons.mjs'
import { moves, interviews } from './moves.mjs'
import { run } from './engines.mjs'

const ids = (first, last) => Array.from({ length: last - first + 1 }, (_, n) => n + first)
const originals = ids(89, 184)
const expanded = [...ids(89, 168), ...ids(1999, 2013), ...ids(169, 184)]

test('completed work in the original 96 lessons leads to the first new lesson, including after sync', () => {
  const old = empty()
  for (const id of originals) old.work[id] = { step: 0, at: 1, finished: 1, interval: 3 }
  const incoming = empty()
  incoming.work[2014] = { step: 1, page: 3, at: 2 }
  incoming.stars[2124] = 2
  const saved = validate(JSON.parse(JSON.stringify(merge(old, incoming))))
  assert.equal(systems.lessons.find((l) => !saved.work[l.id]?.finished).id, 1999)
  assert.equal(saved.work[184].finished, 1)
  assert.equal(saved.work[2014].page, 3)
  assert.equal(saved.stars[2124], 2)
})

for (const [course, cases, order, shortUnit] of [
  [systems, systemsCases, expanded, 11],
  [blueprints, architectureCases, ids(2014, 2124), 13],
]) {
  const { title, lessons, units } = course
  test(title + ' has 111 complete lessons in order, each with a program and two experiments', () => {
    assert.equal(lessons.length, 111)
    assert.deepEqual(
      lessons.map((l) => l.id),
      order,
    )
    assert.equal(new Set(lessons.map((l) => l.title)).size, 111)
    assert.equal(units.length, 14)
    units.forEach((_, i) => {
      const list = lessons.filter((l) => l.unit === i)
      assert.equal(list.length, i === shortUnit ? 7 : 8)
      assert.match(list.at(-1).title, /^Put it together/)
      list.forEach((l, j) => {
        assert.equal(l.step, j)
        assert.equal(l.last, j === list.length - 1)
      })
    })
    const snippets = new Set()
    for (const l of lessons) {
      assert.equal(courseOf(l.id), course)
      assert.equal(isLast(l.id), l === lessons.at(-1))
      const pages = pagesOf(taught[l.id])
      const experiments = pages.filter((p) => p.hands)
      assert.equal(experiments.length, 2)
      assert(experiments.every((p) => ['sim', 'run', 'lab'].includes(p.act?.touch)))
      assert(
        pages.some((p) => p.act?.touch === 'run'),
        l.title,
      )
      for (const { act, title } of pages) {
        if (act?.touch === 'run') {
          assert(!snippets.has(act.code), title)
          snippets.add(act.code)
        } else if (act?.touch === 'sim') {
          assert(sims[act.sim] && act.reach && moves[l.id + ' ' + title], title)
        }
      }
    }
  })
  test(title + ' has a full interview for each unit, with feasible diagrams and live estimates', () => {
    assert.equal(cases.length, units.length)
    assert.equal(new Set(cases.map((c) => c.title)).size, 14)
    assert.deepEqual(
      phases.map(([, start, end]) => end - start),
      [5, 5, 15, 10, 10],
    )
    for (const c of cases) {
      assert(c.asks.length >= 4 && c.steps.length >= 4 && c.twists.length >= 3 && c.more.length >= 3)
      assert.equal(c.looks.length, c.steps.length)
      assert(c.sheet.rows.length >= 5)
      assert(sims[c.model.sim] && c.model.reach && interviews[c.title], c.title)
      const { nodes, arrows } = c.plan
      let parts = 0,
        edges = 0
      for (const [name, , p, a] of c.steps) {
        assert(p >= parts && a >= edges && p + a > parts + edges, name)
        for (const w of arrows.slice(0, a)) assert(w.from < p && w.to < p, name)
        parts = p
        edges = a
      }
      assert.deepEqual([parts, edges], [nodes.length, arrows.length], c.title)
      for (const t of c.twists) assert(t.look && t.at.length && t.at.every((i) => nodes[i]), t.name)
      const starts = c.dials.map((d) => d.start)
      for (const [i, d] of c.dials.entries()) {
        const results = new Set()
        assert(d.step > 0 && d.min <= d.start && d.start <= d.max, d.name)
        for (const v of [d.min, d.start, d.max]) {
          const values = starts.with(i, v)
          const summary = JSON.stringify([c.math(values), c.say(values)])
          assert.doesNotMatch(summary, /undefined|NaN|Infinity|null/, c.title)
          results.add(summary)
        }
        assert(results.size > 1, c.title + ' · ' + d.name)
      }
    }
  })
}

test('the cook who hears the false vote first can act too soon under every tested schedule', async () => {
  const act = pagesOf(taught[2011]).find((p) => p.act?.lang === 'cluster').act
  for (const seed of [1, 7, 8, 32, 500, 10001]) {
    const first = printed(await run({ ...act, seed }))
    const then = printed(await run({ ...act, seed, code: repaired(act) }))
    assert.match(first, /two dishes for one table!/)
    assert.match(then, /never two dishes/)
    assert.match(then, /Dora cooks fish/)
    assert.doesNotMatch(then, /cooks pasta/)
  }
})
