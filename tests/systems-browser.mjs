import { launch, read, walk } from './solve.mjs'
import { taught } from './lessons.mjs'
import { pagesOf } from '../src/read/screens.ts'
import { systems } from '../src/courses.ts'
import { storageKey } from '../src/progress.ts'
import assert from 'node:assert/strict'
const url = process.argv[2] || 'http://127.0.0.1:4173/'
const browser = await launch()
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await context.newPage(),
    errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (['warning', 'error'].includes(e.type())) errors.push(e.text().slice(0, 150))
  })
  page.setDefaultTimeout(5500)
  const loc = (s) => page.locator(s)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  const go = async (hash) => {
    await page.goto(url + '#' + hash)
    await page.waitForURL(url + '#' + hash)
  }
  const tap = (item) => item.evaluate((e) => e.click())
  await go('courses')
  await loc('.ready').getByText(systems.title, { exact: true }).click()
  await page.waitForURL(url + '#distributed-systems')
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await loc('.unit').count(), 14)
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 30000 })
  await click('Start course')
  await click('Bookmark lesson')
  await context.setOffline(true)
  // One lesson by hand: miss the goal of a model, leave in the middle, and come back to the same page.
  const route = systems.lessons.find((l) => l.id === 108)
  const routed = pagesOf(taught[108])
  const lab = routed.findLastIndex((p) => p.hands)
  await go('lesson/108')
  await read(page, routed.slice(0, lab))
  await loc('.machines button').nth(1).click()
  assert.equal(await loc('.sim-goal.done').count(), 0)
  await click('Exit lesson')
  await page.reload()
  await go('lesson/108')
  await page.getByRole('heading', { name: routed[lab].title, exact: true }).waitFor()
  await tap(loc('.machines button').nth(+route.drill.answer))
  await loc('.sim-goal.done').waitFor()
  await go('lesson/89')
  for (const l of systems.lessons) {
    try {
      await page.waitForURL(url + '#lesson/' + l.id)
      await walk(page, l, l.id === 108 ? lab : 0)
      if (l.last) console.log('PASS', systems.units[l.unit])
    } catch (e) {
      console.log('FAIL', l.id, l.title, page.url(), (await loc('body').innerText()).slice(-450))
      throw e
    }
  }
  await page.waitForURL(url + '#distributed-systems')
  await page.getByText('Review course').waitFor()
  console.log('PASS all 111 lessons offline, every program and model used, partial resume')
  await page.getByRole('link', { name: 'Practice' }).click()
  await page.getByText(/111 of 111/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('Machine Learning')
  await page.getByText(/0 of 88/).waitFor()
  await click('Distributed Systems')
  await click('Completed')
  assert.equal(await loc('.row').count(), 111)
  await loc('.row').last().click()
  await page.waitForURL(url + '#lesson/184/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption('6')
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/137')
  await click('Exit lesson')
  await go('courses')
  await page.getByRole('searchbox').fill('Lamport')
  await loc('.row').getByText('Lamport Clocks', { exact: true }).waitFor()
  await go('labs')
  await click('Use dark mode')
  await click('Replica routing')
  await click('Save v8')
  await loc('.machines button').nth(1).click()
  await page.getByText(/Stale for this session/).waitFor()
  await page.getByRole('checkbox').check()
  await page.getByText(/No safe answer yet/).waitFor()
  await click('Step')
  await click('Step')
  await page.getByText(/C in 25 ms/).waitFor()
  await page.getByRole('slider').fill('6')
  await click('Back')
  await page.getByText(/No safe answer yet/).waitFor()
  await click('Reset')
  await page.getByText(/All copies show Draft/).waitFor()
  await go('labs')
  await click('Retry a deposit')
  await click('Drop request')
  await page.getByText('Never arrived').waitFor()
  await click('Undo')
  await click('Lose reply')
  await page.getByLabel('Retry with ID #1').uncheck()
  await click('Deliver both')
  await page.getByText(/Bank added \$10/).waitFor()
  await click('Reset')
  await page.getByLabel('Remember receipts by ID').uncheck()
  await click('Lose reply')
  await click('Deliver both')
  await page.getByText(/Bank added \$10/).waitFor()
  await go('labs')
  await click('Split a cluster')
  await page.getByText(/West · 3 Reads OK · Writes OK/).waitFor()
  await click('Move C')
  await page.getByText(/West · 2 Reads blocked · Writes blocked/).waitFor()
  await page.getByLabel(/Read size/).fill('2')
  await page.getByText(/West · 2 Reads OK · Writes blocked/).waitFor()
  await page.getByText(/A read can miss/).waitFor()
  await page.getByLabel(/Write size/).fill('4')
  await page.getByText(/Every read set overlaps/).waitFor()
  await click('Reset')
  await page.getByRole('link', { name: 'Learn', exact: true }).click()
  await page.waitForURL(url + '#distributed-systems')
  // Simulate an upgrade on a device where the original 96 lessons were already completed.
  await page.evaluate((key) => {
    const old = JSON.parse(localStorage.getItem(key))
    for (let id = 1999; id <= 2013; id++) delete old.work[id]
    localStorage.setItem(key, JSON.stringify(old))
  }, storageKey)
  await page.reload()
  await click('Continue course')
  await page.waitForURL(url + '#lesson/1999')
  // A reader may skip every activity, then replay the overview by keyboard.
  for (const lesson of systems.lessons.filter((l) => l.replay)) {
    const pages = pagesOf(taught[lesson.id])
    for (const p of pages.slice(0, -1)) {
      await page.getByRole('heading', { name: p.title, exact: true }).waitFor()
      await tap(loc('.checkbar .pill'))
    }
    await page.getByText('Replay the key steps').press('Enter')
    await click('Previous step')
    assert.equal(await loc('.hops .here').innerText(), lesson.display.split('|')[1])
    await click('Next lesson')
  }
  await page.waitForURL(url + '#lesson/169')
  console.log('PASS original 96 completions, optional activities and all 15 new replays')
  assert.deepEqual(errors, [])
  console.log(
    'PASS both course boundaries, practice, maps, search, partitions, delay and recovery, no browser errors',
  )
} finally {
  await browser.close()
}
