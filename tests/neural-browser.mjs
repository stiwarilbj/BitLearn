import assert from 'node:assert/strict'
import { cross, harmless, launch, walk } from './solve.mjs'
import { interviewTour } from './interview-tour.mjs'
import { neural } from '../src/courses.ts'
import { cases as designs, homes as links } from '../src/neural/cases.ts'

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
  await page.getByRole('searchbox').fill('Neural Networks')
  for (const course of [neural])
    await page.locator('.ready').getByText(course.title, { exact: true }).waitFor()
  await page.locator('.ready').getByText(neural.title).click()
  await page.waitForURL(url + '#' + neural.path)
  await page.locator('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), neural.title + ' · BitLearn')
  assert.equal(await page.locator('.unit').count(), 15)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await click('Start course')
  await click('Bookmark lesson')
  await cross(page, url, neural, async (on, lesson) => {
    await on.setViewportSize(lesson.step % 3 === 1 ? phone : wide)
    if (lesson.id === 2265) {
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
      await press('Network')
      await press('Disconnect')
      await press('Reconnect')
      await press('Train 100 steps')
      await on.getByText(/4 of 4 corners/).waitFor()
      await on.getByRole('slider', { name: 'Hidden layers' }).fill('2')
      await on.getByRole('slider', { name: 'Layer width' }).fill('4')
      await on.getByRole('slider', { name: 'Weight', exact: true }).fill('-1.5')
      await on.getByRole('slider', { name: 'Input y' }).fill('0.5')
      await press('One step')
      await press('Image filter')
      await press('Pixel 17')
      await press('Sharpen')
      await press('Attention')
      await press('Causal mask on')
      await on.getByRole('slider', { name: 'lake score' }).fill('4')
      await press('Response map')
      await walk(on, lesson, 5)
    } else await walk(on, lesson)
    await checkWidth(on)
  })
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/122 of 122/).waitFor()
  await click('Bookmarks')
  assert.equal(await page.locator('.row').count(), 1)
  await click('Completed')
  assert.equal(await page.locator('.row').count(), 122)
  await page.locator('.row').last().click()
  await page.waitForURL(url + '#lesson/2386/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: neural.units[14] })
  await page.locator('.tree .pill').click()
  await page.waitForURL(url + '#lesson/2377')
  await page.close()
  console.log('PASS 122 offline neural lessons, practice, bookmarks and concept map')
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
  console.log('PASS 15 interviews with working simulators and lesson links in ' + course.title)
}
try {
  await Promise.all([
    reading(),
    interviews(neural, designs, 'neural', 'Neural networks interview guide'),
  ])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
