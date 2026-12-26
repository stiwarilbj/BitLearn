import { cross, harmless, launch, walk } from './solve.mjs'
import { exerciseSim } from './sim-play.mjs'
import assert from 'node:assert/strict'
import { harbor as course } from '../src/courses.ts'
import { harborUnits } from '../src/docker/course.ts'
import { cases } from '../src/docker/cases.ts'
import { taught } from '../src/docker/pages/index.ts'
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
  await page.getByRole('searchbox').fill('Docker and Kubernetes')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), 'Docker and Kubernetes · BitLearn')
  assert.equal(await loc('vite-error-overlay,[data-nextjs-dialog-overlay]').count(), 0)
  assert.equal(await loc('.unit').count(), 3)
  await click('Start course')
  await click('Bookmark lesson')
  // Two lessons of each unit are read on a small screen.
  await cross(page, url, course, async (on, l) => {
    const small = l.step % 3 === 1
    if (small) await on.setViewportSize(phone)
    await walk(on, l)
    await checkWidth(on)
    if (small) await on.setViewportSize(wide)
  })
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/18 of 18/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('Completed')
  assert.equal(await loc('.row').count(), 18)
  await loc('.row').last().click()
  await page.waitForURL(/#lesson\/\d+\/practice$/)
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: harborUnits[1] })
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/1639')
}
// A sketch is a terminal, a note, a chart, a few lines of a recipe or a drawn screen.
const sketches = '.iv-board :is(.sc, .rd-code, .rd-shell, .rd-note, svg:has(.rd-column))'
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
  await page.locator('.listitem').getByText('Docker and Kubernetes interview guide', { exact: true }).click()
  await page.waitForURL(url + '#labs/docker-0')
  if (small) await click('Use dark mode')
  for (const [n, c] of cases.entries()) {
    if (n % 2 !== part) continue
    await page.goto(url + '#labs/docker-' + n)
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
  // Three boxes from one image, typed into the terminal
  await open(1633)
  for (const line of [
    'docker run -d -p 8080:3000 bees/hives:1',
    'docker run -d -p 8081:3000 bees/hives:1',
    'docker run -d -p 8082:3000 bees/hives:1',
    'docker rm -f $(docker ps -aq)',
  ]) {
    await focus('Command')
    await page.keyboard.type(line)
    await press('Enter')
  }
  await reached()
  // Plugging three containers together
  await open(1637)
  for (const name of [/api:3000/, /^Door of db/, /^api on back/, /^db on back/, /^db on front/]) {
    await focus(name)
    await press('Space')
  }
  await reached()
  // A machine for every pod
  await open(1642)
  for (const name of [/^0.5 CPU/, /^video may/, /^Spread web/]) {
    await focus(name)
    await press('Space')
  }
  await focus(/^Step/)
  await press('Enter', 8)
  await reached()
  // Four holes in a punch card
  await open(1648)
  for (const name of [
    /^the room/,
    /^Close all holes/,
    'get deployments',
    'patch deployments',
    'list pods',
    'get pods log',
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
  console.log(`PASS 18 offline lessons, 4 simulators by keyboard, 6 interviews with their simulators`)
} finally {
  await browser.close()
}
