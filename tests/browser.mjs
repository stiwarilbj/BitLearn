import { answerFirst, launch, pages, reach, read } from './solve.mjs'
import { samples } from '../src/run/samples.ts'
import { lessons } from '../src/course.ts'
import assert from 'node:assert/strict'
const url = process.argv[2] || 'http://127.0.0.1:4173/'
const browser = await launch()
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await context.newPage(),
    errors = []
  page.setDefaultTimeout(4800)
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) errors.push(m.text().slice(0, 200))
  })
  page.on('pageerror', (err) => errors.push(err.message))
  const find = (s) => page.locator(s)
  const button = (t) => page.getByRole('button', { name: t, exact: true })
  const go = async (hash) => {
    await page.goto(url + '#' + hash)
    await page.waitForURL(url + '#' + hash)
  }
  const shot = async (name) => {
    if (process.env.BITLEARN_SCREENSHOTS)
      await page.screenshot({ path: process.env.BITLEARN_SCREENSHOTS + '/' + name + '.png' })
  }
  const tap = async (loc) => loc.evaluate((e) => e.click())
  const submit = () => tap(find('.checkbar .pill:enabled'))
  const check = async () => {
    await submit()
    await find('.feedback.good').waitFor()
  }
  await page.goto(url)
  await button('Start course').waitFor()
  assert.equal(await page.title(), 'Machine Learning · BitLearn')
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0))
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller, null, { timeout: 25000 })
  await button('Start course').click()
  await button('Bookmark lesson').click()
  await read(page, pages(lessons[0], 'before'))
  await button('Height').click()
  await button('Check answer').click()
  await page.getByText('Try again').waitFor()
  await button('Show why').click()
  await page.getByText('How it works').waitFor()
  await button('Width').click()
  await check()
  await page.waitForFunction(
    () =>
      document.querySelector('.feedback').getBoundingClientRect().bottom <=
      document.querySelector('.checkbar').getBoundingClientRect().top,
  )
  await shot('feedback')
  await button('Continue').click()
  await read(page, pages(lessons[0], 'between'))
  const plot = await find('.draggable').boundingBox()
  await page.mouse.move(plot.x + plot.width * 0.24, plot.y + plot.height / 2)
  await page.mouse.down()
  await page.mouse.move(plot.x + plot.width * 0.355, plot.y + plot.height / 2, { steps: 6 })
  await page.mouse.up()
  assert.equal(await page.getByRole('slider').inputValue(), '3')
  await button('Hint').click()
  await page.getByText(/dashed rings/).waitFor()
  await button('Exit lesson').click()
  await page.reload()
  await button('Continue course').click()
  assert.equal(await page.getByRole('slider').inputValue(), '3')
  await context.setOffline(true)
  await page.reload()
  await page.getByRole('slider').fill('5')
  await check()
  await submit()
  await read(page, pages(lessons[0], 'after'))
  console.log('PASS navigation, retry, explanation, bookmark, partial resume, offline reload')
  let charts = 0
  for (const l of lessons.slice(1)) {
    try {
      await page.waitForURL(url + '#lesson/' + l.id)
      await answerFirst(page, l)
      if ([2, 4, 7, 10, 31, 50, 70, 88].includes(l.id)) await shot('example' + l.id)
      if (await find('.swap').count()) {
        if (!charts) {
          await button('Show table').click()
          await find('table').waitFor()
          await button('Show chart').click()
        }
        charts++
      }
      await check()
      await submit()
      await read(page, pages(l, 'between'))
      await page.getByText(l.task[0], { exact: true }).waitFor()
      if (l.task[1].includes('|')) {
        if (l.id === 2) {
          await page.getByText('Review the example').click()
          await find('details table').waitFor()
          await page.getByText('Review the example').click()
        }
        for (const i of l.task[2]) await tap(find('.multi button').nth(Number(i)))
      } else {
        await page.getByRole('slider').fill(l.task[2])
        if (l.id === 31 || l.id === 43) await shot('slider' + l.id)
      }
      await check()
      await submit()
      await read(page, pages(l, 'after'))
      if (l.id % 8 === 0) console.log('PASS unit', l.id / 8)
    } catch (e) {
      console.log('failed lesson', l.id, page.url(), (await find('body').innerText()).slice(-450))
      throw e
    }
  }
  await button('Review course').waitFor()
  console.log('charts:', charts)
  await go('practice')
  await page.getByText(/88 of 88/).waitFor()
  await button('Bookmarks').click()
  assert.equal(await find('.row').count(), 1)
  await button('Completed').click()
  assert.equal(await find('.row').count(), 88)
  await button('Use dark mode').click()
  await go('courses')
  await page.getByRole('searchbox').fill('kubernetes')
  await page.getByText(/Docker and Kubernetes/).waitFor()
  await page.getByRole('searchbox').fill('Sigmoid')
  await page.getByText('The Sigmoid').waitFor()
  await go('labs')
  await page.getByText('Decision boundary').click()
  await page.getByRole('slider').fill('5')
  await page.getByText(/Errors · 0/).waitFor()
  await button('Back').click()
  assert.equal(await page.getByRole('slider').inputValue(), '0')
  await button('Forward').click()
  await button('Reset').click()
  await go('labs/6')
  await button('Train 100').click()
  await page.getByText(/After 100 updates/).waitFor()
  await shot('network')
  await button('Undo').click()
  await page.getByText(/After 0 updates/).waitFor()
  await go('labs/7')
  for (const [title, r] of samples) {
    if (!r.want) continue
    await page.locator('.run-picks button').filter({ hasText: title }).click()
    await reach(page.locator('.run-play'))
  }
  await page.locator('.run-picks button').first().click()
  await page.getByLabel('Python code').fill('print(5 ** 2)')
  await button('Run').click()
  await page.locator('.run-out').filter({ hasText: /^25$/ }).waitFor()
  console.log(
    'PASS 88 completions, search, practice, theme, rewind, neural training and all playground samples offline',
  )
  await go('map')
  await page.getByRole('combobox').selectOption('3')
  await find('.tree .pill').filter({ hasText: 'Optimization' }).waitFor()
  await go('studio')
  for (const [i, text] of [
    'Test challenge',
    'What is the answer?',
    'Yes\nNo',
    'This example is true.',
  ].entries())
    await find('.studio textarea').nth(i).fill(text)
  await button('Save and play').click()
  await button('Yes').click()
  await page.getByText(/Correct. This example/).waitFor()
  await page.reload()
  await page.getByText('Test challenge').click()
  await button('Use light mode').click()
  await context.setOffline(false)
  // No Google traffic in the browser test. Drive itself is exercised with in-memory fixtures.
  await context.route('https://accounts.google.com/**', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: '' }),
  )
  await button('Sign in').click()
  const download = page.waitForEvent('download')
  await button('Export').click()
  const path = await (await download).path()
  const page2 = await browser.newPage()
  await page2.route('https://accounts.google.com/**', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: '' }),
  )
  await page2.goto(url)
  await page2.getByRole('button', { name: 'Sign in' }).click()
  await page2.locator('#restore').setInputFiles(path)
  await page2.getByText('Backup merged with local progress.').waitFor()
  await page2.getByRole('button', { name: 'Close', exact: true }).click()
  await page2.getByRole('button', { name: 'Review course' }).waitFor()
  console.log('PASS map, authoring, fresh browser progress transfer')
  // Lesson styles load later, so a list must look right without them.
  const fresh = await browser.newPage()
  await fresh.goto(url + '#labs')
  await fresh.locator('.listitem svg').first().waitFor()
  const wide = await fresh
    .locator('.listitem')
    .evaluateAll((all) =>
      all
        .filter((e) =>
          [...e.querySelectorAll('svg, img')].some((x) => x.getBoundingClientRect().width > 70),
        )
        .map((e) => e.textContent),
    )
  assert.deepEqual(wide, [], 'icons are too large when Labs is the first page')
  console.log('PASS Labs as the first page')
  assert.deepEqual(errors, [])
  console.log('PASS no console or page errors')
} finally {
  await browser.close()
}
