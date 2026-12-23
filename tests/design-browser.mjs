import { briefs } from '../src/design/briefs.ts'
import { programs } from '../src/design/programs.ts'
import { diagrams } from '../src/design/routes.ts'
import { answerFirst, launch, missFirst, pages, reach, read } from './solve.mjs'
import assert from 'node:assert/strict'
import { design as course } from '../src/courses.ts'
import { rounds } from '../src/design/cases.ts'
import { cards } from '../src/design/course.ts'
import { compute, other, python } from '../src/design/model.ts'
import { solutions } from './design-events.mjs'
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
  await page.getByRole('searchbox').fill('System Design')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), 'System Design Interviews · BitLearn')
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
    await page.locator('.run-go').click()
    await loc('.run-screen').filter({ hasText: expected }).waitFor()
  }
  for (const [i, l] of course.lessons.entries()) {
    try {
      await page.waitForURL(url + '#lesson/' + l.id)
      if (i === 0) {
        await loc('.sd-board').waitFor()
        await page.reload()
        await loc('.sd-board').waitFor()
      }
      if (i % 8 === 6) await page.setViewportSize({ width: 390, height: 844 })
      await checkWidth()
      if (i === 0) {
        await next()
        await loc('.sd-more summary').click()
        await click('Next hop')
        await loc('.sd-trace code').filter({ hasText: 'miss' }).waitFor()
        await click('Previous page')
      }
      if (i % 8 === 7) {
        await next()
        await loc('.sd-incident').waitFor()
        await tap(loc('.sd-incident .sd-btns button').first())
        await loc('.sd-events li').waitFor()
        await click('Previous page')
      }
      await answerFirst(page, l)
      await checkWidth()
      await passed()
      await next()
      await read(page, pages(l, 'between').slice(0, 1))
      const box = page.getByLabel('Python code', { exact: true })
      const m = cards[i][5]
      const example = python(m)
      assert.equal(await box.inputValue(), example)
      await checkWidth()
      await run(compute(m, 2) + ' ' + m[5])
      assert.equal(await loc('.run[data-won]').count(), 0)
      await reach(page.locator('.rd-page'))
      await loc('.run-screen')
        .filter({ hasText: compute(m, other(m)) + ' ' + m[5] })
        .waitFor()
      await box.fill(
        example.replace(/= \d+/, m[0] === 'miss' ? '= 40' : '= 4') + '\nprint("edited",result + 7)',
      )
      await run('edited ' + (compute(m, 4) + 7))
      if (!i) {
        await box.fill('print(1 / 0)')
        await run('ZeroDivisionError')
      }
      await click('Reset')
      assert.equal(await box.inputValue(), example)
      await next()
      await loc('.lm-work').waitFor()
      await checkWidth()
      if (!i) {
        await loc('.sd-plot button').nth(1).click()
        await click('Check answer')
        await page.getByText('Try again').waitFor()
        await click('Reset visualization')
        assert(await button('Check answer').isDisabled())
      }
      await page.getByRole('slider').fill(l.demo.key)
      if (l.id % 8 === 0) {
        await page.reload()
        assert.equal(await page.getByRole('slider').inputValue(), l.demo.key)
      }
      await passed()
      await next()
      await read(page, pages(l, 'after'))
      if (i % 8 === 6) await page.setViewportSize({ width: 1280, height: 800 })
      if (l.id % 8 === 0) console.log('PASS', rounds[l.unit].name)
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
  await page.waitForURL(url + '#lesson/880/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption('6')
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/865')
  await follow('labs')
  await loc('.listitem').getByText(rounds[0].title, { exact: true }).click()
  for (const [unit, r] of rounds.entries()) {
    if (unit) await page.getByLabel('Interview scenario').selectOption(String(unit))
    await page.waitForURL(url + '#labs/' + r.slug)
    await page.getByRole('heading', { name: r.name, exact: true }).waitFor()
    await page.setViewportSize(unit % 2 ? { width: 390, height: 844 } : { width: 1280, height: 800 })
    await checkWidth()
    if (unit === 1) await click('Use dark mode')
    for (const [ask, answer] of briefs[unit]) {
      await page.getByText(ask, { exact: true }).click()
      await page.getByText(answer, { exact: true }).waitFor()
    }
    const trace = loc('.sd-trace')
    for (const [title, ...steps] of diagrams[unit].paths) {
      await tap(trace.getByRole('button', { name: title, exact: true }))
      for (const [i, [node, wire]] of steps.entries()) {
        if (i) await tap(button('Next hop'))
        assert.equal(await trace.locator('code').textContent(), wire)
        assert.equal(
          await trace.locator('.sd-node[data-active=true]').innerText(),
          diagrams[unit].nodes[node],
        )
      }
      await click('Replay')
    }
    const commands = loc('.sd-incident .sd-btns button')
    for (const a of solutions[unit]) await tap(commands.nth(a))
    await page.getByText('Goal reached').waitFor()
    await click('Undo event')
    assert.equal(await loc('.sd-status strong').count(), 0)
    await click('Restart')
    assert.equal(await loc('.sd-events').count(), 0)
    await click('Fail one node')
    await page.getByRole('slider', { name: 'Nodes', exact: true }).fill('1')
    await loc('.sd-summary [data-over=true]').waitFor()
    await page.getByRole('slider').nth(1).fill('100')
    await loc('.sd-summary [data-over=false]').waitFor()
    await page.getByLabel('Practice answer').fill('test reasoning')
    await loc('.sd-code summary').click()
    await run(programs[unit].expected)
    await page.getByLabel('Python code').fill(programs[unit].code + '\nprint("simulation", 7*6)')
    await run('simulation 42')
    await loc('.sd-pitch summary').click()
    await page.getByText(r.pitch, { exact: true }).waitFor()
    await checkWidth()
    await click('Reset lab')
    assert.equal(await page.getByLabel('Practice answer').inputValue(), '')
  }
  assert.deepEqual(errors, [])
  console.log(
    'PASS 448 screens offline, 72 original and edited Python programs, 24 interview questions, 18 request paths, 8 incidents and load drills, bookmarks, retries, saved progress and practice',
  )
} finally {
  await browser.close()
}
