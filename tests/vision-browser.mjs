import assert from 'node:assert/strict'
import { cross, harmless, launch, walk } from './solve.mjs'
import { interviewTour } from './interview-tour.mjs'
import { vision } from '../src/courses.ts'
import { cases as designs, homes as links } from '../src/vision/cases.ts'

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
  await page.getByRole('searchbox').fill('Computer Vision')
  for (const course of [vision])
    await page.locator('.ready').getByText(course.title, { exact: true }).waitFor()
  await page.locator('.ready').getByText(vision.title).click()
  await page.waitForURL(url + '#' + vision.path)
  await page.locator('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), vision.title + ' · BitLearn')
  assert.equal(await page.locator('.unit').count(), 10)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await click('Start course')
  await click('Bookmark lesson')
  await cross(page, url, vision, async (on, lesson) => {
    await on.setViewportSize(lesson.step % 3 === 1 ? phone : wide)
    if (lesson.id === 2387) {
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
      await press('Image lab')
      const view = on.locator('.cv-photo canvas')
      const pixels = () => view.evaluate((canvas) => canvas.toDataURL())
      const start = await pixels()
      await on.getByRole('slider', { name: 'Reveal original' }).fill('0')
      for (const kind of ['Mask', 'Dilate', 'Erode', 'Sample', 'Posterize', 'Kernel']) {
        const before = await pixels()
        await press(kind)
        assert.notEqual(await pixels(), before, kind)
      }
      await press('Sharpen')
      const sharp = await pixels()
      await on.getByLabel('Weight 5', { exact: true }).fill('8')
      assert.notEqual(sharp, await pixels())
      await view.click()
      await on.locator('.nn-lab summary').click()
      await on.getByLabel('Local image').setInputFiles({
        name: 'preview.png',
        mimeType: 'image/png',
        buffer: Buffer.from(start.split(',')[1], 'base64'),
      })
      await press('Identity')
      await on.waitForFunction(
        (data) => document.querySelector('.cv-photo canvas').toDataURL() === data,
        start,
      )
      await press('Restore lighthouse')
      await on.setViewportSize(phone)
      await checkWidth(on)
      await on.setViewportSize(wide)
      await press('Stereo rig')
      await on.getByLabel('Buoy range').fill('800')
      await on.getByLabel('Lens spacing').fill('2')
      await on.getByText('Invalid', { exact: true }).waitFor()
      await press('Reset rig')
      await press('Box lab')
      const drawing = on.locator('.nn-lab svg[aria-label^="Three movable"]')
      const region = await drawing.boundingBox()
      await on.mouse.move(region.x + region.width * 0.27, region.y + region.height * 0.48)
      await on.mouse.down()
      await on.mouse.move(region.x + region.width * 0.5, region.y + region.height * 0.48)
      await on.mouse.up()
      assert(Number(await on.getByRole('slider', { name: 'Left', exact: true }).inputValue()) > 90)
      await press('Reset boxes')
      await on.getByText('Drop by A', { exact: true }).waitFor()
      await on.getByRole('slider', { name: 'Overlap limit' }).fill('100')
      assert.equal(await on.getByText('Keep', { exact: true }).count(), 3)
      await press('Response map')
      await walk(on, lesson, 5)
    } else await walk(on, lesson)
    await checkWidth(on)
  })
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/77 of 77/).waitFor()
  await click('Bookmarks')
  assert.equal(await page.locator('.row').count(), 1)
  await click('Completed')
  assert.equal(await page.locator('.row').count(), 77)
  await page.locator('.row').last().click()
  await page.waitForURL(url + '#lesson/2463/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: vision.units[9] })
  await page.locator('.tree .pill').click()
  await page.waitForURL(url + '#lesson/2457')
  await page.close()
  console.log('PASS 77 offline vision lessons, practice, bookmarks and concept map')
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
  await Promise.all([
    reading(),
    interviews(vision, designs, 'vision', 'Computer vision interview guide'),
  ])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
