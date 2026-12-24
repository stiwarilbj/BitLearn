import test from 'node:test'
import assert from 'node:assert/strict'
import * as looks from '../src/sims/looks.ts'
import * as acts from '../src/sims/acts.ts'
import * as flows from '../src/sims/flows.ts'
import * as access from '../src/sims/access.ts'
import * as study from '../src/sims/study.ts'
import { result, scenes } from '../src/sims/repairs.ts'

const near = (a, b, by, say) => assert(Math.abs(a - b) <= by, `${say ?? ''} ${a} is not about ${b}`)
const all = (n) => Array.from({ length: n }, () => true)

test('the eye goes to what is different, and only while it is the only one', () => {
  const place = [1, 1, 1, 1, 1],
    quiet = place.map(() => false)
  assert.deepEqual(
    looks.glance([2, 2, 2, 2, 2], quiet, place).share.map(Math.round),
    [20, 20, 20, 20, 20],
  )
  assert.equal(looks.glance([2, 2, 2, 5, 2], quiet, place).order[0], 3)
  const one = looks.glance([2, 2, 2, 2, 2], [false, false, false, true, false], place)
  assert(one.order[0] === 3 && one.share[3] > 50)
  near(looks.glance([2, 2, 2, 2, 2], place.map(Boolean), place).share[3], 20, 0.01)
})
test('labels belong to what is closer, and a frame settles it', () => {
  assert(looks.matched(6, 24, false) > 18)
  assert(looks.matched(24, 6, false) < 2)
  assert.equal(looks.matched(24, 6, true), 20)
  assert.equal(looks.edges([10, 11, 10, 40]).length, 2)
})
test('contrast follows the formula of the guidelines', () => {
  const [black, white] = [looks.parse('#000000'), looks.parse('#ffffff')]
  assert.equal(looks.contrast(black, white), 21)
  assert.equal(looks.contrast(white, black), 21)
  near(looks.contrast(looks.parse('#767676'), white), 4.54, 0.01)
  assert(looks.contrast(looks.parse('#777777'), white) < 4.5)
  // The program in lesson 1184 adds the same glare to both sides.
  near(looks.contrast(black, white, 0.3), 3.9, 0.05)
  assert.equal(looks.hex(looks.rgb([0, 0, 100])), '#ffffff')
  assert.equal(looks.hex(looks.rgb([120, 100, 50])), '#00ff00')
})
test('the colors of a traffic light fail for some eyes, and the other two sets survive', () => {
  assert.equal(looks.alike('traffic', 'usual').length, 0)
  assert(looks.alike('traffic', 'noGreen').length && looks.alike('traffic', 'noRed').length)
  for (const eyes of ['usual', 'noRed', 'noGreen'])
    for (const name of ['blue', 'steps']) assert.equal(looks.alike(name, eyes).length, 0, name + eyes)
})
test('larger and closer targets are faster and missed less often', () => {
  assert(acts.reach(300, 40, 'mouse') < acts.reach(300, 20, 'mouse'))
  assert(acts.reach(100, 20, 'mouse') < acts.reach(300, 20, 'mouse'))
  const missed = (size, hold) => acts.presses(size, 8, hold).filter((p) => !p.hit).length
  assert(missed(48, 'thumb') < missed(16, 'thumb'))
  assert(missed(24, 'bus') > missed(24, 'thumb'))
})
test('knobs in the shape of the burners need no letters', () => {
  const straight = [0, 1, 2, 3]
  assert(acts.wrongBurner('row', straight, false) > 50)
  assert.equal(acts.wrongBurner('square', straight, false), 0)
  assert(acts.wrongBurner('row', straight, true) < 15)
})
test('order beats a mess, and more of it with every entry', () => {
  for (const n of [12, 24, 40])
    for (const order of ['abc', 'groups', 'often'])
      assert(acts.find(n, order) < acts.find(n, 'mixed') + 0.15, n + order)
  assert(acts.find(40, 'mixed') / acts.find(10, 'mixed') > 2.5)
  assert(acts.find(40, 'abc') / acts.find(10, 'abc') < 1.7)
})
test('an answer to the press keeps people there', () => {
  for (const seconds of [1, 5, 10]) {
    const [none, spin, bar] = ['none', 'spin', 'bar'].map((a) => acts.waiting(seconds, a))
    assert(none.left > spin.left && spin.left > bar.left)
    assert(none.again > bar.again)
  }
  for (const answer of ['none', 'bar']) assert.equal(acts.waiting(0.1, answer).left, 0)
})
test('every curve begins at the start and ends at the end', () => {
  for (const [name, c] of Object.entries(acts.curves)) {
    assert.deepEqual([acts.eased(c, 0), acts.eased(c, 1)], [0, 1], name)
    if (name === 'even') near(acts.eased(c, 0.3), 0.3, 0.001)
  }
  assert(acts.speeds(acts.curves.out).starts > acts.speeds(acts.curves.in).starts)
})
test('a question every time costs a thousand clicks and saves hardly a letter', () => {
  const [none, ask, undo] = ['none', 'ask', 'undo'].map((g) => acts.slips(g, 10, 100))
  assert.equal(ask.clicks, 1000)
  assert(ask.lost > none.lost * 0.8)
  assert(undo.lost < none.lost / 4 && undo.clicks < 100)
})
test('people find things under their own words, not under the names of the offices', () => {
  const home = flows.expected.map((e) => e.indexOf(Math.max(...e)))
  assert(flows.firstClick(home, true).all > flows.firstClick(flows.official, false).all + 25)
})
test('the search forgives slips, knows other words and never loses the plain ones', () => {
  assert.deepEqual(
    [flows.steps('bootts', 'boots'), flows.steps('a', 'a'), flows.steps('', 'abc')],
    [1, 0, 3],
  )
  const plain = { typos: false, words: false, parts: false },
    full = { typos: true, words: true, parts: true }
  const right = (k) => flows.asked.filter((q, i) => flows.seek(q, k).includes(flows.meant[i])).length
  assert(right(plain) < 4)
  assert.equal(right(full), flows.asked.length)
})
test('every question before the checkout costs customers', () => {
  const paid = (...a) => flows.funnel(...a).at(-1)[1]
  const best = paid([], false, 1)
  for (const { key } of flows.extras) assert(paid([key], false, 1) < best, key)
  assert(paid([], true, 1) < best && paid([], false, 4) < best)
  const steps = flows.funnel(['account'], true, 4).map((s) => s[1])
  assert.equal(steps[0], 1000)
  for (const [i, n] of steps.slice(1).entries()) assert(n <= steps[i])
})
test('only one moment to speak is neither too early nor too late', () => {
  const sum = (w) => Object.values(flows.nagging(w)).reduce((a, b) => a + b)
  assert.equal(sum('fair'), 0)
  for (const when of ['key', 'leave', 'end']) assert(sum(when) > 0, when)
  assert(flows.right('ana@web.de') && !flows.right('ana@web') && !flows.right('ana web.de'))
})
test('Tab reaches every real button, and a skip link saves presses', () => {
  const walk = (o, keys) => {
    const list = access.tabs({ skip: false, real: true, order: true, ...o })
    return keys.reduce((w, k) => access.key(w, k, list), { at: -9, presses: 0, bought: false })
  }
  const tabs = (n) => Array(n).fill('tab')
  assert(!access.tabs({ skip: false, real: false, order: true }).includes(access.buy))
  assert(walk({ skip: true }, ['tab', 'enter', ...tabs(3), 'enter']).presses <= 6)
  assert(walk({ skip: true }, ['tab', 'enter', ...tabs(3), 'enter']).bought)
  const order = (o) => access.detour(access.tabs({ skip: false, real: true, order: o }))
  assert(order(true) < order(false))
})
test('a repaired recipe has no line left that nobody understands', () => {
  const unclear = (fixed) => access.heard(fixed, false).lines.filter((l) => l.unclear).length
  const fixes = [...new Set(access.spoken.map((s) => s.fix).filter(Boolean))]
  assert(unclear([]) >= 4)
  assert.equal(unclear(fixes), 0)
})
test('a page that wraps fits into 320 pixels and into 400 percent', () => {
  assert(access.layout(320, 'fixed', 100, false).spill > 600)
  assert.equal(access.layout(1200, 'fixed', 100, false).spill, 0)
  for (const [width, zoom] of [
    [320, 100],
    [768, 100],
    [1200, 100],
    [1200, 200],
    [1280, 400],
  ])
    assert.equal(access.layout(width, 'flow', zoom, true).spill, 0, width + ' at ' + zoom)
  assert.deepEqual(
    [320, 1200].map((w) => access.layout(w, 'flow', 100, true).columns),
    [1, 4],
  )
})
test('the left thumb mirrors the right one, and the top is out of reach', () => {
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 3; c++)
      assert.equal(access.thumb(c, r, 'right', true), access.thumb(2 - c, r, 'left', true))
  assert.equal(access.thumb(0, 0, 'right', true), 0)
  assert.equal(access.thumb(2, 4, 'right', true), 2)
})
test('six languages, five words each, and a date the browser writes', () => {
  assert.equal(Object.keys(access.tongues).length, 6)
  for (const { words, tag } of Object.values(access.tongues)) {
    assert.equal(words.length, 5)
    assert(new Date(2027, 2, 4).toLocaleDateString(tag).length > 5)
  }
})
test('what people say and what they do: only watching clears the board', () => {
  assert(study.learned(['survey', 'talk']).wrong > 0)
  const best = study.learned(['logs', 'talk', 'watch'])
  assert(best.hours <= 8 && best.real >= 7 && best.wrong === 0)
})
test('five people find about 85 percent, and rounds beat one large group', () => {
  near(study.share(0.31, 5), 84.4, 0.1)
  const left = (groups) => {
    let open = all(study.flaws)
    groups.forEach((n, round) => {
      const seen = study.tested(0.31, n, open, round)
      open = open.map((o, i) => o && !seen.some((p) => p[i]))
    })
    return open.filter(Boolean).length
  }
  assert(left([5]) < left([1]))
  assert(left([5, 5, 5]) <= 1)
})
test('peeking invents winners, and real differences need visitors', () => {
  const fooled = (peek) => {
    const { wins, losses } = study.hundred(0, 500, 20, peek)
    return wins + losses
  }
  assert(fooled(false) <= 10)
  assert(fooled(true) >= 15)
  const found = (visitors) => study.hundred(0.1, visitors, 20, false).wins
  assert(found(500) < 50 && found(2500) >= 80)
})
test('tricks win the month and lose the year', () => {
  const [fair, tricky] = [[], study.tricks.map((t) => t.key)].map(study.leaving)
  assert(tricky.month > fair.month && tricky.year < 0 && fair.year > 0)
  assert.equal(fair.steps, 2)
})
test('in every repair case, the best plan fits into the hours', () => {
  for (const [name, { repairs }] of Object.entries(scenes)) {
    const off = result(name, []),
      on = result(name, all(repairs.length))
    assert(on.secs < off.secs && on.wrong < off.wrong && on.hours > 10, name)
    // One repair on each list costs time and doesn't solve the problem.
    const gain = repairs.map(
      (_, i) =>
        off.wrong -
        result(
          name,
          repairs.map((_, k) => k === i),
        ).wrong,
    )
    assert(Math.min(...gain) <= 2, name)
  }
})
