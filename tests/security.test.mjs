import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { cases } from '../src/security/cases.ts'
import { securityLinks, securityUnits } from '../src/security/course.ts'
import { taught } from '../src/security/pages/index.ts'
import { terms } from '../src/security/pages/terms.ts'
import { catalog } from '../src/catalog.ts'
import { security, courseOf, courses, isLast } from '../src/courses.ts'
import { empty, validate } from '../src/progress.ts'
import { pagesOf } from '../src/read/screens.ts'
import { rules } from '../src/sims/goal.ts'
import { layout } from '../src/structures/scene.ts'
import { playBench } from './bench-play.mjs'
import { fair, texts } from './cases.mjs'
import { interviews, moves } from './moves.mjs'

const first = 3094,
  last = 3156
// While the course is being written: PART=1 only looks at the lessons that exist.
const lessons = security.lessons.filter((l) => !process.env.PART || taught[l.id])
const pages = lessons.flatMap((l) => pagesOf(taught[l.id]).map((p) => ({ id: l.id, ...p })))
const folder = new URL('../src/security/sims/', import.meta.url)
const benches = Object.assign(
  {},
  ...(await Promise.all(readdirSync(folder).map((f) => import(new URL(f, folder))))),
)
const meets = (now, reach) =>
  rules(reach).every(([name, sign, want]) => {
    const n = now[name]
    return sign === '>=' ? n >= want : sign === '<=' ? n <= want : sign === '=' ? n === want : false
  })

