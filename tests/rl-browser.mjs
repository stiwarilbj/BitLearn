import assert from 'node:assert/strict'
import { cross, harmless, launch, walk } from './solve.mjs'
import { interviewTour } from './interview-tour.mjs'
import { rl } from '../src/courses.ts'
import { cases as designs, homes as links } from '../src/rl/cases.ts'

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
async function studio() {
  const page = await open(phone)
  try {
    await page.goto(url + '#labs/sim-rlStudio')
    const bench = page.locator('.rl-lab')
    const press = (name) => bench.getByRole('button', { name, exact: true }).click()
    const slide = (name, v) => bench.getByRole('slider', { name, exact: true }).fill(String(v))
    const tab = async (name) => {
      await checkWidth(page)
      await press(name)
    }
    const stats = () => bench.locator('.nn-measures:visible b').allTextContents()
    await tab('Drive')
    await press('↑ Up')
    await press('→ Right')
    await press('→ Right')
    assert.match(await bench.locator('.rl-note:visible').innerText(), /Crater reached/)
    await press('Undo step')
    await tab('Bandits')
    await press('Shift')
    await press('UCB')
    await slide('Pulls', 120)
    const old = await stats()
    await press('New reward tape')
    assert.notDeepEqual(await stats(), old)
    await tab('Forecast')
    await slide('Slip probability', 100)
    assert.equal((await stats())[2], 'Detour')
    await tab('Planner')
    await press('Tile 6 wall')
    await press('Tile 6')
    await slide('Sideways slip', 0)
    await press('Plan 60 sweeps')
    assert.equal((await stats())[1], 'Goal')
    await tab('Credit')
    await slide('Observed steps', 4)
    assert.equal((await stats())[1], '0')
    await press('Cutoff')
    assert(+(await stats())[1] > 0)
    await press('Step 1 · -1')
    await tab('Control')
    const values = await bench.locator('.rl-q').allTextContents()
    await slide('Inspect tile', 14)
    assert.notDeepEqual(await bench.locator('.rl-q').allTextContents(), values)
    const returns = await stats()
    await slide('Training episodes', 800)
    assert.notDeepEqual(await stats(), returns)
    await tab('Network')
    assert.equal((await stats())[0], '2')
    await press('Train one step')
    assert(+(await stats())[2] < 16)
    await tab('Replay')
    assert.equal((await stats())[0], 'East')
    await press('DQN')
    assert.equal((await stats())[0], 'North')
    await press('Copy into target')
    assert.equal((await stats())[0], 'East')
    await tab('Policy')
    await slide('New probability', 100)
    assert.equal(+(await stats())[2], 4.8)
    await slide('Advantage', -4)
    assert.equal(+(await stats())[2], -8)
    await tab('Audit')
    await slide('Candidate bridge chance', 10)
    assert.equal(+(await stats())[2], 10)
    await tab('Drive')
    assert.equal((await stats())[0], '2')
    await tab('Response map')
    await bench.getByLabel('Experiment').selectOption('49')
    await checkWidth(page)
    console.log('PASS ten interactive rover tools on narrow screens')
  } finally {
    await page.close()
  }
}
async function reading() {
  const page = await open(wide)
  await page.goto(url + '#courses')
  await page.getByRole('searchbox').fill('Reinforcement Learning')
  for (const course of [rl])
    await page.locator('.ready').getByText(course.title, { exact: true }).waitFor()
  await page.locator('.ready').getByText(rl.title).click()
  await page.waitForURL(url + '#' + rl.path)
  await page.locator('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), rl.title + ' · BitLearn')
  assert.equal(await page.locator('.unit').count(), 10)
  assert.equal(await page.locator('vite-error-overlay').count(), 0)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await click('Start course')
  await click('Bookmark lesson')
  await cross(page, url, rl, async (on, lesson) => {
    await on.setViewportSize(lesson.step % 3 === 1 ? phone : wide)
    if (lesson.id === 2636) {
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

      await press('Drive')
      await press('↑ Up')
      assert.equal(await on.locator('.nn-measures:visible b').first().textContent(), '1')
      await press('Undo step')
      assert.equal(await on.locator('.nn-measures:visible b').first().textContent(), '0')
      await checkWidth(on)
      await on.setViewportSize(wide)
      await press('Response map')
      await walk(on, lesson, 5)
    } else await walk(on, lesson)
    await checkWidth(on)
  })
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/50 of 50/).waitFor()
  await click('Bookmarks')
  assert.equal(await page.locator('.row').count(), 1)
  await click('Completed')
  assert.equal(await page.locator('.row').count(), 50)
  await page.locator('.row').last().click()
  await page.waitForURL(url + '#lesson/2685/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: rl.units[9] })
  await page.locator('.tree .pill').click()
  await page.waitForURL(url + '#lesson/2681')
  await page.close()
  console.log('PASS 50 offline rl lessons, practice, bookmarks and concept map')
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
  console.log('PASS 10 interviews with working simulators and lesson links in ' + course.title)
}
try {
  await Promise.all([reading(), studio(), interviews(rl, designs, 'rl', 'RL interview guide')])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
