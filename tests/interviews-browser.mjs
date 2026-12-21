import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { dsa } from '../src/courses.ts'
const url = process.argv[2] || 'http://127.0.0.1:4173/'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (['warning', 'error'].includes(e.type())) errors.push(e.text().slice(0, 160))
  })
  page.setDefaultTimeout(7000)
  const loc = (s) => page.locator(s)
  const button = (name) => page.getByRole('button', { name, exact: true })
  const click = (name) => button(name).click()
  const tap = (l) => l.evaluate((e) => e.click())
  const next = () => tap(loc('.checkbar .pill:enabled'))
  const passed = async () => {
    await next()
    await loc('.feedback.good').waitFor()
  }
  const run = async (name) => {
    await tap(button(name))
    await loc('.python textarea:enabled').waitFor()
    return loc('.python pre').innerText()
  }
  await page.goto(url + '#courses')
  await loc('.ready').getByText(dsa.title).click()
  await page.waitForURL(url + '#' + dsa.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await loc('.unit').count(), 11)
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 45000 })
  await context.setOffline(true)
  await click('Start course')
  await click('Bookmark lesson')
  await click(dsa.lessons[0].choices[1])
  await click('Check answer')
  await click('Show why')
  await page.getByText('How it works').waitFor()
  for (const l of dsa.lessons) {
    try {
      await page.waitForURL(url + '#lesson/' + l.id)
      await page.getByText(l.prompt, { exact: true }).waitFor()
      await loc('.dsa-board').waitFor()
      await tap(loc('.choices').getByText(l.choices[0], { exact: true }))
      await passed()
      await next()
      await page.getByText(l.action.goal, { exact: true }).waitFor()
      const { mode, answer } = l.action
      const cells = loc('.dsa-task button.dsa-cell')
      if (mode === 'dial') {
        await page.getByLabel('Adjust value').fill(answer)
      } else {
        if (l.id === 185) {
          await cells.nth(1).click()
          await click('Check answer')
          await click('Show why')
          await page.getByText('How it works').waitFor()
          await click('Clear')
        }
        for (const [i, digit] of Array.from(answer).entries()) {
          await tap(cells.nth(+digit))
          if (l.id === 185 && i === 0) {
            await page.reload()
            await loc('.dsa-cell[aria-pressed=true]').waitFor()
          }
          if (l.id === 189 && i === 0) {
            await click('Undo')
            assert.equal(await loc('.dsa-cell[aria-pressed=true]').count(), 0)
            await tap(cells.nth(+digit))
          }
        }
      }
      if (l.id === 208) await page.getByText(/Area 4 × 6 = 24/).waitFor()
      if (l.id === 247) await page.getByText(/Cost 6/).waitFor()
      if (l.id === 272) await page.getByText(/Payout 19/).waitFor()
      await passed()
      await tap(button('Explore Python'))
      const code = page.getByLabel('Python code')
      assert.equal(await code.inputValue(), l.code)
      const output = await run('Run Python')
      assert.doesNotMatch(output, /Error|Stopped|could not/i)
      assert.ok(await loc('.dsa-playback').count(), output)
      if (l.id === 185) {
        assert.equal(output, '[0, 3]')
        await click('Next step')
        await page.getByText(/Step 2 of/).waitFor()
        await click('Previous step')
        await click('Play trace')
        await page.getByText(/Step 4 of 4/).waitFor()
        await page.getByLabel('Trace step').fill('2')
        await page.getByLabel('Python arguments').fill('[2,3],5')
        assert.equal(await run('Run Python'), '[0, 1]')
        await code.fill('def solve(a, target):\n    return [42]')
        assert.equal(await run('Run Python'), '[42]')
        assert.match(await run('Run tests'), /FAIL/)
        await page.reload()
        await click('Explore Python')
        assert.ok((await code.inputValue()).includes('42'))
        assert.equal(await page.getByLabel('Python arguments').inputValue(), '[2,3],5')
        await code.fill('def solve(')
        assert.match(await run('Run Python'), /SyntaxError/)
        await click('Reset')
        assert.equal(await code.inputValue(), l.code)
      }
      const results = await run('Run tests')
      assert.equal(results.match(/PASS/g)?.length, 3, results)
      await next()
      if (l.id % 8 === 0) console.log('PASS', dsa.units[l.unit])
    } catch (e) {
      console.log(
        'FAIL',
        l.id,
        l.title,
        page.url(),
        (await loc('body').innerText()).slice(-620),
        errors.slice(-2),
      )
      throw e
    }
  }
  await page.waitForURL(url + '#' + dsa.path)
  await button('Review course').waitFor()
  await page.getByRole('link', { name: 'Practice' }).click()
  await page.getByText(/88 of 88/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('Distributed Systems')
  await page.getByText(/0 of 96/).waitFor()
  await click(dsa.title)
  await click('Completed')
  assert.equal(await loc('.row').count(), 88)
  await loc('.row').last().click()
  await page.waitForURL(url + '#lesson/272/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption('9')
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/257')
  await click('Exit lesson')
  await page.getByRole('link', { name: 'Courses' }).click()
  await page.getByRole('searchbox').fill('Dijkstra')
  await loc('.row').getByText('Dijkstra’s Frontier').waitFor()
  await page.getByRole('link', { name: 'Labs' }).click()
  await click('Use dark mode')
  await click('Interview playground')
  await page.getByLabel('Choose a Python example').waitFor()
  assert.equal(await loc('optgroup option').count(), 88)
  await page.getByLabel('Choose a Python example').selectOption('87')
  await click('Case 2')
  assert.equal(await run('Run Python'), '19')
  await page.getByRole('link', { name: 'Learn', exact: true }).click()
  await page.waitForURL(url + '#' + dsa.path)
  assert.deepEqual(errors, [])
  console.log(
    'PASS 88 lessons and traces, 264 cases offline, editing, errors, reset, resume, practice, search, map, lab and dark mode',
  )
} finally {
  await browser.close()
}
