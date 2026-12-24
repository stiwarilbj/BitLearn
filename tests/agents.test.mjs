import test from 'node:test'
import assert from 'node:assert/strict'
import { agents, courseOf, isLast } from '../src/courses.ts'
import { empty, validate } from '../src/progress.ts'
import { missions, unitOf, passes, valid, run } from '../src/agents/missions.ts'
import { engines } from '../src/agents/engines.ts'
import { agentLinks, agentUnits } from '../src/agents/course.ts'
import { cases } from '../src/agents/cases.ts'
import { phases } from '../src/interview/model.ts'
import { taught } from '../src/agents/pages/index.ts'
import { terms } from '../src/agents/pages/terms.ts'
import { pagesOf } from '../src/read/screens.ts'
import { sims } from '../src/sims/model.ts'
import { rules } from '../src/sims/goal.ts'

const { lessons } = agents
const texts = (x) =>
  typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(texts) : []

test('twelve units of eight lessons, with the IDs that saved work relies on', () => {
  assert.equal(lessons.length, 96)
  assert.equal(new Set(lessons.map((l) => l.title)).size, 96)
  const own = [...Array(64).keys()].map((i) => i + 881),
    added = [...Array(32).keys()].map((i) => i + 1025)
  assert.deepEqual(
    lessons.map((l) => l.id).sort((a, b) => a - b),
    [...own, ...added],
  )
  for (const l of lessons) {
    assert.equal(courseOf(l.id), agents)
    assert.equal(isLast(l.id), l.id === 1056)
    assert(taught[l.id], l.id + ' has no pages')
  }
  agentUnits.forEach((_, unit) => {
    const group = lessons.filter((l) => l.unit === unit)
    assert.equal(group.length, 8)
    assert.match(group.at(-1).title, /^Put it together · /)
    // The units of a course build on each other, so the map never points back to itself.
    assert(!(agentLinks[unit] ?? []).includes(unit))
  })
})
test('answers saved with the first 64 lessons are still valid', () => {
  const p = empty()
  for (let i = 0; i < 64; i++) {
    const l = lessons.find((x) => x.id === i + 881)
    assert.ok(passes(i, l.task[2]))
    p.work[l.id] = { step: 1, answer: l.task[2], at: 1 }
  }
  p.work[1056] = { step: 1, answer: '', at: 1 }
  assert.deepEqual(JSON.parse(JSON.stringify(validate(p))), p)
  p.work[944].answer = 'none'
  assert.throws(() => validate(p))
})
test('every special word is explained once and used', () => {
  const said = texts(taught).join(' ')
  for (const [word, meaning] of Object.entries(terms)) {
    assert(meaning.length > 30 && meaning.length < 260, word)
    assert(said.toLowerCase().includes('[[' + word.toLowerCase()), word + ' is never used')
  }
})
test('each lesson has its own opening, its own ending and its own programs', () => {
  const starts = [],
    codes = []
  for (const l of lessons) {
    const pages = pagesOf(taught[l.id])
    starts.push(pages[0].text.split(' ').slice(0, 5).join(' '))
    for (const p of pages) if (p.act?.touch === 'run') codes.push(p.act.code)
  }
  assert.equal(new Set(starts).size, starts.length)
  assert.equal(new Set(codes).size, codes.length)
  assert(codes.length >= 90)
})
test('every goal starts open, is reachable, and accepts valid settings only', () => {
  assert.equal(missions.length, 72)
  assert.equal(new Set(missions.map((m) => m[1])).size, 72)
  const states = engines.map((e) =>
    e.controls.reduce((rows, [, options]) => rows.flatMap((s) => options.map((_, j) => s + j)), ['']),
  )
  for (const [i, [initial, goal, , sample]] of missions.entries()) {
    assert.ok(valid(i, initial) && !passes(i, initial), goal)
    assert.ok(passes(i, sample), goal)
    assert.ok(!passes(i, '') && !passes(i, sample + '0'))
    let matches = 0
    for (const s of states[unitOf(i)]) {
      const r = run(i, s)
      assert.ok(Object.values(r.values).every(Number.isFinite))
      assert.doesNotMatch(JSON.stringify(r), /undefined|NaN/)
      if (passes(i, s)) matches++
    }
    assert.ok(matches, goal)
  }
})
test('service and model boundaries survive counterexamples', () => {
  assert.equal(run(0, '2310').values.calls, 2)
  assert.equal(run(8, '2133').values.booked, 0)
  assert.equal(run(16, '1200').values.minutes, 7)
  assert.equal(run(16, '1000').values.minutes, 6)
  assert.equal(run(24, '11001').values.spare, 5)
  assert.equal(run(32, '11111').values.paid, 0)
  assert.equal(run(40, '11000').values.cost, 40)
  assert.equal(run(40, '11100').values.cost, 20)
  assert.equal(run(48, '11001').values.publish, 0)
  assert.equal(run(56, '6110').values.wrong, 0)
})
test('twelve interviews that each fill 45 minutes', () => {
  assert.equal(cases.length, agentUnits.length)
  assert.equal(new Set(cases.map((c) => c.title)).size, cases.length)
  assert.deepEqual([phases[0][1], phases.at(-1)[2]], [0, 45])
  for (const [i, p] of phases.slice(1).entries()) assert.equal(p[1], phases[i][2])
  for (const c of cases) {
    assert(c.asks.length >= 4 && c.steps.length >= 4 && c.twists.length >= 3 && c.more.length >= 3)
    for (const text of texts(c)) assert.doesNotMatch(text, /[—"]| - |quiz/, c.title + ': ' + text)
    for (const [ask] of [...c.asks, ...c.more]) assert.match(ask, /\?$/, ask)
  }
})
test('the design of a case grows with every step and only connects parts that are there', () => {
  for (const { title, plan, steps, twists } of cases) {
    const { nodes, arrows } = plan
    let [parts, ways] = [0, 0]
    for (const [name, , p, a] of steps) {
      assert(p >= parts && a >= ways && p + a > parts + ways, title + ': ' + name + ' adds nothing')
      for (const w of arrows.slice(0, a)) assert(w.from < p && w.to < p, title + ': ' + name)
      ;[parts, ways] = [p, a]
    }
    assert.deepEqual([parts, ways], [nodes.length, arrows.length], title)
    assert.equal(new Set(nodes.map((n) => n.x + ',' + n.y)).size, nodes.length, title)
    for (const t of twists) assert(t.at.length && t.at.every((i) => nodes[i]), t.name)
    // An arrow never runs through a third part.
    for (const w of arrows) {
      const [a, b] = [nodes[w.from], nodes[w.to]]
      for (const n of nodes) {
        if (n === a || n === b) continue
        const line = (n.x - a.x) * (b.y - a.y) === (n.y - a.y) * (b.x - a.x)
        const inside =
          Math.min(a.x, b.x) <= n.x &&
          n.x <= Math.max(a.x, b.x) &&
          Math.min(a.y, b.y) <= n.y &&
          n.y <= Math.max(a.y, b.y)
        assert(!(line && inside), `${title}: ${a.name} to ${b.name} runs through ${n.name}`)
      }
    }
  }
})
test('the numbers of a case hold for every position of its sliders', () => {
  for (const { title, dials, math, say } of cases) {
    const start = dials.map((d) => d.start)
    const seen = new Set()
    for (const [i, d] of dials.entries()) {
      assert((d.start - d.min) / d.step === Math.round((d.start - d.min) / d.step) || d.step < 1, d.name)
      for (let v = d.min; v <= d.max + 1e-9; v += Math.max(d.step, (d.max - d.min) / 40)) {
        const now = start.map((x, k) => (k === i ? v : x))
        const text = JSON.stringify([math(now), say(now)])
        assert.doesNotMatch(text, /undefined|NaN|Infinity|-\d/, `${title}: ${d.name} at ${v}: ${text}`)
        assert(say(now).length < 330, title)
        seen.add(text)
      }
      const [low, high] = [d.min, d.max].map((v) =>
        JSON.stringify([
          ...math(start.map((x, k) => (k === i ? v : x))),
          say(start.map((x, k) => (k === i ? v : x))),
        ]),
      )
      assert.notEqual(low, high, title + ': ' + d.name + ' changes nothing')
    }
    assert(seen.size > 20, title)
  }
  const at = (n, ...v) => cases[n].math(v).map((r) => r[1])
  assert.deepEqual(at(3, 20, 10, 18), ['50 s', '38 s', '22 s'])
  assert.deepEqual(at(5, 3000, 50, 3), ['78%', '33 h', '$50'])
  assert.deepEqual(at(11, 1000000, 16, 0).slice(0, 2), ['$160,000', '16.0¢'])
  assert.equal(at(10, 100, 71, 76)[2], 'Can’t say')
  assert.equal(at(10, 1200, 71, 76)[2], 'Yes')
})
test('every case ends with a simulator and a goal that can be measured', () => {
  for (const { title, model } of cases) {
    assert.equal(model.touch, 'sim', title)
    assert(model.task && model.reach, title)
    const known = sims[model.sim].numbers.split(' ')
    for (const [name] of rules(model.reach)) assert(known.includes(name), title + ': ' + name)
  }
})
