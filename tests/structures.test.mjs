import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { courseOf, isLast, structures } from '../src/courses.ts'
import { empty, validate } from '../src/progress.ts'
import { pagesOf } from '../src/read/screens.ts'
import { repaired } from '../src/run/model.ts'
import { samples } from '../src/run/samples.ts'
import { rules } from '../src/sims/goal.ts'
import { cases } from '../src/structures/cases.ts'
import { structuresLinks, structuresUnits } from '../src/structures/course.ts'
import { taught } from '../src/structures/pages/index.ts'
import { terms } from '../src/structures/pages/terms.ts'
import { layout } from '../src/structures/scene.ts'
import { playBench } from './bench-play.mjs'
import { fair, texts } from './cases.mjs'
import { run } from './engines.mjs'
import { interviews, moves } from './moves.mjs'

const { lessons } = structures
const first = 2861,
  last = 2982
const pages = lessons.flatMap((l) => pagesOf(taught[l.id]).map((p) => ({ id: l.id, ...p })))
const folder = new URL('../src/structures/sims/', import.meta.url)
const benches = Object.assign(
  {},
  ...(await Promise.all(readdirSync(folder).map((f) => import(new URL(f, folder))))),
)
const meets = (now, reach) =>
  rules(reach).every(([name, sign, want]) => {
    const n = now[name]
    return sign === '>=' ? n >= want : sign === '<=' ? n <= want : sign === '=' ? n === want : false
  })

