import test from 'node:test'
import assert from 'node:assert/strict'
import { taught } from '../src/llm/pages/index.ts'
import { glossary } from '../src/read/glossary.ts'
import { words } from '../src/read/model.ts'
import { position, screens } from '../src/read/screens.ts'
import { follow } from '../src/read/tally.ts'
import {
  answerText,
  complete,
  correct,
  digits,
  nudge,
  solution,
  startRank,
  slots,
} from '../src/play/model.ts'
import { openers } from '../src/play/openers.ts'
import { allLessons, languageLessons, courses, language } from './lessons.mjs'

const entries = Object.entries(taught)
const pages = (t) => [...t.before, ...t.between, ...t.after]
export function check(d, id) {
  const key = solution(d)
  const at = 'lesson ' + id
  assert(key && correct(d, key), at + ' needs a reachable answer')
  assert(/^[\d_.-]{1,40}$/.test(key), at + ' answer must fit in saved progress')
  assert(answerText(d).length, at)
  assert(!complete(d, ''), at)
  const n = {
    sort: d.cards,
    match: d.left,
    spot: d.cells,
    fill: d.tiles,
    build: d.names,
    rank: d.items,
  }[d.kind]
  if (n) assert(n.length > 1 && n.length <= 10, at + ' needs two to ten pieces')
  if (n && d.kind !== 'fill' && d.kind !== 'spot')
    assert.equal(new Set(n).size, n.length, at + ' has duplicate pieces')
  if (d.kind === 'sort') {
    assert(d.bins.length > 1 && d.bins.length <= 6, at)
    assert(
      d.bins.every((_, i) => d.key.includes(String(i))),
      at + ' has an empty group',
    )
    assert([...d.key].every((i) => +i < d.bins.length) && d.key.length === d.cards.length, at)
  }
  if (d.kind === 'match') assert.equal(new Set(d.right).size, d.right.length, at)
  if (d.kind === 'place') {
    assert(d.at >= d.min && d.at <= d.max, at)
    const steps = (d.at - d.min) / d.step
    assert(Math.abs(steps - Math.round(steps)) < 1e-6, at + ' must land on a step')
    assert(!correct(d, String(d.min)) && !correct(d, String(d.max)), at + ' answer sits at the edge')
  }
  if (d.kind === 'spot') {
    assert(
      [...d.key].every((i) => +i < d.cells.length),
      at,
    )
    assert.equal([...d.key].sort().join(''), d.key, at)
    if (d.cols > 1) assert.equal(d.cells.length % d.cols, 0, at + ' grid is uneven')
  }
  if (d.kind === 'sketch') {
    assert.equal(d.target.length, d.marks.length, at)
    const flat = d.target.map(() => d.target[0]).join('')
    assert(!correct(d, flat), at + ' accepts a flat line')
  }
  if (d.kind === 'rank') {
    const start = startRank(d).join('')
    assert(!correct(d, start), at + ' starts solved')
    assert(nudge(d, start).length > 10)
  }
  if (d.kind === 'fill') {
    assert.equal(slots(d), d.parts.length - 1, at)
    assert(
      d.tiles.every((t) => /[\p{L}\p{N}]/u.test(t) && !/[[\],]$/.test(t)),
      at + ' has a broken tile',
    )
    assert(
      d.parts.every((t) => !/[[\]]/.test(t)),
      at + ' has a stray bracket',
    )
  }
  if (d.kind === 'spot' && d.cols > 5)
    assert(
      d.cells.every((c) => c.length <= 4),
      at + ' is too wide for a phone',
    )
}

