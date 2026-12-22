import { answerFirst, launch, missFirst, pages, pictured, read } from './solve.mjs'
import assert from 'node:assert/strict'
import { operating as course } from '../src/courses.ts'
import { osLabs as labMenu } from '../src/os/course.ts'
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
  await page.getByRole('searchbox').fill('OS')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await loc('.unit').count(), 18)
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
      if (l.id === 404) {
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
      if (l.id === 401) {
        await click('Take turns')
        await click('Inspect tick 2 · Play')
        await page.getByRole('img', { name: 'Running Play on one CPU' }).waitFor()
        await click('Reset visualization')
        assert.equal(await button('Inspect tick 1 · Web').getAttribute('aria-pressed'), 'true')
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
          if (l.id === 406 && j === 0) {
            await click('Undo')
            assert.equal(await loc('.lm-piece[aria-pressed=true]').count(), 0)
            await tap(item)
          }
          if (l.id === 544 && j === 4) {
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
  await page.getByText(/144 of 144/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('DSA to Pass Interviews')
  await page.getByText(/0 of 88/).waitFor()
  await click(course.title)
  await click('Completed')
  assert.equal(await loc('.row').count(), 144)
  await loc('.row').last().click()
  await page.waitForURL(url + '#lesson/544/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption('6')
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/449')
  await read(page, pages(course.lessons[48], 'before'))
  await loc('.lm-link').click()
  await page.waitForURL(url + '#labs/locks')
  await click('All labs')
  await click('Use dark mode')
  const slider = (name, value) => page.getByLabel(name, { exact: true }).fill(String(value))
  for (const [slug, title] of labMenu) {
    await click(title)
    await page.waitForURL(url + '#labs/' + slug)
    await loc('.lm-lab h1').getByText(title, { exact: true }).waitFor()
    if (slug === 'scheduler') {
      await slider('Quantum', 1)
      await click('Step')
      await page.getByText('Time 1 · Next on CPU · B').waitFor()
      await click('Back')
      await click('Play')
      await click('Pause')
      await click('Shortest remaining')
      await slider('Elapsed ticks', 11)
      await page.getByText(/Time 11 · All done/).waitFor()
    } else if (slug === 'race') {
      for (const s of 'ABABAB') await click('Step ' + s)
      await page.getByText('Lost update', { exact: true }).waitFor()
      await click('Use mutex')
      await click('Step A')
      assert.ok(await button('Step B').isDisabled())
      for (const s of 'AABBB') await click('Step ' + s)
      await page.getByText('Both increments saved').waitFor()
    } else if (slug === 'locks') {
      for (const s of 'ABAB') await click('Step ' + s)
      await page.getByText('Deadlock', { exact: true }).waitFor()
      await click('Undo')
      await click('Same order')
      for (const s of 'ABAABBB') await click('Step ' + s)
      await page.getByText('Both finished').waitFor()
    } else if (slug === 'address') {
      await click('Service fault')
      await click('Read byte')
      await slider('Virtual address', 20)
      await page.getByText('Next access · TLB hit', { exact: true }).waitFor()
      await click('Flush TLB')
      await page.getByText('TLB miss · mapping present').waitFor()
    } else if (slug === 'reclaim') {
      await slider('References processed', 12)
      await page.getByText('9 faults · 3 hits').waitFor()
      await slider('Frames', 4)
      await slider('References processed', 12)
      await page.getByText('10 faults · 2 hits').waitFor()
      await page.getByLabel('Page references').fill('112')
      await click('Clock')
      await slider('References processed', 3)
      await page.getByText('2 faults · 1 hit').waitFor()
    } else if (slug === 'pipe') {
      await slider('Pipe capacity', 1)
      await click('Send byte')
      assert.ok(await button('Send byte').isDisabled())
      await click('Close writer')
      await click('Read byte')
      await page.getByText('Reader · Would block').waitFor()
      await click('Close duplicate')
      await page.getByText('Reader · EOF').waitFor()
      await click('Undo')
      await page.getByText('Reader · Would block').waitFor()
    } else if (slug === 'disk') {
      await click('Nearest')
      await click('Step')
      await page.getByText('Head at 30 · moved 15 tracks').waitFor()
      await click('LOOK right')
      await click('Step')
      await page.getByText('Head at 70 · moved 25 tracks').waitFor()
    } else if (slug === 'journal') {
      for (let i = 0; i < 3; i++) await click('Step')
      await click('Cut power and recover')
      await page.getByText('Replay both committed images').waitFor()
      await click('Direct writes')
      await click('Step')
      await click('Cut power and recover')
      await page.getByText('Conflict · reachable but free').waitFor()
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
    'PASS all 144 OS lessons offline, eight labs, retry, undo, reload, bookmarks, practice, maps and console',
    modes,
  )
} finally {
  await browser.close()
}
