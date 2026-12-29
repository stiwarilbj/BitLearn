import test from 'node:test'
import assert from 'node:assert/strict'
import { commands, courseOf, isLast } from '../src/courses.ts'
import { empty, validate } from '../src/progress.ts'
import { terminalLinks, terminalUnits } from '../src/terminal/course.ts'
import { manual } from '../src/run/shell.ts'
import { entries, first, guides, startGuide, pdfPath } from '../src/terminal/reference.ts'
import { cases } from '../src/terminal/cases.ts'
import { phases } from '../src/interview/model.ts'
import { taught } from '../src/terminal/pages/index.ts'
import { terms } from '../src/terminal/pages/terms.ts'
import { readFileSync } from 'node:fs'
import { pagesOf } from '../src/read/screens.ts'
import { sims } from '../src/sims/model.ts'
import { rules } from '../src/sims/goal.ts'
import { signs } from '../src/read/icons.ts'
import { said, session } from '../src/sims/shells.ts'
import { machines, logText, night } from '../src/sims/machines.ts'

const { lessons } = commands
// Everything people read. Commands may contain straight quotes and dashes, so they are left out.
const texts = (x) =>
  typeof x === 'string'
    ? [x.replace(/`[^`]+`/g, '')]
    : x && typeof x === 'object' && !['term', 'code', 'belt', 'folders'].includes(x.art)
      ? Object.entries(x).flatMap(([k, v]) => (k === 'set' || k === 'code' ? [] : texts(v)))
      : []

test('three units of eight lessons, with the IDs that saved work relies on', () => {
  assert.equal(lessons.length, 24)
  assert.equal(new Set(lessons.map((l) => l.title)).size, 24)
  assert.deepEqual(
    lessons.map((l) => l.id),
    [
      ...Array.from({ length: 16 }, (_, i) => i + 1193),
      ...Array.from({ length: 8 }, (_, i) => 2257 + i),
    ],
  )
  for (const l of lessons) {
    assert.equal(courseOf(l.id), commands)
    assert.equal(isLast(l.id), l.id === 2264)
    assert(taught[l.id], l.id + ' has no pages')
  }
  terminalUnits.forEach((_, unit) => {
    const group = lessons.filter((l) => l.unit === unit)
    assert.equal(group.length, 8)
    assert.match(group.at(-1).title, /^Put it together · /)
    // The units of a course build on each other, so the map never points back to itself.
    assert(!(terminalLinks[unit] ?? []).includes(unit))
  })
})
test('the command chart covers the practice manual and each lesson has a downloadable guide', () => {
  const names = new Set(entries.map(({ row }) => row[0]))
  assert.equal(names.size, entries.length)
  for (const key of Object.keys(manual)) assert(names.has(key), key)
  for (const { row } of entries) {
    assert.equal(row.length, 4)
    for (const field of row) assert(field.trim() && !field.includes('\n'), row[0])
  }
  const topics = [first, ...guides]
  const keys = new Set(topics.map((g) => g.key))
  assert.equal(keys.size, 15)
  assert.equal(new Set(first.rows.map((r) => r[0])).size, 12)
  for (const l of lessons) assert(keys.has(startGuide[l.id]), l.title)
  for (const key of ['chart', 'complete', ...keys]) {
    const pdf = readFileSync(new URL('../public/' + pdfPath(key), import.meta.url), 'latin1')
    assert.match(pdf, /^%PDF-/)
    assert.equal(
      pdf.match(/\/Type\s*\/Page\b/g)?.length,
      key === 'chart' ? 2 : key === 'complete' ? 2 + keys.size : 1,
      key,
    )
  }
})
test('every lesson in Everyday Commands has two editable shell experiments', () => {
  for (const l of lessons.filter((l) => l.unit === 2)) {
    const runs = pagesOf(taught[l.id]).filter((p) => p.act?.touch === 'run' && p.act.lang === 'shell')
    assert.equal(runs.length, 2, l.title)
    assert(
      runs.every(({ act }) => act.fix.length && act.task && act.want),
      l.title,
    )
  }
})
test('progress in this course can be saved and read again', () => {
  const p = empty()
  for (const id of [1193, 1200, 1208, 2257, 2264]) p.work[id] = { step: 1, answer: '', at: 1 }
  assert.deepEqual(JSON.parse(JSON.stringify(validate(p))), p)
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
  assert(codes.length >= 20)
})
test('four interviews that each fill 45 minutes', () => {
  assert.equal(cases.length, 4)
  assert.equal(new Set(cases.map((c) => c.title)).size, cases.length)
  assert.deepEqual([phases[0][1], phases.at(-1)[2]], [0, 45])
  for (const [i, p] of phases.slice(1).entries()) assert.equal(p[1], phases[i][2])
  for (const c of cases) {
    assert(c.asks.length >= 4 && c.steps.length >= 3 && c.twists.length >= 3 && c.more.length >= 3)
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
  assert.deepEqual(at(0, 40, 60, 1.2), ['16 GB', '13 days', '7 days', '0.8 GB'])
  assert.deepEqual(at(1, 40, 12000, 15).slice(0, 3), ['1,800', '40', '5 hours'])
  assert.deepEqual(at(2, 4, 62, 10).slice(0, 3), ['111', '68.9', '38% of the load'])
  assert.deepEqual(at(3, 20, 14, 50).slice(0, 3), ['7 minutes', '6.0 GB', '84 GB'])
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
test('every step and every change of an interview shows what is on the screen', () => {
  const kinds = new Set()
  for (const c of cases) {
    assert.equal(c.looks.length, c.steps.length, c.title)
    for (const a of [...c.looks, ...c.twists.map((t) => t.look)]) kinds.add(a?.art)
  }
  assert(!kinds.has(undefined) && kinds.size >= 4, [...kinds].join())
})
test('drawn terminals, code and pipes fit on a phone', () => {
  let drawn = 0
  const look = (x, where) => {
    if (!x || typeof x !== 'object') return
    if (['term', 'code', 'belt', 'folders'].includes(x.art)) {
      drawn++
      for (const l of x.lines ?? []) {
        const text = Array.isArray(l) ? l.at(-1) : l
        assert(text.length <= 78, where + ': ' + text)
      }
      // A mark has to point at a line that is there.
      for (const h of (x.lines && x.hot) ?? []) assert(h < x.lines.length, where + ' marks line ' + h)
    }
    Object.values(x).forEach((v) => look(v, where))
  }
  for (const c of cases) look(c, c.title)
  for (const l of lessons)
    for (const p of pagesOf(taught[l.id])) {
      look(p, p.title)
      const { view, values, stops } = p.act ?? {}
      if (view) (stops ?? values).forEach((v, i) => look(view(i, v), p.title))
    }
  assert(drawn > 60, drawn + ' drawings')
})
test('labels only use signs that exist, or a short text', () => {
  let used = 0
  const look = (x) => {
    if (Array.isArray(x) && x.length === 3 && typeof x[0] === 'string' && typeof x[2] === 'string') {
      used++
      assert(x[2] in signs || x[2].length <= 3, x[0] + ' uses ' + x[2])
    }
    if (x && typeof x === 'object') Object.values(x).forEach(look)
  }
  for (const l of lessons) for (const p of pagesOf(taught[l.id])) look(p.still?.items)
  assert(used > 20, used + ' signs')
})
test('commands in the interviews print what the drawings show', () => {
  const s = session('night.log=' + logText(night()))
  const top = said(s, "cut -d' ' -f2 night.log | sort | uniq -c | sort -rn | head -1")
  assert.equal(top.trim(), '52 10.0.9.80')
  const shop = session(machines.disk)
  assert.match(said(shop, 'df -h /'), /40G +40G +0 +100%/)
  assert.match(said(shop, 'du -ah /var | sort -rh | head -4'), /12G\t\/var\/log\/shop\/app\.log/)
})
