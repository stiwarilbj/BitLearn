// Opens every page with a simulator, checks that its goal is still open, and then reaches it.
import assert from 'node:assert/strict'
import { launch } from './solve.mjs'
import { taught } from './lessons.mjs'
import { exerciseSim } from './sim-play.mjs'
import { pagesOf, screens } from '../src/read/screens.ts'

const base = process.env.BASE_URL || 'http://127.0.0.1:4173/'
const [from = 1, to = 9999] = process.argv.slice(2).map(Number)
const list = Object.entries(taught)
  .filter(([id]) => +id >= from && +id <= to)
  .flatMap(([id, t]) =>
    (t.tries ? pagesOf(t).map((page) => ({ page })) : screens(t)).map((s, page) => ({
      id,
      page,
      a: s.page?.act,
      title: s.page?.title,
    })),
  )
  .filter((s) => s.a?.touch === 'sim')
const browser = await launch()
const failed = []
const count = list.length
async function one({ id, page, a, title }) {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const p = await context.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (e) => e.type() === 'error' && errors.push(e.text()))
  p.setDefaultTimeout(15000)
  const work = { [id]: { step: 1, at: 1, passed: true, finished: 1, interval: 1, page } }
  await p.addInitScript(
    (saved) => localStorage.setItem('bitlearn.ml.1', saved),
    JSON.stringify({ v: 1, work, stars: {} }),
  )
  await p.goto(base + '#lesson/' + id)
  await p.getByRole('heading', { name: title, exact: true }).waitFor()
  await exerciseSim(p, id, title, a)
  assert.equal(errors.length, 0, errors[0])
  await context.close()
}
await Promise.all(
  [0, 1, 2, 3, 4, 5].map(async () => {
    for (let s; (s = list.shift());)
      await one(s).catch((e) => failed.push(`${s.id} ${s.title}: ${e.message.split('\n')[0]}`))
  }),
)
await browser.close()
assert.equal(failed.length, 0, '\n' + failed.join('\n'))
console.log(`Simulator browser suite passed: ${count} goals reached`)
