import { answerFirst, launch, missFirst, pages, pictured, read } from './solve.mjs'
import { systems } from '../src/courses.ts'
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
  const submit = () => tap(loc('.checkbar .pill:enabled'))
  const check = async () => {
    await submit()
    await loc('.feedback.good').waitFor()
  }
  await go('courses')
  await loc('.ready').getByText(systems.title).click()
  await page.waitForURL(url + '#distributed-systems')
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await loc('.unit').count(), 12)
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 30000 })
  await click('Start course')
  await read(page, pages(systems.lessons[0], 'before'))
  await click('Lose request')
  await page.getByText('Request lost', { exact: true }).click()
  await click('Next step')
  await page.getByText(/timeout · Bank added \$0/).waitFor()
  await click('Lose reply')
  await page.getByText('Reply lost', { exact: true }).click()
  await page.getByText(/timeout · Bank added \$5/).waitFor()
  await click('Bookmark lesson')
  for (const _ of pages(systems.lessons[0], 'before')) await click('Previous page')
  await missFirst(page, systems.lessons[0])
  await context.setOffline(true)
  const counts = {}
  for (const l of systems.lessons) {
    try {
      await page.waitForURL(url + '#lesson/' + l.id)
      await answerFirst(page, l)
      assert.equal(await loc('.hops button').count(), pictured(l) ? 3 : 0)
      await check()
      await submit()
      await read(page, pages(l, 'between'))
      const d = l.drill
      counts[d.type] = (counts[d.type] || 0) + 1
      await page.getByText(d.goal, { exact: true }).waitFor()
      if (d.type === 'dial') {
        assert.equal((await loc('.diagram').locator(':scope > *').count()) > 0, true)
        await page.getByRole('slider').fill(d.answer)
        assert.equal(await loc('output').innerText(), d.preview(+d.answer))
      } else {
        const nodes = loc(['route', 'cluster'].includes(d.type) ? '.machines button' : '.multi button')
        if (l.id === 89) {
          await tap(nodes.nth(1))
          await submit()
          await page.getByText('Try again').waitFor()
          await click('Show why')
          await page.getByText('How it works').waitFor()
          await tap(nodes.nth(1))
        }
        if (l.id === 94) {
          await tap(nodes.first())
          await click('Undo')
          assert.equal(await loc('.ordering .filled').count(), 0)
        }
        if (l.id === 108) {
          await nodes.nth(1).click()
          await submit()
          await page.getByText('Try again').waitFor()
          await click('Reset')
        }
        for (const [index, i] of [...d.answer].entries()) {
          await tap(d.type === 'route' && i === '3' ? loc('button.wait') : nodes.nth(+i))
          if (l.id === 112 && index === 1) {
            await click('Exit lesson')
            await page.reload()
            await click('Continue course')
            await page.getByText('C → B', { exact: true }).waitFor()
          }
        }
      }
      await check()
      await page.getByText('Lesson complete').waitFor()
      if (l.id === 89) {
        await page.getByText('Experiment · Retry a deposit').click()
        await click('Lose reply')
        await click('Deliver both')
        await page.getByText('Replayed receipt').waitFor()
        await page.getByText('Experiment · Retry a deposit').click()
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
      await submit()
      await read(page, pages(l, 'after'))
      if (l.id % 8 === 0) console.log('PASS', systems.units[l.unit])
    } catch (e) {
      console.log('FAIL', l.id, l.title, page.url(), (await loc('body').innerText()).slice(-450))
      throw e
    }
  }
  await page.waitForURL(url + '#distributed-systems')
  await page.getByText('Review course').waitFor()
  console.log('PASS all 96 lessons offline, retry, undo, reset, partial resume', counts)
  await page.getByRole('link', { name: 'Practice' }).click()
  await page.getByText(/96 of 96/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('Machine Learning')
  await page.getByText(/0 of 88/).waitFor()
  await click('Distributed Systems')
  await click('Completed')
  assert.equal(await loc('.row').count(), 96)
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
  assert.deepEqual(errors, [])
  console.log(
    'PASS both course boundaries, practice, maps, search, partitions, delay and recovery, no browser errors',
  )
} finally {
  await browser.close()
}
