import { cross, harmless, launch, walk } from './solve.mjs'
import { exerciseSim } from './sim-play.mjs'
import assert from 'node:assert/strict'
import { pipelines as course } from '../src/courses.ts'
import { cicdUnits } from '../src/cicd/course.ts'
import { cases } from '../src/cicd/cases.ts'
import { taught } from '../src/cicd/pages/index.ts'
import { phases } from '../src/interview/model.ts'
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
  await page.getByRole('searchbox').fill('CI/CD')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), 'CI/CD · BitLearn')
  assert.equal(await loc('vite-error-overlay,[data-nextjs-dialog-overlay]').count(), 0)
  assert.equal(await loc('.unit').count(), 6)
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
  await page.getByText(/48 of 48/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('Completed')
  assert.equal(await loc('.row').count(), 48)
  await loc('.row').last().click()
  await page.waitForURL(/#lesson\/\d+\/practice$/)
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: cicdUnits[1] })
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/1941')
}
// A sketch is a terminal, a note, a chart, a letter, a table, a few lines of code or a drawn screen.
const sketches = '.iv-sketch'
const plain = (text) =>
  text.replace(/(`[^`]*`)|\*([^*]+)\*/g, (_, code, loud) => code ?? loud).replaceAll('`', '')
// Every interview from the first question to the simulator at the end
async function interviews(part) {
  const small = part % 2 === 1
  const page = watch(await (await browser.newContext({ viewport: small ? phone : wide })).newPage())
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  // *Emphasis* and `code` are shown without their marks.
  const see = (text) => page.getByText(plain(text), { exact: true }).first().waitFor()
  await page.goto(url + '#labs')
  await page.locator('.listitem').getByText('CI/CD interview guide', { exact: true }).click()
  await page.waitForURL(url + '#labs/cicd-0')
  if (small) await click('Use dark mode')
  for (const [n, c] of cases.entries()) {
    if (n % 2 !== part) continue
    await page.goto(url + '#labs/cicd-' + n)
    await page.getByRole('heading', { name: c.title }).waitFor()
    await see(c.brief)
    for (const [ask, reply] of c.asks) {
      await click(ask)
      await see(reply)
    }
    await see('Now you know enough to calculate.')
    await checkWidth(page)
    await click('Next: Calculate')
    for (const [i, d] of c.dials.entries()) {
      await page.getByRole('slider', { name: d.name, exact: true }).first().fill(String(d.max))
      const now = c.dials.map((x, k) => (k <= i ? x.max : x.start))
      for (const [, value] of c.math(now))
        await page.locator('.iv-sums dd').getByText(value).first().waitFor()
    }
    await checkWidth(page)
    await click('Next: Draw')
    for (const [i, [name, text, parts, arrows]] of c.steps.entries()) {
      if (i) await click('Add the next part')
      await see(name)
      await see(text)
      assert.equal(await page.locator('.rd-wire .later').count(), c.plan.nodes.length - parts)
      assert.equal(await page.locator('.rd-wire li').count(), arrows)
      // Each step has its own sketch of the screen.
      assert.equal(await page.locator(sketches).count(), 1)
    }
    await checkWidth(page)
    await click('Next: Trouble')
    for (const t of c.twists) {
      await click(t.name)
      await see(t.ask)
      await see(t.strong)
      assert.equal(await page.locator(sketches).count(), 1)
    }
    await click('Next: Last questions')
    for (const [ask] of c.more) await page.locator('summary').getByText(ask, { exact: true }).click()
    assert.equal(await page.locator('.iv-phase details[open]').count(), c.more.length)
    assert.equal(await page.locator('.rd-cheat dl > div').count(), c.sheet.rows.length)
    await checkWidth(page)
    await exerciseSim(page, 'interview', c.title, c.model).catch((e) => {
      throw Error(c.title + ' ' + e.message)
    })
    await checkWidth(page)
    // The timeline leads back to every part of the talk.
    for (const [label] of phases)
      await page.locator('.iv-time button').getByText(label, { exact: true }).click()
  }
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
  // A red main line: take the change back, although the repair would take 90 minutes
  await open(1938)
  await focus(/^Take the change back/)
  await press('Space')
  await focus('Minutes to find and mend it')
  while ((await sim.getByRole('slider', { name: 'Minutes to find and mend it' }).inputValue()) < 90)
    await press('ArrowRight')
  await reached()
  // A pile for six helpers, with the longest file cut into pieces
  await open(1953)
  for (const name of [/^the long ones first/, /^Cut the longest/]) {
    await focus(name)
    await press('Space')
  }
  await focus('Helpers')
  await press('End')
  await press('ArrowLeft', 2)
  await reached()
  // One cabin and three signs
  await open(1961)
  for (const name of [/^on a sign at the station/, /^refuses to start/, /^Sign: Summit/]) {
    await focus(name)
    await press('Space')
  }
  await reached()
  // Back or forward: four things that have to be ready before the trouble
  await open(1971)
  for (const name of [/^An alarm/, /^Yesterday/, /^Everybody may/, /^The table still/]) {
    await focus(name)
    await press('Space')
  }
  await reached()
  // The whole line, station by station
  await open(1980)
  for (const name of [
    /^Wait for a/,
    /^Style and/,
    /^Small tests/,
    /^Click through/,
    /^Test station/,
    /^First cabin/,
    /^Comes down/,
    /^Big tests/,
    /^Send twenty/,
  ]) {
    await focus(name)
    await press('Space')
  }
  await reached()
  await checkWidth(page)
}
try {
  await Promise.all([reading(), keyboard(), ...[0, 1].map(interviews)])
  assert.deepEqual(errors, [])
  console.log(`PASS 48 offline lessons, 5 simulators by keyboard, 6 interviews with their simulators`)
} finally {
  await browser.close()
}
