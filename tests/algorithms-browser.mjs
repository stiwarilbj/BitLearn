import { cross, harmless, launch, walk } from './solve.mjs'
import { interviewTour } from './interview-tour.mjs'
import assert from 'node:assert/strict'
import { algorithms as course } from '../src/courses.ts'
import { algorithmsUnits } from '../src/algorithms/course.ts'
import { cases } from '../src/algorithms/cases.ts'
import { taught } from '../src/algorithms/pages/index.ts'
import { pagesOf } from '../src/read/screens.ts'
const url = process.argv[2] || 'http://127.0.0.1:4173/'
const browser = await launch()
const errors = []
const watch = (page) => {
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (['warning', 'error'].includes(e.type()) && !harmless(e.text()))
      errors.push(e.text().slice(0, 150))
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  page.setDefaultTimeout(12000)
  return page
}
const checkWidth = async (on) =>
  assert(
    await on.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    on.url() + ' too wide',
  )
const wide = { width: 1280, height: 800 },
  phone = { width: 390, height: 844 }

// All lessons without a network, from the course page to the review list
async function reading() {
  const page = watch(await (await browser.newContext({ viewport: wide })).newPage())
  const loc = (s) => page.locator(s)
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await page.goto(url + '#courses')
  await page.getByRole('searchbox').fill('Algorithms 1')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), course.title + ' · BitLearn')
  assert.equal(await loc('vite-error-overlay,[data-nextjs-dialog-overlay]').count(), 0)
  assert.equal(await loc('.unit').count(), 14)
  await click('Start course')
  await click('Bookmark lesson')
  // Every third lesson is read on a small screen.
  await cross(page, url, course, async (on, l) => {
    const small = l.step % 3 === 1
    if (small) await on.setViewportSize(phone)
    await walk(on, l)
    await checkWidth(on)
    if (small) await on.setViewportSize(wide)
  })
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/111 of 111/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('Completed')
  assert.equal(await loc('.row').count(), 111)
  await loc('.row').last().click()
  await page.waitForURL(/#lesson\/\d+\/practice$/)
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: algorithmsUnits[1] })
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/2991')
}
async function interviews(part) {
  const viewport = part ? phone : wide
  const page = watch(await (await browser.newContext({ viewport })).newPage())
  const guide = 'Algorithms interview guide'
  await interviewTour({ page, url, cases, guide, path: 'algorithms', checkWidth, part })
}
// Pressing, moving and choosing without a mouse
async function keyboard() {
  const page = watch(await (await browser.newContext({ viewport: wide })).newPage())
  const sim = page.locator('.sim')
  const open = async (id) => {
    const [first] = pagesOf(taught[id]).filter((p) => p.act?.touch === 'sim')
    await page.goto('about:blank')
    await page.goto(url + '#lesson/' + id)
    while (!(await page.getByRole('heading', { name: first.title, exact: true }).count())) {
      await page.locator('.checkbar .pill:enabled').click()
      await page.waitForTimeout(120)
    }
  }
  const press = async (key, times = 1) => {
    for (let i = 0; i < times; i++) await page.keyboard.press(key)
  }
  // Whatever it is, a name is enough to find it.
  const focus = (name) =>
    sim
      .getByRole('button', { name })
      .or(sim.getByRole('checkbox', { name }))
      .or(sim.getByRole('radio', { name }))
      .or(sim.getByRole('switch', { name }))
      .or(sim.getByRole('slider', { name }))
      .or(sim.getByRole('textbox', { name }))
      .first()
      .focus()
  const reached = () => page.locator('.sim-goal.done').waitFor()
  const hit = async (...names) => {
    for (const name of names) {
      await focus(name)
      await press('Space')
    }
  }
  // A window over the days: its right edge moves first, then its left one.
  await open(3050)
  await focus('Right edge')
  await press('Space', 8)
  await focus('Left edge')
  await press('Space', 6)
  await reached()
  // The town is a picture, and its houses are buttons.
  await open(3062)
  for (const place of ['Office', 'Hall', 'Yard', 'Loft', 'Gate']) {
    await focus('Go to ' + place)
    await press('Enter')
  }
  await reached()
  // Ropes between lamps: one comes off, and the others go up.
  await open(3074)
  await hit(
    'Take off EF',
    'Hang up CD',
    'Hang up AC',
    'Hang up DF',
    'Hang up AB',
    'Hang up DE',
    'Hang up EG',
  )
  await reached()
  // A queen in every row
  await open(3079)
  for (const [i, place] of [2, 4, 6, 1, 3, 5].entries())
    await hit(`Queen in row ${i + 1}, place ${place}`)
  await reached()
  // A film of a search starts with Space, and ends by itself.
  await open(3067)
  await hit('+ distance', 'Play')
  await reached()
  // A word is typed, and “Compare” counts the changes.
  await open(3090)
  await focus('Your word')
  await press('ControlOrMeta+a')
  await page.keyboard.type('latin')
  await hit('Compare')
  await reached()
  // Every thing is either packed or left at home.
  await open(3092)
  await hit('Take the Coat', 'Leave the Drum', 'Take the Books', 'Leave the Lamp')
  await reached()
  await checkWidth(page)
}
// A program that calls itself is run, and then walked through step by step with the arrow keys.
async function replay() {
  const page = watch(await (await browser.newContext({ viewport: phone })).newPage())
  await page.goto(url + '#lesson/3018')
  const go = page.locator('.run').getByRole('button', { name: 'Run', exact: true })
  while (!(await go.count())) {
    await page.locator('.checkbar .pill:enabled').click()
    await page.waitForTimeout(120)
  }
  await go.click()
  const film = page.getByRole('region', { name: 'Step by step' })
  const slider = film.getByRole('slider', { name: 'Step' })
  await slider.focus()
  await page.keyboard.press('Home')
  const now = () => film.locator('.run-now').innerText()
  const before = await now()
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight')
  assert.notEqual(await now(), before)
  assert((await film.locator('.run-names dd').count()) > 0)
  await page.keyboard.press('End')
  assert.match(await now(), /^[\d,]+ steps in all$/)
  await film.getByRole('button', { name: 'Play the steps' }).focus()
  await page.keyboard.press('Enter')
  await film.getByRole('button', { name: 'Pause' }).click()
  await checkWidth(page)
}
try {
  await Promise.all([reading(), keyboard(), replay(), ...[0, 1].map(interviews)])
  assert.deepEqual(errors, [])
  console.log(
    `PASS 111 offline lessons, 7 simulators by keyboard, a replayed program, 14 interviews with their simulators`,
  )
} finally {
  await browser.close()
}
