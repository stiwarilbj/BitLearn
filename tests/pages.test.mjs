import test from 'node:test'
import assert from 'node:assert/strict'
import { touches, words } from '../src/read/model.ts'
import { leave, pagesOf, place, position, screens } from '../src/read/screens.ts'
import { icons } from '../src/read/icons.ts'
import { follow } from '../src/read/tally.ts'
import {
  answerText,
  complete,
  correct,
  digits,
  nudge,
  solution,
  pieces,
  startRank,
  slots,
} from '../src/play/model.ts'
import { openers } from '../src/play/openers.ts'
import { allLessons, courses, shelves, taught } from './lessons.mjs'

const entries = Object.entries(taught)
const pages = (t) => (t.tries ? pagesOf(t) : [...t.before, ...t.between, ...t.after])
const open = shelves.filter((s) => Object.keys(s.taught).length)
// What the diagram of a lesson lets the reader do when a page shows it.
const own = (l) => (l.drill ? 'trace' : l.demo?.max ? l.demo.mode : '')
const kinds = (id, p) => touches(p, own(allLessons[id - 1]))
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

// Every screen is one of three kinds: text with a graphic, text around something to use, or a
// question or program with a few words above it.
test('every course mixes reading, trying and doing', () => {
  for (const { course, taught } of open) {
    const count = { text: 0, mixed: 0, doing: 0 }
    for (const l of course.lessons) {
      const t = taught[l.id],
        at = course.title + ' ' + l.id
      assert(t, at + ' has no pages')
      assert(t.before.length, at + ' must explain before it asks')
      for (const s of t.tries ? pages(t).map((page) => ({ page })) : screens(t))
        count[!s.page || s.page.hands ? 'doing' : kinds(l.id, s.page).length ? 'mixed' : 'text']++
    }
    const all = count.text + count.mixed + count.doing
    const share = (k, from, to) => {
      const part = count[k] / all
      assert(part >= from && part <= to, `${course.title}: ${k} is ${(100 * part).toFixed(1)}%`)
    }
    share('text', 0.4, 0.5)
    share('mixed', 0.27, 0.33)
    share('doing', 0.2, 0.305)
  }
})
test('no page is without a graphic, and no format comes twice in a row', () => {
  for (const { course, taught } of open)
    course.units.forEach((name, u) => {
      const seen = new Set()
      for (const l of course.lessons.filter((l) => l.unit === u)) {
        let last = []
        for (const p of pages(taught[l.id])) {
          const now = [...kinds(l.id, p), ...(p.still ? [p.still.still] : [])]
          assert(p.show || p.act || p.still, l.id + ' has only text on ' + p.title)
          // Programs may follow each other. They're the way most ideas get tried out.
          const same = now.filter((k) => k !== 'run' && last.includes(k))
          assert(p.hands || !same.length, l.id + ' repeats a part on ' + p.title)
          last = p.hands ? [] : now
          for (const k of [...now, p.show?.art, p.show?.agent, p.show?.database]) if (k) seen.add(k)
        }
      }
      assert(seen.size >= 8, course.title + ' · ' + name + ' uses only ' + [...seen])
    })
})
test('illustrations have short texts and enough parts', () => {
  for (const [id, t] of entries)
    for (const p of pages(t)) {
      const a = p.still,
        at = id + ' ' + p.title
      if (!a) continue
      const rows = a.items ?? a.stops ?? a.bars ?? a.sides.map((s) => [s.name, s.say])
      assert(rows.length > 1 && rows.length <= (a.still === 'story' ? 6 : 5), at + ' ' + rows.length)
      for (const [name, text] of rows) {
        assert(name && name.length <= 60, at + ' name: ' + name)
        assert(text && text.length < 125, at + ' text: ' + text)
        assert(!/undefined|NaN|[—"]/.test(name + text), at + ' text: ' + text)
      }
      if (a.still === 'bars')
        assert(
          a.bars.every((b) => +b[1] > 0),
          at,
        )
      if (a.view) a.stops.forEach((_, i) => assert(a.view(i), at))
      assert.equal(icons(rows).length, rows.length, at)
      assert(
        !/\b(tap (a|an|the|each|them|on)|turn the cards?|flip the)\b/i.test(p.text),
        at + ' has nothing to tap',
      )
    }
})
test('every interactive part works at every setting', () => {
  for (const [id, t] of entries)
    for (const p of pages(t)) {
      const at = id + ' ' + p.title,
        a = p.act
      const fine = (s) => {
        assert(s && s.length > 3 && s.length < 330, at + ' text: ' + s)
        assert(!/undefined|NaN|Infinity|[—"]/.test(s), at + ' text: ' + s)
      }
      if (p.show?.art === 'waffle')
        assert(
          p.show.groups.every((g) => /^[1-9]\d*$/.test(g[1])),
          at + ' needs whole squares',
        )
      if (p.show?.table) {
        const cells = p.show.table.split('/').map((r) => r.split(',').length)
        assert(new Set(cells).size === 1, at + ' has uneven rows')
      }
      if (p.show?.art === 'venn') assert(p.show.both, at + ' needs a label in the middle')
      if (p.show?.mode) for (let i = p.show.min ?? 0; i <= p.show.max; i++) assert(p.show.view(i), at)
      if (!a) continue
      if (a.touch === 'dial' || a.touch === 'choose') {
        assert(a.values.length > 1 && a.values.length === a.say.length, at + ' settings')
        assert(a.touch === 'dial' || a.values.length <= 5, at + ' has too many words')
        a.say.forEach((s) => {
          fine(s)
          assert.equal(s.split('{}').length, 2, at + ' needs one {}')
        })
        assert(new Set(a.say).size > 1, at + ' never changes')
      }
      if (a.view) (a.values ?? a.stops).forEach((_, i) => assert(a.view(i), at))
      if (a.touch === 'guess') {
        assert(a.choices.length > 1 && a.choices.length <= 4, at)
        assert.equal(a.choices.filter((c) => c[0][0] === '*').length, 1, at + ' needs one best answer')
      }
      if (a.touch === 'walk') assert(a.stops.length > 2 && a.stops.length <= 6, at)
      if (a.touch === 'parts') assert(a.items.length > 1 && a.items.length <= 7, at)
      if (a.touch === 'cards') assert(a.cards.length > 1 && a.cards.length <= 4, at)
      for (const row of a.choices ?? a.stops ?? a.items ?? a.cards ?? []) {
        assert(row[0], at + ' has a part without a name')
        fine(row[1])
        assert(a.touch === 'cards' || row[0].length <= 48, at + ' name is long: ' + row[0])
      }
      if (a.touch === 'flip') a.sides.forEach((s) => fine(s.say))
      if (a.touch === 'race') {
        assert(a.lanes.length > 1 && a.lanes.length <= 5, at)
        assert(
          a.lanes.every((l) => +l[1] > 0 && l[0].length <= 20),
          at,
        )
      }
    }
})
test('pages are short, titled and use defined terms', () => {
  for (const { taught, terms } of open) {
    const titles = new Set()
    for (const [id, t] of Object.entries(taught))
      for (const p of pages(t)) {
        const n = words(p.text),
          at = id + ' ' + p.title
        // A hands-on page says what to do and what it shows, and leaves the rest to the reader.
        assert(p.hands ? n >= 12 && n <= 75 : n >= 20 && n <= 130, at + ' has ' + n + ' words')
        assert(p.title.length <= 52, at)
        assert(!titles.has(p.title), 'repeated title ' + p.title)
        titles.add(p.title)
        for (const [, shown, term = shown] of p.text.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g))
          assert(terms[term.toLowerCase()], at + ' has no definition for ' + term)
        assert(!/[—"]/.test(p.text + p.title), at + ' punctuation')
        assert.equal((p.text.replaceAll('**', '').match(/\*/g) ?? []).length % 2, 0, at + ' emphasis')
      }
  }
})
test('every question explains itself and names the claim it supports', () => {
  for (const [id, t] of entries.filter(([, t]) => !t.tries)) {
    assert.equal(t.claims.length, 2)
    for (const c of t.claims) assert(words(c) >= 6 && c.endsWith('.'), id + ' ' + c)
    for (const d of [t.one, t.two]) if (d) assert(d.ask && d.hint && d.why, id + ' question text')
    const first = t.one ?? openers[id]
    for (const i of [0, 1]) {
      const n = words(t.notes?.[i] || (i ? '' : (first?.idea ?? '')))
      assert(n >= 15 && n <= 48, id + ' question ' + (i + 1) + ' has a note of ' + n + ' words')
    }
    if (t.reasons) {
      assert.equal(t.reasons.length, first ? pieces(first).length : 0, id + ' reasons')
      assert(
        t.reasons.every((r) => words(r) > 2),
        id + ' reasons',
      )
    }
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
  const asked = Object.values(shelves[3].taught).map((t) => t.one?.kind ?? 'choice')
  asked.forEach((k, i) => assert(!i || k !== asked[i - 1], 'lesson ' + (273 + i) + ' repeats ' + k))
  assert(new Set(asked).size >= 8)
})
test('other courses open at least half of each unit in a new way', () => {
  for (const c of courses.filter((c) => c !== courses[3]))
    c.units.forEach((name, u) => {
      const unit = c.lessons.filter((l) => l.unit === u)
      const fresh = unit.filter((l) => openers[l.id])
      assert(fresh.length * 2 >= unit.length, c.title + ' · ' + name + ' has ' + fresh.length)
      for (const l of fresh) assert(openers[l.id].idea, l.id + ' needs a primer')
      assert(new Set(fresh.map((l) => openers[l.id].kind)).size >= 3, name + ' needs variety')
    })
  for (const id of Object.keys(openers))
    assert(allLessons[id - 1] && [undefined, 'run'].includes(taught[id]?.one?.kind), id)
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
test('lessons without questions keep the place of the reader', () => {
  const { taught: ml } = shelves.find((s) => s.course.lessons[0].id === 1)
  const list = pagesOf(ml[1])
  const [first, second] = [list.findIndex((p) => p.hands), list.findLastIndex((p) => p.hands)]
  assert.equal(list.filter((p) => p.hands).length, 2)
  let w = { step: 0, at: 1 }
  for (let at = 0; at < list.length; at++) {
    assert.equal(place(list, w), at)
    assert.equal(!!w.finished, at > second, 'finished on page ' + at)
    w = { ...w, ...leave(list, at, w) }
  }
  assert.equal(place(list, w), 0, 'a finished lesson starts again')
  assert.equal(w.interval, 3)
  // Work from before lessons were rows of pages
  assert.equal(place(list, { step: 0, at: 1, answer: '1' }), 0)
  assert.equal(place(list, { step: 1, at: 1 }), second)
  assert.equal(place(list, { step: 1, at: 1, page: 40 }), list.length - 1)
  assert(first > 0)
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
