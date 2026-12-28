import test from 'node:test'
import assert from 'node:assert/strict'
import { versions, courseOf, isLast } from '../src/courses.ts'
import { empty, validate } from '../src/progress.ts'
import { gitLinks, gitUnits } from '../src/git/course.ts'
import { cases } from '../src/git/cases.ts'
import { phases } from '../src/interview/model.ts'
import { taught } from '../src/git/pages/index.ts'
import { terms } from '../src/git/pages/terms.ts'
import { pagesOf } from '../src/read/screens.ts'
import { sims } from '../src/sims/model.ts'
import { rules } from '../src/sims/goal.ts'
import { printed, repaired } from '../src/run/model.ts'
import { run } from './engines.mjs'

const { lessons } = versions
const texts = (x) =>
  typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(texts) : []

test('three units with 18 lessons, with the IDs that saved work relies on', () => {
  assert.equal(lessons.length, 18)
  assert.equal(new Set(lessons.map((l) => l.title)).size, 18)
  assert.deepEqual(
    lessons.map((l) => l.id),
    Array.from({ length: 18 }, (_, i) => i + 1981),
  )
  for (const l of lessons) {
    assert.equal(courseOf(l.id), versions)
    assert.equal(isLast(l.id), l.id === 1998)
    assert(taught[l.id], l.id + ' has no pages')
  }
  gitUnits.forEach((_, unit) => {
    const group = lessons.filter((l) => l.unit === unit)
    assert.equal(group.length, 6)
    assert.match(group.at(-1).title, /^Put it together · /)
    // The units of a course build on each other, so the map never points back to itself.
    assert(!(gitLinks[unit] ?? []).includes(unit))
  })
})
test('progress in this course can be saved and read again', () => {
  const p = empty()
  for (const id of [1981, 1990, 1998]) p.work[id] = { step: 1, answer: '', at: 1 }
  assert.deepEqual(JSON.parse(JSON.stringify(validate(p))), p)
})
test('every special word is explained once and used', () => {
  const said = texts(taught).join(' ')
  for (const [word, meaning] of Object.entries(terms)) {
    assert(meaning.length > 30 && meaning.length < 260, word)
    // Either the word itself, or other words that lead to it: [[working things out early|constant folding]]
    const key = word.toLowerCase()
    assert(
      ['[[' + key, `|${key}]]`].some((w) => said.toLowerCase().includes(w)),
      word + ' is never used',
    )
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
  assert(codes.length >= 32)
})
test('six interviews that each fill 45 minutes, two for each unit', () => {
  assert.equal(cases.length, 2 * gitUnits.length)
  assert.equal(new Set(cases.map((c) => c.title)).size, cases.length)
  assert.deepEqual([phases[0][1], phases.at(-1)[2]], [0, 45])
  for (const [i, p] of phases.slice(1).entries()) assert.equal(p[1], phases[i][2])
  for (const c of cases) {
    assert(c.asks.length >= 4 && c.steps.length >= 3 && c.twists.length >= 3 && c.more.length >= 3)
    // Terminals and recipes show what’s really typed, with straight quotes.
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
  // Calculated by hand from the numbers that each interview starts with
  const starts = [
    ['1,008', '17 h', '224 h', '13 months'],
    ['4 h', '96 h', '1', '15 h'],
    ['372', '1,015', '94', '0.7'],
    ['18', '12 h', '52%', '4'],
    ['27', '1.4', '4.5 h', '$360'],
    ['$3,900', '+ $25', '+ $250', '$75'],
  ]
  for (const [n, want] of starts.entries())
    assert.deepEqual(at(n, ...cases[n].dials.map((d) => d.start)), want, cases[n].title)
  // Two sides that change files by chance, played with dice: about as many meet as the formula says.
  let seed = 7
  const dice = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648
  const pick = (n) => new Set(Array.from({ length: n }, () => Math.floor(dice() * 4000)))
  let met = 0
  for (let i = 0; i < 400; i++) {
    const [ours, theirs] = [pick(390), pick(1170)]
    met += [...ours].filter((f) => theirs.has(f)).length / 400
  }
  assert(Math.abs(met - 94) < 2, String(met))
  // Numbers from the talks: sales promises 30 cities, everybody stops for a week, and two lists of files
  assert.deepEqual(at(3, 30, 6, 40, 4).slice(0, 2), ['180', '120 h'])
  assert.deepEqual([35 * 5, 5 * 15, 4 * 11, Math.round(100 * (1 - 0.9 * 0.9))], [175, 75, 44, 19])
})
test('every case ends with a simulator and a goal that can be measured', () => {
  for (const { title, model } of cases) {
    assert.equal(model.touch, 'sim', title)
    assert(model.task && model.reach, title)
    const known = sims[model.sim].numbers.split(' ')
    for (const [name] of rules(model.reach)) assert(known.includes(name), title + ': ' + name)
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
test('every step and every change of an interview comes with a sketch', () => {
  for (const c of cases) {
    assert.equal(c.looks.length, c.steps.length, c.title)
    for (const a of [...c.looks, ...c.twists.map((t) => t.look)])
      assert(
        'table' in a ||
          ['columns', 'code', 'strip', 'shifts', 'jobs', 'past', 'sheets', 'trays', 'term'].includes(
            a.art,
          ),
        c.title + ': ' + a.art,
      )
  }
})
test('every Git program draws its history and changes it', async () => {
  let count = 0
  const others = new Set()
  for (const l of lessons)
    for (const { act } of pagesOf(taught[l.id])) {
      if (act?.touch !== 'run') continue
      if (act.lang !== 'shell') {
        others.add(act.lang)
        continue
      }
      const [now, then] = [await run(act), await run({ ...act, code: repaired(act) })]
      assert(![...now, ...then].some((e) => e.error), l.id + ' ' + act.task)
      assert.notEqual(printed(now), printed(then), l.id + ' changes nothing')
      // There’s a picture of every step, not only text.
      assert(then.at(-1).film ?? then.find((e) => e.film), l.id + ' has no history to look at')
      count++
    }
  assert(count >= 32, String(count))
  assert.deepEqual([...others].sort(), ['js', 'python', 'sql'])
})
