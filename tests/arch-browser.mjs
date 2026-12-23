import { cross, launch, read } from './solve.mjs'
import { taught } from './lessons.mjs'
import { pagesOf } from '../src/read/screens.ts'
import assert from 'node:assert/strict'
import { architecture as course } from '../src/courses.ts'
import { archLabs as labMenu } from '../src/arch/course.ts'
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
  await page.getByRole('searchbox').fill('arch')
  await loc('.ready').getByText(course.title).click()
  await page.waitForURL(url + '#' + course.path)
  await loc('.machine').evaluate((img) => img.decode())
  assert.equal(await page.title(), 'Computer Architecture · BitLearn')
  assert.equal(await loc('vite-error-overlay,[data-nextjs-dialog-overlay]').count(), 0)
  assert.equal(await loc('.unit').count(), 20)
  await click('Start course')
  await click('Bookmark lesson')
  await cross(page, url, course)
  await page.getByRole('link', { name: 'Practice' }).click()
  await page.getByText(/160 of 160/).waitFor()
  await click('Bookmarks')
  assert.equal(await loc('.row').count(), 1)
  await click('DSA to Pass Interviews')
  await page.getByText(/0 of 88/).waitFor()
  await click(course.title)
  await click('Completed')
  assert.equal(await loc('.row').count(), 160)
  await loc('.row').last().click()
  await page.waitForURL(url + '#lesson/704/practice')
  await click('Exit lesson')
  await page.getByText('Explore the concept map').click()
  await page.getByLabel('Choose a concept').selectOption('6')
  await loc('.tree .pill').click()
  await page.waitForURL(url + '#lesson/593')
  const told = pagesOf(taught[course.lessons[48].id])
  await read(
    page,
    told.slice(
      0,
      told.findLastIndex((p) => p.hands),
    ),
  )
  await loc('.lm-link').click()
  await page.waitForURL(url + '#labs/cpu')
  await click('All labs')
  await click('Use dark mode')
  const slider = (name, value) => page.getByLabel(name, { exact: true }).fill(String(value))
  for (const [slug, title] of labMenu) {
    await click(title)
    await page.waitForURL(url + '#labs/' + slug)
    await loc('.lm-lab h1').getByText(title, { exact: true }).waitFor()
    const see = async (text) => page.getByText(text, { exact: true }).waitFor()
    if (slug === 'gates') {
      await click('Toggle B')
      await see('Half adder · carry 1 · sum 0 · binary 10')
      await click('AND')
      await page.getByRole('img', { name: '1 AND 1 gives 1' }).waitFor()
    } else if (slug === 'clock') {
      await click('Enable 2')
      await click('Back')
      await see('Slot 2 · flip-flop 0 · latch 1')
      await click('Data 2')
      await see('Slot 2 · flip-flop 0 · latch 0')
    } else if (slug === 'alu') {
      await see('Result 1000 · signed -8 · carry 0 · signed overflow yes')
      await click('Subtract')
      await see('Result 0110 · signed 6 · carry 1 · signed overflow no')
      await click('Step')
      await page.getByText(/Bit 1 ·/).waitFor()
    } else if (slug === 'float') {
      await click('−3')
      await see('Normal · -3')
      await click('Bit 7')
      await see('Normal · 3')
      await click('NaN')
      await see('NaN · not a number')
    } else if (slug === 'cpu') {
      await click('Step')
      await page.getByText(/supplies 00001000/).waitFor()
      await click('Play')
      await click('Pause')
      await slider('Microstep', 15)
      await page.getByText(/Halted · RAM\[10\] = 44/).waitFor()
      await click('Double A')
      await slider('Microstep', 15)
      await page.getByText(/Halted · RAM\[10\] = 144/).waitFor()
      await slider('A at byte 8', 13)
      await slider('Microstep', 15)
      await page.getByText(/Halted · RAM\[10\] = 26/).waitFor()
    } else if (slug === 'pipeline') {
      await page.getByText(/8 cycles · 1 stall/).waitFor()
      await click('Wait for writeback')
      await page.getByText(/9 cycles · 2 stalls/).waitFor()
      await click('Independent')
      await page.getByText(/7 cycles · 0 stalls/).waitFor()
    } else if (slug === 'branch') {
      await click('Alternate')
      await page.getByLabel('Outcomes').fill('NNNT')
      await click('Step')
      await see('2 correct after 2 branches.')
      await click('Last outcome')
      await see('Guess N · actual N · hit · next state 0')
    } else if (slug === 'cache') {
      await see('Miss · evict block 4 · 0 hits so far')
      await click('Two ways')
      await see('Hit · no eviction · 1 hit so far')
      await page.getByLabel('Byte addresses').fill('99')
      await page.getByText(/Use one to twelve byte/).waitFor()
      await page.getByLabel('Byte addresses').fill('1 3')
      await click('4 bytes')
      await click('Step')
      await see('Hit · no eviction · 1 hit so far')
    } else if (slug === 'dram') {
      await click('Read byte 6')
      await see('Row hit · 3 cycles')
      await click('Byte 13')
      await see('Row conflict · 10 cycles')
      await click('Read byte 13')
      await see('Last byte 13 · 17 cycles elapsed')
      await click('Undo')
      await see('Last byte 6 · 7 cycles elapsed')
    } else if (slug === 'coherence') {
      await click('Write A')
      await click('Read B')
      await click('Write B')
      await see('Invalidations 1 · writebacks 1 · latest value 2')
      await click('Evict B')
      await see('RAM · x = 2')
      await click('Undo')
      await see('RAM · x = 1')
    } else if (slug === 'roofline') {
      await slider('Operations per byte', 4)
      await page.getByText(/Balanced · 80 GOP/).waitFor()
      await slider('GB/s', 30)
      await page.getByText(/Compute bound · 80 GOP/).waitFor()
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
    'PASS all 160 architecture lessons offline, eleven labs, retry, undo, reload, bookmarks, practice, maps and console',
  )
} finally {
  await browser.close()
}
