import assert from 'node:assert/strict'
import { cross, harmless, launch, walk } from './solve.mjs'
import { interviewTour } from './interview-tour.mjs'
import { picks } from '../src/courses.ts'
import { cases as designs, homes as links } from '../src/picks/cases.ts'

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
  assert(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    page.url(),
  )
}
async function reading() {
  const page = await open(wide)
  await page.goto(url + '#courses')
  await page.getByRole('searchbox').fill('Recommendation Systems')
  for (const course of [picks])
    await page.locator('.ready').getByText(course.title, { exact: true }).waitFor()
  await page.locator('.ready').getByText(picks.title).click()
  await page.waitForURL(url + '#' + picks.path)
  await page.locator('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), picks.title + ' · BitLearn')
  assert.equal(await page.locator('.unit').count(), 8)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await click('Start course')
  await click('Bookmark lesson')
  await cross(page, url, picks, async (on, lesson) => {
    await on.setViewportSize(lesson.step % 3 === 1 ? phone : wide)
    if (lesson.id === 2464) {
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
      await press('Shelf lab')
      const lab = on.locator('.pick-lab')
      const order = () =>
        lab.locator('.pick-row').evaluateAll((els) => els.map((el) => el.dataset.order))
      const initial = await order()
      assert.notEqual(initial[0], initial[1])
      await on.getByLabel('Repetition penalty', { exact: true }).fill('0')
      assert.equal((await order())[1], initial[0])
      await press('New reader')
      await lab.getByText(/Empty profile/).waitFor()
      await press('Save Orchids')
      assert.notEqual((await order())[0], initial[0])
      await press('Reveal reader judgments')
      await lab
        .getByText(/Precision/)
        .first()
        .waitFor()
      await on.setViewportSize(phone)
      await checkWidth(on)
      await press('Neighbors')
      const votes = lab.locator('.pick-votes')
      const before = await votes.innerText()
      await press('Ari saved Last Clue')
      assert.notEqual(await votes.innerText(), before)
      await on.getByLabel('Shrinkage', { exact: true }).fill('4')
      await press('Restore saves')
      assert.equal(await votes.innerText(), before)
      await checkWidth(on)
      await press('Factor lab')
      const error = lab.locator('.nn-measures b').nth(1)
      await press('Withhold first rating')
      const first = Number(await error.innerText())
      await press('Train 20 steps')
      assert(Number(await error.innerText()) < first)
      await press('Reset model')
      assert.equal(Number(await error.innerText()), first)
      await checkWidth(on)
      await press('Explore')
      const trial = lab.locator('.pick-trial').last()
      const sample = await trial.innerText()
      await press('Next visit')
      assert.equal(await trial.locator('.pick-tape span').count(), 61)
      await press('New sample')
      assert.notEqual(sample, await trial.innerText())
      await press('Reset trial')
      assert.equal(sample, await trial.innerText())
      await checkWidth(on)
      await on.setViewportSize(wide)
      await press('Response map')
      await walk(on, lesson, 5)
    } else await walk(on, lesson)
    await checkWidth(on)
  })
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/55 of 55/).waitFor()
  await click('Bookmarks')
  assert.equal(await page.locator('.row').count(), 1)
  await click('Completed')
  assert.equal(await page.locator('.row').count(), 55)
  await page.locator('.row').last().click()
  await page.waitForURL(url + '#lesson/2518/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: picks.units[7] })
  await page.locator('.tree .pill').click()
  await page.waitForURL(url + '#lesson/2513')
  await page.close()
  console.log('PASS 55 offline picks lessons, practice, bookmarks and concept map')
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
  console.log('PASS 8 interviews with working simulators and lesson links in ' + course.title)
}
try {
  await Promise.all([
    reading(),
    interviews(picks, designs, 'picks', 'Recommendation systems interview guide'),
  ])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
