import assert from 'node:assert/strict'
import { cross, harmless, launch, walk } from './solve.mjs'
import { interviewTour } from './interview-tour.mjs'
import { retrieval } from '../src/courses.ts'
import { cases as designs, homes as links } from '../src/retrieval/cases.ts'

const url = process.argv[2] || 'http://127.0.0.1:4173/'
const browser = await launch()
const errors = []
const wide = { width: 1360, height: 840 }
const phone = { width: 390, height: 844 }
async function open(viewport) {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' })
  page.setDefaultTimeout(12000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (['warning', 'error'].includes(e.type()) && !harmless(e.text()))
      errors.push(e.text().slice(0, 200))
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  return page
}
async function checkWidth(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), page.url())
}
async function reading() {
  const page = await open(wide)
  await page.goto(url + '#courses')
  await page.getByRole('searchbox').fill('Information Retrieval and Search Engines')
  for (const course of [retrieval])
    await page.locator('.ready').getByText(course.title, { exact: true }).waitFor()
  await page.locator('.ready').getByText(retrieval.title).click()
  await page.waitForURL(url + '#' + retrieval.path)
  await page.locator('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), retrieval.title + ' · BitLearn')
  assert.equal(await page.locator('.unit').count(), 5)
  assert.equal(await page.locator('vite-error-overlay').count(), 0)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await click('Start course')
  await click('Bookmark lesson')
  await cross(page, url, retrieval, async (on, lesson) => {
    await on.setViewportSize(lesson.step % 3 === 1 ? phone : wide)
    if (lesson.id === 2544) {
      await walk(on, lesson, 0, 2)
      const editor = on.locator('.run textarea')
      await editor.fill('print(sum(i*i for i in range(12)))')
      await on.locator('.run-go').click()
      await on.getByRole('log').getByText('506', { exact: true }).waitFor()
      await on.locator('.run-code button').getByText('Reset').click()
      await walk(on, lesson, 2, 5)
      await on.locator('.nn-bench').waitFor()
      const press = (name) => on.getByRole('button', { name, exact: true }).click()
      for (const size of [phone, wide]) {
        await on.setViewportSize(size)
        const cells = on.locator('.nn-grid').first().locator('button')
        assert.equal(await cells.count(), 81)
        const first = await cells.first().boundingBox(),
          second = await cells.nth(1).boundingBox()
        assert(first.x + first.width <= second.x, 'response cells overlap')
        await cells.nth(18).click()
        await press('Pin result')
        assert.equal(await cells.nth(18).textContent(), '◆')
        await press('Reset grid')
      }

      await press('Search')
      const bench = on.locator('.ir-lab')
      const slide = (label, v) =>
        bench.getByRole('slider', { name: label, exact: true }).fill(String(v))
      const results = bench.locator('.ir-results .ir-hit')
      const stats = () => bench.locator('.nn-measures:visible b').allTextContents()
      await on.setViewportSize(phone)
      assert.equal(await results.count(), 5)
      await bench.getByRole('searchbox').fill('telesocpe')
      await press('Try telescope')
      assert.equal(await results.count(), 2)
      await press('Reset archive')
      await press('All')
      await bench.getByText('Trace the intersection').click()
      await slide('Comparison', 4)
      await bench.getByText('Kept so far · P1, P2, P3').waitFor()
      await checkWidth(on)
      assert.equal(await results.count(), 3)
      await press('Phrase')
      assert.equal(await results.count(), 1)
      await slide('Extra words per gap', 1)
      assert.equal(await results.count(), 2)
      await bench.getByRole('searchbox').fill('moon moon')
      assert.equal(await results.count(), 1)
      await bench.getByLabel('Archive · one page per line').fill('Moon moon\nMoon only\nmoon and moon')
      assert.equal(await results.count(), 2)
      await checkWidth(on)
      await press('Scoring')
      assert.equal(await results.count(), 2)
      await press('Reset archive')
      const first = await results.first().innerText()
      await slide('Length weight b', 0)
      assert.notEqual(await results.first().innerText(), first)
      await slide('Saturation k1', 0)
      await checkWidth(on)
      await press('Links')
      await press('To Blog')
      await press('To Chart')
      await press('One step')
      await bench.getByText(/Step 1 · next/).waitFor()
      await press('20 steps')
      await bench.getByText(/Step 21 · next/).waitFor()
      await checkWidth(on)
      await press('Judge')
      assert.notEqual((await stats())[3], '1')
      await press('Promote Full tutorial')
      await bench.getByLabel('Grade Lens review').selectOption('2')
      await slide('Results shown', 4)
      await press('Ideal order')
      assert.equal((await stats())[3], '1')
      await checkWidth(on)
      await press('Serving')
      await press('Restart')
      assert.equal((await stats())[0], '0')
      await press('Next request')
      assert.equal((await stats())[0], '1')
      await press('Finish trace')
      assert.equal((await stats())[1], '4')
      await slide('Cache capacity', 4)
      assert.equal((await stats())[1], '6')
      await checkWidth(on)
      await on.setViewportSize(wide)
      await press('Response map')
      await walk(on, lesson, 5)
    } else await walk(on, lesson)
    await checkWidth(on)
  })
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/22 of 22/).waitFor()
  await click('Bookmarks')
  assert.equal(await page.locator('.row').count(), 1)
  await click('Completed')
  assert.equal(await page.locator('.row').count(), 22)
  await page.locator('.row').last().click()
  await page.waitForURL(url + '#lesson/2565/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: retrieval.units[4] })
  await page.locator('.tree .pill').click()
  await page.waitForURL(url + '#lesson/2562')
  await page.close()
  console.log('PASS 22 offline retrieval lessons, practice, bookmarks and concept map')
}

async function interviews(course, cases, path, guide) {
  const homes = links.map((l) => l.id)
  await Promise.all(
    [0, 1].map(async (part) => {
      const page = await open(part ? phone : wide)
      try {
        await interviewTour({ page, url, cases, guide, path, checkWidth, part, homes })
      } catch (error) {
        console.error(page.url(), (await page.locator('body').innerText()).slice(-520))
        throw error
      } finally {
        await page.close()
      }
    }),
  )
  console.log('PASS 5 interviews with working simulators and lesson links in ' + course.title)
}
try {
  await Promise.all([
    reading(),
    interviews(retrieval, designs, 'retrieval', 'Information retrieval interview guide'),
  ])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
