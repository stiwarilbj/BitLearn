import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { cases } from '../src/algorithms/cases.ts'
import { algorithmsLinks, algorithmsUnits } from '../src/algorithms/course.ts'
import { taught } from '../src/algorithms/pages/index.ts'
import { terms } from '../src/algorithms/pages/terms.ts'
import { catalog } from '../src/catalog.ts'
import { algorithms, courseOf, courses, isLast } from '../src/courses.ts'
import { empty, validate } from '../src/progress.ts'
import { pagesOf } from '../src/read/screens.ts'
import { rules } from '../src/sims/goal.ts'
import { layout } from '../src/structures/scene.ts'
import { playBench } from './bench-play.mjs'
import { fair, texts } from './cases.mjs'
import { interviews, moves } from './moves.mjs'

const first = 2983,
  last = 3093
// While the course is being written: PART=1 only looks at the lessons that exist.
const lessons = algorithms.lessons.filter((l) => !process.env.PART || taught[l.id])
const pages = lessons.flatMap((l) => pagesOf(taught[l.id]).map((p) => ({ id: l.id, ...p })))
const folder = new URL('../src/algorithms/sims/', import.meta.url)
const benches = Object.assign(
  {},
  ...(await Promise.all(readdirSync(folder).map((f) => import(new URL(f, folder))))),
)
const meets = (now, reach) =>
  rules(reach).every(([name, sign, want]) => {
    const n = now[name]
    return sign === '>=' ? n >= want : sign === '<=' ? n <= want : sign === '=' ? n === want : false
  })

test('fourteen units with 111 lessons, with the IDs that saved work relies on', () => {
  const all = algorithms.lessons
  assert.equal(all.length, 111)
  assert.equal(new Set(all.map((l) => l.title)).size, 111)
  assert.deepEqual(
    all.map((l) => l.id),
    Array.from({ length: 111 }, (_, i) => i + first),
  )
  for (const l of all) {
    assert.equal(courseOf(l.id), algorithms)
    assert.equal(isLast(l.id), l.id === last)
  }
  for (const l of lessons) assert(taught[l.id], l.id + ' has no pages')
  assert.equal(algorithmsUnits.length, 14)
  algorithmsUnits.forEach((_, unit) => {
    const group = all.filter((l) => l.unit === unit)
    assert.equal(group.length, unit === 7 ? 7 : 8)
    assert.match(group.at(-1).title, /^Put it together · /)
    // A unit only leads to later ones, so the map has a beginning and an end.
    for (const next of algorithmsLinks[unit] ?? []) assert(next > unit && next < 14)
  })
})
test('a search on the courses page finds every course by its title', () => {
  const names = Object.values(catalog).flat()
  for (const c of courses) assert(names.includes(c.title), c.title + ' is missing in the catalog')
  assert.equal(new Set(names).size, names.length)
})
test('progress in this course can be saved and read again', () => {
  const p = empty()
  for (const id of [first, 3039, last]) p.work[id] = { step: 1, answer: '', at: 1 }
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
test('each lesson has its own opening and its own programs', () => {
  const starts = lessons.map((l) => pagesOf(taught[l.id])[0].text.split(' ').slice(0, 5).join(' '))
  assert.equal(new Set(starts).size, starts.length)
  const codes = pages.filter((p) => p.act?.touch === 'run').map((p) => p.act.code)
  assert.equal(new Set(codes).size, codes.length)
})
// A text that's too long for its box is pressed together, and that has an end.
const readable = (boxes, at) => {
  for (const b of boxes)
    if (b.text && b.look !== 'card')
      assert(b.w >= Math.max(12, b.text.length * 3.5), `${at}: no room for ${b.text} in ${b.w}`)
}
test('no box of a drawing covers another one or leaves the picture', () => {
  let count = 0
  const check = (scene, at) => {
    const { boxes, words, w } = layout(scene)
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
      readable(layout(b.scene(s)).boxes, at)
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
      .filter((k) => /^al[A-Z]/.test(k))
      .filter((k) => !used.has(k)),
    [],
  )
})
fair({
  cases,
  count: 14,
  arts: ['shape', 'code'],
  starts: [
    ['420', '29,610', '3 ms', '5.6 KB'],
    ['199,990,000', '83 min', '60,000', '1.5 s'],
    ['8 days', '10', '2 h', '60 min'],
    ['15', '4,483', '514', '20'],
    ['20 s', '30,000', '6 MB', '1.3 MB'],
    ['1,999,000', '6 s', '22,000', '66 ms'],
    ['30,000', '645 ms', '102 ms', '1.8 KB'],
    ['22 GB', '1.8 min', '4', '7.3 min'],
    ['240', '40', '27', '$2,650,000'],
    ['10,000', '240,000', '1.2 s', '1.7 h'],
    ['2,560,000', '256 ms', '234', '6.4 GB'],
    ['1.1 trillion', '40', '8', '280'],
    ['a number with 44 digits', 'a number with 29 digits', '780', 'a number with 42 digits'],
    ['a number with 30 digits', '1,000', '2 ms', '2 s'],
  ],
})