test('nine units with 63 lessons, with the IDs that saved work relies on', () => {
  const all = security.lessons
  assert.equal(all.length, 63)
  assert.equal(new Set(all.map((l) => l.title)).size, 63)
  assert.deepEqual(
    all.map((l) => l.id),
    Array.from({ length: 63 }, (_, i) => i + first),
  )
  for (const l of all) {
    assert.equal(courseOf(l.id), security)
    assert.equal(isLast(l.id), l.id === last)
  }
  for (const l of lessons) assert(taught[l.id], l.id + ' has no pages')
  assert.equal(securityUnits.length, 9)
  securityUnits.forEach((_, unit) => {
    const group = all.filter((l) => l.unit === unit)
    assert.equal(group.length, 7)
    assert.match(group.at(-1).title, /^Put it together · /)
    // A unit only leads to later ones, so the map has a beginning and an end.
    for (const next of securityLinks[unit] ?? []) assert(next > unit && next < 9)
  })
})
test('a search on the courses page finds every course by its title', () => {
  const names = Object.values(catalog).flat()
  for (const c of courses) assert(names.includes(c.title), c.title + ' is missing in the catalog')
  assert.equal(new Set(names).size, names.length)
})
test('progress in this course can be saved and read again', () => {
  const p = empty()
  for (const id of [first, 3120, last]) p.work[id] = { step: 1, answer: '', at: 1 }
  assert.deepEqual(JSON.parse(JSON.stringify(validate(p))), p)
})
test('each lesson has five pages to read and two to do, and one of them is a program', () => {
  for (const l of lessons) {
    const own = pagesOf(taught[l.id])
    assert.equal(own.length, 7, String(l.id))
    const hands = own.filter((p) => p.hands)
    assert.equal(hands.length, 2, String(l.id))
    assert(
      hands.some((p) => p.act.touch === 'run'),
      l.id + ' has no program',
    )
    for (const p of hands) assert(['run', 'sim'].includes(p.act.touch), p.title)
    // Three pages to read have only a picture, and two have something to move.
    assert.equal(own.filter((p) => !p.hands && p.act).length, 2, String(l.id))
  }
  assert.equal(new Set(pages.map((p) => p.title)).size, pages.length)
})
test('every sign on a tile has a picture', () => {
  const file = readFileSync(new URL('../src/read/icons.ts', import.meta.url), 'utf8')
  const known = file.slice(file.indexOf('const signs'))
  const visit = (x, at) => {
    if (!x || typeof x !== 'object') return
    for (const f of x.items ?? x.stops ?? []) {
      const sign = Array.isArray(f) ? f[2] : undefined
      if (sign && sign.length > 2)
        assert(known.includes(`\n  ${sign}:`), `${at}: no picture for ${sign}`)
    }
    for (const s of x.sides ?? [])
      if (s.sign?.length > 2) assert(known.includes(`\n  ${s.sign}:`), `${at}: no picture for ${s.sign}`)
  }
  for (const p of pages) for (const part of [p.show, p.act, p.still]) visit(part, p.id + ' ' + p.title)
})
test('every special word is explained once and used', () => {
  const said = texts(taught).join(' ').toLowerCase()
  if (!process.env.PART) assert(Object.keys(terms).length > 60)
  for (const [word, meaning] of Object.entries(terms)) {
    assert(meaning.length > 30 && meaning.length < 260, word)
    // Either the word itself, or other words that lead to it: [[corners|edge case]]
    const key = word.toLowerCase()
    assert(
      ['[[' + key, `|${key}]]`].some((w) => said.includes(w)),
      word + ' is never used',
    )
  }
})
test('every marked word has an explanation', () => {
  for (const text of texts(taught))
    for (const [, shown, key = shown] of text.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g))
      assert(Object.hasOwn(terms, key.toLowerCase()), `nobody explains ${key}`)
})
test('each lesson has its own opening and its own programs', () => {
  const starts = lessons.map((l) => pagesOf(taught[l.id])[0].text.split(' ').slice(0, 5).join(' '))
  assert.equal(new Set(starts).size, starts.length)
  const codes = pages.filter((p) => p.act?.touch === 'run').map((p) => p.act.code)
  assert.equal(new Set(codes).size, codes.length)
})
// Two parts with the same key would slide into each other when a picture changes.
const single = (parts, at) => {
  for (const [kind, list] of Object.entries(parts)) {
    const keys = list.map((x) => x.key)
    const twice = keys.filter((k, i) => keys.indexOf(k) !== i)
    assert.deepEqual(twice, [], `${at}: ${kind}`)
  }
}
// A text that's too long for its box is pressed together, and that has an end.
const readable = (boxes, at) => {
  for (const b of boxes)
    if (b.text && b.look !== 'card' && b.look !== 'ink')
      assert(b.w >= Math.max(12, b.text.length * 3.5), `${at}: no room for ${b.text} in ${b.w}`)
}
test('no box of a drawing covers another one or leaves the picture', () => {
  let count = 0
  const check = (scene, at) => {
    const { boxes, words, wires, tags, bends, w } = layout(scene)
    single({ boxes, words, wires, tags, bends }, at)
    // x and y are the middle of a box. Three pixels of shared border are fine.
    const solid = boxes.filter((b) => ['box', 'card', 'ball', 'small'].includes(b.look))
    for (const [i, b] of solid.entries()) {
      assert(b.x - b.w / 2 >= -1 && b.x + b.w / 2 <= w + 1, `${at}: ${b.text} is outside`)
      for (const o of solid.slice(i + 1))
        assert(
          Math.abs(b.x - o.x) >= (b.w + o.w) / 2 - 3 || Math.abs(b.y - o.y) >= (b.h + o.h) / 2 - 3,
          `${at}: ${b.text} covers ${o.text}`,
        )
    }
    readable(boxes, at)
    // Names at the scale of a timeline or a curve need room, too.
    for (const t of words) assert(t.x >= -1 && t.x <= w + 1, `${at}: ${t.text} is outside`)
    // The names below a chart stand next to each other, or in rows of their own.
    const below = words.filter((t) => t.dot !== undefined)
    for (const [i, t] of below.entries()) {
      const next = below[i + 1]
      if (next && next.y === t.y)
        assert(next.x - t.x > t.text.length * 6.5, `${at}: ${t.text} is covered`)
    }
    count++
  }
  const visit = (x, at) => {
    if (!x || typeof x !== 'object') return
    if (x.art === 'shape') check(x.scene, at)
    for (const v of Object.values(x)) visit(v, at)
  }
  for (const p of pages) {
    const at = p.id + ' ' + p.title
    visit([p.show, p.act], at)
    for (const [i] of (p.act?.values ?? p.act?.stops ?? []).entries()) visit(p.act.view?.(i), at)
    for (const [i] of (p.still?.stops ?? []).entries()) visit(p.still.view?.(i), at)
  }
  assert(count > (process.env.PART ? 10 : 300), String(count))
})
// Each simulator is played here with the moves that the browser test uses. On the way, every state has to
// be drawn, and every sentence has to be finished.
test('every simulator reaches its goal, and only after somebody has done something', () => {
  const play = (sim, set, way, reach, at) => {
    const b = benches[sim]
    assert(b, at + ': ' + sim)
    assert(!meets(b.now(b.start(set)), reach), at + ' is finished before it begins')
    const end = playBench(b, way, set, (s) => {
      const said = JSON.stringify([
        b.say(s),
        b.facts?.(s) ?? [],
        layout(b.scene(s)).boxes.map((x) => x.text),
      ])
      assert.doesNotMatch(
        said,
        /\*\w|undefined|NaN|Infinity|—|\ba 8\b|\b1 (?!is\b|was\b)\w+s\b(?! the)/,
        at + ': ' + said.slice(0, 300),
      )
      const { boxes, words, wires, tags, bends } = layout(b.scene(s))
      single({ boxes, words, wires, tags, bends }, at)
      readable(boxes, at)
      for (const [name, n] of Object.entries(b.now(s))) assert(Number.isFinite(n), at + ': ' + name)
    })
    assert(meets(b.now(end), reach), `${at}: ${JSON.stringify(b.now(end))} misses ${reach}`)
  }
  for (const { id, title, act } of pages)
    if (act?.touch === 'sim') {
      const at = id + ' ' + title
      assert(moves[at], at + ' has no moves')
      play(act.sim, act.set, moves[at], act.reach, at)
    }
  for (const { title, model } of cases)
    play(model.sim, model.set ?? {}, interviews[title], model.reach, title)
  // Every one of them belongs to a lesson.
  const used = new Set(pages.filter((p) => p.act?.touch === 'sim').map((p) => p.act.sim))
  assert.deepEqual(
    Object.keys(benches)
      .filter((k) => /^cy[A-Z]/.test(k))
      .filter((k) => !used.has(k)),
    [],
  )
})
fair({
  cases,
  count: 9,
  arts: ['shape', 'code'],
  // Calculated by hand, one row for each case
  starts: [
    ['10', 'every 4.8 years', '€27,000', '€5,616'],
    ['9.5 million', '4,294,967,296', 'nearly certain', '1,362 years'],
    ['2.6 hours', '10', '152 KB', '6.4 KB'],
    ['2.0', '20,000', '69 s', '4 per minute'],
    ['7.7 billion', '73,309 years', '€215', '€11'],
    ['4.0', '€360', '€9,000', '25 years'],
    ['300', '0.7', '50', '9'],
    ['97,200,000', 'less than 0.01', '0.02 rides fit', '100%'],
    ['24,000', '1.3 points', '3.0 to 1', '24 GB'],
  ],
})
