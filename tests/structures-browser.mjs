import { cross, harmless, launch, walk } from './solve.mjs'
import { interviewTour } from './interview-tour.mjs'
import assert from 'node:assert/strict'
import { structures as course } from '../src/courses.ts'
import { structuresUnits } from '../src/structures/course.ts'
import { cases } from '../src/structures/cases.ts'
import { taught } from '../src/structures/pages/index.ts'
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
  await page.getByRole('searchbox').fill('Data Structures')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), course.title + ' · BitLearn')
  assert.equal(await loc('vite-error-overlay,[data-nextjs-dialog-overlay]').count(), 0)
  assert.equal(await loc('.unit').count(), 15)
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
  await page.getByText(/122 of 122/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('Completed')
  assert.equal(await loc('.row').count(), 122)
  await loc('.row').last().click()
  await page.waitForURL(/#lesson\/\d+\/practice$/)
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: structuresUnits[1] })
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/2869')
}
async function interviews(part) {
  const viewport = part ? phone : wide
  const page = watch(await (await browser.newContext({ viewport })).newPage())
  const guide = 'Data structures interview guide'
  await interviewTour({ page, url, cases, guide, path: 'structures', checkWidth, part })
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
  // Names become doors. Each one is typed, and Enter puts it away.
  await open(2893)
  for (const name of ['hat', 'key', 'ring', 'lamp']) {
    await focus('A name')
    await press('ControlOrMeta+a')
    await page.keyboard.type(name)
    await press('Enter')
  }
  await reached()
  // Fifteen tags that grow into a tree with four floors
  await open(2916)
  await hit('always the middle first')
  await focus(/^Tags/)
  while ((await sim.getByRole('slider', { name: /^Tags/ }).inputValue()) < 15) await press('ArrowRight')
  await reached()
  // A chain of seven is turned into a tree. The numbers in the picture are buttons.
  await open(2917)
  await hit('Lift 2', 'Lift 4', 'Lift 4', 'Lift 6')
  await reached()
  // What has to be done first? Only what’s ready can be pressed.
  await open(2957)
  await sim.getByRole('button', { name: 'Do Unlock' }).waitFor()
  assert.equal(await sim.getByRole('button', { name: /^Do / }).count(), 1)
  for (const task of ['Unlock', 'Lights', 'Bags', 'Coffee', 'Mail', 'Sort', 'Tag', 'Open']) {
    await focus('Do ' + task)
    await press('Enter')
  }
  await reached()
  // Flipping the address of a parcel
  await open(2938)
  await hit('Flip switch 1', 'Flip switch 3', 'Flip switch 2', 'Flip switch 3')
  await reached()
  // A value with two digits counts once, and only after Enter.
  await open(2932)
  await focus('Your own value, from 1 to 99')
  await page.keyboard.type('35')
  await press('Enter')
  await sim.getByText('35', { exact: true }).first().waitFor()
  assert.equal(await sim.locator('svg').getByText('3', { exact: true }).count(), 0)
  // A drawer that’s too full is split.
  await open(2975)
  for (const n of ['50', '70', '90']) {
    await focus(/^A number/)
    await press('ControlOrMeta+a')
    await page.keyboard.type(n)
    await press('Enter')
  }
  await reached()
  await checkWidth(page)
}
try {
  await Promise.all([reading(), keyboard(), ...[0, 1].map(interviews)])
  assert.deepEqual(errors, [])
  console.log(`PASS 122 offline lessons, 7 simulators by keyboard, 15 interviews with their simulators`)
} finally {
  await browser.close()
}
