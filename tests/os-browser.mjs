import { cross, launch, read } from './solve.mjs'
import { taught } from './lessons.mjs'
import { pagesOf } from '../src/read/screens.ts'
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
  await click('Start course')
  await click('Bookmark lesson')
  await cross(page, url, course)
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
  const told = pagesOf(taught[course.lessons[48].id])
  await read(
    page,
    told.slice(
      0,
      told.findLastIndex((p) => p.hands),
    ),
  )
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
  )
} finally {
  await browser.close()
}
