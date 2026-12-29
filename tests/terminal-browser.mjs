import { cross, launch, walk } from './solve.mjs'
import { exerciseSim } from './sim-play.mjs'
import assert from 'node:assert/strict'
import { commands as course } from '../src/courses.ts'
import { terminalUnits } from '../src/terminal/course.ts'
import { cases } from '../src/terminal/cases.ts'
import { taught } from '../src/terminal/pages/index.ts'
import { phases } from '../src/interview/model.ts'
import { pagesOf } from '../src/read/screens.ts'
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
  await page.getByRole('searchbox').fill('Terminal')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), 'Terminal Commands · BitLearn')
  assert.equal(await loc('vite-error-overlay,[data-nextjs-dialog-overlay]').count(), 0)
  assert.equal(await loc('.unit').count(), 3)
  await click('Open chart')
  const dialog = page.getByRole('dialog', { name: 'Command chart' })
  assert.equal(await dialog.locator('tbody tr').count(), 144)
  await dialog.getByRole('searchbox').fill('grep')
  assert.equal(await dialog.locator('tbody th').first().innerText(), 'grep')
  await dialog.getByRole('button', { name: 'Search and select' }).first().click()
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('link', { name: 'Guide PDF' }).click(),
  ])
  assert.equal(await file.failure(), null)
  assert.equal(file.suggestedFilename(), 'BitLearn-search.pdf')
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await click('Start course')
  await click('Bookmark lesson')
  // One lesson of each unit is read on a small screen.
  await cross(page, url, course, async (on, l) => {
    const small = course.lessons.indexOf(l) % 8 === 6
    if (small) await on.setViewportSize(phone)
    if (l.id === 2257) {
      await on.getByRole('button', { name: 'Quick guide' }).click()
      assert.equal(await on.getByLabel('Choose a quick guide').inputValue(), 'shell')
      await on.getByRole('button', { name: 'Close command chart' }).click()
      assert.equal(on.url(), url + '#lesson/2257')
    }
    await walk(on, l)
    await checkWidth(on)
    if (small) await on.setViewportSize(wide)
  })
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/24 of 24/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('Completed')
  assert.equal(await loc('.row').count(), 24)
  await loc('.row').last().click()
  await page.waitForURL(/#lesson\/\d+\/practice$/)
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption({ label: terminalUnits[2] })
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/2257')
}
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
  await page.locator('.listitem').getByText('Terminal interview guide', { exact: true }).click()
  await page.waitForURL(url + '#labs/terminal-0')
  if (small) await click('Use dark mode')
  for (const [n, c] of cases.entries()) {
    if (n % 3 !== part) continue
    await page.goto(url + '#labs/terminal-' + n)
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
      // Each step shows what is on the screen, or what is in a file.
      assert.equal(await page.locator('.iv-board > *').count(), 2)
    }
    await checkWidth(page)
    await click('Next: Trouble')
    for (const t of c.twists) {
      await click(t.name)
      await see(t.ask)
      await see(t.strong)
      assert.equal(await page.locator('.iv-board > *').count(), 2)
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
// Somebody who never touches the mouse: typing, Enter, Tab and the arrow keys
async function typing() {
  const page = watch(await (await browser.newContext({ viewport: wide })).newPage())
  const [first] = pagesOf(taught[1193]).filter((p) => p.act?.touch === 'sim')
  await page.goto(url + '#lesson/1193')
  // A drawn command stays on one line, as long as it fits.
  const drawn = page.locator('.rd-shell .ask').first()
  assert((await drawn.boundingBox()).height < 40, 'a drawn command falls apart')
  while (!(await page.getByRole('heading', { name: first.title, exact: true }).count())) {
    await page.locator('.checkbar .pill:enabled').click()
    await page.waitForTimeout(120)
  }
  const line = page.getByRole('textbox', { name: 'Command', exact: true }),
    paper = page.getByRole('log', { name: 'Terminal output' })
  const enter = async (text) => {
    await line.fill(text)
    await line.press('Enter')
  }
  await line.focus()
  await line.pressSequentially('cat no')
  await line.press('Tab')
  assert.equal(await line.inputValue(), 'cat notes.txt ')
  await line.press('Enter')
  await paper.getByText('call Ben').waitFor()
  assert.equal(await line.inputValue(), '')
  await line.press('ArrowUp')
  assert.match(await line.inputValue(), /^cat notes\.txt/)
  await line.press('ArrowDown')
  // A second Tab lists everything that fits.
  await line.fill('ls ph')
  await line.press('Tab')
  assert.equal(await line.inputValue(), 'ls photos/')
  await enter('for i in 1 2 3; do mkdir -p trip/day-$i; done; ls trip | wc -l')
  await paper.getByText('3', { exact: true }).waitFor()
  await page.getByRole('list', { name: 'Folders and files' }).getByText('day-2').waitFor()
  // Nonsense gets an answer as well, and markup stays text.
  await enter('nosuchthing')
  await paper.getByText('nosuchthing: command not found').waitFor()
  await enter('echo "<img src=x onerror=alert(1)>"')
  await paper.getByText('<img src=x onerror=alert(1)>', { exact: true }).waitFor()
  await enter('while true; do echo again; done')
  await enter('echo still here')
  await paper.getByText('still here', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'New machine' }).click()
  assert.equal(await paper.getByText('still here').count(), 0)
  await checkWidth(page)
}
try {
  await Promise.all([reading(), typing(), ...[0, 1, 2].map(interviews)])
  assert.deepEqual(errors, [])
  console.log(
    'PASS command chart, PDF, quick guide, 24 offline lessons, a terminal by keyboard, 4 interviews with their simulators',
  )
} finally {
  await browser.close()
}
