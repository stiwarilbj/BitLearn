import assert from 'node:assert/strict'
import { cross, harmless, launch, walk } from './solve.mjs'
import { checkCluster } from './cluster-browser.mjs'
import { interviewTour } from './interview-tour.mjs'
import { blueprints, systems } from '../src/courses.ts'
import { cases as designs } from '../src/blueprint/cases.ts'
import { cases as incidents } from '../src/systems/cases.ts'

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
  await page.getByRole('searchbox').fill('Distributed Systems')
  for (const course of [systems, blueprints])
    await page.locator('.ready').getByText(course.title, { exact: true }).waitFor()
  await page.locator('.ready').getByText(blueprints.title).click()
  await page.waitForURL(url + '#' + blueprints.path)
  await page.locator('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), blueprints.title + ' · BitLearn')
  assert.equal(await page.locator('.unit').count(), 14)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await click('Start course')
  await click('Bookmark lesson')
  await cross(page, url, blueprints, async (on, lesson) => {
    await on.setViewportSize(lesson.step % 3 === 1 ? phone : wide)
    await walk(on, lesson)
    await checkWidth(on)
  })
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/111 of 111/).waitFor()
  await click('Bookmarks')
  assert.equal(await page.locator('.row').count(), 1)
  await click('Completed')
  assert.equal(await page.locator('.row').count(), 111)
  await page.locator('.row').last().click()
  await page.waitForURL(url + '#lesson/2124/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: blueprints.units[13] })
  await page.locator('.tree .pill').click()
  await page.waitForURL(url + '#lesson/2118')
  await page.close()
  console.log('PASS 111 offline architecture lessons, practice, bookmarks and concept map')
}

async function interviews(course, cases, path, guide) {
  const homes = course.units.map((_, i) => course.lessons.find((l) => l.unit === i && l.last).id)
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
  console.log('PASS 14 interviews with working simulators and lesson links in ' + course.title)
}
try {
  const editor = await open(phone)
  await checkCluster(editor, url)
  await editor.close()
  await Promise.all([
    reading(),
    interviews(systems, incidents, 'systems', 'Distributed systems interview guide'),
    interviews(blueprints, designs, 'blueprint', 'System architecture interview guide'),
  ])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
