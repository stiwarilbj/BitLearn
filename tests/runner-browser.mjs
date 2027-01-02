// The code editor in a real browser: typing, stopping, errors, web pages, and what a program can't reach.
import assert from 'node:assert/strict'
import { launch, reach } from './solve.mjs'
import { samples } from '../src/run/samples.ts'

const base = process.env.BASE_URL || 'http://127.0.0.1:4173/'
const browser = await launch()
const errors = []
async function open(options = {}, dark = false) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...options })
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => e.type() === 'error' && errors.push(e.text()))
  // This also runs inside the framed web page, which has no storage.
  await page.addInitScript(
    (d) => top === self && localStorage.setItem('bitlearn.theme', d),
    dark ? 'dark' : 'light',
  )
  await page.goto(base + '#labs/7')
  await page.locator('.run-picks').waitFor()
  const pick = (lang) =>
    page
      .locator('.run-picks button')
      .nth(samples.findIndex((s) => s[1].lang === lang))
      .click()
  const box = page.locator('.run-editor textarea')
  const run = async (code) => {
    if (code !== undefined) await box.fill(code)
    await page.locator('.run-go').click()
    await page.locator('.run[data-state=done]').waitFor()
    return page.locator('.run-screen').innerText()
  }
  return { page, pick, box, run, end: () => context.close() }
}
const jobs = {
  async 'typing, keys and the change marks'() {
    const { page, box, end } = await open()
    await box.fill('')
    await box.click()
    await page.keyboard.type('for i in range(3):\nprint(i)')
    assert.equal(await box.inputValue(), 'for i in range(3):\n    print(i)', 'indents after a colon')
    await page.keyboard.press('Control+Enter')
    await page.locator('.run[data-state=done]').waitFor()
    assert.equal(await page.locator('.run-screen').innerText(), '0\n1\n2')
    await page.keyboard.press('Shift+Tab')
    assert.equal(await box.inputValue(), 'for i in range(3):\nprint(i)')
    await page.getByText('You changed the code.').waitFor()
    await page.keyboard.press('Escape')
    assert(await page.locator('.run-go').evaluate((e) => e === document.activeElement), 'Escape leaves')
    await page.getByRole('button', { name: 'Reset' }).click()
    assert.equal(await box.inputValue(), samples[0][1].code)
    await end()
  },
  async 'the output follows the code'() {
    const { pick, run, end } = await open()
    const checks = {
      python: ['print(sum([1, 2, 3]) * 7)', '42'],
      js: ['console.log([3, 1, 2].sort().join("-"))', '1-2-3'],
      c: ['#include <stdio.h>\nint main() {\n  printf("%d", 6 * 7);\n  return 0;\n}', '42'],
      shell: ['echo one two three | wc -w', /3$/],
      sql: ['SELECT 40 + 2 AS answer;', /42/],
      gpu: ['int main() {\n  printf("%d", 6 * 7);\n}', '42'],
      flow: [
        'on: push\njobs:\n  sum:\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo $((6 * 7))\n',
        /^ *42$/m,
      ],
      threads: [
        'import threading\nt = threading.Thread(target=lambda: print(6 * 7))\nt.start()\nt.join()',
        /^42\nThe only possible order/,
      ],
    }
    for (const [lang, [code, want]] of Object.entries(checks)) {
      await pick(lang)
      const got = (await run(code)).trim()
      assert(want instanceof RegExp ? want.test(got) : got === want, lang + ' printed ' + got)
      const next = (
        await run(code.replace(/42|40|three|2, 3|3, 1, 2|7/, (x) => (x === 'three' ? '' : '9')))
      ).trim()
      assert.notEqual(next, got, lang + ' prints the same after a change')
    }
    await end()
  },
  async 'threads show every order and who did what'() {
    const { page, pick, run, end } = await open()
    await pick('threads')
    const got = await run()
    assert.match(got, /All 6 possible orders/)
    assert.match(got, /Visitors: 1[^]*4 of 6[^]*Visitors: 2[^]*2 of 6/)
    assert.equal(await page.locator('.run-orders [data-bad]').count(), 1)
    await end()
  },
  async 'endless loops can be stopped, and errors name their line'() {
    const { page, pick, box, run, end } = await open()
    for (const [lang, loop] of [
      ['python', 'while True:\n    pass'],
      ['js', 'while (true) {}'],
      ['c', 'int main() {\n  while (1) {}\n}'],
    ]) {
      await pick(lang)
      await box.fill(loop)
      await page.locator('.run-go').click()
      await page.waitForTimeout(700)
      await page.getByRole('button', { name: 'Stop' }).click()
      await page.locator('.run[data-state=done]').waitFor()
      assert.equal(await page.locator('.run-screen').innerText(), 'You stopped it.', lang)
    }
    await pick('python')
    assert.match(await run('print(1)\nx = [1, 2\nprint(x)'), /Line [23]:/)
    assert.match(await run('print(1)\nprint(nothing)'), /1\s+Line 2: NameError/)
    assert.equal(await page.locator('.run-line.wrong').count(), 1)
    assert.equal(await run('print("works again")'), 'works again')
    await end()
  },
  async 'a stopped program says so and keeps its output'() {
    const { page, pick, box, run, end } = await open()
    const screen = page.locator('.run-screen')
    await pick('js')
    await box.fill('console.log("first")\nwhile (true) {}')
    await page.locator('.run-go').click()
    await page.locator('.run-out').getByText('first').waitFor()
    await page.waitForTimeout(700)
    await page.getByRole('button', { name: 'Stop' }).click()
    await page.locator('.run[data-state=done]').waitFor()
    assert.equal(await screen.innerText(), 'first', 'output from before the stop stays')
    // A stop is forgotten as soon as the next program runs to its end.
    await box.fill('while (true) {}')
    await page.locator('.run-go').click()
    await page.waitForTimeout(700)
    await page.getByRole('button', { name: 'Stop' }).click()
    await screen.getByText('You stopped it.').waitFor()
    assert.equal(await run('let quiet = 1'), 'It ran, but it didn’t print anything.')
    await end()
  },
  async 'a double-click on Run doesn’t stop the program'() {
    const { page, pick, box, end } = await open()
    const screen = page.locator('.run-screen')
    await pick('js')
    // The program is still running when the second press arrives.
    await box.fill('setTimeout(() => console.log("made it"), 900)')
    await page.locator('.run-go').dblclick({ delay: 40 })
    assert.equal(await page.locator('.run').getAttribute('data-state'), 'busy')
    await page.locator('.run[data-state=done]').waitFor()
    assert.equal(await screen.innerText(), 'made it')
    // The same goes for Run right after the suggested change, which has started the program already.
    await pick('python')
    await page.getByRole('button', { name: 'Change it for me' }).click()
    await page.locator('.run-go').click()
    await page.locator('.run[data-won]').waitFor()
    // An endless loop that started with a double-click can still be stopped.
    await pick('js')
    await box.fill('while (true) {}')
    await page.locator('.run-go').dblclick()
    await page.waitForTimeout(700)
    await page.getByRole('button', { name: 'Stop' }).click()
    await screen.getByText('You stopped it.').waitFor({ timeout: 2000 })
    await end()
  },
  async 'a program can’t reach saved progress or the page'() {
    const { page, pick, run, end } = await open()
    await page.evaluate(() => localStorage.setItem('bitlearn.ml.1', '{"v":1,"work":{},"stars":{}}'))
    await pick('js')
    assert.match(
      await run('console.log(typeof localStorage, typeof document, typeof window)'),
      /^undefined undefined/,
    )
    // Code that is built from text while a program runs works, and can’t get out either.
    assert.equal(
      await run('console.log(new Function("a", "return a * 2")(21), eval("typeof localStorage"))'),
      '42 undefined',
    )
    assert.match(
      await run('await fetch("https://example.com").then(() => console.log("open"))'),
      /Error|Failed/,
    )
    await pick('html')
    await page
      .locator('.run-editor textarea')
      .fill(
        '<p id="a">hi</p>\n<script>\ntry { localStorage.length; console.log("open") } catch { console.log("closed") }\ntry { parent.document.title; console.log("open") } catch { console.log("closed") }\n</script>',
      )
    await page.locator('.run-go').click()
    await page.locator('.run-out').nth(1).waitFor()
    assert.deepEqual(await page.locator('.run-out').allInnerTexts(), ['closed', 'closed'])
    await page.frameLocator('.run iframe:not(.before)').locator('#a').filter({ hasText: 'hi' }).waitFor()
    // A page that is still loading must give way to a newer one.
    for (const word of ['one', 'two', 'six']) {
      await page.locator('.run-editor textarea').fill(`<script>console.log("${word}")</script>`)
      await page.locator('.run-go').evaluate((e) => e.click())
    }
    await page.locator('.run-out').getByText('six').waitFor()
    await page.waitForFunction(() => document.querySelectorAll('.run iframe').length === 1)
    assert.deepEqual(await page.locator('.run-out').allInnerTexts(), ['six'])
    await end()
  },
  async 'all samples on a phone in the dark, without sideways scrolling'() {
    const { page, end } = await open({ viewport: { width: 360, height: 780 }, hasTouch: true }, true)
    for (const [i, [title, r]] of samples.entries()) {
      await page.locator('.run-picks button').nth(i).click()
      if (r.want)
        await reach(page.locator('.run-play')).catch(async () =>
          assert.fail(title + ': ' + (await page.locator('.run-screen').innerText())),
        )
      else {
        // This page has a button of its own. The change makes every press count five times.
        await page.getByRole('button', { name: 'Change it for me' }).click()
        const inner = page.frameLocator('.run iframe:not(.before)')
        await inner.getByRole('button').tap()
        await inner.locator('#count').filter({ hasText: /^5$/ }).waitFor()
      }
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      assert(wide <= 0, title + ' scrolls sideways by ' + wide)
      const ink = await page.locator('.run-editor textarea').evaluate((e) => {
        const [a, b] = [e, e.previousElementSibling].map((x) => getComputedStyle(x))
        return [a.font === b.font, a.lineHeight === b.lineHeight, a.padding === b.padding]
      })
      assert.deepEqual(ink, [true, true, true], title + ': the colors don’t sit on the text')
    }
    await end()
  },
}
const failed = []
await Promise.all(
  Object.entries(jobs).map(([name, job]) =>
    job().then(
      () => console.log('PASS', name),
      (e) => failed.push(name + ': ' + e.message),
    ),
  ),
)
await browser.close()
assert.deepEqual(failed, [])
assert.deepEqual(errors, [])
console.log('Code editor suite passed')