test('fifteen units with 122 lessons, with the IDs that saved work relies on', () => {
  assert.equal(lessons.length, 122)
  assert.equal(new Set(lessons.map((l) => l.title)).size, 122)
  assert.deepEqual(
    lessons.map((l) => l.id),
    Array.from({ length: 122 }, (_, i) => i + first),
  )
  for (const l of lessons) {
    assert.equal(courseOf(l.id), structures)
    assert.equal(isLast(l.id), l.id === last)
    assert(taught[l.id], l.id + ' has no pages')
  }
  assert.equal(structuresUnits.length, 15)
  structuresUnits.forEach((_, unit) => {
    const group = lessons.filter((l) => l.unit === unit)
    assert.equal(group.length, unit === 7 || unit === 14 ? 9 : 8)
    assert.match(group.at(-1).title, /^Put it together · /)
    // A unit only leads to later ones, so the map has a beginning and an end.
    for (const next of structuresLinks[unit] ?? []) assert(next > unit && next < 15)
  })
})
test('progress in this course can be saved and read again', () => {
  const p = empty()
  for (const id of [first, 2917, last]) p.work[id] = { step: 1, answer: '', at: 1 }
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
  }
  const sum = (touch) => pages.filter((p) => p.hands && p.act.touch === touch).length
  assert.deepEqual([sum('run'), sum('sim')], [136, 108])
  assert.equal(new Set(pages.map((p) => p.title)).size, pages.length)
})
test('every special word is explained once and used', () => {
  const said = texts(taught).join(' ').toLowerCase()
  assert(Object.keys(terms).length > 60)
  for (const [word, meaning] of Object.entries(terms)) {
    assert(meaning.length > 30 && meaning.length < 260, word)
    // Either the word itself, or other words that lead to it: [[neighbors in memory|cache line]]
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
  assert.equal(codes.length, 136)
  assert.equal(new Set(codes).size, codes.length)
})
// The pictures of the pages are drawn by the same code that draws the simulators.
test('no box of a drawing covers another one or leaves the picture', () => {
  let count = 0
  const check = (scene, at) => {
    const { boxes, w } = layout(scene)
    // x and y are the middle of a box. Three pixels of shared border are fine.
    const solid = boxes.filter((b) => ['box', 'ball', 'small'].includes(b.look))
    for (const [i, b] of solid.entries()) {
      assert(b.x - b.w / 2 >= -1 && b.x + b.w / 2 <= w + 1, `${at}: ${b.text} is outside`)
      for (const o of solid.slice(i + 1))
        assert(
          Math.abs(b.x - o.x) >= (b.w + o.w) / 2 - 3 || Math.abs(b.y - o.y) >= (b.h + o.h) / 2 - 3,
          `${at}: ${b.text} covers ${o.text}`,
        )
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
  }
  assert(count > 300, String(count))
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
      assert.doesNotMatch(said, /undefined|NaN|Infinity|—/, at + ': ' + said.slice(0, 300))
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
      .filter((k) => /^ds[A-Z]/.test(k))
      .filter((k) => !used.has(k)),
    [],
  )
})
// shapes.py draws in the browser with MicroPython. The same programs have to give the same pictures in
// CPython, or else somebody who copies a program home would see something different.
test('the pictures of a program are the same in MicroPython and in CPython', async () => {
  const python = `
import contextlib, io, json, sys, types
source = open(sys.argv[1], encoding="utf-8").read()
out = []
for p in json.load(sys.stdin):
    shapes = types.ModuleType("shapes")
    exec(compile(source, "shapes.py", "exec"), vars(shapes))
    sys.modules["shapes"] = shapes
    with contextlib.redirect_stdout(io.StringIO()) as said:
        context = {"__name__": "__main__"}
        exec("from shapes import *\\n" + p["before"], context)
        try:
            exec(p["code"], context)
            fault = ""
        except Exception as e:
            fault = type(e).__name__
    out.append([said.getvalue(), fault])
json.dump(out, sys.stdout)
`
  const all = [...pages.map((p) => p.act), ...samples.map((s) => s[1])].filter(
    (a) =>
      a?.touch === 'run' && a.lang === 'shapes' && !/\b(random|time|hash|id)\b/.test(a.before + a.code),
  )
  assert(all.length > 50, String(all.length))
  const programs = all.flatMap((a) => [a, { ...a, code: repaired(a) }])
  const real = JSON.parse(
    execFileSync(
      'python3',
      ['-I', '-B', '-c', python, fileURLToPath(new URL('../src/run/shapes/shapes.py', import.meta.url))],
      {
        input: JSON.stringify(programs.map(({ before, code }) => ({ before, code }))),
        maxBuffer: 1 << 26,
        encoding: 'utf8',
      },
    ),
  )
  for (const [i, a] of programs.entries()) {
    const all = await run(a)
    const here = all.filter((e) => !('started' in e || 'done' in e || 'error' in e))
    const [said, fault] = real[i]
    const want = said
      .split('\n')
      .slice(0, -1)
      .map((line) => (line[0] === '\x05' ? { shape: JSON.parse(line.slice(1)) } : { out: line }))
    // Both stop at the same place. Some of the words are different.
    assert.equal(all.find((e) => e.error)?.error.text.split(':')[0] ?? '', fault, a.task)
    assert.deepEqual(JSON.parse(JSON.stringify(here)), want, a.task)
    // A word behind something is its caption, and not another shelf with one letter in each place.
    const notes = here.filter((e) => e.shape).map((e) => e.shape.note)
    for (const [, note] of a.code.matchAll(/^show\(\w+, (?:.*note=)?"([^"]+)"\)/gm))
      assert(fault || notes.includes(note), `${a.task}: ${note}`)
  }
})
fair({
  cases,
  count: 15,
  arts: ['shape', 'code'],
  starts: [
    ['160,000', '16 ms', '20,000', '128 µs'],
    ['108,000,000', '864 MB', '54 ms', '1,074'],
    ['8,333', '1.7 s', '5 ms', '40 µs'],
    ['1.9 KB', '3', '60 ms', '15 KB, 160 ms'],
    ['12,500', '6,251', '625 µs', '3 s'],
    ['250', '21', '60 ms', '25 KB'],
    ['60,000', '8 steps', '6 ms', '120 ms'],
    ['3 ms', '6 s', '16 steps', '4.2 ms'],
    ['1,000,000,000', '8.3 min', '18 s', '3.3 min'],
    ['2 MB', '720,000', '75 MB', '4.3 MB'],
    ['350,400', '420 ms', '71 ms', '12 ms'],
    ['2,400', '23 MB', '58 KB', '720 µs'],
    ['32 trillion', '37 days', '1.9 s', '32 MB'],
    ['300 MB', '6.3 MB', '819 of 100,000 times', '1.2'],
    ['463', '5.1 TB', '4.6 s', '579 µs'],
  ],
})
