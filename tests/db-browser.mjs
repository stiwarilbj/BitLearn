import { cross, launch, walk } from './solve.mjs'
import { taught } from './lessons.mjs'
import { pagesOf } from '../src/read/screens.ts'
import assert from 'node:assert/strict'
import { databases as course } from '../src/courses.ts'
import { keys, cards, goals } from '../src/db/cards.ts'
import { presets } from '../src/db/presets.ts'
import { execute } from '../src/db/query.ts'
import initSqlJs from 'sql.js'
const engine = await initSqlJs()
const url = process.argv[2] || 'http://127.0.0.1:4173/'
const browser = await launch()
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await context.newPage(),
    errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (['warning', 'error'].includes(e.type())) errors.push(e.text().slice(0, 150))
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  page.setDefaultTimeout(12000)
  const loc = (s) => page.locator(s)
  const button = (name) => page.getByRole('button', { name, exact: true })
  const click = (name) => button(name).click()
  const follow = async (hash) => {
    await page.goto(url + '#' + hash)
    await page.waitForURL(url + '#' + hash)
  }
  await follow('courses')
  await page.getByRole('searchbox').fill('Databases &')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), 'Databases & Management · BitLearn')
  assert.equal(await loc('vite-error-overlay,[data-nextjs-dialog-overlay]').count(), 0)
  assert.equal(await loc('.unit').count(), 10)
  await click('Start course')
  await click('Bookmark lesson')
  const checkWidth = async (on = page) =>
    assert(
      await on.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      on.url() + ' too wide',
    )
  const run = async (on = page) => {
    await on.getByRole('button', { name: 'Run SQL', exact: true }).click()
    await on.locator('.db-output,.db-error').first().waitFor()
    assert.equal(await on.locator('.db-error').count(), 0, await on.locator('.db-sql').innerText())
  }
  // Read a lesson, edit its query and set its model by hand instead of with "Show me".
  const visit = async (on, l) => {
    const i = l.id - course.lessons[0].id,
      told = pagesOf(taught[l.id]),
      query = told.findIndex((p) => p.title.startsWith('SQL · ')),
      lab = told.findIndex((p) => p.act?.touch === 'lab'),
      press = (name) => on.getByRole('button', { name, exact: true }).click(),
      failure = (text) => on.locator('.db-error').filter({ hasText: text }).waitFor()
    if (i % 8 === 6) await on.setViewportSize({ width: 390, height: 844 })
    await on.locator('.db-flow').waitFor()
    await checkWidth(on)
    await walk(on, l, 0, query)
    const box = on.getByLabel('SQL code', { exact: true })
    const example = cards[i][8]
    assert.equal(await box.inputValue(), example)
    assert.equal(await on.locator('.db-editor pre').textContent(), example + '\n')
    const db = new engine.Database()
    const expected = execute(db, example)
    db.close()
    await run(on)
    await checkWidth(on)
    assert.deepEqual(
      await on
        .locator('.db-result tbody')
        .evaluateAll((xs) =>
          xs.map((x) => [...x.rows].map((r) => [...r.cells].map((c) => c.textContent))),
        ),
      expected.sets.map((x) => x.rows),
    )
    await box.fill(example + '\nSELECT ' + i + ' + 17 AS edited;')
    await run(on)
    assert.equal(await on.locator('.db-result td').last().innerText(), String(i + 17))
    if (!i) {
      await box.fill(
        'WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n) SELECT sum(i) FROM n;',
      )
      await press('Run SQL')
      await press('Stop')
      await press('Run SQL')
      await failure(/Time limit/)
      await box.fill('SELECT bad FROM orders;')
      await box.press('Control+Enter')
      await failure(/no such column/)
      await press('customers')
      await on.locator('.db-output').filter({ hasText: 'Preview · customers' }).waitFor()
      await box.fill('DELETE FROM orders WHERE 0; CREATE TABLE demo(n); SELECT 1;')
      await run(on)
      await run(on)
    }
    await press('Reset')
    assert.equal(await box.inputValue(), example)
    await walk(on, l, query, lab)
    const groups = on.locator('.db-control')
    await groups.first().waitFor()
    const select = (j, n) =>
      groups
        .nth(j)
        .locator('button')
        .nth(+n)
        .evaluate((e) => e.click())
    const current = () =>
      groups.evaluateAll((all) =>
        all
          .map((g) => [...g.querySelectorAll('button')].findIndex((b) => b.ariaPressed === 'true'))
          .join(''),
      )
    const [initial, answer] = presets[i]
    assert.equal(await current(), initial)
    await on.locator('.db-board summary').click()
    if (await on.getByRole('button', { name: 'Previous step', exact: true }).isEnabled()) {
      await press('Previous step')
      await press('Next step')
    }
    await press('Pin to compare')
    assert.equal(await on.locator('.sim-goal.done').count(), 0)
    for (let j = 0; j < answer.length; j++) if (initial[j] !== answer[j]) await select(j, answer[j])
    await on.locator('.sim-goal.done').waitFor()
    assert.equal(await current(), answer)
    await checkWidth(on)
    if (i >= 8 && i < 32) {
      await press('Show matching SQL')
      await run(on)
      await checkWidth(on)
      if (i === 16) {
        const own = on.getByLabel('SQL code', { exact: true })
        await own.fill('SELECT 1;')
        await select(0, (Number(answer[0]) + 1) % 4)
        assert.equal(await own.inputValue(), 'SELECT 1;')
        await press('Replace SQL with current settings')
        assert.notEqual(await own.inputValue(), 'SELECT 1;')
      }
      await press('Close SQL')
    }
    if (i % 8 === 7) {
      // The page stays open after a reload, and the model starts fresh.
      await on.reload()
      await groups.first().waitFor()
      assert.equal(await current(), initial)
      await walk(on, l, lab)
    } else {
      await on.locator('.checkbar .pill:enabled').evaluate((e) => e.click())
      await walk(on, l, lab + 1)
    }
    if (i % 8 === 6) await on.setViewportSize({ width: 1280, height: 800 })
  }
  await cross(page, url, course, visit)
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/80 of 80/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('Completed')
  assert.equal(await loc('.row').count(), 80)
  await loc('.row').last().click()
  await page.waitForURL(url + '#lesson/1024/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption('6')
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/993')
  await follow('labs')

  await loc('.listitem').getByText('SQL lab and interview guide', { exact: true }).click()
  for (const [u, key] of keys.entries()) {
    await follow('labs/db-' + u)
    await page.setViewportSize(u % 2 ? { width: 390, height: 844 } : { width: 1280, height: 800 })
    await loc('.db-room').waitFor()
    if (u === 1) await click('Use dark mode')
    for (const summary of await loc('.db-room > details > summary').all()) await summary.click()
    await page.getByLabel('SQL example').selectOption(String(u * 8))
    assert.equal(await page.getByLabel('SQL code', { exact: true }).inputValue(), cards[u * 8][8])
    await run()
    await page.getByText('How you could explain it', { exact: true }).waitFor()
    assert.equal(await loc('.db-room > ul li').count(), 3)
    assert.equal(await loc('.db-room input[type=checkbox]').count(), 0)
    await checkWidth()
    await follow('labs/sim-' + key)
    await page.getByLabel('Mission', { exact: true }).selectOption(String(u * 8 + 7))
    await page.getByText(goals[u * 8 + 7][0], { exact: true }).waitFor()
    await checkWidth()
  }
  assert.deepEqual(errors, [])
  console.log(
    'PASS 80 offline lessons, 80 models set by hand, 80 edited SQL programs, 10 interviews and simulator gallery',
  )
} finally {
  await browser.close()
}
