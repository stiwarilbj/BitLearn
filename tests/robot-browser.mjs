import assert from 'node:assert/strict'
import { cross, harmless, launch, walk } from './solve.mjs'
import { interviewTour } from './interview-tour.mjs'
import { robot } from '../src/courses.ts'
import { cases as designs, homes as links } from '../src/robot/cases.ts'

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
async function studio() {
  const page = await open(phone)
  try {
    await page.goto(url + '#labs/sim-robotStudio')
    const bench = page.locator('.robot-lab')
    const press = (name) => bench.getByRole('button', { name, exact: true }).click()
    const slide = (name, v) => bench.getByRole('slider', { name, exact: true }).fill(String(v))
    const tab = async (name) => {
      await checkWidth(page)
      await press(name)
    }
    const stats = () => bench.locator('.nn-measures:visible b').allTextContents()
    const note = () => bench.locator('.robot-note:visible').innerText()
    await tab('Signals')
    await slide('First poll', 4)
    assert.match(await note(), /All four/)
    await tab('Scope')
    assert.deepEqual(await stats(), ['9', '10', '1'])
    await press('Show alias')
    assert.equal((await stats())[0], '1')
    await press('Replay 9 Hz')
    await press('Oversample')
    assert.equal((await stats())[2], '9')
    await tab('Buffer')
    await press('Burst 6')
    await press('Read 2')
    await press('Burst 6')
    assert.deepEqual(await stats(), ['7', '3', '13'])
    await press('Drain')
    assert.match(await note(), /2 → 3 → 4 → 5 → 6 → 7 → 8 → 9/)
    await tab('Tasks')
    assert.match(await note(), /missed at tick 30/)
    await press('Preemptive')
    assert.equal((await stats())[1], '0')
    await tab('Rover')
    await press('Pivot')
    assert.match(await note(), /spins/)
    await press('Straight')
    assert.deepEqual(await stats(), ['36', '0', '0'])
    await press('Arc')
    await press('Play')
    await page.waitForFunction(
      () => +document.querySelector('input[aria-label="Seconds"]').value > 3,
    )
    await press('Pause')
    await press('Rewind')
    assert.deepEqual(await stats(), ['0', '0', '0'])
    await tab('Arm')
    const angle = +(await stats())[2]
    await press('Negative elbow')
    assert.equal(+(await stats())[2], -angle)
    assert.match(await note(), /Tip at \(5, 4\)/)
    await press('Near base')
    assert.match(await note(), /Unreachable/)
    await press('Full stretch')
    assert.match(await note(), /Singular/)
    await press('Reach tray')
    await tab('Control')
    const high = +(await stats())[2]
    await press('Anti-windup')
    assert(+(await stats())[2] < high)
    await slide('Delay ticks', 4)
    assert(+(await stats())[2] > 0)
    await tab('Fusion')
    assert.match(await note(), /Accepted/)
    await press('Gate outliers')
    assert.match(await note(), /Rejected/)
    await press('Clean trace')
    assert.match(await note(), /Accepted/)
    await tab('Belief')
    await press('Landmark')
    assert.match(await note(), /Most likely/)
    await press('Move')
    await press('Empty')
    await press('Start over')
    assert.match(await note(), /Equal belief/)
    await tab('Routes')
    const first = await stats()
    await press('Dijkstra')
    assert.equal((await stats())[2], first[2])
    await press('Tile 54')
    assert.match(await note(), /No route/)
    await press('Clear obstacles')
    assert.equal((await stats())[2], '10')
    await press('Restart search')
    await press('Next cell')
    assert.equal((await stats())[0], '1')
    await press('Finish search')
    await press('A*')
    await press('Restore maze')
    assert.deepEqual(await stats(), first)
    await tab('Mission')
    await press('Survey')
    await press('Detour')
    assert.deepEqual(await stats(), ['22', '7', '0'])
    for (let i = 0; i < 7; i++) await press('Drive')
    await press('Dock')
    assert.match(await note(), /Docked with reserve intact/)
    await press('New mission')
    await tab('Signals')
    assert.match(await note(), /All four/)
    for (const name of [
      'Signals',
      'Scope',
      'Buffer',
      'Tasks',
      'Rover',
      'Arm',
      'Control',
      'Fusion',
      'Belief',
      'Routes',
      'Mission',
    ]) {
      await tab(name)
      const panel = bench.locator('.robot-inspect:visible')
      await panel.locator('summary').click()
      assert((await panel.locator('pre').innerText()).length > 5)
      await checkWidth(page)
      await panel.locator('summary').click()
      const overlaps = await bench.locator('.robot-chart:visible').evaluateAll((svgs) =>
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
    await bench.getByLabel('Experiment').selectOption('87')
    await checkWidth(page)
    console.log('PASS eleven interactive Robot tools on narrow screens')
  } finally {
    await page.close()
  }
}
async function reading() {
  const page = await open(wide)
  await page.goto(url + '#courses')
  await page.getByRole('searchbox').fill('Robotics and Embedded Systems')
  for (const course of [robot])
    await page.locator('.ready').getByText(course.title, { exact: true }).waitFor()
  await page.locator('.ready').getByText(robot.title).click()
  await page.waitForURL(url + '#' + robot.path)
  await page.locator('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), robot.title + ' · BitLearn')
  assert.equal(await page.locator('.unit').count(), 11)
  assert.equal(await page.locator('vite-error-overlay').count(), 0)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await click('Start course')
  await click('Bookmark lesson')
  await cross(page, url, robot, async (on, lesson) => {
    await on.setViewportSize(lesson.step % 3 === 1 ? phone : wide)
    if (lesson.id === 2773) {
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

      await press('Signals')
      await on.getByRole('slider', { name: 'First poll', exact: true }).fill('4')
      assert.match(await on.locator('.robot-note:visible').innerText(), /All four/)
      await checkWidth(on)
      await on.setViewportSize(wide)
      await press('Response map')
      await walk(on, lesson, 5)
    } else await walk(on, lesson)
    await checkWidth(on)
  })
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/88 of 88/).waitFor()
  await click('Bookmarks')
  assert.equal(await page.locator('.row').count(), 1)
  await click('Completed')
  assert.equal(await page.locator('.row').count(), 88)
  await page.locator('.row').last().click()
  await page.waitForURL(url + '#lesson/2860/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: robot.units[10] })
  await page.locator('.tree .pill').click()
  await page.waitForURL(url + '#lesson/2853')
  await page.close()
  console.log('PASS 88 offline robot lessons, practice, bookmarks and concept map')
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
  console.log('PASS 11 interviews with working simulators and lesson links in ' + course.title)
}
try {
  await Promise.all([
    reading(),
    studio(),
    interviews(robot, designs, 'robot', 'Robot interview guide'),
  ])
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
