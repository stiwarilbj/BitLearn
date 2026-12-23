import { answerFirst, launch, missFirst, pages, read } from './solve.mjs'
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
  const tap = (l) => l.evaluate((e) => e.click())
  const next = () => tap(loc('.checkbar .pill:enabled'))
  const passed = async () => {
    await next()
    await loc('.feedback.good').waitFor()
  }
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
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 45000 })
  await context.setOffline(true)
  await click('Start course')
  await click('Bookmark lesson')
  await missFirst(page, course.lessons[0])
  const checkWidth = async () =>
    assert(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      page.url() + ' too wide',
    )
  const run = async () => {
    await click('Run SQL')
    await loc('.db-output,.db-error').first().waitFor()
    assert.equal(await loc('.db-error').count(), 0, await loc('.db-sql').innerText())
  }
  for (const [i, l] of course.lessons.entries()) {
    try {
      await page.waitForURL(url + '#lesson/' + l.id)

      if (!i) await page.reload()
      await loc('.db-flow').waitFor()
      if (i % 8 === 6) await page.setViewportSize({ width: 390, height: 844 })
      await checkWidth()
      await answerFirst(page, l)
      await checkWidth()
      await passed()
      await next()
      await read(page, pages(l, 'between').slice(0, 1))
      const box = page.getByLabel('SQL code', { exact: true })
      const example = cards[i][8]
      assert.equal(await box.inputValue(), example)
      assert.equal(await loc('.db-editor pre').textContent(), example + '\n')
      const db = new engine.Database()
      const expected = execute(db, example)
      db.close()
      await run()
      await checkWidth()
      assert.deepEqual(
        await loc('.db-result tbody').evaluateAll((xs) =>
          xs.map((x) => [...x.rows].map((r) => [...r.cells].map((c) => c.textContent))),
        ),
        expected.sets.map((x) => x.rows),
      )
      await box.fill(example + '\nSELECT ' + i + ' + 17 AS edited;')
      await run()
      assert.equal(await loc('.db-result td').last().innerText(), String(i + 17))
      if (!i) {
        await box.fill(
          'WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n) SELECT sum(i) FROM n;',
        )
        await click('Run SQL')
        await click('Stop')
        await click('Run SQL')
        await loc('.db-error')
          .filter({ hasText: /Time limit/ })
          .waitFor()
        await box.fill('SELECT bad FROM orders;')
        await box.press('Control+Enter')
        await loc('.db-error')
          .filter({ hasText: /no such column/ })
          .waitFor()
        await click('customers')
        await loc('.db-output').filter({ hasText: 'Preview · customers' }).waitFor()
        await box.fill('DELETE FROM orders WHERE 0; CREATE TABLE demo(n); SELECT 1;')
        await run()
        await run()
      }
      await click('Reset')
      assert.equal(await box.inputValue(), example)
      await next()
      await loc('.db-control').first().waitFor()
      const select = async (j, n) => tap(loc('.db-control').nth(j).locator('button').nth(+n))
      const current = () =>
        loc('.db-control').evaluateAll((groups) =>
          groups
            .map((g) => [...g.querySelectorAll('button')].findIndex((b) => b.ariaPressed === 'true'))
            .join(''),
        )
      const [initial, answer] = presets[i]
      assert.equal(await current(), initial)
      if (!i) {
        await select(0, initial[0])
        await next()
        await click('Show why')
        await page.getByText('How it works').waitFor()
        await click('Reset')
        assert(await button('Check answer').isDisabled())
      }
      await loc('.db-board summary').click()
      if (await button('Previous step').isEnabled()) {
        await click('Previous step')
        await click('Next step')
      }
      await click('Pin to compare')
      for (let j = 0; j < answer.length; j++) if (initial[j] !== answer[j]) await select(j, answer[j])
      await page.getByText('Goal met').waitFor()
      await checkWidth()
      if (i >= 8 && i < 32) {
        await click('Show matching SQL')
        await run()
        await checkWidth()
        if (i === 16) {
          const query = page.getByLabel('SQL code', { exact: true })
          await query.fill('SELECT 1;')
          await select(0, (Number(answer[0]) + 1) % 4)
          assert.equal(await query.inputValue(), 'SELECT 1;')
          await click('Replace SQL with current settings')
          assert.notEqual(await query.inputValue(), 'SELECT 1;')
          await select(0, answer[0])
        }
        await click('Close SQL')
      }
      if (i % 8 === 7) {
        await page.reload()
        await loc('.db-control').first().waitFor()
        assert.equal(await current(), answer)
      }
      await passed()
      await next()
      await read(page, pages(l, 'after'))
      if (i % 8 === 6) await page.setViewportSize({ width: 1280, height: 800 })
      if (l.id % 8 === 0) console.log('PASS', course.units[l.unit])
    } catch (e) {
      console.error(l.id, (await loc('body').innerText()).slice(-550), errors.slice(-4))
      throw e
    }
  }
  await page.waitForURL(url + '#' + course.path)
  await button('Review course').waitFor()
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

  await loc('.listitem').getByText('Database interviews and SQL', { exact: true }).click()
  for (const [u, key] of keys.entries()) {
    await follow('labs/db-' + u)
    await page.setViewportSize(u % 2 ? { width: 390, height: 844 } : { width: 1280, height: 800 })
    await loc('.db-room').waitFor()
    if (u === 1) await click('Use dark mode')
    await loc('.db-room > label textarea').first().fill('Test proposal')
    for (const summary of await loc('.db-room > details > summary').all()) await summary.click()
    await page.getByLabel('SQL example').selectOption(String(u * 8))
    assert.equal(await page.getByLabel('SQL code', { exact: true }).inputValue(), cards[u * 8][8])
    await run()
    await loc('.db-room input[type=checkbox]').first().check()
    await page.getByText('Self-review · 1/3').waitFor()
    await checkWidth()
    await follow('labs/sim-' + key)
    await page.getByLabel('Mission', { exact: true }).selectOption(String(u * 8 + 7))
    await page.getByText(goals[u * 8 + 7][0], { exact: true }).waitFor()
    await checkWidth()
  }
  assert.deepEqual(errors, [])
  console.log(
    'PASS 80 offline lessons, 560 screens, 80 edited SQL programs, 10 interviews and simulator gallery',
  )
} finally {
  await browser.close()
}
