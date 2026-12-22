import { digits, solution, startRank } from '../src/play/model.ts'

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
    for (const i of digits(key.length)) await card(board.locator('.play-tray'), d.tiles[i]).and(board.locator(':enabled')).first().click()
  if (d.kind === 'sketch')
    for (const [i, level] of d.target.slice(1).entries()) {
      await board.locator('.play-levels input').nth(i).fill(level ? '0' : '9')
      await board.locator('.play-levels input').nth(i).fill(String(level))
    }
  if (d.kind === 'build')
    for (const [i, on] of [...key].entries())
      if (on === '1') await board.locator('.play-pieces button').nth(i).click()
  if (d.kind === 'rank') {
    const order = startRank(d)
    for (const i of digits(order.length))
      for (let at = order.indexOf(i); at > i; at--) {
        await board.locator('li').nth(at).getByRole('button', { name: /up$/ }).click()
        order.splice(at - 1, 0, ...order.splice(at, 1))
      }
  }
}
