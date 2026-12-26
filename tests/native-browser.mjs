import { cross, harmless, launch, walk } from './solve.mjs'
import { exerciseSim } from './sim-play.mjs'
import assert from 'node:assert/strict'
import { native as course } from '../src/courses.ts'
import { nativeUnits } from '../src/native/course.ts'
import { cases } from '../src/native/cases.ts'
import { taught } from '../src/native/pages/index.ts'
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
  await page.getByRole('searchbox').fill('Cloud-Native Architecture')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), 'Cloud-Native Architecture · BitLearn')
  assert.equal(await loc('vite-error-overlay,[data-nextjs-dialog-overlay]').count(), 0)
  assert.equal(await loc('.unit').count(), 7)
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
  await page.getByText(/52 of 52/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('Completed')
  assert.equal(await loc('.row').count(), 52)
  await loc('.row').last().click()
  await page.waitForURL(/#lesson\/\d+\/practice$/)
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: nativeUnits[1] })
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/1659')
}
// A sketch is a terminal, a note, a chart, a letter, a table, a few lines of code or a drawn screen.
const sketches = '.iv-sketch'
// Every interview from the first question to the simulator at the end
async function interviews(part) {
  const small = part % 2 === 1
  const page = watch(await (await browser.newContext({ viewport: small ? phone : wide })).newPage())
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  // *Emphasis* and `code` are shown without their marks.
  const see = (text) =>
    page
      .getByText(text.replace(/\*([^*]+)\*/g, '$1').replaceAll('`', ''), { exact: true })
      .first()
      .waitFor()
  await page.goto(url + '#labs')
  await page.locator('.listitem').getByText('Cloud-native interview guide', { exact: true }).click()
  await page.waitForURL(url + '#labs/native-0')
  if (small) await click('Use dark mode')
  for (const [n, c] of cases.entries()) {
    if (n % 2 !== part) continue
    await page.goto(url + '#labs/native-' + n)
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
  // Three habits that save a bad day
  await open(1651)
  for (const name of [/^Keeps baskets outside/, /^Runs as three copies/, /^Starts in ten seconds/]) {
    await focus(name)
    await press('Space')
  }
  await reached()
  // Nine jobs in three colors
  await open(1654)
  for (const [name, times] of [
    [/^Cards/, 2],
    [/^Search/, 1],
    [/^Payment/, 1],
    [/^Refund/, 2],
    [/^Stock/, 2],
    [/^Calendar/, 1],
  ]) {
    await focus(name)
    await press('Space', times)
  }
  await reached()
  // One byte fewer for a small number
  await open(1660)
  for (const name of [/1 to 6/, /number 3 on a list/, /a new number/]) {
    await focus(name)
    await press('Space')
  }
  await reached()
  // A conductor takes everything back
  await open(1671)
  await focus(/a conductor/)
  await press('Space')
  await focus(/^Step/)
  await press('Enter', 7)
  await reached()
  // Rules with one exception
  await open(1691)
  for (const name of [
    /^No “latest”/,
    /^Nobody runs as root/,
    /^Everybody says how much memory/,
    /^At least two copies/,
    /^Exception/,
    /don’t let it in/,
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
  console.log(`PASS 52 offline lessons, 5 simulators by keyboard, 7 interviews with their simulators`)
} finally {
  await browser.close()
}
