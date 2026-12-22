import { answerFirst, launch, missFirst, pages, pictured, read } from './solve.mjs'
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
  await page.getByRole('searchbox').fill('CS Concepts')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), 'CS Concepts for Technical Interviews · BitLearn')
  assert.equal(await loc('vite-error-overlay,[data-nextjs-dialog-overlay]').count(), 0)
  assert.equal(await loc('.unit').count(), 14)
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 45000 })
  await context.setOffline(true)
  await click('Start course')
  await click('Bookmark lesson')
  await missFirst(page, course.lessons[0])
  const modes = {}
  for (const l of course.lessons) {
    try {
      await page.waitForURL(url + '#lesson/' + l.id)
      await answerFirst(page, l)
      if (l.id === 711) {
        await click('Play visualization')
        await button('Pause visualization').waitFor()
        await click('Reset visualization')
      }
      assert.equal(await loc('.lm-preview .lm-figure').count(), pictured(l) ? 1 : 0)
      await passed()
      await next()
      await read(page, pages(l, 'between'))
      await page.getByText(l.task[0], { exact: true }).waitFor()
      await loc('.lm-work').waitFor()
      const d = l.demo
      modes[d.mode] = (modes[d.mode] || 0) + 1
      if (l.id === 705) {
        await click('Shared mapping')
        await page.getByText('reads 7').waitFor()
        await click('Reset visualization')
        await page.getByText('reads 0').waitFor()
        await click('Threads')
        await click('Check answer')
        await click('Show why')
        await page.getByText('How it works').waitFor()
        await click('Reset visualization')
        assert.ok(await button('Check answer').isDisabled())
      }
      if (d.mode === 'tune') await page.getByRole('slider').fill(d.key)
      else if (d.mode === 'swap') await tap(loc('.lm-work .lm-switches button').nth(+d.key))
      else {
        for (const [j, n] of Array.from(d.key).entries()) {
          const item = loc('.lm-piece').nth(+n)
          await tap(item)
          if (l.id === 708 && j === 0) {
            await click('Undo')
            assert.equal(await loc('.lm-piece[aria-pressed=true]').count(), 0)
            await tap(item)
          }
          if (l.id === 816 && j === 4) {
            await page.reload()
            await loc('.lm-work').waitFor()
            assert.equal(await loc('.lm-piece[aria-pressed=true]').count(), 5)
          }
        }
      }
      if (l.id === 721) assert.equal(await page.getByRole('slider').getAttribute('min'), '1')
      await passed()
      await loc('.cs-follow').getByText(l.followup, { exact: true }).waitFor()
      assert.equal(await loc('.cs-follow details').getAttribute('open'), null)
      await tap(loc('.cs-follow summary'))
      assert.ok((await loc('.cs-follow details').innerText()).includes(l.sample))
      assert.ok((await loc('.lm-work button:enabled,.lm-work input:enabled').count()) === 0)
      await next()
      await read(page, pages(l, 'after'))
      if (l.id % 8 === 0) console.log('PASS', course.units[l.unit])
    } catch (e) {
      console.log(
        'FAIL',
        l.id,
        l.title,
        page.url(),
        (await loc('body').innerText()).slice(-600),
        errors.slice(-2),
      )
      throw e
    }
  }
  await page.waitForURL(url + '#' + course.path)
  await button('Review course').waitFor()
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
  await read(page, pages(course.lessons[48], 'before'))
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
      await page.getByLabel('Interview topic').selectOption('1')
      await click('Start interview')
      await loc('.cs-response textarea').fill('Try making the update atomic')
      const pad = await loc('.cs-pad').boundingBox()
      await page.mouse.move(pad.x + 20, pad.y + 20)
      await page.mouse.down()
      await page.mouse.move(pad.x + 130, pad.y + 70, { steps: 15 })
      await page.mouse.up()
      assert.equal(await loc('.cs-pad path').count(), 1)
      await click('Undo')
      assert.equal(await loc('.cs-pad path').count(), 0)
      const prompts = new Set()
      for (let i = 0; i < 5; i++) {
        const prompt = await loc('.cs-room h2').innerText()
        prompts.add(prompt)
        const q = course.lessons.find((l) => l.prompt === prompt)
        assert.equal(q.unit, 1)
        if (i) assert.equal(await loc('.cs-response textarea').inputValue(), '')
        await click('Compare answer')
        await see(q.followup)
        await click('Show sample answer')
        assert.ok((await loc('.cs-answer').innerText()).includes(q.sample))
        await click(i === 2 ? 'Practice again' : 'I can explain it')
      }
      assert.equal(prompts.size, 5)
      await see('Interview recap')
      await click('Retry marked questions')
      await page.getByText(/Question 1 of 1 ·/).waitFor()
      assert.equal(
        await page.evaluate(() => JSON.stringify(localStorage).includes('Try making the update atomic')),
        false,
      )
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
    modes,
  )
} finally {
  await browser.close()
}
