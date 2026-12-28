import assert from 'node:assert/strict'
import { exerciseSim } from './sim-play.mjs'
import { phases } from '../src/interview/model.ts'

// A sketch is a terminal, a note, a chart, a letter, a table, a few lines of code or a drawn screen.
const sketches = '.iv-sketch'
const plain = (text) =>
  text.replace(/(`[^`]*`)|\*([^*]+)\*/g, (_, code, loud) => code ?? loud).replaceAll('`', '')
// Every interview from the first question to the simulator at the end
export async function interviewTour({ page, url, cases, guide, path, checkWidth, part, homes }) {
  const small = part % 2 === 1
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  // *Emphasis* and `code` are shown without their marks.
  const see = (text) => page.getByText(plain(text), { exact: true }).first().waitFor()
  await page.goto(url + '#labs')
  await page.locator('.listitem').getByText(guide, { exact: true }).click()
  await page.waitForURL(url + '#labs/' + path + '-0')
  if (small) await click('Use dark mode')
  for (const [n, c] of cases.entries()) {
    if (n % 2 !== part) continue
    await page.goto(url + '#labs/' + path + '-' + n)
    await page.getByRole('heading', { name: c.title }).waitFor()
    await see(c.brief)
    for (const [ask, reply] of c.asks) {
      await click(ask)
      await see(reply)
    }
    await see('Now you know enough to calculate.')
    await checkWidth(page)
    await click('Next: Calculate')
    for (const [i, d] of c.dials.entries()) {
      await page.getByRole('slider', { name: d.name, exact: true }).first().fill(String(d.max))
      const now = c.dials.map((x, k) => (k <= i ? x.max : x.start))
      for (const [, value] of c.math(now))
        await page.locator('.iv-sums dd').getByText(value).first().waitFor()
    }
    await checkWidth(page)
    await click('Next: Draw')
    for (const [i, [name, text, parts, arrows]] of c.steps.entries()) {
      if (i) await click('Add the next part')
      await see(name)
      await see(text)
      assert.equal(await page.locator('.rd-wire .later').count(), c.plan.nodes.length - parts)
      assert.equal(await page.locator('.rd-wire li').count(), arrows)
      // Each step has its own sketch of the screen.
      assert.equal(await page.locator(sketches).count(), 1)
    }
    await checkWidth(page)
    await click('Next: Trouble')
    for (const t of c.twists) {
      await click(t.name)
      await see(t.ask)
      await see(t.strong)
      assert.equal(await page.locator(sketches).count(), 1)
    }
    await click('Next: Last questions')
    for (const [ask] of c.more) await page.locator('summary').getByText(ask, { exact: true }).click()
    assert.equal(await page.locator('.iv-phase details[open]').count(), c.more.length)
    assert.equal(await page.locator('.rd-cheat dl > div').count(), c.sheet.rows.length)
    await checkWidth(page)
    await exerciseSim(page, 'interview', c.title, c.model).catch((e) => {
      throw Error(c.title + ' ' + e.message)
    })
    await checkWidth(page)
    if (homes) {
      const link = page.getByRole('link', { name: 'Open the lesson for this case' })
      assert.equal(await link.getAttribute('href'), '#lesson/' + homes[n])
    }
    // The timeline leads back to every part of the talk.
    for (const [label] of phases)
      await page.locator('.iv-time button').getByText(label, { exact: true }).click()
  }
}
