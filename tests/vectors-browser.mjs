import assert from 'node:assert/strict'
import { cross, harmless, launch, walk } from './solve.mjs'
import { interviewTour } from './interview-tour.mjs'
import { vectors } from '../src/courses.ts'
import { cases as designs, homes as links } from '../src/vectors/cases.ts'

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
  await page.getByRole('searchbox').fill('Vector Databases')
  for (const course of [vectors])
    await page.locator('.ready').getByText(course.title, { exact: true }).waitFor()
  await page.locator('.ready').getByText(vectors.title).click()
  await page.waitForURL(url + '#' + vectors.path)
  await page.locator('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), vectors.title + ' · BitLearn')
  assert.equal(await page.locator('.unit').count(), 5)
  assert.equal(await page.locator('vite-error-overlay').count(), 0)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await click('Start course')
  await click('Bookmark lesson')
  await cross(page, url, vectors, async (on, lesson) => {
    await on.setViewportSize(lesson.step % 3 === 1 ? phone : wide)
    if (lesson.id === 2519) {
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
      const bench = on.locator('.vec-lab')
      const slide = (label, v) =>
        bench.getByRole('slider', { name: label, exact: true }).fill(String(v))
      const rank = () =>
        bench.locator('.vec-order:visible').evaluateAll((els) => els.map((el) => el.dataset.ranking))
      assert.deepEqual(await rank(), ['D C I', 'C B A'])
      await slide('Lists probed', 3)
      assert.deepEqual(await rank(), ['D C I', 'D C I'])
      await press('Dot')
      assert.notEqual((await rank())[0], 'D C I')
      await press('Cosine')
      await bench.locator('.vec-map:visible').click({ position: { x: 55, y: 87 } })
      assert.notEqual(await bench.getByLabel('Query x', { exact: true }).first().inputValue(), '49')
      await press('Border preset')
      assert.deepEqual(await rank(), ['D C I', 'C B A'])
      await press('Graph')
      await press('Finish search')
      await bench.getByText('Returned C · missed H').waitFor()
      await slide('Search breadth', 2)
      await press('Finish search')
      await bench.getByText('Returned H · exact match').waitFor()
      await press('Back one')
      await press('Upper links')
      await press('Next expansion')
      await checkWidth(on)
      await press('Rounding')
      assert.equal((await rank())[2].includes('D'), false)
      await slide('Rescore pool', 12)
      assert.equal((await rank())[0], (await rank())[2])
      await slide('Bits per axis', 8)
      await checkWidth(on)
      await press('Hybrid')
      const hits = bench.locator('.vec-hit')
      assert.equal(await hits.count(), 2)
      await press('One per guide')
      assert.equal(await hits.count(), 1)
      await press('Filter first')
      assert((await hits.count()) >= 3)
      await slide('Depth per list', 1)
      await press('Filter first')
      await bench.getByText(/No French passages/).waitFor()
      await checkWidth(on)
      await press('Updates')
      for (const name of [
        'Publish edit',
        'Apply next',
        'Snapshot',
        'Delete guide',
        'Late copy of v1',
        'Replay log',
        'Compact',
        'Restore',
      ])
        await press(name)
      const stats = () => bench.locator('.nn-measures:visible b').allTextContents()
      assert.deepEqual((await stats()).slice(0, 3), ['v3 deleted', 'v2', 'Hidden'])
      await press('Replay log')
      await press('Compact')
      assert.deepEqual((await stats()).slice(0, 4), ['v3 deleted', 'v3 deleted', 'Hidden', '0'])
      await checkWidth(on)
      await on.setViewportSize(wide)
      await press('Response map')
      await walk(on, lesson, 5)
    } else await walk(on, lesson)
    await checkWidth(on)
  })
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/25 of 25/).waitFor()
  await click('Bookmarks')
  assert.equal(await page.locator('.row').count(), 1)
  await click('Completed')
  assert.equal(await page.locator('.row').count(), 25)
  await page.locator('.row').last().click()
  await page.waitForURL(url + '#lesson/2543/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: vectors.units[4] })
  await page.locator('.tree .pill').click()
  await page.waitForURL(url + '#lesson/2539')
  await page.close()
  console.log('PASS 25 offline vectors lessons, practice, bookmarks and concept map')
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
    interviews(vectors, designs, 'vectors', 'Vector databases interview guide'),
  ])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
