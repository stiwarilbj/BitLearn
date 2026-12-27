import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { exerciseSim } from './sim-play.mjs'
import { taught } from './lessons.mjs'
import { pagesOf } from '../src/read/screens.ts'

// Chrome by default. Set BITLEARN_CHROMIUM to the path of another Chromium build to use that.
const path = process.env.BITLEARN_CHROMIUM
export const launch = () => chromium.launch(path ? { executablePath: path } : { channel: 'chrome' })
// A dialog in a page program wants the focus. The browser keeps it where the reader is typing,
// which is right, and says so in the console.
// One lesson lets the graphics card add numbers and reads them back. The driver mentions that it’s slow.
export const harmless = (text) =>
  text.includes('focus-without-user-activation') || text.includes('GPU stall due to ReadPixels')
// Run a program with the suggested change and wait until it prints what the task asks for.
export async function reach(root) {
  await root.getByRole('button', { name: 'Change it for me' }).evaluate((e) => e.click())
  // Some programs need a few seconds, and much longer on a busy computer
  await root.locator('.run[data-won]').waitFor({ timeout: 30000 })
}
// Use the interactive part of a page once and make sure that it reacts. The goals of the
// simulators are reached in sims-browser.mjs.
const touch = async (page) => {
  await page.locator('.rd-touch .sim-wait').waitFor({ state: 'detached' })
  await page.locator('.rd-touch').locator('button, input').first().waitFor()
  if (await page.locator('.rd-touch .run').count())
    return reach(page.locator('.rd-touch')).then(
      () => true,
      () => false,
    )
  const show = page.locator('.rd-touch .lab').getByRole('button', { name: 'Show me' })
  if (await show.count()) {
    await show.evaluate((e) => e.click())
    return page
      .locator('.lab .sim-goal.done')
      .waitFor()
      .then(() => page.locator('.rd-touch .lab > :first-child').textContent())
      .then((text) => !/undefined|NaN/.test(text))
  }
  return page.locator('.rd-touch').evaluate(async (box) => {
    const all = [...box.querySelectorAll('button:enabled')]
    const last = all.at(-1)
    const slide = (e) => {
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
      set.call(e, e.value === e.max ? e.min : e.max)
      e.dispatchEvent(new Event('input', { bubbles: true }))
    }
    const parts = box.querySelector('.sim')
      ? [
          ...box.querySelectorAll('[data-main]:enabled'),
          ...box.querySelectorAll('[type=range]:enabled'),
          ...all,
        ]
      : [last.getAttribute('aria-pressed') === 'true' ? all[0] : last]
    for (const e of parts) {
      const before = box.innerHTML
      if (e.type === 'range') slide(e)
      else e.click()
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
      if (box.innerHTML !== before) return !/undefined|NaN/.test(box.textContent)
    }
    return false
  })
}
// Read explanation pages, checking that each one appears in turn.
export async function read(page, list) {
  for (const p of list) {
    await page.getByRole('heading', { name: p.title, exact: true }).waitFor()
    if (p.act?.touch === 'sim')
      await exerciseSim(page, page.url().split('#lesson/')[1].split('/')[0], p.title, p.act)
    else if (p.act) assert(await touch(page), p.title + ' does not react')
    await page.locator('.checkbar .pill:enabled').evaluate((e) => e.click())
  }
}
// Go through a whole lesson, using everything there is to use.
export async function walk(page, l, from = 0, to = undefined) {
  await read(page, pagesOf(taught[l.id]).slice(from, to))
}
// Go through a whole course offline, in three sessions side by side because the courses are long.
// `page` takes the first third. Its saved work ends up with everything the others finished.
export async function cross(page, url, course, extra = async (page, l) => walk(page, l)) {
  const { lessons, units, path } = course
  const size = Math.ceil(lessons.length / 24) * 8
  // A short course has lessons for two of the three readers.
  const readers = [0, 1, 2].filter((n) => n * size < lessons.length)
  const store = 'bitlearn.ml.1'
  const work = await Promise.all(
    readers.map(async (n) => {
      const list = lessons.slice(n * size, (n + 1) * size)
      const own = n ? await (await page.context().browser().newContext()).newPage() : page
      const wrong = []
      if (n) {
        own.setDefaultTimeout(9000)
        own.on('pageerror', (e) => wrong.push(e.message))
        own.on('console', (e) => {
          if (['warning', 'error'].includes(e.type()) && !harmless(e.text()))
            wrong.push(e.text().slice(0, 200))
        })
      }
      await own.goto(url + '#lesson/' + list[0].id)
      await own.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 45000 })
      await own.context().setOffline(true)
      for (const [i, l] of list.entries()) {
        try {
          await own.waitForURL(url + '#lesson/' + l.id)
          await extra(own, l)
          if (list[i + 1]?.unit !== l.unit) console.log('PASS', units[l.unit])
        } catch (e) {
          const text = (await own.locator('body').innerText()).slice(-600)
          console.log('FAIL', l.id, l.title, own.url(), text, wrong.slice(-2))
          throw e
        }
      }
      const after = lessons[(n + 1) * size]
      await own.waitForURL(url + '#' + (after ? 'lesson/' + after.id : path))
      assert.deepEqual(wrong, [])
      const saved = await own.evaluate((key) => JSON.parse(localStorage.getItem(key)).work, store)
      if (n) await own.context().close()
      return saved
    }),
  )
  await page.evaluate(
    ([key, work]) => {
      const saved = JSON.parse(localStorage.getItem(key))
      localStorage.setItem(key, JSON.stringify({ ...saved, work: Object.assign({}, ...work) }))
    },
    [store, work],
  )
  await page.reload()
  await page.goto(url + '#' + path)
  await page.getByRole('button', { name: 'Review course', exact: true }).waitFor()
}
