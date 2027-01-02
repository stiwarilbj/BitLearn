import assert from 'node:assert/strict'
import test from 'node:test'
import { phases } from '../src/interview/model.ts'
import { sims } from '../src/sims/model.ts'
import { rules } from '../src/sims/goal.ts'

export const texts = (x) =>
  typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(texts) : []

/** The rules that hold for every interview guide. `starts` are numbers calculated by hand, one row for each case. */
export function fair({ cases, count, arts, starts }) {
  test(count + ' interviews that each fill 45 minutes', () => {
    assert.equal(cases.length, count)
    assert.equal(new Set(cases.map((c) => c.title)).size, count)
    assert.equal(new Set(cases.map((c) => c.brief)).size, count)
    assert.deepEqual([phases[0][1], phases.at(-1)[2]], [0, 45])
    for (const c of cases) {
      assert(c.asks.length >= 4 && c.steps.length >= 3 && c.twists.length >= 3 && c.more.length >= 3)
      const said = texts(
        JSON.parse(JSON.stringify(c), (_, v) => (['term', 'code', 'letter'].includes(v?.art) ? '' : v)),
      )
      for (const text of said) assert.doesNotMatch(text, /[—"]| - (?!\d)|quiz/, c.title + ': ' + text)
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
    }
  })
  test('no arrow of a design crosses another one or runs through a part', () => {
    const side = (o, s, t) => (s[0] - o[0]) * (t[1] - o[1]) - (s[1] - o[1]) * (t[0] - o[0])
    for (const { title, plan } of cases) {
      // Distances between parts as they are drawn
      const at = (i) => [plan.nodes[i].x * 206, plan.nodes[i].y * 118]
      const ways = plan.arrows.map(({ from, to }) => [from, to])
      for (const [i, way] of ways.entries()) {
        const [p, q] = way.map(at)
        for (const k of plan.nodes.keys()) {
          if (way.includes(k)) continue
          for (let t = 0; t <= 1; t += 0.05) {
            const x = p[0] + t * (q[0] - p[0]) - at(k)[0],
              y = p[1] + t * (q[1] - p[1]) - at(k)[1]
            assert(
              Math.abs(x) >= 71 || Math.abs(y) >= 32,
              `${title}: arrow ${i + 1} hits ${plan.nodes[k].name}`,
            )
          }
        }
        for (const [k, other] of ways.entries()) {
          if (k <= i || way.some((n) => other.includes(n))) continue
          const [u, v] = other.map(at)
          const cross = side(p, q, u) * side(p, q, v) < 0 && side(u, v, p) * side(u, v, q) < 0
          assert(!cross, `${title}: arrows ${i + 1} and ${k + 1} cross`)
        }
      }
    }
  })
  test('the numbers of a case hold for every position of its sliders', () => {
    for (const { title, dials, math, say } of cases) {
      const start = dials.map((d) => d.start)
      const seen = new Set()
      for (const [i, d] of dials.entries()) {
        const at = (v) => {
          const now = start.map((x, k) => (k === i ? v : x))
          return JSON.stringify([math(now), say(now)])
        }
        const steps = (d.start - d.min) / d.step
        assert(d.step < 1 || steps === Math.round(steps), title + ': ' + d.name)
        for (let v = d.min; v <= d.max + 1e-9; v += Math.max(d.step, (d.max - d.min) / 40)) {
          const text = at(v)
          assert.doesNotMatch(text, /undefined|NaN|Infinity|-\d/, `${title}: ${d.name} at ${v}: ${text}`)
          assert(say(start.map((x, k) => (k === i ? v : x))).length < 330, title)
          seen.add(text)
        }
        assert.notEqual(at(d.min), at(d.max), title + ': ' + d.name + ' changes nothing')
      }
      assert(seen.size > 20, title)
    }
    assert.equal(starts.length, count)
    for (const [n, want] of starts.entries())
      assert.deepEqual(
        cases[n].math(cases[n].dials.map((d) => d.start)).map((r) => r[1]),
        want,
        cases[n].title,
      )
  })
  test('every case ends with a simulator of its own and a goal that can be measured', () => {
    for (const { title, model } of cases) {
      assert.equal(model.touch, 'sim', title)
      assert(model.task && model.reach, title)
      const known = sims[model.sim].numbers.split(' ')
      for (const [name] of rules(model.reach)) assert(known.includes(name), title + ': ' + name)
    }
  })
  test('every step and every change of an interview comes with a sketch', () => {
    for (const c of cases) {
      assert.equal(c.looks.length, c.steps.length, c.title)
      for (const a of [...c.looks, ...c.twists.map((t) => t.look)])
        assert('table' in a || arts.includes(a.art), c.title + ': ' + a.art)
    }
  })
}
