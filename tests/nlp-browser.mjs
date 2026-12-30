import assert from 'node:assert/strict'
import { cross, harmless, launch, walk } from './solve.mjs'
import { interviewTour } from './interview-tour.mjs'
import { nlp } from '../src/courses.ts'
import { cases as designs, homes as links } from '../src/nlp/cases.ts'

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
    await page.goto(url + '#labs/sim-nlpStudio')
    const bench = page.locator('.nlp-lab')
    const press = (name) => bench.getByRole('button', { name, exact: true }).click()
    const slide = (name, v) => bench.getByRole('slider', { name, exact: true }).fill(String(v))
    const tab = async (name) => {
      await checkWidth(page)
      await press(name)
    }
    const note = () => bench.locator('.nl-note:visible').innerText()
    await tab('Tokens')
    await bench.getByLabel('Message', { exact: true }).fill('A train')
    await tab('Counts')
    await bench.getByLabel('Words before the prediction').fill('unknown')
    await bench.getByText(/No observed ending/).waitFor()
    await slide('Prior per outcome', 5)
    assert.equal(await bench.locator('.nl-meter:visible').count(), 10)
    await tab('Routing')
    await bench.getByLabel('Incoming ticket').fill('update seat')
    assert.match(await note(), /Route to changes/)
    await bench.getByLabel('Incoming ticket').fill('refund')
    assert.match(await note(), /Route to refunds/)
    await tab('Tags')
    const path = await note()
    await slide('Probability of switching tags', 1)
    assert.notEqual(await note(), path)
    await tab('Parsing')
    await press('Verb')
    assert.match(await note(), /I used a camera/)
    await tab('Meaning')
    await press('Try finance')
    assert.equal(await bench.locator('.nl-meter:visible b').first().textContent(), '0')
    await tab('Attention')
    await press('passed')
    await press('Causal')
    assert.equal(await bench.locator('.nl-chart:visible').getByText('off').count(), 4)
    await slide('Temperature', 1)
    await tab('Decoding')
    assert.match(await note(), /Selected take the train/)
    await press('Beam of two')
    assert.match(await note(), /Selected catch the train/)
    await tab('Answers')
    await bench.getByLabel('Question', { exact: true }).fill('Lost wallet')
    assert.match(await note(), /No passage/)
    await bench.getByLabel('Source passage').fill('Lost wallet.')
    assert.match(await note(), /Evidence/)
    await tab('Audit')
    await slide('Flag at or above', 9)
    assert.deepEqual(await bench.locator('.nn-measures:visible b').allTextContents(), [
      '1',
      '3',
      '0',
      '4',
      '0',
      '4',
      '1',
      '3',
    ])
    await tab('Tokens')
    assert.equal(await bench.getByLabel('Message', { exact: true }).inputValue(), 'A train')
    await tab('Response map')
    await bench.getByLabel('Experiment').selectOption('69')
    await checkWidth(page)
    console.log('PASS ten interactive language tools on narrow screens')
  } finally {
    await page.close()
  }
}
async function reading() {
  const page = await open(wide)
  await page.goto(url + '#courses')
  await page.getByRole('searchbox').fill('Natural Language Processing')
  for (const course of [nlp])
    await page.locator('.ready').getByText(course.title, { exact: true }).waitFor()
  await page.locator('.ready').getByText(nlp.title).click()
  await page.waitForURL(url + '#' + nlp.path)
  await page.locator('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), nlp.title + ' · BitLearn')
  assert.equal(await page.locator('.unit').count(), 10)
  assert.equal(await page.locator('vite-error-overlay').count(), 0)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await click('Start course')
  await click('Bookmark lesson')
  await cross(page, url, nlp, async (on, lesson) => {
    await on.setViewportSize(lesson.step % 3 === 1 ? phone : wide)
    if (lesson.id === 2566) {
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

      await press('Tokens')
      await on.getByLabel('Message', { exact: true }).fill('🚆 café')
      await press('café')
      await on.getByText('5 → 10', { exact: true }).waitFor()
      await press('NFD')
      await on.getByText('5 → 11', { exact: true }).waitFor()
      await checkWidth(on)
      await on.setViewportSize(wide)
      await press('Response map')
      await walk(on, lesson, 5)
    } else await walk(on, lesson)
    await checkWidth(on)
  })
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/70 of 70/).waitFor()
  await click('Bookmarks')
  assert.equal(await page.locator('.row').count(), 1)
  await click('Completed')
  assert.equal(await page.locator('.row').count(), 70)
  await page.locator('.row').last().click()
  await page.waitForURL(url + '#lesson/2635/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: nlp.units[9] })
  await page.locator('.tree .pill').click()
  await page.waitForURL(url + '#lesson/2629')
  await page.close()
  console.log('PASS 70 offline nlp lessons, practice, bookmarks and concept map')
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
  await Promise.all([reading(), studio(), interviews(nlp, designs, 'nlp', 'NLP interview guide')])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
