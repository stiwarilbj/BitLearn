import { answerFirst, launch, missFirst, pages, pictured, read, solve } from './solve.mjs'
import assert from 'node:assert/strict'
import { language as course } from '../src/courses.ts'
import { taught } from '../src/llm/pages/index.ts'
import { labMenu } from '../src/llm/course.ts'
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
  await page.getByRole('searchbox').fill('LLM')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await loc('.unit').count(), 16)
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 45000 })
  await context.setOffline(true)
  await click('Start course')
  await click('Bookmark lesson')
  await missFirst(page, course.lessons[0])
  const modes = {}
  for (const l of course.lessons) {
    try {
      await page.waitForURL(url + '#lesson/' + l.id)
      if (l.id === 274) {
        // Reload in the middle of the explanation, then step back a page.
        const [first, then] = pages(l, 'before')
        await read(page, [first])
        await page.getByRole('heading', { name: then.title, exact: true }).waitFor()
        await page.reload()
        await page.getByRole('heading', { name: then.title, exact: true }).waitFor()
        await click('Previous page')
      }
      await answerFirst(page, l)
      assert.equal(await loc('.lm-preview .lm-figure').count(), pictured(l) ? 1 : 0)
      await passed()
      await next()
      await read(page, pages(l, 'between'))
      const other = taught[l.id].two
      if (other) {
        await page.getByText(other.ask, { exact: true }).waitFor()
        await solve(page, other)
        await passed()
        await next()
        await read(page, pages(l, 'after'))
        continue
      }
      await page.getByText(l.task[0], { exact: true }).waitFor()
      await loc('.lm-work').waitFor()
      const d = l.demo
      modes[d.mode] = (modes[d.mode] || 0) + 1
      if (l.id === 273) {
        await loc('.lm-work .lm-switches button').last().click()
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
          if (l.id === 278 && j === 0) {
            await click('Undo')
            assert.equal(await loc('.lm-piece[aria-pressed=true]').count(), 0)
            await tap(item)
          }
          if (l.id === 400 && j === 4) {
            await page.reload()
            await loc('.lm-work').waitFor()
            assert.equal(await loc('.lm-piece[aria-pressed=true]').count(), 5)
          }
        }
      }
      await passed()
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
  await page.getByRole('link', { name: 'Practice' }).click()
  await page.getByText(/128 of 128/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('DSA to Pass Interviews')
  await page.getByText(/0 of 88/).waitFor()
  await click(course.title)
  await click('Completed')
  assert.equal(await loc('.row').count(), 128)
  await loc('.row').last().click()
  await page.waitForURL(url + '#lesson/400/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption('4')
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/305')
  await read(page, pages(course.lessons[32], 'before'))
  await loc('.lm-link').click()
  await page.waitForURL(url + '#labs/heads')
  await click('All labs')
  await click('Use dark mode')
  const slider = (name, value) => page.getByLabel(name, { exact: true }).fill(String(value))
  for (const [slug, title] of labMenu) {
    await click(title)
    await page.waitForURL(url + '#labs/' + slug)
    await loc('.lm-lab h1').getByText(title, { exact: true }).waitFor()
    if (slug === 'decoder') {
      await click('Step')
      await page.getByText('2 of 9 · Position').waitFor()
      await click('Back')
      await click('Attention')
      await loc('.lm-stage .lm-heat .blocked').waitFor()
      await click('Predict')
      await slider('Attention strength', 0)
      await page.getByRole('button', { name: /^Append / }).click()
      await page.getByText('1 of 9 · Lookup').waitFor()
      await page.getByText('Inspect matrices and arithmetic').click()
      await loc('details .lm-heat').first().waitFor()
    } else if (slug === 'merges') {
      await page.getByLabel('Training text').fill('banana banana band')
      await page.getByLabel('Apply rules to').fill('banana')
      await click('Step')
      await page.getByText(/Merge 1 of/).waitFor()
      await click('Back')
    } else if (slug === 'heads') {
      await click('No mask')
      await page.getByText(/Future mass · [1-9]/).waitFor()
      await click('Head B · mix axes')
      await slider('Query strength', 0)
      await page.getByText('Future mass · 40%').waitFor()
      await click('Causal mask')
      await page.getByText('Future mass · 0%').waitFor()
    } else if (slug === 'sampler') {
      await slider('Top-k', 1)
      await slider('Water logit boost', 3)
      await page.getByText('Sampled token · water').waitFor()
      await click('New draw')
      assert.notEqual(await page.getByLabel('Draw in hundredths').inputValue(), '63')
    } else if (slug === 'loss') {
      await click('Play')
      await page.getByRole('button', { name: 'Pause' }).waitFor()
      await click('Pause')
      await slider('Training steps', 40)
      await page.getByText(/Step 40 · loss 0/).waitFor()
      await click('More dogs')
      await page.getByText(/Step 0 · loss 1.39/).waitFor()
    } else if (slug === 'copy') {
      await slider('Head updates', 24)
      await page.getByText(/Target · pear with 9/).waitFor()
      await click('Rotate values')
      await page.getByText(/Target · plum with 9/).waitFor()
      await click('Reorder rotated cards')
      await page.getByText(/Target · plum with 9/).waitFor()
      await click('Leave C out')
      await slider('Head updates', 24)
      await click('Read C')
      await page.getByText(/Target · pear with 33.33%/).waitFor()
      await page.getByText('Trace the gradient').click()
      await loc('details .lm-heat').first().waitFor()
    } else if (slug === 'memory') {
      await slider('Requests', 16)
      await page.getByText(/Over budget/).waitFor()
      await click('1')
      await page.getByText(/Fits ·/).waitFor()
    }
    await click('Reset lab')
    await click('All labs')
    console.log('PASS lab', slug)
  }
  await click(labMenu[0][1])
  await page.getByRole('link', { name: 'Learn', exact: true }).click()
  await page.waitForURL(url + '#' + course.path)
  assert.deepEqual(errors, [])
  console.log(
    'PASS all 128 lessons offline, seven labs, retries, bookmarks, review, resume, dark theme and console',
    modes,
  )
} finally {
  await browser.close()
}
