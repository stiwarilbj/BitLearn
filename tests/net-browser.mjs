import { cross, launch, walk } from './solve.mjs'
import { exerciseSim } from './sim-play.mjs'
import assert from 'node:assert/strict'
import { internet as course } from '../src/courses.ts'
import { netUnits } from '../src/net/course.ts'
import { cases } from '../src/net/cases.ts'
import { taught } from '../src/net/pages/index.ts'
import { phases } from '../src/interview/model.ts'
import { pagesOf } from '../src/read/screens.ts'
import { repaired } from '../src/run/model.ts'
const url = process.argv[2] || 'http://127.0.0.1:4173/'
const browser = await launch()
const errors = []
const watch = (page) => {
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (['warning', 'error'].includes(e.type())) errors.push(e.text().slice(0, 150))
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
  await page.getByRole('searchbox').fill('Internet Fund')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), 'Internet Fundamentals · BitLearn')
  assert.equal(await loc('vite-error-overlay,[data-nextjs-dialog-overlay]').count(), 0)
  assert.equal(await loc('.unit').count(), 7)
  await click('Start course')
  await click('Bookmark lesson')
  // One lesson of each unit is read on a small screen.
  await cross(page, url, course, async (on, l) => {
    const small = course.lessons.indexOf(l) % 8 === 6
    if (small) await on.setViewportSize(phone)
    await walk(on, l)
    await checkWidth(on)
    if (small) await on.setViewportSize(wide)
  })
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/56 of 56/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('Completed')
  assert.equal(await loc('.row').count(), 56)
  await loc('.row').last().click()
  await page.waitForURL(/#lesson\/\d+\/practice$/)
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: netUnits[3] })
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/1289')
}
// A sketch is a drawn screen, a terminal, or a letter with its answer.
const sketches = '.iv-board :is(.sc, .rd-shell, .rd-letter)'
// Every interview from the first question to the simulator at the end
async function interviews(part) {
  const small = part % 2 === 1
  const page = watch(await (await browser.newContext({ viewport: small ? phone : wide })).newPage())
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  // *Emphasis* is shown without its stars.
  const see = (text) =>
    page
      .getByText(text.replace(/\*([^*]+)\*/g, '$1'), { exact: true })
      .first()
      .waitFor()
  await page.goto(url + '#labs')
  await page.locator('.listitem').getByText('Internet interview guide', { exact: true }).click()
  await page.waitForURL(url + '#labs/net-0')
  if (small) await click('Use dark mode')
  for (const [n, c] of cases.entries()) {
    if (n % 3 !== part) continue
    await page.goto(url + '#labs/net-' + n)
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
// The live pages: they show what's wrong before the change, and redraw while somebody types.
async function live() {
  const page = watch(await (await browser.newContext({ viewport: wide })).newPage())
  for (const [id, lesson] of Object.entries(taught)) {
    if (!pagesOf(lesson).some((p) => p.act?.lang === 'html')) continue
    await page.goto('about:blank')
    await page.goto(url + '#lesson/' + id)
    for (const p of pagesOf(lesson)) {
      await page.getByRole('heading', { name: p.title, exact: true }).waitFor()
      if (p.act?.lang !== 'html') {
        await page.locator('.checkbar .pill:enabled').click()
        continue
      }
      const out = page.locator('.run-screen .run-out')
      await out.first().waitFor()
      const all = async () => (await out.allInnerTexts()).join('\n')
      assert(!(await all()).includes(p.act.want), p.title + ' is solved before the change')
      await page.locator('.run-editor textarea').fill(repaired(p.act))
      await out.getByText(p.act.want).first().waitFor()
      pagesSeen++
      await page.locator('.checkbar .pill:enabled').click()
    }
  }
}
let pagesSeen = 0
// Moving, aiming and pinching without a mouse
async function keyboard() {
  const page = watch(await (await browser.newContext({ viewport: wide })).newPage())
  const open = async (id) => {
    const [first] = pagesOf(taught[id]).filter((p) => p.act?.touch === 'sim')
    await page.goto('about:blank')
    await page.goto(url + '#lesson/' + id)
    while (!(await page.getByRole('heading', { name: first.title, exact: true }).count())) {
      await page.locator('.checkbar .pill:enabled').click()
      await page.waitForTimeout(120)
    }
  }
  const press = async (key, times) => {
    for (let i = 0; i < times; i++) await page.keyboard.press(key)
  }
  const reached = () => page.locator('.sim-goal.done').waitFor()
  // The router moves from square to square with the arrow keys, and Enter puts it down.
  await open(1269)
  const squares = page.getByRole('button', { name: /^Put it at column/ })
  await squares.first().focus()
  const wanted = 'Put it at column 5, row 7'
  const here = () => page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '')
  for (let i = 0; i < 24 && (await here()) !== wanted; i++) {
    const [column, row] = (await here()).match(/\d+/g).map(Number)
    await press(
      column < 5 ? 'ArrowRight' : column > 5 ? 'ArrowLeft' : row < 7 ? 'ArrowDown' : 'ArrowUp',
      1,
    )
  }
  assert.equal(await here(), wanted)
  await press('Enter', 1)
  await reached()
  // A letter to a server, typed letter by letter
  await open(1297)
  await page.getByRole('textbox').first().focus()
  await press('ControlOrMeta+a', 1)
  await page.keyboard.type('GET / HTTP/1.1\nHost: tea.example\nAccept-Language: es\n\n')
  await page.getByRole('button', { name: 'Send', exact: true }).focus()
  await press('Enter', 1)
  await reached()
  // Copies around the world with Space
  await open(1315)
  for (const city of ['New York', 'São Paulo', 'Singapore']) {
    await page.getByRole('button', { name: 'Put a copy in ' + city }).focus()
    await press('Space', 1)
    await page.getByRole('button', { name: 'Take away the copy in ' + city }).waitFor()
  }
  await checkWidth(page)
}
try {
  await Promise.all([reading(), live(), keyboard(), ...[0, 1, 2].map(interviews)])
  assert.deepEqual(errors, [])
  assert.equal(pagesSeen, 1)
  console.log(
    `PASS 56 offline lessons, 1 live web page, 3 simulators by keyboard, 7 interviews with their simulators`,
  )
} finally {
  await browser.close()
}
