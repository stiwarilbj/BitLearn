import assert from 'node:assert/strict'
import { cross, harmless, launch, walk } from './solve.mjs'
import { interviewTour } from './interview-tour.mjs'
import { qa } from '../src/courses.ts'
import { cases as designs, homes as links } from '../src/qa/cases.ts'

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
    await page.goto(url + '#labs/sim-qaStudio')
    const bench = page.locator('.qa-lab')
    const press = (name) => bench.getByRole('button', { name, exact: true }).click()
    const slide = (name, v) => bench.getByRole('slider', { name, exact: true }).fill(String(v))
    const tab = async (name) => {
      await checkWidth(page)
      await press(name)
    }
    const stats = () => bench.locator('.nn-measures:visible b').allTextContents()
    const note = () => bench.locator('.qa-note:visible').innerText()
    await tab('Tickets')
    await press('Save age 12')
    assert.match(await note(), /1 failing/)
    const amounts = () => bench.locator('svg:visible text[font-size="28"]').allTextContents()
    assert.deepEqual(await amounts(), ['4', '8'])
    await press('Inclusive ≤')
    assert.deepEqual(await amounts(), ['4', '4'])
    assert.match(await note(), /0 failing/)
    await tab('Pairs')
    await press('Show four launches')
    assert.deepEqual(await stats(), ['4', '12 / 12', '4'])
    await press('Clear launches')
    assert.equal((await stats())[1], '0 / 12')
    await tab('Fixtures')
    assert.match(await note(), /inherits/)
    await press('Reverse order')
    assert.match(await note(), /hides/)
    await press('Reverse order')
    await slide('Minutes between checks', 5)
    assert.match(await note(), /Expiry/)
    await tab('Mutants')
    await press('12')
    await press('13')
    assert.equal((await stats())[1], '3')
    await tab('Shrink')
    await press('Remove stop 2 at position 2')
    assert.match(await note(), /rejected/)
    for (let i = 0; i < 5; i++) await press('Shrink once')
    assert.equal((await stats())[1], '2')
    await tab('Contract')
    assert.match(await note(), /Rejected/)
    await press('Send v2')
    assert.match(await note(), /Accepted/)
    await bench.getByLabel('Receipt JSON').fill('{')
    assert.match(await bench.innerText(), /Invalid JSON/)
    await tab('Race')
    for (const name of ['Ada · Read', 'Bo · Read', 'Ada · Commit', 'Bo · Commit']) await press(name)
    assert.match(await note(), /Oversold/)
    await press('Atomic check')
    assert.match(await note(), /one refusal/)
    await tab('Pipeline')
    await press('Run serially')
    assert.equal((await stats())[0], '35')
    await press('4. Booking · 10s · W1')
    assert.equal((await stats())[0], '25')
    await tab('Race')
    assert.match(await note(), /one refusal/)
    await tab('Response map')
    await bench.getByLabel('Experiment').selectOption('36')
    await bench.getByLabel('Experiment').selectOption('32')
    await slide('slow', 0)
    assert.match(
      await bench.locator('svg[viewBox="0 0 360 226"]:visible').textContent(),
      /slowest 10 ms/,
    )
    await checkWidth(page)
    console.log('PASS eight interactive testing tools on narrow screens')
  } finally {
    await page.close()
  }
}
async function reading() {
  const page = await open(wide)
  await page.goto(url + '#courses')
  await page.getByRole('searchbox').fill('Software Testing')
  for (const course of [qa])
    await page.locator('.ready').getByText(course.title, { exact: true }).waitFor()
  await page.locator('.ready').getByText(qa.title).click()
  await page.waitForURL(url + '#' + qa.path)
  await page.locator('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), qa.title + ' · BitLearn')
  assert.equal(await page.locator('.unit').count(), 8)
  assert.equal(await page.locator('vite-error-overlay').count(), 0)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await click('Start course')
  await click('Bookmark lesson')
  await cross(page, url, qa, async (on, lesson) => {
    await on.setViewportSize(lesson.step % 3 === 1 ? phone : wide)
    if (lesson.id === 2686) {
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

      await press('Tickets')
      await press('Save age 12')
      assert.match(await on.locator('.qa-note:visible').innerText(), /1 failing/)
      await press('Inclusive ≤')
      assert.match(await on.locator('.qa-note:visible').innerText(), /0 failing/)
      await checkWidth(on)
      await on.setViewportSize(wide)
      await press('Response map')
      await walk(on, lesson, 5)
    } else await walk(on, lesson)
    await checkWidth(on)
  })
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/37 of 37/).waitFor()
  await click('Bookmarks')
  assert.equal(await page.locator('.row').count(), 1)
  await click('Completed')
  assert.equal(await page.locator('.row').count(), 37)
  await page.locator('.row').last().click()
  await page.waitForURL(url + '#lesson/2722/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: qa.units[7] })
  await page.locator('.tree .pill').click()
  await page.waitForURL(url + '#lesson/2719')
  await page.close()
  console.log('PASS 37 offline qa lessons, practice, bookmarks and concept map')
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
  await Promise.all([reading(), studio(), interviews(qa, designs, 'qa', 'Testing interview guide')])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
