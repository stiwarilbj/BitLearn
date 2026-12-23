import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { exerciseSim } from './sim-play.mjs'
import { taught } from './lessons.mjs'
import { pagesOf } from '../src/read/screens.ts'
import { digits, solution, startRank } from '../src/play/model.ts'
import { openers } from '../src/play/openers.ts'

// Answers a question from src/play the way a person would, with clicks and sliders.
export async function solve(page, d) {
  const board = page.locator('.play')
  const key = solution(d)
  const card = (root, text) => root.getByRole('button', { name: text, exact: true })
  if (d.kind === 'sort')
    for (const [i, text] of d.cards.entries()) {
      await card(board.locator('.play-tray'), text).click()
      await board.locator('.play-label').nth(+key[i]).click()
    }
  if (d.kind === 'place') {
    await board.locator('input').fill(String(d.min))
    await board.locator('input').fill(key)
  }
  if (d.kind === 'match')
    for (const [i, text] of d.right.entries()) {
      await board.locator('.play-match > div:first-child button').nth(i).click()
      const right = board.locator('.play-match > div:last-child button')
      const all = await right.evaluateAll((b) => b.map((x) => x.lastChild.textContent))
      await right.nth(all.indexOf(text)).click()
    }
  if (d.kind === 'spot') for (const i of key) await board.locator('.play-spot button').nth(+i).click()
  if (d.kind === 'fill')
    for (const i of digits(key.length))
      await card(board.locator('.play-tray'), d.tiles[i]).and(board.locator(':enabled')).first().click()
  if (d.kind === 'sketch')
    for (const [i, level] of d.target.slice(1).entries()) {
      await board
        .locator('.play-levels input')
        .nth(i)
        .fill(level ? '0' : '9')
      await board.locator('.play-levels input').nth(i).fill(String(level))
    }
  if (d.kind === 'build')
    for (const [i, on] of [...key].entries())
      if (on === '1') await board.locator('.play-pieces button').nth(i).click()
  if (d.kind === 'run') await reach(page.locator('.play'))
  if (d.kind === 'rank') {
    const order = startRank(d)
    for (const i of digits(order.length))
      for (let at = order.indexOf(i); at > i; at--) {
        await board.locator('li').nth(at).getByRole('button', { name: /up$/ }).click()
        order.splice(at - 1, 0, ...order.splice(at, 1))
      }
  }
}
// The same question with a different answer key, for submitting a wrong attempt.
function mistaken(d) {
  if (d.kind === 'sort') return { ...d, key: [...d.key].map((k) => (+k + 1) % d.bins.length).join('') }
  if (d.kind === 'match') return { ...d, right: [...d.right.slice(1), d.right[0]] }
  if (d.kind === 'build') return { ...d, goal: d.values[0] }
  if (d.kind === 'spot')
    return {
      ...d,
      key: digits(d.cells.length)
        .filter((i) => !d.key.includes(i))
        .slice(0, d.key.length)
        .join(''),
    }
  throw Error('No wrong attempt for ' + d.kind)
}

// Chrome by default. Set BITLEARN_CHROMIUM to the path of another Chromium build to use that.
const path = process.env.BITLEARN_CHROMIUM
export const launch = () => chromium.launch(path ? { executablePath: path } : { channel: 'chrome' })
export const opening = (l) => taught[l.id]?.one ?? openers[l.id]
export const pages = (l, part) => taught[l.id]?.[part] ?? []
// Whether the first question still shows the diagram of its lesson.
export const pictured = (l) => !opening(l) || !!opening(l).look

// Run a program with the suggested change and wait until it prints what the task asks for.
export async function reach(root) {
  await root.getByRole('button', { name: 'Change it for me' }).evaluate((e) => e.click())
  await root.locator('.run[data-won]').waitFor()
}
// Use the interactive part of a page once and make sure that it reacts. The goals of the
// simulators are reached in sims-browser.mjs.
const touch = async (page) => {
  await page.locator('.rd-touch .sim-wait').waitFor({ state: 'detached' })
  await page.locator('.rd-touch').locator('button, input').first().waitFor()
  if (await page.locator('.rd-touch .run').count())
    return reach(page.locator('.rd-touch')).then(
      () => true,
      () => false,
    )
  const show = page.locator('.rd-touch .lab').getByRole('button', { name: 'Show me' })
  if (await show.count()) {
    await show.evaluate((e) => e.click())
    return page
      .locator('.lab .sim-goal.done')
      .waitFor()
      .then(() => page.locator('.rd-touch').textContent())
      .then((text) => !/undefined|NaN/.test(text))
  }
  return page.locator('.rd-touch').evaluate(async (box) => {
    const all = [...box.querySelectorAll('button:enabled')]
    const last = all.at(-1)
    const slide = (e) => {
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
      set.call(e, e.value === e.max ? e.min : e.max)
      e.dispatchEvent(new Event('input', { bubbles: true }))
    }
    const parts = box.querySelector('.sim')
      ? [
          ...box.querySelectorAll('[data-main]:enabled'),
          ...box.querySelectorAll('[type=range]:enabled'),
          ...all,
        ]
      : [last.getAttribute('aria-pressed') === 'true' ? all[0] : last]
    for (const e of parts) {
      const before = box.innerHTML
      if (e.type === 'range') slide(e)
      else e.click()
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
      if (box.innerHTML !== before) return !/undefined|NaN/.test(box.textContent)
    }
    return false
  })
}
// Read explanation pages, checking that each one appears in turn.
export async function read(page, list) {
  for (const p of list) {
    await page.getByRole('heading', { name: p.title, exact: true }).waitFor()
    if (p.act?.touch === 'sim')
      await exerciseSim(page, page.url().split('#lesson/')[1].split('/')[0], p.title, p.act)
    else if (p.act) assert(await touch(page), p.title + ' does not react')
    await page.locator('.checkbar .pill:enabled').evaluate((e) => e.click())
  }
}
// Go through a whole lesson, using everything there is to use.
export async function walk(page, l, from = 0) {
  await read(page, pagesOf(taught[l.id]).slice(from))
}
// Read up to the first question of a lesson and answer it, leaving "Check answer" to the caller.
export async function answerFirst(page, l) {
  await read(page, pages(l, 'before'))
  const d = opening(l)
  await page
    .getByText(d?.ask ?? l.prompt, { exact: true })
    .first()
    .waitFor()
  if (d) await solve(page, d)
  else
    await page
      .locator('.choices')
      .getByText(l.choices[0], { exact: true })
      .evaluate((e) => e.click())
}
// Get the first question wrong, read the explanation of the answer, and clear the attempt.
export async function missFirst(page, l) {
  const button = (name) => page.getByRole('button', { name, exact: true })
  await read(page, pages(l, 'before'))
  const d = opening(l)
  if (d) await solve(page, mistaken(d))
  else await button(l.choices[1]).click()
  await button('Check answer').click()
  await button('Show why').click()
  await page.getByText('How it works').waitFor()
  if (d) await button('Start over').click()
  // Go back to the start of the lesson, the way a reader who wants to reread would.
  for (const _ of pages(l, 'before')) await button('Previous page').click()
}
