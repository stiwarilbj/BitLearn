import test from 'node:test'
import assert from 'node:assert/strict'
import { concurrency, courseOf, isLast } from '../src/courses.ts'
import { empty, validate } from '../src/progress.ts'
import { concurrencyLinks, concurrencyUnits } from '../src/concurrency/course.ts'
import { cases } from '../src/concurrency/cases.ts'
import { phases } from '../src/interview/model.ts'
import { taught } from '../src/concurrency/pages/index.ts'
import { terms } from '../src/concurrency/pages/terms.ts'
import { readFileSync } from 'node:fs'
import { pagesOf } from '../src/read/screens.ts'
import { sims } from '../src/sims/model.ts'
import { rules } from '../src/sims/goal.ts'
import { repaired } from '../src/run/model.ts'
import { threads } from '../src/run/threads/run.ts'

const { lessons } = concurrency
const texts = (x) =>
  typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(texts) : []

test('eight units with 56 lessons, with the IDs that saved work relies on', () => {
  assert.equal(lessons.length, 56)
  assert.equal(new Set(lessons.map((l) => l.title)).size, 56)
  assert.deepEqual(
    lessons.map((l) => l.id),
    Array.from({ length: 56 }, (_, i) => i + 1805),
  )
  for (const l of lessons) {
    assert.equal(courseOf(l.id), concurrency)
    assert.equal(isLast(l.id), l.id === 1860)
    assert(taught[l.id], l.id + ' has no pages')
  }
  concurrencyUnits.forEach((_, unit) => {
    const group = lessons.filter((l) => l.unit === unit)
    assert.equal(group.length, 7)
    assert.match(group.at(-1).title, /^Put it together · /)
    // The units of a course build on each other, so the map never points back to itself.
    assert(!(concurrencyLinks[unit] ?? []).includes(unit))
  })
})
test('progress in this course can be saved and read again', () => {
  const p = empty()
  for (const id of [1805, 1830, 1860]) p.work[id] = { step: 1, answer: '', at: 1 }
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
  assert(codes.length >= 56)
})
test('eight interviews that each fill 45 minutes, one for each unit', () => {
  assert.equal(cases.length, concurrencyUnits.length)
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
    ['600', '4%', '24', '$131,400'],
    ['80%', '500,000/s', '1 of 64 cores', '8,000'],
    ['19 days', '5 days', '37 days', '6.7 min'],
    ['240', '60 a minute', '346 GB', '10'],
    ['5 h', '10 min', '30', '1.5'],
    ['20%', '10,000', '113 µs', '188'],
    ['10 million/s', '1.6 µs', '4.1 KB', '102 MB'],
    ['3 days', '2.1 h', '2.1 h', '2.8 h'],
  ]
  for (const [n, want] of starts.entries())
    assert.deepEqual(at(n, ...cases[n].dials.map((d) => d.start)), want, cases[n].title)
  // Twice as many moves make two of them meet four times as often. Half the gap makes it half as often.
  assert.equal(at(2, 1000, 1000, 20000, 40)[0], at(2, 500, 1000, 20000, 40)[1])
  assert.equal(at(2, 500, 500, 20000, 40)[0], at(2, 500, 1000, 20000, 40)[2])
  // The largest customer sets a limit that no number of cores can beat.
  assert.equal(at(7, 4, 60, 320, 45)[2], '45 min')
  assert.equal(at(7, 4, 60, 320, 0)[2], '13 min')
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
          [
            'mock',
            'note',
            'columns',
            'term',
            'code',
            'runs',
            'letter',
            'branch',
            'boxes',
            'twig',
            'states',
            'strip',
            'shifts',
            'knots',
          ].includes(a.art),
        c.title + ': ' + a.art,
      )
  }
})
test('drawn screens only use parts and symbols that exist', () => {
  const code = readFileSync(new URL('../src/read/Screen.tsx', import.meta.url), 'utf8'),
    style = readFileSync(new URL('../src/read/screen.css', import.meta.url), 'utf8')
  const symbols = code
    .slice(code.indexOf('const signs = {'), code.indexOf('}', code.indexOf('const signs = {')))
    .match(/^ {2}(\w+):/gm)
    .map((s) => s.trim().slice(0, -1))
  let drawn = 0
  const look = (x) => {
    if (!x || typeof x !== 'object') return
    if (x.art === 'mock') {
      drawn++
      let open = 0
      for (const [kind, ...cells] of x.rows) {
        const [name, ...mods] = kind.split('.')
        open += name === 'box' ? 1 : name === 'end' ? -1 : 0
        assert(open >= 0, x.name + ': a box ends twice')
        if (name !== 'box' && name !== 'end')
          assert(
            style.includes('.sc-' + name) || ['p', 'gap', 'label'].includes(name),
            x.name + ': ' + kind,
          )
        for (const m of mods) assert(style.includes('.sc-is-' + m), x.name + ': ' + kind)
        for (const [, s] of cells.join(' ').matchAll(/:([a-z]+):/g))
          assert(symbols.includes(s), x.name + ': there is no symbol ' + s)
      }
      assert.equal(open, 0, x.name + ': a box never ends')
    }
    Object.values(x).forEach(look)
  }
  look(cases)
  for (const l of lessons)
    for (const p of pagesOf(taught[l.id])) {
      look(p)
      // Screens that follow a control are drawn for each of its positions.
      const { view, values, stops } = p.act ?? {}
      if (view) (stops ?? values).forEach((v, i) => look(view(i, v)))
    }
  assert(drawn >= 2, drawn + ' screens')
})
test('programs that try every order show a wrong ending in red, and never a right one', async () => {
  const rows = async (code, before) => {
    const all = []
    await threads(code, before, (e) => all.push(e))
    return all.find((e) => e.orders).orders.rows
  }
  let count = 0
  for (const l of lessons)
    for (const { act } of pagesOf(taught[l.id])) {
      if (act?.lang !== 'threads' || !/^@orders/m.test(act.before) || !/^@good/m.test(act.before))
        continue
      const first = await rows(act.code, act.before),
        then = await rows(repaired(act), act.before)
      assert(
        first.some((r) => r.bad),
        l.id + ' has nothing to repair',
      )
      assert(
        first.some((r) => !r.bad),
        l.id + ' starts without a right ending',
      )
      assert(
        then.some((r) => !r.bad),
        l.id + ' ends without a right ending',
      )
      count++
    }
  assert(count >= 18, count + ' programs')
})
