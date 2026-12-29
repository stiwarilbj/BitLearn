import assert from 'node:assert/strict'
import test from 'node:test'
import { software, courseOf } from '../src/courses.ts'
import { outline } from '../src/software/course.ts'
import { cases } from '../src/software/cases.ts'
import { studies, taught } from '../src/software/pages/index.ts'
import { labFor, evaluate, start } from '../src/software/models.ts'
import { pagesOf } from '../src/read/screens.ts'
import { touches } from '../src/read/model.ts'
import { meets } from '../src/sims/goal.ts'
import { inviting } from '../src/run/model.ts'

const model = (name, inputs, variant = 0) => evaluate(labFor(name), { variant }, inputs)

test('Software Architecture has 132 individual studies, with one running example and model each', () => {
  const entries = studies.flat()
  assert.equal(entries.length, 132)
  for (const field of ['code', 'concept', 'task', 'rule', 'risk', 'question', 'example', 'probe']) {
    assert.equal(new Set(entries.map((s) => String(s[field]))).size, 132, field)
  }
  const counts = [0, 0, 0]
  for (const [i, l] of software.lessons.entries()) {
    assert.equal(l.id, 2125 + i)
    assert.equal(courseOf(l.id), software)
    const pages = pagesOf(taught[l.id])
    assert.equal(pages.length, 7)
    assert.equal(pages[0].title, entries[i].concept)
    assert.equal(pages[2].act.lang, 'python')
    const changed = pages[2].act.code.split('\n').filter(inviting)
    assert.equal(changed.length, 1)
    assert(changed[0].includes(pages[2].act.fix[0][0]))
    assert.equal(pages[5].act.sim, entries[i].lab)
    assert.equal(pages[6].show.art, 'cheat')
    for (const p of pages) counts[p.hands ? 2 : touches(p).length ? 1 : 0]++
  }
  assert.deepEqual(counts, [396, 264, 264])
})

test('One interview per project, with live sizing, a connected map and distinct decisions', () => {
  assert.equal(cases.length, 17)
  assert.equal(outline.length, 17)
  for (const [idx, c] of cases.entries()) {
    assert.equal(software.lessons.filter((l) => l.unit === idx && l.last).length, 1)
    assert.equal(c.asks.length, 4)
    assert.equal(c.steps.length, 4)
    assert.equal(c.twists.length, 3)
    for (const setting of ['min', 'start', 'max']) {
      const input = c.dials.map((d) => d[setting])
      const [rpm, ms, load] = input
      assert.equal(+c.math(input)[2][1], Math.ceil((rpm * ms) / 60000 / (load / 100)))
    }
  }
  const seen = new Set([0])
  for (const i of seen)
    for (const j of outline[i].next) {
      assert(outline[j])
      seen.add(j)
    }
  assert.equal(seen.size, 17)
  for (const field of ['ask', 'weak', 'strong']) {
    const answers = cases.flatMap((c) => c.twists.map((t) => t[field]))
    assert.equal(new Set(answers).size, 51)
    assert(answers.every((a) => a.length > 15))
  }
})
test('Each workbench opens unsolved, has a reachable goal and stays in range', () => {
  const all = [...Object.values(taught).map((t) => t.tries[1].act), ...cases.map((c) => c.model)]
  assert.equal(new Set(all.map((a) => a.sim)).size, 10)
  for (const a of all) {
    const m = labFor(a.sim),
      k = a.set.variant
    const fits = (knobs) => meets(a.reach, { ...evaluate(m, a.set, knobs), input: knobs[0] })
    assert(!fits(start(m, k)), a.task)
    assert(fits(m.target(k)), a.task)
    for (const settings of [start(m, k), m.target(k)]) {
      m.controls.forEach(([, max, , min = 0], i) => assert(settings[i] >= min && settings[i] <= max))
    }
  }
})
test('Critical path joins the slower branch and costs cross only after setup is recovered', () => {
  assert.equal(model('saPath', [7, 0, 3]).value, 13)
  assert.equal(model('saPath', [7, 7, 3]).value, 10)
  assert.equal(model('saPath', [3, 7, 2], 4).value, 9)
  for (let i = 1; i <= 12; i++) {
    const r = model('saCosts', [i, 24, 5])
    assert.equal(r.value, 3 * i - 24)
    assert.equal(r.value, r.trends[0][i] - r.trends[1][i])
    assert(model('saCosts', [i, 24, 9]).value < 0)
  }
})
test('A boundary can stop propagation. Two-format readers bridge every mixed fleet.', () => {
  assert.equal(model('saRipple', [4, 1, 0], 1).value, 10)
  assert.equal(model('saRipple', [4, 1, 1], 1).value, 4)
  for (let w = 0; w <= 4; w++)
    for (let r = 0; r <= 4; r++) {
      assert.equal(model('saMatrix', [w, r, 0]).value, w * (4 - r) + r * (4 - w))
      assert.equal(model('saMatrix', [w, r, 1]).value, w * (4 - r))
    }
})
test('Exactly one ordered application per event requires both identity and gap tracking', () => {
  for (let k = 0; k < 48; k++)
    for (let x = 1; x <= 4; x++) {
      for (const [y, z] of [
        [0, 0],
        [1, 0],
        [0, 1],
      ])
        assert(model('saLedger', [x, y, z], k).value > 0)
      const r = model('saLedger', [x, 1, 1], k)
      assert.equal(r.cost, 1)
      assert.deepEqual(
        r.rows[2][1],
        Array.from({ length: 5 + (k % 4) }, (_, i) => String(i + 1)),
      )
    }
})
test('Every job is served, rejected or waiting. Reservations cannot create extra slots.', () => {
  for (let n = 2; n <= 7; n++)
    for (let w = 1; w <= 8; w++)
      for (let limit = 2; limit <= 24; limit++) {
        const r = model('saQueue', [n, w, limit])
        assert.equal(r.rows[2][1].reduce((s, c) => s + +c, 0) + r.value + r.cost, 10 * n)
        assert(r.rows[1][1].every((x) => +x <= limit))
      }
  for (let y = 0; y <= 10; y++) {
    const r = model('saReserve', [14, y, 6])
    assert.equal(r.value, Math.max(0, 6 - y))
    assert.equal(r.cost, Math.max(0, y - 6))
  }
})
test('Local failure rate, excessive permissions and check coverage are independently observable', () => {
  assert.equal(model('saCanary', [1, 9, 0]).value, 0)
  assert.equal(model('saCanary', [1, 9, 1]).value, 1)
  assert.equal(model('saAccess', [3, 0, 0]).value, 5)
  assert.equal(model('saAccess', [3, 1, 1]).value, 0)
  assert.equal(model('saAccess', [1, 1, 1]).cost, 3)
  for (let i = 0; i < 3; i++) {
    assert.equal(model('saTests', [1, 0, 0], i).value, 1)
    assert.equal(model('saTests', [1, 1, 0], i).value, 0)
    assert(model('saTests', [1, 1, 0], i).cost < model('saTests', [0, 0, 1], i).cost)
  }
})
