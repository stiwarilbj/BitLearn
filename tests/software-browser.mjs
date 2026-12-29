import assert from 'node:assert/strict'
import { cross, harmless, launch, walk } from './solve.mjs'
import { interviewTour } from './interview-tour.mjs'
import { software } from '../src/courses.ts'
import { cases as designs } from '../src/software/cases.ts'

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
  await page.getByRole('searchbox').fill('Software Architecture')
  for (const course of [software])
    await page.locator('.ready').getByText(course.title, { exact: true }).waitFor()
  await page.locator('.ready').getByText(software.title).click()
  await page.waitForURL(url + '#' + software.path)
  await page.locator('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), software.title + ' · BitLearn')
  assert.equal(await page.locator('.unit').count(), 17)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await click('Start course')
  await click('Bookmark lesson')
  await cross(page, url, software, async (on, lesson) => {
    await on.setViewportSize(lesson.step % 3 === 1 ? phone : wide)
    if ([2126, 2129, 2190].includes(lesson.id)) {
      await walk(on, lesson, 0, 5)
      const button = (name) => on.getByRole('button', { name, exact: true }).click()
      if (lesson.id === 2126) {
        // The generic button layout once squeezed the queue bars down to zero width.
        await button('Inspect turn 3')
        await on.locator('.sa-detail').getByText('#3').waitFor()
        assert(
          await on
            .locator('.sa-surge i')
            .first()
            .evaluate((e) => e.getBoundingClientRect().width > 2),
        )
      } else if (lesson.id === 2129) {
        await button('Inspect period 9')
        await on.getByText(/Period 9 .*saves 6/).waitFor()
        await button('Follow slider')
      } else {
        await button('Compare')
        await button('Remember IDs')
        await button('Wait for gaps')
        await on.locator('.sa-pair').waitFor()
        const [old, live] = await on.locator('.sa-plans section').allInnerTexts()
        assert(old.includes('Remember IDs off') && live.includes('Remember IDs on'))
        await button('Reset design')
        await on.locator('.sa-pair').waitFor({ state: 'detached' })
      }
      await checkWidth(on)
      await walk(on, lesson, 5)
    } else await walk(on, lesson)
    await checkWidth(on)
  })
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/132 of 132/).waitFor()
  await click('Bookmarks')
  assert.equal(await page.locator('.row').count(), 1)
  await click('Completed')
  assert.equal(await page.locator('.row').count(), 132)
  await page.locator('.row').last().click()
  await page.waitForURL(url + '#lesson/2256/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: software.units[16] })
  await page.locator('.tree .pill').click()
  await page.waitForURL(url + '#lesson/2250')
  await page.close()
  console.log('PASS 132 offline architecture lessons, practice, bookmarks and concept map')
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
  console.log('PASS 17 interviews with working simulators and lesson links in ' + course.title)
}
try {
  await Promise.all([
    reading(),
    interviews(software, designs, 'software', 'Software architecture interview guide'),
  ])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
