import { cross, launch, read } from './solve.mjs'
import { taught } from './lessons.mjs'
import { pagesOf } from '../src/read/screens.ts'
import assert from 'node:assert/strict'
import { concepts as course } from '../src/courses.ts'
import { conceptLabs as labMenu } from '../src/concepts/course.ts'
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
  page.setDefaultTimeout(7500)
  const loc = (s) => page.locator(s)
  const button = (name) => page.getByRole('button', { name, exact: true })
  const click = (name) => button(name).click()
  const follow = async (hash) => {
    await page.goto(url + '#' + hash)
    await page.waitForURL(url + '#' + hash)
  }
  await follow('courses')
  await page.getByRole('searchbox').fill('CS Concepts')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), 'CS Concepts for Technical Interviews · BitLearn')
  assert.equal(await loc('vite-error-overlay,[data-nextjs-dialog-overlay]').count(), 0)
  assert.equal(await loc('.unit').count(), 14)
  await click('Start course')
  await click('Bookmark lesson')
  await cross(page, url, course)
  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await page.getByText(/112 of 112/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('DSA to Pass Interviews')
  await page.getByText(/0 of 88/).waitFor()
  await click(course.title)
  await click('Completed')
  assert.equal(await loc('.row').count(), 112)
  await loc('.row').last().click()
  await page.waitForURL(url + '#lesson/816/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption('6')
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/753')
  const told = pagesOf(taught[course.lessons[48].id])
  await read(
    page,
    told.slice(
      0,
      told.findLastIndex((p) => p.hands),
    ),
  )
  await loc('.lm-link').click()
  await page.waitForURL(url + '#labs/query-plan')
  await click('All labs')
  await click('Use dark mode')
  const slider = (name, value) => page.getByLabel(name, { exact: true }).fill(String(value))
  for (const [slug, title] of labMenu) {
    await click(title)
    await page.waitForURL(url + '#labs/' + slug)
    await loc('.lm-lab h1').getByText(title, { exact: true }).waitFor()
    const see = async (text) => page.getByText(text, { exact: true }).waitFor()
    if (slug === 'mock-interview') {
      await loc('.cs-pad').scrollIntoViewIfNeeded()
      const pad = await loc('.cs-pad').boundingBox()
      await page.mouse.move(pad.x + 20, pad.y + 20)
      await page.mouse.down()
      await page.mouse.move(pad.x + 130, pad.y + 70, { steps: 15 })
      await page.mouse.up()
      assert.equal(await loc('.cs-pad path').count(), 1)
      await click('Undo')
      assert.equal(await loc('.cs-pad path').count(), 0)
      // The answer is on the page right away, for every question of the course.
      for (const l of course.lessons) {
        await loc('.cs-room h2').getByText(l.prompt, { exact: true }).waitFor()
        const text = await loc('.cs-answer').innerText()
        for (const part of [l.answer, l.why, l.followup, l.sample]) assert(text.includes(part), l.title)
        await click('Next question')
      }
      await loc('.cs-room h2').getByText(course.lessons[0].prompt, { exact: true }).waitFor()
      await click('Previous question')
      await loc('.cs-room h2').getByText(course.lessons.at(-1).prompt, { exact: true }).waitFor()
      await page.getByLabel('Interview topic').selectOption('1')
      await loc('.cs-room h2').getByText(course.lessons[8].prompt, { exact: true }).waitFor()
    } else if (slug === 'last-seat') {
      await see('2 confirmed · 0 available · Oversold')
      await click('Atomic check and claim')
      await see('1 confirmed · 0 available')
      await click('Clear order')
      await click('Add B')
      await click('Add B')
      await see('1 confirmed · 0 available')
      await click('Back')
      await see('0 confirmed · 1 available')
    } else if (slug === 'request-path') {
      await see('220 ms total · 0 ms saved')
      await click('Connection open')
      await slider('Round trip (ms)', 60)
      await see('80 ms total · 180 ms saved')
    } else if (slug === 'query-plan') {
      await see('12 examined · 2 returned')
      await click('Customer + day')
      await see('2 examined · 2 returned')
      await slider('First day', 4)
      await see('1 examined · 1 returned')
    } else if (slug === 'freshness') {
      await see('4 stale reads out of 13')
      await click('Invalidate on write')
      await see('0 stale reads out of 13')
      await click('Step')
      await see('Read at second 4')
    } else if (slug === 'backlog') {
      await see('4 dropped so far · 8 still waiting')
      await slider('Workers', 6)
      await see('0 dropped so far · 0 still waiting')
    } else assert.fail('No lab test for ' + slug)
    await click('Reset lab')
    await click('All labs')
    console.log('PASS lab', slug)
  }
  await click(labMenu[0][1])
  await page.getByRole('link', { name: 'Learn', exact: true }).click()
  await page.waitForURL(url + '#' + course.path)
  assert.deepEqual(errors, [])
  console.log(
    'PASS all 112 concepts lessons and follow-ups offline, six labs, retry, undo, reload, bookmarks, practice, maps and console',
  )
} finally {
  await browser.close()
}
