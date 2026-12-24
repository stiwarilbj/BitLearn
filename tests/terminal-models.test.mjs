import test from 'node:test'
import assert from 'node:assert/strict'
import * as shells from '../src/sims/shells.ts'
import { machines, night, traffic } from '../src/sims/machines.ts'

const { said, session } = shells

test('a path is walked piece by piece and ends at the first one that does not fit', () => {
  const end = (from, path) => shells.stroll(from, path).stops.at(-1)
  assert.equal(end('/home/ann/photos/paris', '../../../ben/shared'), '/home/ben/shared')
  assert.equal(end('/home/ann', '/var/log'), '/var/log')
  assert.equal(end('/var/log', '~/photos'), '/home/ann/photos')
  assert.equal(end('/', '..'), '/')
  assert.deepEqual(shells.stroll('/home/ann', 'photos/oslo/x').lost, 'oslo')
  // The shortest relative way always leads to its goal.
  for (const [a] of shells.places)
    for (const [b] of shells.places) assert.equal(end(a, shells.relative(a, b)), b, a + ' to ' + b)
})
test('patterns catch the same files as the shell', () => {
  const hits = (kind, p) =>
    shells
      .caught(kind, p)
      .filter((f) => f.hit)
      .map((f) => f.name)
  assert.deepEqual(hits('mixed', 'report-?.pdf'), [
    'report-1.pdf',
    'report-2.pdf',
    'report-9.pdf',
    'report-a.pdf',
  ])
  const right = { photos: '*.jpg', logs: 'app-0*.log', mixed: 'report-[0-9].pdf' }
  for (const [kind, p] of Object.entries(right))
    for (const f of shells.caught(kind, p)) assert.equal(f.hit, f.want, f.name)
  assert.deepEqual(hits('mixed', '['), [])
  assert.deepEqual(hits('mixed', '"'), [])
})
test('nine letters and three digits say the same', () => {
  assert.equal(shells.letters(0o750), 'rwxr-x---')
  assert.equal(shells.octal(0o64), '064')
  for (let mode = 0; mode < 512; mode++) {
    const s = shells.letters(mode)
    const back = [0, 3, 6].map((i) =>
      [...s.slice(i, i + 3)].reduce((sum, c, k) => sum + (c === '-' ? 0 : 4 >> k), 0),
    )
    assert.equal(back.join(''), shells.octal(mode))
  }
})
test('a polite signal saves the work, and a program that does not listen needs the hard one', () => {
  const seconds = (list, n) => (n ? seconds(shells.second(list), n - 1) : list)
  const at = (list, pid) => list.find((j) => j.pid === pid)
  const start = shells.jobs()
  assert.equal(shells.busy(start), 100)
  const asked = shells.signal(start, 614, 'TERM')
  assert.deepEqual([at(seconds(asked, 3), 614).state, at(seconds(asked, 3), 614).open], ['gone', 0])
  assert.equal(at(shells.signal(start, 614, 'KILL'), 614).open, 45)
  assert.equal(at(seconds(shells.signal(start, 733, 'TERM'), 5), 733).state, 'running')
  assert.equal(at(shells.signal(start, 733, 'KILL'), 733).state, 'gone')
  const paused = shells.signal(start, 733, 'STOP')
  assert.equal(shells.busy(paused), 39)
  assert.equal(shells.busy(shells.signal(paused, 733, 'CONT')), 100)
})
test('commands in a row stop or go on exactly as in the shell', () => {
  const joins = [';', '&&', '||'],
    names = ['a', 'b', 'c']
  for (const j of joins)
    for (const k of joins)
      for (let bits = 0; bits < 8; bits++) {
        const ok = names.map((_, i) => !!(bits & (1 << i)))
        const line = names.map((n, i) => `{ echo ${n}; ${ok[i]}; }`)
        const s = session('')
        const out = said(s, `${line[0]} ${j} ${line[1]} ${k} ${line[2]}`).match(/[abc]/g) ?? []
        const now = shells.relay([j, k], ok)
        assert.deepEqual(
          names.filter((_, i) => now.ran[i]),
          out,
          j + k + bits,
        )
        assert.equal(now.code, s.code(), j + k + bits)
      }
  assert.deepEqual(shells.relay([';', ';'], [true, false, true], true).ran, [true, true, false])
})
test('deleting an open file frees nothing', () => {
  const list = shells.heaps(),
    full = shells.filled(list)
  assert(full >= shells.room * 0.99 && full <= shells.room)
  const edit = (what) => shells.filled(list.map((h) => (h.name === 'app.log' ? { ...h, ...what } : h)))
  assert.equal(edit({ gone: true }), full)
  assert(edit({ gone: true, held: false }) < full - 11)
  assert(edit({ size: 0 }) < full - 11)
})
test('five fields describe a schedule the way cron reads them', () => {
  assert.deepEqual(shells.field('*/15', 0), [0, 15, 30, 45])
  assert.deepEqual(shells.field('9-17/4', 1), [9, 13, 17])
  assert.deepEqual(shells.field('1-5', 4), [1, 2, 3, 4, 5])
  assert.deepEqual(shells.field('7', 4), [0])
  for (const [s, i] of [
    ['60', 0],
    ['24', 1],
    ['0', 2],
    ['13', 3],
    ['8', 4],
    ['5-1', 4],
    ['*/0', 0],
    ['x', 0],
  ])
    assert.equal(shells.field(s, i), undefined, s)
  assert.equal(shells.schedule('0 3 * *'), undefined)
  const weekdays = shells.schedule('30 18 * * 1-5')
  assert(shells.due(weekdays, 24, 12, 4) && !shells.due(weekdays, 26, 12, 6))
  // With a date and a weekday, one of the two is enough.
  const either = shells.schedule('0 9 13 * 5')
  assert(shells.due(either, 13, 1, 2) && shells.due(either, 2, 1, 5) && !shells.due(either, 2, 1, 2))
})
test('only tail -f shows an error that happens later', () => {
  const sees = (how) => {
    const [from, to] = shells.view(how, 2000, 2046)
    return Array.from({ length: to - from }, (_, i) => from + i).some(
      (i) => i >= 2000 && shells.news(i).startsWith('ERROR'),
    )
  }
  assert.deepEqual(['cat', 'head', 'tail', 'follow'].map(sees), [false, false, false, true])
})
test('the awk line that the buttons write really runs', () => {
  const ask = (o) => {
    const rule = shells.awkFor({ cols: [], least: 0, paid: false, sum: false, by: false, ...o })
    const s = session('sales.txt=' + shells.sales.replaceAll('\n', '\\n'))
    return said(s, `awk '${rule}' sales.txt`).trim()
  }
  assert.equal(ask({ sum: true }), '246')
  assert.equal(ask({ sum: true, paid: true }), '174')
  assert.equal(ask({ cols: [1], least: 60 }), 'Cleo\nEve')
  assert.deepEqual(ask({ sum: true, by: true, paid: true }).split('\n').sort(), ['Ben 69', 'Cleo 105'])
  assert.equal(ask({}), shells.sales)
})
test('the first folder with the name wins', () => {
  assert.deepEqual(shells.lookUp(['/usr/bin', '~/bin'], 'python'), {
    tries: 1,
    folder: '/usr/bin',
    version: '3.9',
  })
  assert.equal(shells.lookUp(['~/bin', '/usr/bin'], 'python').version, '3.14')
  assert.deepEqual(shells.lookUp(['~/bin', '/usr/bin'], 'deploy'), { tries: 2 })
})
test('quotes and set -eu together prevent every accident with the cleaning script', () => {
  const lost = (o) =>
    Object.keys(shells.mishaps).map(
      (how) =>
        shells
          .clean({ quotes: false, strict: false, echo: false, ...o }, how)
          .files.filter((f) => f.gone && !f.trash).length,
    )
  assert(lost({}).some(Boolean) && lost({ quotes: true }).some(Boolean))
  assert.deepEqual(lost({ quotes: true, strict: true }), [0, 0, 0, 0])
  // Without an accident, it still empties the trash. With echo, it only talks.
  const files = (o) => shells.clean(o, 'fine').files.filter((f) => f.gone).length
  assert.equal(files({ quotes: true, strict: true, echo: false }), 2)
  assert.equal(files({ quotes: true, strict: true, echo: true }), 0)
})
test('the logs hold the numbers that the pages and the interviews talk about', () => {
  const s = session(machines.shop)
  const ask = (line) => said(s, line).replace(/^ +/gm, '')
  assert.equal(traffic().length, 160)
  assert.equal(ask("cut -d' ' -f4 logs/access.log | sort | uniq -c"), '130 200\n9 404\n21 500')
  assert.equal(ask("grep ' 500 ' logs/access.log | cut -d' ' -f3 | sort | uniq -c"), '21 /checkout')
  assert.equal(
    ask("grep ' 500 ' logs/access.log | cut -c1-5 | sort | uniq -c"),
    '4 08:54\n3 08:55\n1 08:56\n2 08:57\n5 08:58\n6 08:59',
  )
  assert.equal(ask('diff backup/shop.conf shop.conf | grep -c bank'), '2')
  const robot = night().filter((h) => h[1] === '10.0.9.80')
  assert.equal(robot.length, 52)
  assert(robot.every((h) => h[2].startsWith('/shoes/')))
})
test('every machine starts without an error and looks the same each time', () => {
  for (const [name, text] of Object.entries(machines)) {
    const [a, b] = [session(text), session(text)]
    assert.equal(said(a, 'ls -la ~'), said(b, 'ls -la ~'), name)
    assert.equal(a.code(), 0, name)
    assert.equal(said(a, 'whoami'), 'ann', name)
  }
})
