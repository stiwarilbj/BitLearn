import { launch, reach, read, walk } from './solve.mjs'
import { taught } from './lessons.mjs'
import { pagesOf } from '../src/read/screens.ts'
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
  await page.goto(url)
  await page.getByRole('heading', { name: 'Courses', exact: true }).waitFor()
  assert.equal(await page.title(), 'Courses · BitLearn')
  assert.deepEqual(await find('nav a').allTextContents(), ['Courses', 'Learn', 'Practice', 'Labs'])
  assert.equal(await find('nav a[aria-current="page"]').textContent(), 'Courses')
  await page.getByRole('link', { name: 'Learn', exact: true }).click()
  await button('Start course').waitFor()
  assert.equal(await page.title(), 'Machine Learning · BitLearn')
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0))
  await page.waitForFunction(() => !!navigator.serviceWorker?.controller, null, { timeout: 25000 })
  await button('Start course').click()
  await button('Bookmark lesson').click()
  const first = pagesOf(taught[1])
  const hands = first.findIndex((p) => p.hands)
  await read(page, first.slice(0, hands))
  // Edit the program by hand and run it.
  const code = page.locator('.run textarea')
  await code.fill((await code.inputValue()).replace('new_leaf = 2.5', 'new_leaf = 9'))
  await button('Run').click()
  await page.locator('.run-out').filter({ hasText: 'this leaf is an oak' }).waitFor()
  await page.locator('.run[data-won]').waitFor()
  await shot('program')
  await button('Continue').click()
  const lab = first.findLastIndex((p) => p.hands)
  await read(page, first.slice(hands + 1, lab))
  const plot = await find('.draggable').boundingBox()
  await page.mouse.move(plot.x + plot.width * 0.24, plot.y + plot.height / 2)
  await page.mouse.down()
  await page.mouse.move(plot.x + plot.width * 0.355, plot.y + plot.height / 2, { steps: 6 })
  await page.mouse.up()
  assert.equal(await page.getByRole('slider').inputValue(), '3')
  assert.equal(await find('.sim-goal.done').count(), 0)
  await button('Exit lesson').click()
  await page.reload()
  await button('Continue course').click()
  await page.getByRole('heading', { name: first[lab].title, exact: true }).waitFor()
  await context.setOffline(true)
  await page.reload()
  await page.getByRole('slider').fill('5')
  await find('.sim-goal.done').waitFor()
  await button('Previous page').click()
  await button('Continue').click()
  await button('Show me').click()
  await find('.sim-goal.done').waitFor()
  await shot('lab')
  await button('Continue').click()
  await read(page, first.slice(lab + 1))
  console.log('PASS navigation, editing a program, a lab, bookmark, partial resume, offline reload')
  for (const l of lessons.slice(1)) {
    try {
      await page.waitForURL(url + '#lesson/' + l.id)
      await walk(page, l)
      if (l.id % 8 === 0) console.log('PASS unit', l.id / 8)
    } catch (e) {
      console.log('failed lesson', l.id, page.url(), (await find('body').innerText()).slice(-450))
      throw e
    }
  }
  await button('Review course').waitFor()
  await go('practice')
  await page.getByText(/88 of 88/).waitFor()
  // Practice opens only the pages where the reader does the work.
  await page.goto(url + '#lesson/5/practice')
  for (const p of taught[5].tries) await read(page, [p])
  await page.waitForURL(url + '#practice')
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
  const field = (name) => page.getByLabel(name, { exact: true })
  await field('Title').fill('My first loop')
  await field('What is it about?').fill('A loop repeats a line for you.')
  await field('Program or model').selectOption('js')
  assert.match(await field('Code').inputValue(), /console\.log/, 'a new page starts with an example')
  await field('Code').fill('for (let i = 1; i <= 3; i++) console.log(i * 10)')
  // Another language must not throw away what somebody has written.
  await field('Program or model').selectOption('python')
  await field('Program or model').selectOption('js')
  assert.match(await field('Code').inputValue(), /i \* 10/)
  await button('Save and open').click()
  await button('Run').click()
  await page.locator('.run-out').filter({ hasText: '30' }).waitFor()
  // A page from an older version, with answers to choose from, still opens as text and a model.
  await page.evaluate(() => {
    const key = 'bitlearn.studio.1'
    const old = {
      title: 'Old page',
      question: 'Which side?',
      lab: 'line:3:2',
      answers: 'A\nB',
      why: 'Up.',
    }
    localStorage.setItem(key, JSON.stringify([...JSON.parse(localStorage.getItem(key)), old]))
  })
  await page.reload()
  await page.getByText('Old page').click()
  await page.getByText('Up.', { exact: true }).waitFor()
  await page.locator('.plot').first().waitFor()
  await page.getByText('My first loop').click()
  await page.locator('.run-code').waitFor()
  await button('Use light mode').click()
  await context.setOffline(false)
  // No Google traffic in the browser test. Drive itself is exercised with in-memory fixtures.
  await context.route('https://accounts.google.com/**', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: '' }),
  )
  await button('Profile').click()
  await page.getByRole('link', { name: 'Profile', exact: true }).click()
  await page.getByRole('heading', { name: 'Your learning progress', exact: true }).waitFor()
  await page.getByRole('link', { name: 'Manage settings', exact: true }).click()
  const download = page.waitForEvent('download')
  await button('Export').click()
  const path = await (await download).path()
  const page2 = await browser.newPage()
  await page2.route('https://accounts.google.com/**', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: '' }),
  )
  await page2.goto(url)
  await page2.getByRole('button', { name: 'Profile', exact: true }).click()
  await page2.getByRole('link', { name: 'Settings', exact: true }).click()
  await page2.locator('#restore').setInputFiles(path)
  await page2.getByText('Backup merged with local progress', { exact: true }).waitFor()
  await page2.getByRole('link', { name: 'Learn', exact: true }).click()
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
