import assert from 'node:assert/strict'
import { cross, harmless, launch, walk } from './solve.mjs'
import { interviewTour } from './interview-tour.mjs'
import { unix } from '../src/courses.ts'
import { cases as designs, homes as links } from '../src/unix/cases.ts'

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
    await page.goto(url + '#labs/sim-unixStudio')
    const bench = page.locator('.unix-lab')
    const press = (name) => bench.getByRole('button', { name, exact: true }).click()
    const slide = (name, v) => bench.getByRole('slider', { name, exact: true }).fill(String(v))
    const tab = async (name) => {
      await checkWidth(page)
      await press(name)
    }
    const stats = () => bench.locator('.nn-measures:visible b').allTextContents()
    const note = () => bench.locator('.unix-note:visible').innerText()
    await tab('Reads')
    await slide('Return cap', 3)
    await press('Run to EOF')
    assert.deepEqual(await stats(), ['7', '16', '0'])
    await tab('Children')
    await press('Fork child')
    await press('exec 21')
    await press('fail 21')
    assert.deepEqual(await stats(), ['20', '0', '1'])
    await press('wait 21')
    assert.match(await note(), /status 7/)
    await tab('Handles')
    await press('Read fd 3')
    await press('Read fd 4')
    assert.match(await note(), /DEF/)
    await press('Open twice')
    await press('Read fd 3')
    await press('Read fd 4')
    assert.match(await note(), /4 → ABC/)
    await tab('Links')
    await press('Unlink name')
    await press('Unlink name')
    assert.deepEqual(await stats(), ['0', '1', '8'])
    await press('Close reader')
    assert.equal((await stats())[2], '0')
    await tab('Pipes')
    for (let i = 0; i < 4; i++) await press('Send pair')
    assert.match(await note(), /Blocked/)
    await press('Close writer')
    for (let i = 0; i < 4; i++) await press('Read pair')
    assert.match(await note(), /Waiting/)
    await press('Close writer')
    await press('Read pair')
    assert.match(await note(), /EOF/)
    await tab('CPU')
    await slide('Weight A', 1)
    assert.equal((await stats())[0], '6')
    await press('Sleep B on ticks 5–10')
    assert.equal((await stats())[0], '8')
    await tab('Pages')
    await press('Write 3')
    await press('Write 3')
    assert.deepEqual(await stats(), ['2', '7', '28'])
    await tab('Events')
    await press('Push 8 bytes')
    await press('Read 3 bytes')
    await press('Wait again')
    assert.match(await note(), /Stalled/)
    await press('Drain to EAGAIN')
    assert.equal((await stats())[0], '0')
    await press('Level')
    await press('Push 8 bytes')
    await press('Read 3 bytes')
    assert.equal((await stats())[1], 'Ready')
    await tab('Modes')
    await press('Mask Others r')
    assert.match(await bench.innerText(), /Created · 0640/)
    await press('Private directory')
    assert.match(await bench.innerText(), /Created · 0700/)
    await tab('Quota')
    assert.equal((await stats())[2], '85')
    await slide('Busy workers', 1)
    assert.equal((await stats())[2], '40')
    await tab('Pages')
    assert.deepEqual(await stats(), ['2', '7', '28'])
    for (const name of [
      'Reads',
      'Children',
      'Handles',
      'Links',
      'Pipes',
      'CPU',
      'Pages',
      'Events',
      'Modes',
      'Quota',
    ]) {
      await tab(name)
      const panel = bench.locator('.unix-inspect:visible')
      await panel.locator('summary').click()
      assert((await panel.locator('pre').innerText()).length > 5)
      await checkWidth(page)
      await panel.locator('summary').click()
      const overlaps = await bench.locator('.unix-chart:visible').evaluateAll((svgs) =>
        svgs.flatMap((svg) => {
          const boxes = [...svg.querySelectorAll('text')].map((t) => t.getBBox())
          return boxes.filter((a, i) =>
            boxes
              .slice(i + 1)
              .some(
                (b) =>
                  Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > 1 &&
                  Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > 1,
              ),
          )
        }),
      )
      assert.equal(overlaps.length, 0, name + ' labels overlap')
    }
    await tab('Response map')
    await bench.getByLabel('Experiment').selectOption('49')
    await checkWidth(page)
    console.log('PASS ten interactive Unix tools on narrow screens')
  } finally {
    await page.close()
  }
}
async function reading() {
  const page = await open(wide)
  await page.goto(url + '#courses')
  await page.getByRole('searchbox').fill('Linux and Unix Internals')
  for (const course of [unix])
    await page.locator('.ready').getByText(course.title, { exact: true }).waitFor()
  await page.locator('.ready').getByText(unix.title).click()
  await page.waitForURL(url + '#' + unix.path)
  await page.locator('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), unix.title + ' · BitLearn')
  assert.equal(await page.locator('.unit').count(), 10)
  assert.equal(await page.locator('vite-error-overlay').count(), 0)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await click('Start course')
  await click('Bookmark lesson')
  await cross(page, url, unix, async (on, lesson) => {
    await on.setViewportSize(lesson.step % 3 === 1 ? phone : wide)
    if (lesson.id === 2723) {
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

      await press('Reads')
      await press('Run to EOF')
      assert.match(await on.locator('.unix-note:visible').innerText(), /EOF/)
      await press('Rewind')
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
  await page.waitForURL(url + '#lesson/2772/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: unix.units[9] })
  await page.locator('.tree .pill').click()
  await page.waitForURL(url + '#lesson/2768')
  await page.close()
  console.log('PASS 50 offline unix lessons, practice, bookmarks and concept map')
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
  await Promise.all([reading(), studio(), interviews(unix, designs, 'unix', 'Unix interview guide')])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
