import { cross, launch, walk } from './solve.mjs'
import { taught } from './lessons.mjs'
import { pagesOf } from '../src/read/screens.ts'
import assert from 'node:assert/strict'
import { dsa } from '../src/courses.ts'
const url = process.argv[2] || 'http://127.0.0.1:4173/'
const browser = await launch()
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await context.newPage()
  const errors = []
  const listen = (page) => {
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (e) => {
      if (['warning', 'error'].includes(e.type())) errors.push(e.text().slice(0, 160))
    })
    page.setDefaultTimeout(9000)
  }
  listen(page)
  const loc = (s) => page.locator(s)
  const button = (name) => page.getByRole('button', { name, exact: true })
  const click = (name) => button(name).click()
  const runIn = async (page, name) => {
    await page.getByRole('button', { name, exact: true }).evaluate((e) => e.click())
    await page.locator('.python textarea:enabled').waitFor()
    return page.locator('.python pre').innerText()
  }
  const run = (name) => runIn(page, name)
  // Someone else runs all 88 algorithms and their cases in the playground at the same time.
  const playground = (async () => {
    const room = await (await browser.newContext()).newPage()
    listen(room)
    await room.goto(url + '#labs/interviews')
    for (const [i, l] of dsa.lessons.entries()) {
      await room.getByLabel('Choose a Python example').selectOption(String(i))
      assert.equal(await room.getByLabel('Python code').inputValue(), l.code)
      const output = await runIn(room, 'Run Python')
      assert.doesNotMatch(output, /Error|Stopped|could not/i, l.title)
      assert.ok(await room.locator('.dsa-playback').count(), output)
      const results = await runIn(room, 'Run tests')
      assert.equal(results.match(/PASS/g)?.length, 3, l.title + ' ' + results)
    }
    console.log('PASS 88 traces and 264 cases')
  })()
  playground.catch(() => {})
  await page.goto(url + '#courses')
  await loc('.ready').getByText(dsa.title).click()
  await page.waitForURL(url + '#' + dsa.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await loc('.unit').count(), 11)
  await click('Start course')
  await click('Bookmark lesson')
  await cross(page, url, dsa, async (page, l) => {
    const last = pagesOf(taught[l.id]).findLastIndex((p) => p.hands)
    await walk(page, l, 0, last)
    await page.getByRole('button', { name: 'Explore Python' }).evaluate((e) => e.click())
    const code = page.locator('.python').getByLabel('Python code')
    assert.equal(await code.inputValue(), l.code)
    if (l.id === 185) {
      const output = await run('Run Python')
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
    await walk(page, l, last)
  })
  await page.getByRole('link', { name: 'Practice' }).click()
  await page.getByText(/88 of 88/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('Distributed Systems')
  await page.getByText(/0 of 111/).waitFor()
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
  await playground
  assert.deepEqual(errors, [])
  console.log(
    'PASS 88 lessons offline, editing, errors, reset, resume, practice, search, map, lab and dark mode',
  )
} finally {
  await browser.close()
}
