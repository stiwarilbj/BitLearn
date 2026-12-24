import test from 'node:test'
import assert from 'node:assert/strict'
import * as worlds from '../src/sims/worlds.ts'
import * as climb from '../src/sims/climb.ts'
import * as games from '../src/sims/games.ts'
import * as fits from '../src/sims/fits.ts'
import * as logic from '../src/sims/logic.ts'
import * as odds from '../src/sims/odds.ts'
import * as reward from '../src/sims/reward.ts'
import * as see from '../src/sims/see.ts'
import { dice } from '../src/sims/goal.ts'

const times = (n, f, x) => Array.from({ length: n }).reduce((y) => f(y), x)
const near = (a, b, by, say) => assert(Math.abs(a - b) <= by, `${say ?? ''} ${a} is not about ${b}`)

test('a robot with a map finishes, and one that sees everything also notices the cat', () => {
  const night = (mind, cat) => times(60, (f) => worlds.tidy(f, mind, cat), worlds.office())
  const map = night('memory', false)
  assert(map.stopped && !map.dirt.some(Boolean))
  assert(!night('reflex', false).stopped)
  const fooled = night('memory', true)
  assert(fooled.stopped && fooled.dirt.some(Boolean))
  assert(worlds.points(night('camera', true)) > worlds.points(fooled))
})
test('jugs, sliding tiles and roads: the shortest answers are right', () => {
  assert.equal(worlds.shortest([5, 3], 4).length, 6)
  assert.equal(worlds.shortest([6, 4], 3), undefined)
  for (const steps of [4, 9, 14]) {
    const board = worlds.shuffle(steps, 3)
    const [none, wrong, far] = ['none', 'wrong', 'far'].map((h) => worlds.solve(board, h))
    // All three find a shortest way, and a better guess never opens more boards.
    assert.equal(wrong.way.length, none.way.length)
    assert.equal(far.way.length, none.way.length)
    assert(far.opened <= wrong.opened && wrong.opened <= none.opened)
  }
  for (let from = 0; from < worlds.towns.length; from++)
    for (let to = 0; to < worlds.towns.length; to++) {
      if (from === to) continue
      const [plain, guided] = [0, 1].map((f) => worlds.drive(from, to, 1, f))
      assert.equal(plain.cost, guided.cost)
      assert(guided.order.length <= plain.order.length)
      // The road is never shorter than the straight line, so the guess never says too much.
      assert(plain.cost >= worlds.beeline(from, to))
    }
})
test('climbing stops on a top, and untangling never makes a trip longer', () => {
  const land = climb.ground('two')
  let c = climb.camp(6)
  while (!c.stuck) c = climb.climb(c, land, 'climb', 1, 0)
  assert(land[c.at] >= (land[c.at - 1] ?? 0) && land[c.at] >= (land[c.at + 1] ?? 0))
  assert(land[c.at] < Math.max(...land))
  for (const [n, seed] of [
    [8, 1],
    [10, 2],
    [11, 7],
  ]) {
    const spots = climb.scatter(n, seed),
      best = climb.perfect(spots)
    let tour = spots.map((_, i) => i),
      length = climb.trip(spots, tour)
    for (;;) {
      const next = climb.untangle(spots, tour)
      if (next === tour) break
      assert(climb.trip(spots, next) < length)
      tour = next
      length = climb.trip(spots, tour)
    }
    assert.equal(climb.crossings(spots, tour), 0)
    assert.equal(new Set(tour).size, n)
    assert(length >= best - 1e-6)
  }
})
test('evolution gets better with a little change, and all alike without any', () => {
  const run = (change) => {
    let crowd = climb.people(40, 3)
    const first = Math.min(...crowd.map(climb.fitness))
    for (let g = 0; g < 80; g++) crowd = climb.breed(crowd, true, change, 7 + g)
    return { first, last: Math.min(...crowd.map(climb.fitness)), kinds: climb.variety(crowd) }
  }
  const [none, some] = [run(0), run(0.05)]
  // A lower number is a shorter way.
  assert(some.last < some.first && some.last <= none.last)
  assert(none.kinds < some.kinds)
})
test('skipping branches never changes the answer', () => {
  const roll = dice(4)
  let [looked, all] = [0, 0]
  for (let i = 0; i < 400; i++) {
    const wide = 2 + (i % 2),
      deep = 2 + ((i >> 1) % 2)
    const leaves = Array.from({ length: wide ** deep }, () => Math.floor(roll() * 10))
    const [full, cut] = [false, true].map((c) => games.weigh(leaves, wide, deep, 'them', c))
    assert.equal(full.value, cut.value)
    looked += cut.seen.length
    all += full.seen.length
  }
  assert(looked < all * 0.95)
  for (let i = 0; i < 24; i++) {
    let board = games.blank(),
      who = 1
    for (let k = 0; k < i % 20 && games.open(board).length && !games.winner(board); k++) {
      const free = games.open(board)
      board = games.put(board, free[Math.floor(roll() * free.length)], who)
      who = 3 - who
    }
    if (games.winner(board)) continue
    const [fast, slow] = [true, false].map((c) => games.ahead(board, who, 3, c))
    assert.equal(fast.scores[fast.pick], slow.scores[slow.pick])
    assert(fast.looked <= slow.looked)
  }
})
test('the opponent takes a win and blocks a loss', () => {
  let board = games.blank()
  for (const c of [0, 1, 2]) board = games.put(board, c, 1)
  assert.equal(games.ahead(board, 1, 2).pick, 3)
  assert.equal(games.ahead(board, 2, 2).pick, 3)
  assert.equal(games.rollouts(board, 1, 200, 3).pick, 3)
})
test('coloring a map: passing on the news saves tries and finds the same maps possible', () => {
  for (const map of fits.maps) {
    const links = fits.neighbors(map),
      n = links.length
    for (const colors of [2, 3, 4]) {
      const runs = ['none', 'next', 'chain'].map((news) =>
        fits.fill(fits.plain(colors, n), links, news, false),
      )
      const done = runs.map((r) => r.done)
      assert(done.every((d) => d === done[0]))
      assert(runs[1].tries <= runs[0].tries && runs[2].tries <= runs[1].tries)
      if (done[0]) assert.equal(fits.clash(runs[2].moves.at(-1).paint.color, links), 0)
    }
    assert(fits.fill(fits.plain(4, n), links, 'chain', true).done)
  }
})
test('repairing a timetable gets rid of every clash if there are four slots', () => {
  let solved = 0
  for (let seed = 1; seed <= 40; seed++) {
    let x = { slot: fits.exams.map(() => 0), seed: seed * 77 }
    for (let n = 0; fits.both(x.slot) && n < 200; n++) x = fits.mend(x.slot, 4, x.seed)
    if (!fits.both(x.slot)) solved++
  }
  assert(solved >= 36, solved)
})
test('sentences follow only if they hold in every world that’s left', () => {
  const ask = (known, asked) => logic.worlds(known.map(logic.read), logic.read(asked))
  assert.equal(ask(['rain -> wet', 'rain'], 'wet').verdict, 'yes')
  assert.equal(ask(['rain -> wet', 'wet'], 'rain').verdict, 'open')
  assert.equal(ask(['rain -> wet', 'not wet'], 'rain').verdict, 'no')
  assert.equal(ask(['a or b', 'not a'], 'b').verdict, 'yes')
  for (const bad of ['a and', '(a', 'a b', '-> a']) assert.throws(() => logic.read(bad), bad)
})
test('the chances for mines match a count of every possible field', () => {
  for (const seed of [1, 2, 3, 4]) {
    const mines = logic.lay(seed, 14),
      shown = logic.reveal(mines, [], 14),
      chance = logic.odds(mines, shown)
    const closed = [...Array(36).keys()].filter((i) => !shown.includes(i))
    if (closed.length > 24) continue
    const hits = Array(36).fill(0)
    let all = 0
    const lay = (k, chosen) => {
      if (chosen.length === mines.length) {
        if (!shown.every((i) => logic.count(chosen, i) === logic.count(mines, i))) return
        all++
        chosen.forEach((i) => hits[i]++)
        return
      }
      if (closed.length - k < mines.length - chosen.length) return
      lay(k + 1, [...chosen, closed[k]])
      lay(k + 1, chosen)
    }
    lay(0, [])
    for (const i of closed) near(chance[i], hits[i] / all, 1e-6, 'square ' + i)
  }
})
test('a planner stacks every puzzle, with fewer looks if it has a guess', () => {
  for (const { from, to } of Object.values(logic.puzzles)) {
    const [blind, guided] = [false, true].map((h) => logic.arrange(from, to, h))
    for (const r of [blind, guided]) assert(logic.same(r.way.at(-1).p, to))
    assert(guided.way.length >= blind.way.length)
    assert(guided.opened <= blind.opened)
  }
})
test('a positive test, a wet lawn and an alarm: the chances from the lessons', () => {
  const one = odds.screen(10, 90, 9, 1)
  near(one.chance, 9, 1)
  near(odds.screen(10, 90, 9, 2).chance, 50, 1.5)
  const ask = (net, seen, forced = {}) => {
    const nodes = odds.nets[net]
    const p = odds.exact(
      nodes,
      nodes.map((n) => seen[n.key]),
      nodes.map((n) => !!forced[n.key]),
    )
    return Object.fromEntries(nodes.map((n, i) => [n.key, Math.round(100 * p[i])]))
  }
  assert.deepEqual([ask('lawn', { wet: true }).rain, ask('lawn', { wet: true }).sprinkler], [71, 43])
  assert.equal(ask('lawn', { wet: true, rain: true }).sprinkler, 19)
  assert.equal(ask('lawn', { sprinkler: true }).rain, 30)
  assert.equal(ask('lawn', { sprinkler: true }, { sprinkler: true }).rain, 50)
  assert.equal(ask('alarm', { alarm: true }).burglar, 58)
  assert.equal(ask('alarm', { alarm: true, news: true }).burglar, 3)
})
test('more dots find the robot, and fresh guesses find a lost one much sooner', () => {
  const found = (dots, lights, fresh = false, moved = false) => {
    let ok = 0
    for (let seed = 1; seed <= 12; seed++) {
      let s = odds.swarm(dots, seed * 13)
      for (let i = 0; i < 20; i++) s = odds.wander(s, lights, 8, fresh)
      if (moved) {
        s = odds.carry(s)
        for (let i = 0; i < 20; i++) s = odds.wander(s, lights, 8, fresh)
      }
      const m = odds.middle(s)
      if (m.off < 25 && m.share >= 50) ok++
    }
    return ok
  }
  const got = [found(300, 3), found(300, 1), found(300, 3, true, true), found(300, 3, false, true)]
  assert(got[0] >= 11 && got[1] <= 6 && got[2] >= 10 && got[3] <= 4, got.join(' '))
})
test('a tracker beats its sensor, but not if it trusts it completely', () => {
  for (const noise of [6, 9, 12]) {
    const seen = odds.measured(noise, 4),
      off = (trust) => odds.error(odds.follow(seen, noise, trust).map((p) => p.x))
    near(off(1), odds.error(seen), 0.1)
    assert(off(undefined) < odds.error(seen) * 0.75)
    assert(off(0.4) < off(1) && off(0.4) < off(0.05))
  }
})
test('values settle, and slippery ground makes the robot take the long way', () => {
  const plan = (slip, price = 4) => {
    const cells = reward.cellsOf('cliff'),
      terms = { slip, later: 0.95, price }
    const { v } = reward.settle(
      cells,
      cells.map(() => 0),
      terms,
    )
    const next = reward.sweep(cells, v, terms)
    next.forEach((x, i) => near(x, v[i], 0.06))
    const { path, home } = reward.walk(cells, reward.policy(cells, v, terms))
    assert(home)
    return reward.besidePit(cells, path)
  }
  assert(plan(0) >= 3)
  assert(plan(0.2) < 3)
  assert(plan(0.2, 30) >= 3)
})
test('a learner gets the gold, unless a coin on the way pays forever', () => {
  const learn = (plot, explore) => {
    const cells = reward.cellsOf(plot),
      terms = { slip: 0, later: 0.95, price: 2 }
    let p = reward.pupil()
    for (let i = 0; i < 300; i++) p = reward.practice(p, cells, terms, explore, 0.5)
    const way = cells.map((c, i) => {
      if (c === '#' || reward.ends(c)) return -1
      return p.q[i].indexOf(Math.max(...p.q[i]))
    })
    return reward.walk(cells, way).home
  }
  assert(learn('cliff', 0.2))
  assert(!learn('coin', 0.2))
})
test('curiosity loses fewer coins than a favorite', () => {
  const missed = (style) => {
    let sum = 0
    for (let seed = 1; seed <= 60; seed++)
      sum += times(200, (s) => reward.pull(s, reward.choose(s, style)), reward.slots(seed * 31)).missed
    return sum / 60
  }
  assert(missed('curious') < missed('some'))
})
test('an edge window ignores plain areas, and an aimed change fools the reader', () => {
  for (const w of ['upright', 'flat', 'outline'])
    assert.equal(
      see.windows[w].reduce((a, b) => a + b, 0),
      0,
      w,
    )
  const pixels = see.pixels('house')
  assert(see.slideOver(pixels, see.windows.outline).filter((x) => x > 0).length >= 20)
  // The same score means the same thing in both groups, and yet the outcomes differ.
  const [a, b] = [0, 1].map((g) => see.lend(g, 70))
  assert.deepEqual([a.given, b.given], [57, 18])
  near(a.right / a.good, 0.69, 0.01)
  near(b.right / b.good, 0.31, 0.01)
})