test('language lessons are 50 to 70 percent explanation', () => {
  assert.equal(entries.length, languageLessons.length)
  let read = 0,
    all = 0
  for (const [id, t] of entries) {
    const list = screens(t),
      n = pages(t).length
    assert(n / list.length >= 0.5 && n / list.length <= 0.7, id + ' ratio')
    assert(t.before.length, id + ' must explain before it asks')
    read += n
    all += list.length
  }
  assert(read / all >= 0.55 && read / all <= 0.7)
})
test('pages are short, titled and use defined terms', () => {
  const titles = new Set()
  for (const [id, t] of entries)
    for (const p of pages(t)) {
      const n = words(p.text),
        at = id + ' ' + p.title
      assert(n >= 30 && n <= 130, at + ' has ' + n + ' words')
      assert(p.title.length <= 52, at)
      assert(!titles.has(p.title), 'repeated title ' + p.title)
      titles.add(p.title)
      for (const [, shown, term = shown] of p.text.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g))
        assert(glossary[term.toLowerCase()], at + ' has no definition for ' + term)
      assert(!/[—"]/.test(p.text + p.title), at + ' punctuation')
      assert.equal((p.text.replaceAll('**', '').match(/\*/g) ?? []).length % 2, 0, at + ' emphasis')
    }
})
test('every question names the claim it supports', () => {
  for (const [id, t] of entries) {
    assert.equal(t.claims.length, 2)
    for (const c of t.claims) assert(words(c) >= 6 && c.endsWith('.'), id + ' ' + c)
    for (const d of [t.one, t.two]) if (d) assert(d.ask && d.hint && d.why, id + ' question text')
  }
})
test('spelling is American throughout', () => {
  const text = JSON.stringify([taught, openers])
  const british =
    /\b(backwards|afterwards|towards|colour\w*|behaviour\w*|favour\w*|neighbour\w*|centre\w*|grey|learnt|analyse\w*|cancell(ed|ing)|modell(ed|ing)|labell(ed|ing)|summaris(e|es|ed|ing|ation)|optimis(e|es|ed|ing|ation)|normalis(e|es|ed|ing|ation)|organis(e|es|ed|ing|ation)|recognis(e|es|ed|ing|ation))\b/i
  assert.equal(text.match(british)?.[0], undefined)
})
test('question formats have valid answers and vary', () => {
  for (const [id, t] of entries) for (const d of [t.one, t.two]) if (d) check(d, id)
  for (const [id, d] of Object.entries(openers)) check(d, id)
  const kinds = entries.map(([, t]) => t.one?.kind ?? 'choice')
  kinds.forEach((k, i) => assert(!i || k !== kinds[i - 1], 'lesson ' + (273 + i) + ' repeats ' + k))
  assert(new Set(kinds).size >= 8)
})
test('other courses open at least half of each unit in a new way', () => {
  for (const c of courses.filter((c) => c !== language))
    c.units.forEach((name, u) => {
      const unit = c.lessons.filter((l) => l.unit === u)
      const fresh = unit.filter((l) => openers[l.id])
      assert(fresh.length * 2 >= unit.length, c.title + ' · ' + name + ' has ' + fresh.length)
      for (const l of fresh) assert(openers[l.id].idea, l.id + ' needs a primer')
      assert(new Set(fresh.map((l) => openers[l.id].kind)).size >= 3, name + ' needs variety')
    })
  for (const id of Object.keys(openers)) assert(allLessons[id - 1] && !taught[id], id)
})
test('wrong answers get specific help', () => {
  for (const d of [...entries.flatMap(([, t]) => [t.one, t.two]), ...Object.values(openers)].filter(
    Boolean,
  )) {
    let wrong
    if (d.kind === 'place') wrong = String(d.min)
    else if (d.kind === 'spot') wrong = String(digits(d.cells.length).find((i) => !d.key.includes(i)))
    else if (d.kind === 'build') wrong = d.names.map(() => 1).join('')
    else if (d.kind === 'sketch') wrong = d.target.map((t, i) => (i ? (t > 4 ? 0 : 9) : t)).join('')
    else if (d.kind === 'sort') wrong = [...d.key].map((k) => (+k + 1) % d.bins.length).join('')
    else if (d.kind === 'fill') wrong = [...digits(slots(d))].reverse().join('')
    else wrong = [...solution(d)].reverse().join('')
    if (!correct(d, wrong)) assert(nudge(d, wrong).length > 10 && !nudge(d, wrong).includes('undefined'))
  }
})
test('a saved place is restored safely', () => {
  const list = screens(taught[273])
  const first = list.findIndex((s) => s.ask === 0),
    second = list.findIndex((s) => s.ask === 1)
  const at = (w) => position(list, { at: 1, ...w })
  assert.equal(at({ step: 0 }), 0)
  assert.equal(at({ step: 0, answer: '1' }), first)
  assert.equal(at({ step: 1 }), second)
  assert.equal(at({ step: 0, page: 20 }), first)
  assert.equal(at({ step: 1, page: 20 }), second)
  assert.equal(at({ step: 1, passed: true, page: 20 }), list.length - 1)
  assert.equal(at({ step: 1, page: 1 }), 1)
  assert.equal(screens(taught[273], true).length, 2)
  assert.equal(screens(undefined).length, 2)
})
test('numbers quoted from the counting passage are right', () => {
  assert.deepEqual(follow('rain'), [
    ['fell', 2],
    ['stopped', 1],
  ])
  assert.deepEqual(follow('umbrella'), [])
  assert.equal(
    follow('the').reduce((s, r) => s + r[1], 0),
    9,
  )
})
