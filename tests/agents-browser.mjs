import { cross, launch, reach, walk } from './solve.mjs'
import { taught } from './lessons.mjs'
import { pagesOf } from '../src/read/screens.ts'
import assert from 'node:assert/strict'
import { agents as course } from '../src/courses.ts'
import { keys } from '../src/agents/course.ts'
import { snippets } from '../src/agents/pages/code.ts'
import { missions } from '../src/agents/missions.ts'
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
  await page.getByRole('searchbox').fill('AI Agents')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), 'AI Agents and Agentic Systems · BitLearn')
  assert.equal(await loc('vite-error-overlay,[data-nextjs-dialog-overlay]').count(), 0)
  assert.equal(await loc('.unit').count(), 8)
  await click('Start course')
  await click('Bookmark lesson')
  const checkWidth = async (on = page) =>
    assert(
      await on.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      on.url() + ' too wide',
    )
  const run = async (expected, on) => {
    await on.locator('.run-go').click()
    // Every line of the output is an element of its own.
    await on.waitForFunction(
      (text) => document.querySelector('.run-screen')?.innerText.replace(/\n+/g, '\n').includes(text),
      expected,
    )
  }
  // Read a lesson, edit its short program and set its model by hand instead of with "Show me".
  const visit = async (on, l) => {
    const i = l.id - course.lessons[0].id,
      told = pagesOf(taught[l.id]),
      lab = told.findIndex((p) => p.act?.touch === 'lab')
    if (i % 8 === 6) await on.setViewportSize({ width: 390, height: 844 })
    await on.locator('.ai-flow').waitFor()
    await checkWidth(on)
    let from = 0
    if (i % 2 === 0) {
      from = told.findIndex((p) => p.title.startsWith('Python'))
      await walk(on, l, 0, from)
      const box = on.getByLabel('Python code', { exact: true })
      const [, example, expected] = snippets[i / 2]
      assert.equal(await box.inputValue(), example)
      await checkWidth(on)
      await run(expected, on)
      assert.equal(await on.locator('.run[data-won]').count(), 0)
      await reach(on.locator('.rd-page'))
      await box.fill(example + '\nprint("edited", ' + i + ' + 17)')
      await run('edited ' + (i + 17), on)
      if (!i) {
        await box.fill('print(1/0)')
        await run('ZeroDivisionError', on)
      }
      await on.getByRole('button', { name: 'Reset', exact: true }).click()
      assert.equal(await box.inputValue(), example)
    }
    await walk(on, l, from, lab)
    const groups = on.locator('.ai-control')
    await groups.first().waitFor()
    const current = () =>
      groups.evaluateAll((all) =>
        all
          .map((g) => [...g.querySelectorAll('button')].findIndex((b) => b.ariaPressed === 'true'))
          .join(''),
      )
    const [initial, , , answer] = missions[i]
    assert.equal(await current(), initial)
    await on.getByRole('button', { name: 'Pin to compare', exact: true }).click()
    assert.equal(await on.locator('.sim-goal.done').count(), 0)
    for (let j = 0; j < answer.length; j++)
      if (initial[j] !== answer[j])
        await groups
          .nth(j)
          .locator('button')
          .nth(+answer[j])
          .evaluate((e) => e.click())
    await on.locator('.sim-goal.done').waitFor()
    assert.equal(await current(), answer)
    await checkWidth(on)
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
  await page.getByText(/64 of 64/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('Completed')
  assert.equal(await loc('.row').count(), 64)
  await loc('.row').last().click()
  await page.waitForURL(url + '#lesson/944/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption('6')
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/929')
  await follow('labs')

  await loc('.listitem').getByText('Agent interview guide', { exact: true }).click()
  for (const [u, key] of keys.entries()) {
    await follow('labs/agent-' + u)
    await page.setViewportSize(u % 2 ? { width: 390, height: 844 } : { width: 1280, height: 800 })
    await loc('.ai-room').waitFor()
    if (u === 1) await click('Use dark mode')
    await page.getByText('How you could explain it', { exact: true }).waitFor()
    assert.equal(await loc('.ai-room ul li').count(), 3)
    assert.equal(await loc('.ai-room textarea').count(), 0)
    // The example settings below the model reach its goal.
    const groups = loc('.ai-control'),
      setup = missions[u * 8 + 7][3]
    for (const [j, n] of [...setup].entries()) await groups.nth(j).locator('button').nth(+n).click()
    await page.getByText('Goal met', { exact: true }).waitFor()
    await checkWidth()
    await follow('labs/sim-' + key)
    await page.getByLabel('Mission', { exact: true }).selectOption(String(u * 8 + 7))
    await page.getByText(missions[u * 8 + 7][1], { exact: true }).waitFor()
    await checkWidth()
  }
  assert.deepEqual(errors, [])
  console.log(
    'PASS 64 offline lessons, 64 models set by hand, 32 edited Python programs, 8 interviews and simulator gallery',
  )
} finally {
  await browser.close()
}
