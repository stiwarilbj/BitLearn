// Opens every page with a simulator, checks that its goal is still open, and then reaches it.
import assert from 'node:assert/strict'
import { launch } from './solve.mjs'
import { taught } from './lessons.mjs'
import { moves } from './moves.mjs'
import { screens } from '../src/read/screens.ts'

const base = process.env.BASE_URL || 'http://127.0.0.1:4173/'
const [from = 1, to = 9999] = process.argv.slice(2).map(Number)
const list = Object.entries(taught)
  .filter(([id]) => +id >= from && +id <= to)
  .flatMap(([id, t]) =>
    screens(t).map((s, page) => ({ id, page, a: s.page?.act, title: s.page?.title })),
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
  const work = { [id]: { step: 1, at: 1, answer: '0', passed: true, finished: 1, interval: 1, page } }
  await p.addInitScript(
    (saved) => localStorage.setItem('bitlearn.ml.1', saved),
    JSON.stringify({ v: 1, work, stars: {} }),
  )
  await p.goto(base + '#lesson/' + id)
  await p.getByRole('heading', { name: title, exact: true }).waitFor()
  await p.locator('.sim .sim-wait').waitFor({ state: 'detached' })
  await p.locator('.sim button, .sim input').first().waitFor()
  const done = p.locator('.sim-goal.done')
  if (a.reach) assert.equal(await done.count(), 0, 'is solved before the reader starts')
  const steps = moves[id + ' ' + title]
  assert(steps || !a.reach, 'has no recorded solution')
  for (const step of (steps ?? '').split(' > ').filter(Boolean)) {
    const missing = await p.locator('.sim').evaluate((box, step) => {
      const plain = (s) => (s ?? '').replace(/\s+/g, ' ').trim()
      const names = (e) => [e.getAttribute('aria-label'), e.textContent].map(plain)
      const pick = (all, name) =>
        all.find((e) => names(e).includes(name)) ??
        all.find((e) => names(e).some((n) => n.startsWith(name))) ??
        all.find((e) => names(e).some((n) => n.includes(name)))
      box.querySelectorAll('details').forEach((d) => (d.open = true))
      if (step[0] === '@') {
        const [x, y] = step.slice(1).split(',').map(Number),
          stage = box.querySelector('.sim-stage')
        stage.scrollIntoView({ block: 'center' })
        const r = stage.getBoundingClientRect()
        const at = { clientX: r.left + r.width * x, clientY: r.top + r.height * y }
        const under = document.elementFromPoint(at.clientX, at.clientY)
        ;(stage.contains(under) ? under : stage).dispatchEvent(
          new MouseEvent('click', { bubbles: true, ...at }),
        )
        return ''
      }
      const [, name, value] = step.match(/^([^=~]+?)(?:=([^]*)|~[^]*)?$/) ?? []
      if (value !== undefined || step.includes('~')) {
        const fields = [...box.querySelectorAll('input, select, textarea')]
        const field =
          fields.find((e) => plain(e.getAttribute('aria-label')) === name) ??
          fields.find((e) => plain(e.closest('label')?.textContent).startsWith(name))
        if (!field) return name
        const [, old, next] = step.split('~')
        if (old !== undefined && !field.value.includes(old)) return 'the text ' + old
        const text = old === undefined ? value : field.value.replace(old, () => next)
        Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value').set.call(field, text)
        field.dispatchEvent(
          new Event(field.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }),
        )
        return ''
      }
      const [, scope, label, times = 1] = step.match(/^(?:([^/]+)\/)?(.*?)(?:\*(\d+))?$/)
      const root = scope ? box.querySelector(`[aria-label="${scope}"]`) : box
      if (!root) return scope
      return new Promise((done) => {
        const press = (k) => {
          if (k >= +times) return done('')
          const e = pick([...root.querySelectorAll('button:enabled, [role=button]')], label)
          // A button may switch itself off when there is nothing left to do.
          if (!e) return done(k ? '' : label)
          e.dispatchEvent(new MouseEvent('click', { bubbles: true }))
          requestAnimationFrame(() => press(k + 1))
        }
        press(0)
      })
    }, step)
    assert(!missing, 'has nothing called “' + missing + '”')
    await p.waitForTimeout(60)
  }
  if (a.reach) await done.waitFor({ timeout: 12000 }).catch(() => assert.fail('goal not reached'))
  const text = await p.locator('.sim').textContent()
  assert(!/undefined|NaN/.test(text), 'shows a broken number')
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
