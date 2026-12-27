import test from 'node:test'
import assert from 'node:assert/strict'
import { touches, words } from '../src/read/model.ts'
import { leave, pagesOf, place } from '../src/read/screens.ts'
import { icons } from '../src/read/icons.ts'
import { follow } from '../src/read/tally.ts'
import { allLessons, shelves, taught } from './lessons.mjs'

const entries = Object.entries(taught)
const pages = pagesOf
const open = shelves.filter((s) => Object.keys(s.taught).length)
// What the diagram of a lesson lets the reader do when a page shows it.
const own = (l) => (l.drill ? 'trace' : l.demo?.max ? l.demo.mode : '')
const kinds = (id, p) => touches(p, own(allLessons[id - 1]))
// Every page is one of three kinds: text with a graphic, text around something to use, or a
// program or model with a few words above it.
// Code in a sentence keeps its straight quotes and its stars.
const prose = (s) => s.replace(/`[^`]*`/g, '')
test('every course mixes reading, trying and doing', () => {
  for (const { course, taught } of open) {
    const count = { text: 0, mixed: 0, doing: 0 }
    for (const l of course.lessons) {
      const t = taught[l.id],
        at = course.title + ' ' + l.id
      assert(t, at + ' has no pages')
      assert(t.before.length, at + ' must explain something first')
      assert(t.tries?.length === 2 && t.tries.every((p) => p.hands), at + ' needs two hands-on pages')
      for (const p of pages(t)) count[p.hands ? 'doing' : kinds(l.id, p).length ? 'mixed' : 'text']++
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
        assert(!/undefined|NaN|[—"]/.test(prose(name + text)), at + ' text: ' + text)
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
        assert(!/undefined|NaN|Infinity|[—"]/.test(prose(s)), at + ' text: ' + s)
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
      if (a.touch === 'walk') assert(a.stops.length > 2 && a.stops.length <= 6, at)
      if (a.touch === 'parts') assert(a.items.length > 1 && a.items.length <= 7, at)
      for (const row of a.stops ?? a.items ?? []) {
        assert(row[0], at + ' has a part without a name')
        fine(row[1])
        assert(row[0].length <= 48, at + ' name is long: ' + row[0])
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
        assert(!/[—"]/.test(prose(p.text + p.title)), at + ' punctuation')
        // The star in "A*" is part of a name. All others come in pairs.
        const rest = prose(p.text)
          .replaceAll('**', '')
          .replace(/\bA\*|\*[^*]+\*/g, '')
        assert(!rest.includes('*'), at + ' emphasis')
      }
  }
})
// Lessons teach by showing. There's nothing in them to answer, and nothing gets marked.
test('no page asks for an answer', () => {
  const quiz =
    /check (your )?answer|quiz yourself|test yourself|select all that|(^|[.!?] )guess (the number|which)|from the last question|true or false/i
  for (const [id, t] of entries)
    for (const p of pages(t)) {
      const text = p.title + ' ' + p.text + ' ' + (p.act?.goal ?? p.act?.task ?? '')
      assert.equal(text.match(quiz)?.[0], undefined, id + ' ' + p.title)
    }
})
test('spelling is American throughout', () => {
  // GitHub’s own function has two Ls: cancelled()
  const text = JSON.stringify(taught).replaceAll('cancelled()', '')
  const british =
    /\b(backwards|afterwards|towards|colour\w*|behaviour\w*|favour\w*|neighbour\w*|centre\w*|grey|learnt|analyse\w*|cancell(ed|ing)|modell(ed|ing)|labell(ed|ing)|summaris(e|es|ed|ing|ation)|optimis(e|es|ed|ing|ation)|normalis(e|es|ed|ing|ation)|organis(e|es|ed|ing|ation)|recognis(e|es|ed|ing|ation))\b/i
  assert.equal(text.match(british)?.[0], undefined)
})
test('a lesson keeps the place of the reader', () => {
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
