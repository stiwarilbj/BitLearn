import { answerFirst, launch, missFirst, pages, reach, read } from './solve.mjs'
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
  await page.getByRole('searchbox').fill('AI Agents')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), 'AI Agents and Agentic Systems · BitLearn')
  assert.equal(await loc('vite-error-overlay,[data-nextjs-dialog-overlay]').count(), 0)
  assert.equal(await loc('.unit').count(), 8)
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
  const run = async (expected) => {
    await loc('.run-go').click()
    // Every line of the output is an element of its own.
    await page.waitForFunction(
      (text) => document.querySelector('.run-screen')?.innerText.replace(/\n+/g, '\n').includes(text),
      expected,
    )
  }
  for (const [i, l] of course.lessons.entries()) {
    try {
      await page.waitForURL(url + '#lesson/' + l.id)

      if (!i) await page.reload()
      await loc('.ai-flow').waitFor()
      if (i % 8 === 6) await page.setViewportSize({ width: 390, height: 844 })
      await checkWidth()
      await answerFirst(page, l)
      await checkWidth()
      await passed()
      await next()
      if (i % 2) await read(page, pages(l, 'between'))
      else {
        await read(page, pages(l, 'between').slice(0, 1))
        const box = page.getByLabel('Python code', { exact: true })
        const [, example, expected] = snippets[i / 2]
        assert.equal(await box.inputValue(), example)
        await checkWidth()
        await run(expected)
        assert.equal(await loc('.run[data-won]').count(), 0)
        await reach(page.locator('.rd-page'))
        await box.fill(example + '\nprint("edited", ' + i + ' + 17)')
        await run('edited ' + (i + 17))
        if (!i) {
          await box.fill('print(1/0)')
          await run('ZeroDivisionError')
        }
        await click('Reset')
        assert.equal(await box.inputValue(), example)
        await next()
      }
      await loc('.ai-control').first().waitFor()
      const select = async (j, n) => tap(loc('.ai-control').nth(j).locator('button').nth(+n))
      const current = () =>
        loc('.ai-control').evaluateAll((groups) =>
          groups
            .map((g) => [...g.querySelectorAll('button')].findIndex((b) => b.ariaPressed === 'true'))
            .join(''),
        )
      const [initial, , , answer] = missions[i]
      assert.equal(await current(), initial)
      if (!i) {
        await select(0, 0)
        await next()
        await click('Show why')
        await page.getByText('How it works').waitFor()
        await click('Reset')
        assert(await button('Check answer').isDisabled())
      }
      await click('Pin to compare')
      for (let j = 0; j < answer.length; j++) if (initial[j] !== answer[j]) await select(j, answer[j])
      await page.getByText('Goal met').waitFor()
      await checkWidth()
      if (i % 8 === 7) {
        await page.reload()
        await loc('.ai-control').first().waitFor()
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

  await loc('.listitem').getByText('Agent interview room', { exact: true }).click()
  for (const [u, key] of keys.entries()) {
    await follow('labs/agent-' + u)
    await page.setViewportSize(u % 2 ? { width: 390, height: 844 } : { width: 1280, height: 800 })
    await loc('.ai-room').waitFor()
    if (u === 1) await click('Use dark mode')
    await loc('.ai-room textarea').first().fill('Test proposal')
    for (const summary of await loc('.ai-room summary').all()) await summary.click()
    await loc('.ai-room input').first().check()
    await page.getByText('Self-review · 1/3').waitFor()
    await checkWidth()
    await follow('labs/sim-' + key)
    await page.getByLabel('Mission', { exact: true }).selectOption(String(u * 8 + 7))
    await page.getByText(missions[u * 8 + 7][1], { exact: true }).waitFor()
    await checkWidth()
  }
  assert.deepEqual(errors, [])
  console.log(
    'PASS 64 offline lessons, 448 screens, 32 edited Python programs, 8 interviews and simulator gallery',
  )
} finally {
  await browser.close()
}
