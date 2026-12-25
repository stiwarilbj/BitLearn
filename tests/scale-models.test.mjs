import test from 'node:test'
import assert from 'node:assert/strict'
import * as load from '../src/sims/load.ts'
import * as sharing from '../src/sims/sharing.ts'
import * as caching from '../src/sims/caching.ts'
import * as stores from '../src/sims/stores.ts'
import * as growth from '../src/sims/growth.ts'
import * as threats from '../src/sims/threats.ts'
import * as identity from '../src/sims/identity.ts'
import * as rights from '../src/sims/rights.ts'
import * as keys from '../src/sims/keys.ts'
import * as defense from '../src/sims/defense.ts'
import * as targets from '../src/sims/targets.ts'
import * as watch from '../src/sims/watch.ts'
import * as partners from '../src/sims/partners.ts'
import * as rollout from '../src/sims/rollout.ts'
import * as worst from '../src/sims/worst.ts'

const near = (a, b, by, say) => assert(Math.abs(a - b) <= by, `${say ?? ''} ${a} is not about ${b}`)
const sum = (v) => v.reduce((a, b) => a + b, 0)
const names = (list) => list.map((x) => x.key)
// Every way to switch a list of things on or off
const subsets = (list) =>
  Array.from({ length: 2 ** list.length }, (_, n) => list.filter((_, i) => (n >> i) & 1))

// ——— How Much Can It Take?
test('waiting explodes shortly before the ceiling, as queueing theory says', () => {
  // One worker: the well-known formula is service / (1 - busy)
  for (const busy of [0.1, 0.5, 0.8, 0.9, 0.95])
    near(load.wait(50 * busy, 1), 20 / (1 - busy), 1e-9, `${busy} busy:`)
  assert.equal(load.wait(50, 1), Infinity)
  assert.equal(load.top(4), 200)
  // Equally busy, but with more workers, you wait less.
  assert(load.wait(180, 4) < load.wait(45, 1) && load.wait(360, 8) < load.wait(180, 4))
  // Two workers at half load, by hand: queued with a chance of 1/3, for 1/(100-50) of a second
  near(load.wait(50, 2), 20 + 20 / 3, 1e-9)
})
test('only the narrowest place counts, until another one is narrower', () => {
  const one = load.flow([1, 1, 1, 1], false)
  assert.deepEqual([one.through, load.stations[one.tight].name], [150, 'Shop logic'])
  assert.equal(load.flow([5, 1, 5, 5], false).through, 150)
  const three = load.flow([1, 3, 1, 1], false)
  assert.deepEqual([three.through, load.stations[three.tight].name], [350, 'Payment'])
  assert.equal(load.flow([2, 6, 1, 3], true).room[2], 800)
})
test('people inside are arrivals times the length of a stay', () => {
  const line = load.inside(30, 8)
  assert.equal(line[40], 240)
  assert.equal(line[4], 120)
  assert(line.every((n, i) => !i || n >= line[i - 1]))
})
test('percentiles pick the right one, and many parts make most pages slow', () => {
  const list = Array.from({ length: 100 }, (_, i) => i + 1)
  assert.deepEqual(
    [50, 95, 99, 100].map((p) => load.percentile(list, p)),
    [50, 95, 99, 100],
  )
  const all = load.answers(1)
  assert.equal(all.filter((a) => a >= 700).length, 10)
  assert(load.percentile(all, 50) < 100 && load.percentile(all, 99.5) > 700)
  // “The Tail at Scale” by Dean and Barroso: 100 servers, 1 percent slow, and 63 percent of pages wait
  near(load.slowPages(1, 100), 63.4, 0.1)
  near(load.slowPages(1, 1), 1, 1e-9)
})
test('what can’t be shared limits every speedup', () => {
  // Amdahl: 10 percent alone means never more than 10 times as fast
  near(load.faster(10, 0.1), 1 / (0.1 + 0.09), 1e-9)
  assert(load.faster(1e6, 0.1) < 10 && load.faster(1e6, 0.1) > 9.99)
  // With talking, there’s a best number of helpers, and more make it slower
  const line = Array.from({ length: 60 }, (_, i) => load.faster(i + 1, 0.05, 0.002)),
    best = line.indexOf(Math.max(...line))
  assert(best > 5 && best < 50 && line[59] < line[best])
})
test('several small machines are cheaper than the giant, and survive a fault', () => {
  const [small, medium, large, huge] = [
    [0, 9],
    [1, 5],
    [2, 3],
    [3, 2],
  ].map(([size, n]) => load.fleet(size, n, 1))
  for (const f of [small, medium, large, huge]) assert(f.does >= load.wanted)
  assert(small.cost < medium.cost && medium.cost < large.cost && large.cost < huge.cost)
  assert.equal(load.fleet(4, 1, 1).does, 0)
  assert.equal(small.cost, 9 * 40 + 60)
})
test('a rehearsal lies less with each honest step, and the sale plan adds up', () => {
  assert.equal(load.rehearse(names(load.honest)).says, load.truth)
  near(load.rehearse([]).says, 400 * 1.6 * 1.9 * 1.5 * 1.1, 1e-6)
  for (const on of subsets(names(load.honest)))
    for (const h of load.honest)
      if (!on.includes(h.key)) assert(load.rehearse([...on, h.key]).says < load.rehearse(on).says)
  const p = load.plan(800, 4, 10)
  assert.deepEqual([p.crowd, p.clicks, p.busy, p.pay, p.cost], [4800, 2400, 80, 80, 90])
  near(p.minutes, 5000 / 480 + 6, 1e-9)
})

// ——— Many Hands
test('a basket in one server’s memory gets lost, and a shared one doesn’t', () => {
  const play = (keep) => {
    let s = sharing.openShop(keep)
    for (let i = 0; i < 5; i++) s = sharing.click(s)
    return s
  }
  assert.deepEqual(sharing.seen(play('server')), ['Lamp', 'Kite'])
  for (const keep of ['store', 'cookie']) {
    const s = play(keep)
    assert.equal(sharing.seen(s).length, 5)
    const after = sharing.click(sharing.breakOne(sharing.breakOne(s, 0), 2))
    assert.deepEqual([after.last, sharing.seen(after).length], [1, 6])
  }
  // A server that comes back has forgotten everything
  const s = sharing.breakOne(sharing.breakOne(play('server'), 1), 1)
  assert.deepEqual([s.dead[1], s.baskets[1]], [false, []])
})
test('two choices beat a single dice roll by far', () => {
  const longest = (way, lame) => {
    let h = sharing.hall()
    for (let i = 0; i < 80; i++) h = sharing.deal(h, way, lame)
    return h.worst
  }
  const [turns, dice, least, two] = ['turns', 'dice', 'least', 'two'].map((w) => longest(w, true))
  assert(two < dice && least <= two && two < turns, [turns, dice, least, two].join(' '))
  // Nothing gets lost: every job is either done or in a line
  let h = sharing.hall()
  for (let i = 0; i < 30; i++) h = sharing.deal(h, 'two', false)
  assert.equal(h.done + sum(h.lines.map((l) => l.length)), 180)
})
test('with the highest bid, only the guests of the missing table move', () => {
  const all = [0, 1, 2, 3, 4]
  for (const gone of all) {
    const rest = all.filter((t) => t !== gone)
    let had = 0
    for (let g = 0; g < sharing.guests; g++) {
      const before = sharing.seat(g, all, 'highest'),
        after = sharing.seat(g, rest, 'highest')
      if (before === gone) had++
      else assert.equal(before, after, `guest ${g} moved for no reason`)
    }
    assert.equal(sharing.moved(all, rest, 'highest'), had)
    assert(sharing.moved(all, rest, 'modulo') > 2 * had)
  }
})
test('servers that start sooner, a plan, or more room save the evening', () => {
  const [slow, quick] = [sharing.staff(90, 60, 2, false), sharing.staff(90, 10, 2, false)]
  assert(quick.late < slow.late / 4)
  assert(sharing.staff(90, 60, 2, true).late < slow.late)
  const roomy = sharing.staff(50, 60, 2, false)
  assert(roomy.late < slow.late && roomy.hours > slow.hours)
  for (const s of [slow, quick]) near(sum(s.have) / 4, s.hours, 1e-9)
})
test('sleeping programs wake up less often if you keep them longer', () => {
  const colds = [0, 1, 5, 15, 60].map((k) => sharing.wake(k, 0, 2).count)
  assert(colds.every((c, i) => !i || c <= colds[i - 1]))
  assert.equal(colds.at(-1) < colds[0], true)
  assert.equal(sharing.wake(0, 0, 3).waits, 3 * colds[0])
  // Five that are always awake cover the busiest minute, and cost five full hours
  const five = sharing.wake(0, 5, 2)
  assert.deepEqual([five.count, five.minutes], [0, 300])
})
test('a list for later answers at once and empties when it’s calm', () => {
  const [now, later] = [sharing.later(false, 2), sharing.later(true, 2)]
  assert.deepEqual([now.answer, later.answer], [1980, 80])
  // Five minutes of 600, with 120 done in each: 2,400 are left, and then 60 fewer each minute
  assert.equal(later.most, 2400)
  assert.equal(sharing.later(true, 5).empty, 4 + 1500 / 240 + 0.75) // 6.25 minutes, rounded up
})
test('a bus leaves when it’s full or when patience ends', () => {
  const full = sharing.ride(100, 1000)
  assert.deepEqual([full.load, full.trips, full.wait], [100, 4, 250])
  const early = sharing.ride(100, 50)
  assert.deepEqual([early.load, early.trips, early.wait], [20, 20, 50])
  assert.equal(sharing.ride(1, 0).trips, sharing.comes)
  assert(sharing.ride(100, 1000).busy < sharing.ride(10, 1000).busy)
})
test('on the day of the sale, the right helpers lose nobody', () => {
  const none = sharing.saleday([]),
    good = sharing.saleday(['room', 'early', 'later', 'store'])
  assert(none.lost > 20000 && good.lost === 0, `${none.lost}, ${good.lost}`)
  assert.equal(good.cost, 60 + 90 + 20 + 30)
  for (const on of subsets(names(sharing.helps))) {
    const d = sharing.saleday(on)
    assert(d.rows.every((r, i) => r.sold <= 5000 && (!i || r.sold >= d.rows[i - 1].sold)))
  }
})

// ——— Remember the Answer
test('a few places catch most questions if people like the same things', () => {
  for (const [i] of caching.tastes.entries()) near(caching.hits(1000, i).hit, 100, 1e-6)
  near(caching.hits(100, 2).hit, 10, 1e-6)
  assert(caching.hits(100, 0).hit > 60 && caching.hits(100, 0).hit > caching.hits(100, 1).hit)
  near(caching.hits(0, 0).ms, 40, 1e-9)
})
test('a robot walks through and clears the shelf, except for the one with a trial', () => {
  const play = (rule, list) => list.reduce((s, x) => caching.serve(s, rule, x), caching.empty())
  const first = play('first', ['A', 'B', 'C', 'D', 'A', 'E'])
  assert.deepEqual([first.out, first.slots.map((s) => s.item).join('')], ['A', 'BCDE'])
  const unused = play('unused', ['A', 'B', 'C', 'D', 'A', 'E'])
  assert.deepEqual([unused.out, unused.hits], ['B', 1])
  const lost = (rule) => play(rule, caching.normal).hits - play(rule, caching.withRobot).hits
  assert(lost('trial') < lost('unused'), `${lost('trial')} and ${lost('unused')}`)
})
test('news is only as old as the limit, and telling makes it exact', () => {
  for (const keep of [1, 5, 15, 30]) {
    const n = caching.news(keep, false)
    assert(n.worst < Math.max(2, keep), `${keep}: ${n.worst}`)
    assert(caching.news(keep, true).old === 0)
  }
  assert(caching.news(1, false).asks > caching.news(30, false).asks)
  assert.equal(caching.news(60, true).asks, 1 + caching.changes.length)
})
test('one person fetches, and the others don’t trample the kitchen', () => {
  const g = names(caching.guards)
  assert.equal(caching.stampede(500, []).peak, 1000)
  assert.equal(caching.stampede(500, [g[0]]).peak, 1)
  assert.deepEqual(
    [[], [g[0]], [g[1]], [g[2]]].map((on) => caching.stampede(9, on).wait),
    [2000, 2000, 0, 0],
  )
})
test('all ten orders of two people: only a ticket never leaves an old price', () => {
  // Three steps and two steps can be mixed in ten ways, unless the reader finds something at once
  const [cacheFirst, baseFirst, ticket] = ['cacheFirst', 'baseFirst', 'ticket'].map(caching.orders)
  for (const o of [cacheFirst, baseFirst, ticket]) assert.equal(o.all, 10)
  assert(cacheFirst.bad > baseFirst.bad && baseFirst.bad > 0)
  assert.equal(ticket.bad, 0)
  const play = (order, who) =>
    [...who].reduce((s, w) => caching.act(s, order, w === 'r' ? 'reader' : 'writer'), caching.scene())
  assert(caching.wrong(play('baseFirst', 'rrwwr')))
  assert(!caching.wrong(play('ticket', 'rrwwr')))
})
test('each layer lets less through, and old copies add up', () => {
  const none = caching.onion([0, 0, 0, 0], false)
  assert.deepEqual([none.base, none.oldest], [2000, 0])
  const all = caching.onion([60, 60, 60, 60], false)
  // From 55 seconds on, a layer catches everything it can: 0.65 × 0.2 × 0.4 × 0.1
  near(all.base, 2000 * 0.65 * 0.2 * 0.4 * 0.1, 1e-9)
  assert.equal(all.oldest, 240)
  assert.equal(caching.onion([60, 60, 60, 60], true).oldest, 120)
})
test('a celebrity’s questions can be spread by copies, or kept close by', () => {
  const hot = caching.fame(50, 1, false)
  near(sum(hot.load), 6000, 1e-6)
  assert.equal(hot.top, 3250)
  assert.equal(caching.fame(50, 6, false).top, 750)
  assert(caching.fame(50, 1, true).top < 300)
})
test('an empty cache needs a slow start', () => {
  const all = caching.warm(100, 0, false),
    slow = caching.warm(10, 10, false)
  assert(all.stuck > slow.stuck, `${all.stuck} and ${slow.stuck}`)
  assert.equal(all.peak, 1000)
  assert(slow.full < all.full)
  assert.equal(caching.warm(10, 5, true).stuck, 0)
})

// ——— More Data Than One Machine
test('a hundred short trips are slower than one long one', () => {
  assert.deepEqual(
    ['each', 'list', 'join'].map((a) => stores.trips(100, 1, a).count),
    [101, 2, 1],
  )
  near(stores.trips(100, 2, 'each').ms, 101 * 2 + 1 + 3, 1e-9)
  // In the same machine, it hardly matters. Across a city, it does.
  const gain = (way) => stores.trips(50, way, 'each').ms - stores.trips(50, way, 'list').ms
  near(gain(1), 49, 1e-9)
  assert(gain(5) === 5 * gain(1))
})
test('copies take the reading off the main one, and your own words come from it', () => {
  assert.equal(stores.readers(3600, 0, 0, 'any').main, 100)
  const any = stores.readers(8000, 2, 2, 'any'),
    own = stores.readers(8000, 2, 2, 'own')
  assert.equal(any.main, 10)
  near(any.copy, (100 * (200 + 4000)) / 4000, 1e-9)
  assert(any.missing > 50 && own.missing === 0)
  near(own.main, (100 * (400 + 400)) / 4000, 1e-9)
})
test('a cut by customer answers the common question from one machine', () => {
  const mean = (k, hint) => stores.cut(k, hint).mean
  near(mean('customer', false), 0.7 + 1.2 + 0.6, 1e-9)
  near(mean('customer', true), 0.7 + 0.2 + 0.6, 1e-9)
  for (const k of ['day', 'country', 'order']) assert(mean('customer', true) < mean(k, false), k)
  for (const { key } of stores.keys) assert.equal(sum(stores.cut(key, false).load), 200)
  assert(stores.cut('day', false).top > 80 && stores.cut('customer', false).top < 20)
})
test('only one order of moving house loses nothing and shows nothing wrong', () => {
  const run = (list) => list.reduce(stores.chore, stores.house()),
    right = names(stores.chores),
    clean = (h) => !h.lost && !h.errors && !h.wrong
  assert(clean(run(right)))
  const h = run(right)
  assert.equal(h.fresh, 1000 + 20 * 6)
  const all = (list) =>
    list.length < 2 ? [list] : list.flatMap((x, i) => all(list.toSpliced(i, 1)).map((r) => [x, ...r]))
  const good = all(right).filter((l) => clean(run(l)))
  // In every clean order, reading from the new one comes after both writing and copying
  for (const l of good) {
    const at = (k) => l.indexOf(k)
    assert(at('read') > at('copy') && at('stop') > at('read') && at('drop') > at('stop'), l.join(' '))
  }
  assert(good.length < 10, `${good.length} clean orders`)
})
test('more open connections than about two per core make it slower', () => {
  const done = Array.from({ length: 400 }, (_, i) => stores.counter(i + 1).done),
    best = done.indexOf(Math.max(...done)) + 1
  assert(best >= stores.cores && best <= 3 * stores.cores, `best with ${best}`)
  assert(done[399] < done[best - 1] / 2)
  near(stores.counter(1).done, 200, 1e-9)
  assert.equal(stores.counter(20).line, 380)
})
test('adding up beforehand pays if people look more often than things change', () => {
  assert.equal(stores.work(100, 10, 'look', 5).cost, 5000)
  assert.equal(stores.work(100, 10, 'change', 5).cost, 70)
  assert(stores.work(1, 5000, 'look', 5).cost < stores.work(1, 5000, 'change', 5).cost)
  assert.deepEqual([stores.work(1, 1, 'clock', 15).old, stores.work(0, 0, 'clock', 15).cost], [15, 200])
})
test('hardly anyone looks into the attic, and it’s cheap', () => {
  const [all, year] = [stores.attic(60, false), stores.attic(12, false)]
  near(all.cost, 1380, 1e-9)
  near(year.cost, 1.2 * 230 + 4.8 * 8, 1e-9)
  assert(year.quick > 90 && all.quick > 99.999)
  assert(stores.attic(60, true).search < all.search / 10)
  assert.deepEqual(stores.grow(1, ['index']).missing, [])
  assert.deepEqual(stores.grow(1, ['index', 'shards']).extra, ['shards'])
  assert.equal(stores.grow(3, names(stores.tools)).days, 57)
})

// ——— Growing Without Going Broke
test('one program or eight: both have a price', () => {
  const one = growth.cutUp(Array(8).fill(0), 40),
    eight = growth.cutUp([0, 1, 2, 3, 4, 5, 6, 7], 40)
  assert.deepEqual([one.across, one.crowd, one.lonely], [0, 5, 0])
  assert.equal(eight.across, sum(growth.calls.map((c) => c[2])))
  assert.equal(growth.cutUp([0, 1, 2, 3, 4, 5, 6, 7], 5).lonely, 7)
})
test('asking again after a while hides slow helpers for few extra questions', () => {
  const plain = growth.many(50, 0, 100),
    twice = growth.many(50, 50, 100),
    most = growth.many(50, 0, 90)
  assert(plain.slow > 60 && twice.slow < 15, `${plain.slow} and ${twice.slow}`)
  assert(twice.extra < 5 && plain.extra === 0)
  assert(most.p99 < plain.p99)
})
test('a loud neighbor wakes everyone, unless there’s a limit or separate rooms', () => {
  assert.equal(growth.house(0, 9999, 1).sleepless, 0)
  assert.equal(growth.house(3000, 9999, 1).sleepless, 12)
  assert.equal(growth.house(3000, 9999, 4).sleepless, 3)
  assert.equal(growth.house(3000, 400, 1).sleepless, 0)
  for (const rooms of [1, 2, 3, 4, 6]) assert(growth.house(3000, 9999, rooms).used <= 100)
})
test('distances between cities are the real ones', () => {
  // New York to Frankfurt is about 6,200 km, Tokyo to Sydney about 7,800
  near(growth.km(0, 2), 6200, 100)
  near(growth.km(4, 5), 7800, 100)
  assert.equal(growth.trip(0, 0), 2)
  assert.equal(growth.km(1, 3), growth.km(3, 1))
  const [one, three] = [growth.near([0], 0, false), growth.near([0, 2, 4], 0, false)]
  assert(three.mean < one.mean / 2 && three.meanWrite === one.meanWrite)
  near(growth.near([0], 0, true).mean, 4 * one.mean, 1e-9)
  assert.equal(sum(growth.cities.map((c) => c.people)), 100)
})
test('a click has a price, and slim pages are quick', () => {
  near(growth.bill(1, []).month, 1200, 1e-6)
  near(growth.bill(2, names(growth.posts)).month, 2 * 505, 1e-6)
  const fat = growth.weigh([], 5),
    slim = growth.weigh(names(growth.pieces), 5)
  near(fat.seconds, 0.3 + (fat.kb * 8) / 5000, 1e-9)
  assert(slim.kb < fat.kb / 4 && slim.seconds < fat.seconds / 2)
})
test('building just in time beats building everything first', () => {
  const step = (f, list) => growth.grow(list.reduce(growth.build, f))
  let good = growth.firm()
  for (const m of [['back'], ['split'], ['cache'], ['copies'], ['teams', 'shards']]) good = step(good, m)
  assert.deepEqual([good.stage, good.downs, good.wasted, good.built.length], [5, 0, 0, 6])
  let lazy = growth.firm()
  for (let i = 0; i < 5; i++) lazy = growth.grow(lazy)
  assert(lazy.downs > 5 && lazy.cash < good.cash)
  // You can’t build what you can’t pay for
  assert.equal(growth.build(growth.firm(), 'shards').built.length, 0)
})

// ——— Think Like a Burglar
test('a burglar takes the cheapest way, so the strongest wall doesn’t matter', () => {
  const way = (on, loot = 5000) => threats.ways[threats.burgle(on, loot).best].key
  assert.equal(way([]), 'folder')
  assert.equal(way(['longer']), 'folder')
  assert.equal(way(['close']), 'reuse')
  assert(!threats.burgle(['close', 'keys', 'patch'], 5000).comes)
  assert(threats.burgle(['close', 'keys', 'patch'], 10000).comes)
  // Two locks on the same way: the better one counts
  assert.equal(threats.burgle(['keys', 'code'], 1).costs[1], 15000)
})
test('a closed door can’t be opened, but some have to stay open', () => {
  const need = threats.doors.map((d) => d.needs),
    all = threats.walkRound(threats.doors.map(() => 'all')),
    right = threats.walkRound(need)
  assert.deepEqual([right.broken, all.broken], [[], []])
  assert(right.year < all.year / 3)
  assert.equal(threats.walkRound(threats.doors.map(() => 'shut')).year, 0)
  assert(threats.walkRound(threats.doors.map(() => 'shut')).broken.length > 0)
  near(all.year, 100 * (1 - threats.doors.reduce((n, d) => n * (1 - d.risk / 100), 1)), 1e-9)
})
test('whatever the browser sends can be a lie', () => {
  const ask = (q, on, byHand = true) =>
    threats.order({ amount: 2, price: 40, code: '', used: false, ...q }, on, byHand)
  assert.equal(ask({ price: 1 }, []).total, 2)
  assert.equal(ask({ price: 1 }, ['price']).total, 80)
  assert(ask({ amount: -3 }, ['price']).total < 0)
  assert(!ask({ amount: -3 }, ['price', 'amount']).ok)
  assert.equal(ask({ code: 'HALF', used: true }, ['code']).total, 80)
  assert.equal(ask({ price: 1, amount: 99 }, [], false).total, 320)
  for (const amount of [-5, 0, 1, 8, 9])
    for (const price of [0, 40])
      for (const used of [true, false])
        for (const code of ['', 'HALF'])
          assert(!ask({ amount, price, code, used }, ['price', 'amount', 'code']).wrong)
})
test('keys that nobody has used for months can go', () => {
  const full = threats.lose(threats.everything(), 5),
    month = threats.lose(threats.sweep(90), 5)
  assert.equal(full.mean, 6)
  assert(month.mean < 3)
  // One key was used 310 days ago: a yearly job would break
  assert.deepEqual(month.blocked, ['Support: settings'])
  assert.deepEqual(threats.lose(threats.sweep(365), 5).blocked, [])
})
test('walls multiply only if they don’t share their holes', () => {
  const all = names(threats.walls)
  near(threats.siege(all, false).through, 1000 * 0.3 * 0.15 * 0.1 * 0.2 * 0.25, 1e-9)
  near(threats.siege(all, true).through, 100, 1e-9)
  assert.equal(threats.siege([], false).through, 1000)
  const past = (same) => threats.siege(all, same).ends.filter((e) => e === all.length).length
  assert.equal(past(true), 4)
  assert(past(false) <= 1)
  for (const [i, w] of threats.walls.entries()) {
    const holes = Array.from({ length: threats.rays }, (_, r) => threats.hole(i, r, false))
    assert.equal(holes.filter(Boolean).length, Math.round(threats.rays * (1 - w.stops)), w.key)
  }
})
test('letting small orders through costs less than all or none', () => {
  const at = Array.from({ length: 61 }, (_, i) => threats.unchecked(i * 10).cost),
    best = at.indexOf(Math.min(...at)) * 10
  assert(best >= 100 && best <= 400, `best limit ${best}`)
  assert(at[best / 10] < at[0] && at[best / 10] < at[60])
  assert(threats.unchecked(600).through > 990)
})
test('for a dentist, three free or cheap steps beat a big firewall', () => {
  const all = threats.practice([])
  assert.equal(all.sum, 34000)
  const cheap = threats.practice(['disk', 'keys', 'backup', 'update', 'roles']),
    dear = threats.practice(['box'])
  assert(cheap.price === 500 && cheap.sum < 10000 && dear.sum > 30000, `${cheap.sum}, ${dear.sum}`)
})

// ——— Who Are You?
test('guessing takes half of all possibilities, divided by the speed', () => {
  assert.equal(identity.secondsToGuess(0, 4, 1), 26 ** 4 / 2)
  // Each further letter multiplies the time by the size of the alphabet
  near(identity.secondsToGuess(2, 9, 1e10) / identity.secondsToGuess(2, 8, 1e10), 95, 1e-6)
  // Four random words from the well-known list of 7,776: about 51.7 bits
  near(Math.log2(identity.secondsToGuess(3, 4, 1) * 2), 51.7, 0.05)
  assert.deepEqual([0.2, 1, 90, 7200, 31557600 * 2e9].map(identity.span), [
    'an instant',
    '1 second',
    '2 minutes',
    '2 hours',
    '2 billion years',
  ])
})
test('salt hides twins, and slowness makes each guess expensive', () => {
  for (const keep of ['plain', 'print']) assert.equal(identity.stored(keep, 0), identity.stored(keep, 2))
  for (const keep of ['salt', 'slow'])
    assert.notEqual(identity.stored(keep, 0), identity.stored(keep, 2))
  const [plain, print, salt, slow] = ['plain', 'print', 'salt', 'slow'].map((k) => identity.thief(k, 12))
  assert.equal(plain.seconds, 0)
  assert(print.seconds < salt.seconds && salt.seconds < slow.seconds)
  // One step more in bcrypt’s cost doubles both
  near(identity.thief('slow', 13).seconds, 2 * slow.seconds, 1)
  assert.equal(identity.thief('slow', 13).signIn, 500)
})
test('leaked passwords open few doors with a limit and a second factor', () => {
  const none = identity.stuffing(60, 100000, [])
  near(none.opened, 1e6 * 0.6 * 0.05, 1e-6)
  assert.equal(identity.stuffing(60, 100, ['limit']).tries, 240000)
  // Enough robots get around a limit per address
  assert.equal(identity.stuffing(60, 100000, ['limit']).opened, none.opened)
  assert(identity.stuffing(60, 100000, ['known', 'device']).opened < 20)
})
test('six digits are the real ones from RFC 6238', () => {
  const secret = '12345678901234567890'
  // The test values from Appendix B, with eight digits
  for (const [at, want] of [
    [59, '94287082'],
    [1111111109, '07081804'],
    [1111111111, '14050471'],
    [1234567890, '89005924'],
    [2000000000, '69279037'],
  ])
    assert.equal(identity.code(secret, at, 8), want)
  const now = 1234567890
  assert(!identity.accepts(secret, now + 30, identity.code(secret, now), 0))
  assert(identity.accepts(secret, now + 30, identity.code(secret, now), 1))
  assert(!identity.accepts(secret, now + 90, identity.code(secret, now), 1))
})
test('only a key notices the wrong address', () => {
  for (const way of ['word', 'digits', 'key']) {
    assert.equal(identity.visit(way, true).stolen, way !== 'key')
    assert(identity.visit(way, false).into && !identity.visit(way, false).stolen)
  }
  // A ticket can’t be taken back, a list entry can
  assert.equal(identity.session(30, 'ticket', false).thief, 30 * 24 * 0.6)
  assert.equal(identity.session(30, 'list', false).thief, 2)
  assert(identity.session(30, 'pair', false).lookups < identity.session(30, 'list', false).lookups)
  assert.equal(identity.session(30, 'ticket', true).money, 0)
})
test('the way back in is as strong as its weakest step', () => {
  assert.equal(identity.desk([]).fakes, 5)
  near(identity.desk(['call', 'boss']).fakes, 5 * 0.15 * 0.4, 1e-9)
  assert.equal(identity.desk(['spare']).asks, 33)
  assert(identity.desk(['wait']).hours > 48)
})

// ——— What May You Do?
test('roles give everybody exactly what the job needs', () => {
  const need = rights.jobs.map((j) => rights.tasks.map((_, t) => j.needs.includes(t))),
    all = rights.jobs.map(() => rights.tasks.map(() => true))
  const good = rights.rooms(need, false)
  assert.deepEqual([good.missing, good.extra, good.danger, good.people], [0, 0, 0, 32])
  assert.deepEqual([good.work, rights.rooms(need, true).work], [52, 160])
  assert.equal(rights.rooms(all, false).extra, 32 * 3)
  assert.equal(rights.rooms(all, false).danger, 4)
})
test('a hospital needs more than one question, and a way for emergencies', () => {
  const only = (need, nurse = false, glass = false) => rights.ward({ need, nurse, glass })
  assert(only(['role']).wrong > 0)
  assert.equal(only(['role', 'ward', 'shift']).wrong, 0)
  assert.equal(only(['role', 'ward', 'shift']).stuck, 2)
  const right = only(['role', 'ward', 'shift'], true, true)
  assert.deepEqual([right.wrong, right.stuck], [0, 0])
  assert.equal(right.list.filter((a) => a.broken).length, 1)
})
test('the next number shows a stranger’s order only if nobody asks whose it is', () => {
  const got = (ask, signed = true, random = false) =>
    rights.owners.map((_, i) => rights.receipt(rights.start + i, signed, ask, random))
  assert.equal(got('none', false).filter((r) => r.code === 200).length, 10)
  assert.equal(got('signed', false).filter((r) => r.code === 401).length, 10)
  assert(got('signed').some((r) => r.who === 'Ben'))
  assert(got('owner').every((r) => (r.who === 'Ana') === (r.code === 200)))
  assert.equal(got('owner').filter((r) => r.code === 200).length, 4)
  assert.equal(rights.receipt(9999, true, 'owner', false).code, 404)
})
test('a name in its own slot is never a command', () => {
  const [plain, neill, all, cheap] = rights.names
  assert.deepEqual(rights.search(plain, 'paste').hits, ['Hamlet'])
  assert(rights.search(neill, 'paste').error)
  assert.equal(rights.search(all, 'paste').leaked, 2)
  assert.equal(rights.search(cheap, 'paste').leaked, 2)
  // Removing the quotes stops the trick, but O’Neill can’t find the show
  assert.deepEqual(
    [rights.search(all, 'strip').leaked, rights.search(neill, 'strip').hits.length],
    [0, 0],
  )
  assert.deepEqual(rights.search(neill, 'slot').hits, ['O’Neill Night'])
  for (const n of [...rights.names, "'; DROP TABLE shows --", "'--"]) {
    assert.equal(rights.search(n, 'slot').leaked, 0)
    assert(rights.read(n, 'slot').every((p) => p.kind === 'data'))
    assert.equal(
      rights
        .read(n, 'paste')
        .map((p) => p.say)
        .join(''),
      n,
    )
  }
})
test('a messenger can be sent inside, and only all fences or a separate room stop it', () => {
  const inside = (on) =>
    rights.targets.filter((t, i) => (t.inside || t.hops) && rights.fetch_(i, on).got).length
  assert.equal(inside([]), 4)
  assert.equal(inside(['word']), 2) // the same number, written differently, and the detour
  assert.equal(inside(['number']), 1)
  assert.equal(inside(['number', 'hop']), 0)
  assert.equal(inside(['room']), 0)
  for (const on of subsets(rights.fences.map((f) => f.key))) assert(rights.fetch_(0, on).got)
})
test('uploads: each check stops something else, and honest pictures get in', () => {
  const all = names(rights.checks),
    none = rights.intake([])
  assert(none.harm > 3)
  assert.equal(rights.intake(all).harm, 0)
  for (const on of subsets(all)) assert(rights.intake(on).harm <= none.harm)
})
test('a changed line breaks the chain, and a rewritten one differs from the copy', () => {
  const texts = [...rights.entries],
    seals = rights.chain(texts),
    copy = seals.at(-1)
  assert.equal(rights.inspect(texts, seals, copy), null)
  const lie = texts.with(2, 'Lou refunds $9 to Lou')
  assert.deepEqual(rights.inspect(lie, seals, copy), { at: 2, by: 'seal' })
  assert.equal(rights.inspect(lie, rights.chain(lie), null), null)
  assert.deepEqual(rights.inspect(lie, rights.chain(lie), copy), { at: -1, by: 'copy' })
  const gap = texts.with(2, null)
  assert.equal(rights.inspect(gap, seals, null).at, 3)
})
test('in the school portal, everyone sees what they need', () => {
  const need = rights.folks.map((f) => rights.things.map((_, t) => !!f.needs[t]))
  assert.deepEqual(rights.portal(need, true, true), { missing: 0, leaks: 0, danger: 0, noticed: true })
  assert.equal(rights.portal(need, false, true).leaks, 3)
  assert.equal(
    rights.portal(
      need.map((r) => r.map(() => true)),
      true,
      true,
    ).danger,
    2,
  )
  assert(
    rights.portal(
      need.map((r) => r.map(() => false)),
      true,
      true,
    ).missing > 0,
  )
})

// ——— Keys, Seals and Strangers
test('the same block scrambled the same way still shows the picture', () => {
  const flat = keys.scramble('star', 'same', 1),
    good = keys.scramble('star', 'count', 1)
  assert.equal(new Set(flat).size, 2)
  assert(keys.looks(flat) && !keys.looks(good))
  // The same start used twice: subtract one from the other, and the key is gone
  const left = keys.subtract(good, keys.scramble('key', 'count', 1)),
    [a, b] = [keys.bits('star'), keys.bits('key')]
  assert(left.every((x, i) => (x !== 0) === (a[i] !== b[i])))
  const fresh = keys.subtract(good, keys.scramble('key', 'count', 2))
  assert(new Set(fresh).size > 50)
})
test('a scrambled message can be changed blindly, and a seal notices', () => {
  const o = { boxed: true, sealed: false, numbered: false, edit: null, twice: false },
    edit = { at: 4, from: '0', to: '9' }
  assert.deepEqual([keys.send(o).read, keys.send(o).paid], [keys.plain, 40])
  assert.notEqual(keys.send(o).sent, keys.plain)
  assert.equal(keys.send({ ...o, edit }).paid, 9040)
  assert.deepEqual(
    [keys.send({ ...o, edit, sealed: true }).paid, keys.send({ ...o, edit, sealed: true }).broken],
    [0, true],
  )
  assert.equal(keys.send({ ...o, sealed: true, twice: true }).paid, 80)
  assert.equal(keys.send({ ...o, sealed: true, twice: true, numbered: true }).paid, 40)
})
test('a key beside the lock protects nothing', () => {
  assert.deepEqual(
    ['beside', 'settings', 'service'].map((h) => keys.vault(h, false, 1).open),
    [4, 2, 1],
  )
  assert.equal(keys.vault('service', true, 1).open, 0)
  near(keys.vault('service', false, 9).hours, 5, 1e-9)
  near(keys.vault('service', true, 9).hours, 1e6 / 2000 / 3600, 1e-9)
})
test('a leaked password only stops working when it’s canceled', () => {
  for (const on of subsets(['delete', 'private', 'rewrite', 'revoke'])) {
    const e = keys.exposed(on, 60)
    assert.equal(e.works, !on.includes('revoke'))
    assert(e.places[2].there)
  }
  assert(!keys.exposed(['delete'], 1).places[0].there && keys.exposed(['delete'], 1).places[1].there)
  assert.deepEqual([keys.exposed([], 1).robot, keys.exposed([], 9).robot], [false, true])
})
test('writing small things yourself removes strangers, and hard ones aren’t for you', () => {
  const none = keys.parts(Array(6).fill(false)),
    all = keys.parts(Array(6).fill(true)),
    some = keys.parts(keys.features.map((f) => f.own < 300 && !f.tricky))
  assert.deepEqual([none.write, none.risky, all.lines, all.risky], [0, 0, 0, 2])
  assert.deepEqual([some.write, some.risky], [281, 0])
  assert(some.people < none.people)
})
test('no single guard catches all four intruders', () => {
  const all = names(keys.guards),
    n = (on) => keys.intruders.filter((_, i) => keys.caught(i, on)).length
  assert.equal(n(all), 4)
  for (const g of all) assert(n([g]) < 4, g)
  assert.equal(n(['virus']), 0)
  assert.equal(n(['review', 'twice', 'sign']), 4)
})
test('what’s used by thieves and reachable from outside comes first', () => {
  assert.equal(keys.warnings.length, 400)
  const score = keys.today(['score'], 20).hits,
    good = keys.today(['used', 'open'], 20).hits
  assert(good === keys.attacked && score < good, `${score}, ${good}, ${keys.attacked}`)
  // About 6 percent of known holes are ever used
  near(keys.warnings.filter((w) => w.used).length, 24, 9)
})
test('a leaked key: first a second one, then cancel, then clean up', () => {
  const good = keys.night(['fresh', 'revoke', 'log', 'thief', 'tell', 'clean'])
  assert.deepEqual([good.down, good.back, good.done], [0, false, true])
  const hasty = keys.night(['revoke', 'fresh'])
  assert(hasty.down > 0 && hasty.data < keys.night(['fresh', 'revoke']).data)
  assert(keys.night(['thief', 'revoke']).back)
  assert.equal(keys.clock(842), '14:02')
})

// ——— Catching the Thief
test('a window lets twice as much through at its edge, and a bucket doesn’t', () => {
  const edge = defense.arrivals(2)
  assert.equal(sum(edge), 40)
  assert.equal(defense.limiter('window', edge, 20, 20).peak, 40)
  assert(defense.limiter('bucket', edge, 20, 20).peak < 22)
  for (const kind of ['window', 'bucket'])
    for (const p of [0, 1, 2]) {
      const list = defense.arrivals(p),
        r = defense.limiter(kind, list, 30, 10)
      assert.equal(r.passed + r.refused, sum(list))
      assert(r.levels.every((t) => t >= -1e-9))
    }
  // A steady trickle always fits into the bucket
  assert.equal(defense.limiter('bucket', defense.arrivals(0), 60, 5).refused, 0)
})
test('a gate for robots always turns some people away', () => {
  assert.deepEqual([defense.gate([], 1, 'block').lost, defense.gate([], 1, 'block').robots], [0, 3900])
  const hard = defense.gate(names(defense.signs), 1, 'block')
  assert.deepEqual([hard.robots, hard.lost], [0, 40 + 60 + 20])
  const two = defense.gate(names(defense.signs), 2, 'block')
  assert.equal(two.robots, 900)
  const ask = defense.gate(names(defense.signs), 1, 'account')
  assert(ask.robots < 100 && ask.lost < 10)
})
test('with rare thieves, nearly every alarm is false', () => {
  // By hand: 99 of 100 found, 1 percent of 999,900 honest ones ring as well
  const a = defense.alarm({ wrong: 1, focus: false, second: false })
  near(a.found, 99, 1e-9)
  near(a.noise, 9999, 1e-6)
  near(a.right, (100 * 99) / 10098, 1e-9)
  const good = defense.alarm({ wrong: 0.1, focus: true, second: true })
  assert(good.right > 90 && good.missed < 15, `${good.right}, ${good.missed}`)
})
test('pull the cable, then copy, and only then the power', () => {
  const good = defense.contain(['net', 'copy', 'log', 'pass', 'fresh'])
  assert.deepEqual([good.lost, good.traces, good.clean], [2000, 3, true])
  const hasty = defense.contain(['off', 'copy'])
  assert.equal(hasty.traces, 1)
  assert(defense.contain(['pass', 'net']).heard)
  assert.equal(defense.contain(['copy', 'log', 'pass']).lost, 6000)
})
test('a birthday, a ZIP code and a sex point to about one person', () => {
  // Sweeney: 87 percent of Americans, with the date of birth, ZIP code and sex. Golle: 63 percent.
  const three = defense.keepOnly(['birth', 'zip', 'sex'], 12, false)
  assert(three.crowd < 1.01, `${three.crowd}`)
  assert(defense.keepOnly(['zip', 'sex'], 12, true).crowd > 100000)
  assert(defense.keepOnly(['name'], 12, false).direct)
  assert(defense.keepOnly(['mail'], 3, false).works)
  assert(
    defense.keepOnly(['mail'], 1, false).harm < defense.keepOnly(['mail', 'card'], 24, false).harm / 100,
  )
})
test('a bounty that answers quickly finds more, and silence sells it elsewhere', () => {
  assert(defense.bounty(1000, 1, 5).found > defense.bounty(1000, 1, 90).found)
  assert(defense.bounty(1000, 1, 90).sold > 0 && defense.bounty(1000, 1, 5).sold === 0)
  assert(defense.bounty(0, 1, 5).found === 0)
  for (const pay of [0, 500, 5000, 20000]) assert(defense.bounty(pay, 1, 5).found <= 24)
})
test('whoever has decided things before is faster on the weekend', () => {
  const none = defense.weekend([]),
    all = defense.weekend(names(defense.cards))
  assert(all.told < 72 && none.told > 72, `${all.told}, ${none.told}`) // the 72 hours of the GDPR
  assert(all.customers < none.customers && all.known && !none.known)
  for (const on of subsets(names(defense.cards)))
    for (const c of names(defense.cards))
      assert(defense.weekend([...new Set([...on, c])]).told <= defense.weekend(on).told)
})

// ——— How Good Is Good Enough?
test('a ping is happy while nobody can buy', () => {
  const says = (p, c = 'visits') => targets.report(p, c).says
  assert(says('ping') > says('page') && says('page') > says('fast') && says('fast') > says('buy'))
  near(says('ping', 'hours'), (100 * 23) / 24, 1e-9)
  assert(targets.report('buy', 'visits').gap < 1e-9)
  // The quiet hour at night weighs as much as the busiest one if you count hours
  assert(says('ping', 'visits') > says('ping', 'hours'))
})
test('nines in minutes match the usual table', () => {
  near(targets.minutes(99), 5256, 1e-6)
  near(targets.minutes(99.9), 525.6, 1e-6)
  near(targets.minutes(99.99), 52.56, 1e-6)
  near(targets.minutes(99.999), 5.256, 1e-6)
  near(targets.minutes(99.9, 30), 43.2, 1e-6)
  const all = targets.yearWith([])
  assert.equal(all.down, 749)
  assert.deepEqual(
    [targets.yearWith(names(targets.holes)).down, targets.yearWith(names(targets.holes)).days],
    [0, 27],
  )
})
test('a chain is weaker than its weakest link, and a spare squares the risk', () => {
  const plain = targets.chain([], false, true)
  near(plain.up, 100 * 0.9999 * 0.995 * 0.999 * 0.998 * 0.99, 1e-9)
  assert(plain.up < 99)
  assert.equal(targets.chain(['web'], false, true).list[1].own, 1 - 0.005 ** 2)
  near(targets.chain([], true, true).up, plain.up / 0.99, 1e-9)
  near(targets.chain([], false, false).up, plain.up * 0.9995, 1e-9)
})
test('small steps and a quick way back leave more of the budget', () => {
  const big = targets.month({ size: 20, back: 40, stop: false, goal: 99.9 }),
    small = targets.month({ size: 1, back: 5, stop: false, goal: 99.9 })
  near(big.budget, 43.2, 1e-9)
  assert(small.left > big.left && small.done === 40, `${small.left} and ${big.left}`)
  for (const size of [1, 2, 5, 10, 20, 40])
    for (const stop of [true, false]) {
      const m = targets.month({ size, back: 30, stop, goal: 99.9 })
      near(m.left, m.budget - sum(m.events.map((e) => e.min)), 1e-6)
      assert(m.done <= 40)
    }
})
test('a fast burn rings at once, a slow one later, and a hiccup never', () => {
  // The SRE workbook: 14.4 times too fast for an hour uses up 2 percent of a month
  near((14.4 * 60) / (30 * 1440), 0.02, 1e-9)
  const quick = targets.rings({ hours: 1, speed: 14.4, still: true }),
    slow = targets.rings({ hours: 6, speed: 6, still: true })
  assert(quick.list[1].on > 0 && quick.list[1].on < 5)
  assert(quick.missed === 1 && slow.missed === 0, `${quick.missed}, ${slow.missed}`)
  // Without the short look back, it goes on ringing long after it’s over
  assert(targets.rings({ hours: 6, speed: 6, still: false }).after > 2 * slow.after)
})
test('perfection pays only where an hour is expensive', () => {
  const best = targets.shops.map((s) => targets.bestOf(s.hour))
  assert(best[0] < best[1] && best[1] < best[2], best.join(' '))
  near(targets.lossOf(2, 2000), 87.6 * 2000, 1e-6)
  assert.equal(targets.priceOf(3), 64000)
})
test('a contract promises what you’ve really managed', () => {
  assert.deepEqual(
    targets.offers.map((_, i) => targets.contract(i, 25).count),
    [0, 1, 2, 4, 9],
  )
  const c = targets.contract(2, 25)
  assert.equal(c.year, 12 * 5900 - 2 * 5900 * 0.25)
  assert(!targets.contract(2, 5).signed && targets.contract(2, 5).year === 0)
  // Good for buying, less for a report: that’s cheaper than the best for everything
  const best = targets.plan([1, 1, 2, 0]),
    all = targets.plan([2, 2, 2, 2])
  assert(best.weeks < all.weeks / 3 && targets.plan([0, 0, 0, 0]).lost > best.lost * 5)
})

// ——— Seeing Inside
test('four gauges see all five mornings, and the others see none', () => {
  assert.equal(watch.wall(['traffic', 'errors', 'slow', 'full']).seen, 5)
  assert.equal(watch.wall(['cpu', 'temp', 'users', 'lines']).seen, 0)
  for (const { key } of watch.gauges)
    for (let m = 0; m < 5; m++) assert(watch.curve(key, m).every((v) => v >= 0 && v <= 1))
})
test('a diary answers with little ink, and one count per customer ruins you', () => {
  const good = watch.diary(['time', 'order', 'who', 'what', 'took'])
  assert(good.answered === 4 && !good.secret)
  near(good.cost, (good.bytes * 6e6 * 30 * 0.5) / 1e9, 1e-9)
  assert(watch.diary(names(watch.inks)).bytes > 3 * good.bytes)
  assert.equal(watch.series(['page', 'status', 'server']).n, 192)
  assert.equal(watch.series(['customer', 'status']).n, 2e6)
  const two = watch.counters(['page', 'status', 'server'], ['country', 'status'])
  assert.deepEqual([two.answered, two.n], [3, 312])
  assert.equal(watch.counters(['page', 'status', 'server', 'country'], []).n, 11520)
})
test('the trace shows which change really helps', () => {
  const long = (o) => watch.trace({ once: false, cache: false, later: false, side: false, ...o })[0].long
  assert.equal(long({}), 20 + 40 + 180 + 480 + 420 + 310 + 20)
  assert.equal(long({}) - long({ once: true }), 420)
  assert.equal(long({}) - long({ later: true }), 310)
  // Next to each other, only the longer one counts. The cache then saves nothing.
  assert.equal(long({ side: true }), long({ side: true, cache: true }))
  for (const o of [{}, { once: true }, { side: true, later: true }]) {
    const all = watch.trace({ once: false, cache: false, later: false, side: false, ...o })
    assert(all.slice(1).every((s) => s.from + s.long <= all[0].long - 20))
  }
})
test('an average hides the spike that the highest value shows', () => {
  assert(watch.zoom(288 / 24, 'max').top > 5 && watch.zoom(288 / 4, 'mean').hidden)
  assert(!watch.zoom(1, 'mean').hidden)
  for (const s of watch.shapes) assert.equal(sum(s.at) / s.at.length, 2, s.name)
})
test('fewer alarms catch more, because people believe them', () => {
  const real = watch.alarms.filter((a) => a.only).map((a) => a.key),
    few = watch.week(real),
    all = watch.week(names(watch.alarms))
  assert.deepEqual([few.rings, few.trust, few.missed], [3, 100, 0])
  assert.equal(all.rings, 26)
  assert(all.caught < 1 && few.caught === 3)
})
test('four looks tell four faults apart', () => {
  const looks = ['inside', 'outside', 'partner', 'other']
  for (const [i, f] of watch.faults.entries()) {
    assert.deepEqual(watch.suspects(i, looks), [f.name])
    for (const seen of subsets(looks)) assert(watch.suspects(i, seen).includes(f.name))
  }
  assert(watch.suspects(0, ['inside']).length === 2)
  assert.equal(watch.changes.filter((c) => c.fix).length, 1)
})

// ——— When Others Fail You
test('patience has a price, and a partner that hangs fills every seat', () => {
  assert.equal(partners.replies.length, 200)
  assert(partners.patience(0.3, false).cut > 5 && partners.patience(3, false).cut <= 1.5)
  assert(partners.patience(10, true).full && !partners.patience(3, true).full)
  assert.equal(partners.patience(3, true).busy, 60)
  const cuts = partners.waits.map((w) => partners.patience(w, false).cut)
  assert(cuts.every((c, i) => !i || c <= cuts[i - 1]))
})
test('retries in three layers multiply', () => {
  const o = { a: 3, b: 3, c: 3, grow: false, spread: false, cap: false }
  assert.equal(partners.tries(o).times, 27)
  assert.equal(partners.tries({ ...o, cap: true }).load, 1.1)
  near(partners.tries({ ...o, b: 1, c: 1 }).works, 100 * (1 - 0.05 ** 3), 1e-9)
  const [same, apart] = [false, true].map(
    (spread) => partners.tries({ ...o, b: 1, c: 1, spread, grow: true }).peak,
  )
  assert.equal(same, 1000)
  assert(apart < 300, `${apart}`)
})
test('a fuse spares the waiting, if it isn’t too nervous', () => {
  const off = partners.fuse({ on: false, after: 5, rest: 5 }),
    on = partners.fuse({ on: true, after: 5, rest: 5 }),
    nervous = partners.fuse({ on: true, after: 1, rest: 20 })
  assert.equal(off.waited, 150 + 2)
  assert(on.waited < 20 && on.wrong === 0, `${on.waited} ${on.wrong}`)
  assert(nervous.wrong === 2 && nervous.blocked > on.blocked)
  for (const f of [off, on, nervous])
    assert(f.line.length === 60 && f.line.every((s) => s.cells.length === 5))
})
test('with walls, only one room fills with water', () => {
  const sizes = [30, 16, 8, 4]
  assert.equal(partners.ship(sizes, false, true).others, 0)
  assert.deepEqual(
    [partners.ship(sizes, true, true).others, partners.ship(sizes, true, true).normal],
    [100, 100],
  )
  assert(partners.ship([40, 16, 8, 4], true, false).over)
  assert.equal(partners.ship([15, 16, 8, 4], true, true).others, 50)
})
test('saying no early keeps the shop useful', () => {
  const all = partners.shed({ asked: 300, line: 100, door: 'all' }),
    equal = partners.shed({ asked: 300, line: 100, door: 'equal' }),
    first = partners.shed({ asked: 300, line: 100, door: 'first' })
  assert.deepEqual([all.useful, Math.round(equal.useful), Math.round(first.useful)], [0, 100, 100])
  near(equal.pay, 100 / 3, 1e-9)
  assert.equal(first.pay, 100)
  assert(partners.shed({ asked: 300, line: 400, door: 'first' }).late)
  assert.equal(partners.shed({ asked: 80, line: 100, door: 'all' }).useful, 80)
})
test('a gap or an old answer is better than none, except for seats', () => {
  const all = (p) => partners.nights(partners.pieces.map(() => p))
  assert.equal(all('fail').sold, 0)
  assert.equal(all('old').sold, 100)
  assert(all('old').wrong > 0 && all('leave').wrong === 0)
  const best = partners.nights(partners.pieces.map((p) => (p.old === 'fine' ? 'old' : 'leave')))
  assert(best.wrong === 0 && best.sold > 70)
})
test('two steps can always be torn apart, unless the note is saved with the order', () => {
  assert.equal(partners.everyMoment('send', false), 1)
  assert.equal(partners.everyMoment('save', false), 1)
  assert.equal(partners.everyMoment('both', false), 1) // sent twice
  assert.equal(partners.everyMoment('both', true), 0)
  assert.deepEqual(partners.ticket('both', 3, false), { order: 1, tickets: 2, fine: false })
})
test('trying again without a number charges people twice', () => {
  const none = partners.evening([]),
    good = partners.evening(['limit', 'fuse', 'later', 'number'])
  assert.equal(none.sold, 6)
  assert(partners.evening(['again']).twice > 0 && partners.evening(['again', 'number']).twice === 0)
  assert(good.sold > 90 && good.twice === 0 && good.look === 100)
  for (const on of subsets(names(partners.measures))) assert(partners.evening(on).sold <= 97)
})

// ——— Change Without Breaking
test('small updates are found faster, even though there are more of them', () => {
  const [one, all] = [rollout.quarter(1, false), rollout.quarter(60, false)]
  assert.deepEqual([one.count, one.down, one.longest], [60, 3 * 8, 8])
  assert.deepEqual([all.count, all.down], [1, 3 * 185])
  assert.equal(rollout.quarter(60, true).down, 185)
  for (const size of rollout.sizes)
    assert.equal(sum(rollout.quarter(size, false).releases.map((r) => r.wrong)), 3)
})
test('a canary needs enough visitors to notice anything', () => {
  const look = (first, bad, watch = 30) => rollout.canary({ first, watch, bad, look: true })
  // One percent of 36,000 a minute is 360. With 5 percent failing, that’s 17.6 more than usual.
  near(look(1, 5).needs, 30 / (360 * 0.049), 1e-9)
  assert(look(1, 5).seen && !look(0.1, 0.5, 10).seen)
  assert(look(1, 5).hurt < 50 && look(100, 5).hurt > 1000)
  assert(rollout.canary({ first: 1, watch: 30, bad: 5, look: false }).hurt > 70000)
})
test('two of everything: no break and a quick way back, at twice the price', () => {
  const [stop, one, two] = ['stop', 'one', 'two'].map((w) => rollout.swap(w, true, false))
  assert.deepEqual([stop.dark, one.dark, two.dark], [12, 0, 0])
  assert.deepEqual([stop.mixed, one.mixed, two.mixed], [0, 20, 0])
  assert.deepEqual([stop.machines, one.machines, two.machines], [10, 11, 20])
  assert(two.back < one.back && rollout.swap('two', false, false).slow > 0)
})
test('a switch keeps the same people when the share grows', () => {
  const who = (percent, o = {}) =>
    rollout.audience({ on: true, team: false, beta: false, percent, notOld: false, ...o })
  const [ten, thirty] = [who(10), who(30)]
  assert(ten.see.every((s, i) => !s || thirty.see[i]))
  assert.equal(who(100).count, 200)
  near(thirty.count, 60, 15)
  assert.equal(who(100, { on: false }).count, 0)
  assert.equal(who(100, { notOld: true }).angry, 0)
  assert.equal(who(0, { team: true }).count, 6)
})
test('the table changes in one order without a slip', () => {
  const right = names(rollout.moves)
  assert.deepEqual(rollout.kitchen(right), { slips: [], done: true })
  assert(rollout.kitchen([...right].reverse()).slips.length > 3)
  for (let i = 0; i + 1 < right.length; i++) {
    const other = [...right]
    ;[other[i], other[i + 1]] = [other[i + 1], other[i]]
    assert(rollout.kitchen(other).slips.length > 0, other.join(' '))
  }
})
test('some changes have no way back, unless you prepare one', () => {
  const o = { early: false, pile: false, keep: false }
  assert.deepEqual(
    [rollout.regret('format', o, 60).back, rollout.regret('format', { ...o, early: true }, 60).back],
    [95, 2],
  )
  assert.deepEqual(
    [rollout.regret('mail', o, 5).left, rollout.regret('mail', { ...o, pile: true }, 5).left],
    [40000, 100],
  )
  assert.equal(rollout.regret('delete', { ...o, keep: true }, 5).left, 0)
  assert.equal(rollout.regret('color', o, 5).lost, 0)
})
test('each check for settings catches another kind of slip', () => {
  const all = names(rollout.checks),
    none = rollout.settings([])
  assert.equal(none.minutes, 55 * 5)
  assert(rollout.settings(all).minutes <= 0.1)
  for (const c of all) assert(rollout.settings([c]).minutes > 0, c)
  assert.equal(rollout.settings(['undo']).minutes, 45)
})
test('on a Friday, an urgent fix is worth the risk, and a new column isn’t', () => {
  const o = { back: true, people: true },
    cost = (job, when) => rollout.weekend(job, when, o).sum
  for (const job of ['double', 'hole']) assert(cost(job, 'canary') < cost(job, 'monday'), job)
  assert(cost('column', 'monday') < cost('column', 'all'))
  const plan = Object.fromEntries(rollout.jobs.map((j) => [j.key, 'all']))
  assert.equal(rollout.total(plan, o), sum(rollout.jobs.map((j) => cost(j.key, 'all'))))
})

// ——— The Worst Day
test('three buildings with six servers each stand a fire', () => {
  assert.equal(worst.worstFire({ count: 1, each: 12, home: 'one' }).share, 0)
  assert.equal(worst.worstFire({ count: 2, each: 6, home: 'copy' }).share, 0.5)
  const three = worst.worstFire({ count: 3, each: 6, home: 'three' })
  assert.deepEqual([three.share, three.wait, three.servers], [1, 0.5, 18])
  // Two halves of twelve servers need more machines than three thirds
  assert.equal(worst.worstFire({ count: 2, each: 12, home: 'copy' }).servers, 24)
  assert.equal(worst.zones({ count: 3, each: 6, home: 'one' }, 0).data, false)
  assert.equal(worst.zones({ count: 3, each: 6, home: 'one' }, 2).wait, 0)
})
test('how much is lost depends on when the last copy was made', () => {
  assert.equal(worst.lose('night', 121).last, 1)
  assert.equal(worst.lose('night', 119).last, 1439)
  assert.equal(worst.lose('hour', 14 * 60 + 25).last, 25)
  for (const p of worst.plans)
    for (let at = 0; at < 1440; at += 7) assert(worst.lose(p.key, at).last <= p.gap)
  const all = (p) => worst.bill(Object.fromEntries(worst.goods.map((g) => [g.key, p])))
  assert.equal(all('night'), 20 * worst.goods.length)
})
test('a backup works only if all five steps do', () => {
  const all = names(worst.traps)
  for (const t of all.filter((k) => k !== 'slow'))
    assert(!worst.rehearse(all.filter((k) => k !== t)).works, t)
  const good = worst.rehearse(all),
    slow = worst.rehearse(all.filter((k) => k !== 'slow'))
  assert(good.works && slow.works)
  near(slow.hours - good.hours, 21 - 1.5, 1e-9)
})
test('breaking things in daylight, for few people, hurts little', () => {
  const day = worst.pull('base', { share: 1, day: true, stop: true }),
    night = worst.pull('base', { share: 100, day: false, stop: false })
  assert.deepEqual([day.hurt, night.hurt], [2, 10000])
  assert.equal(worst.pull('shop', { share: 100, day: false, stop: false }).hurt, 0)
})
test('ten people have 45 lines between them, and with someone in the middle only nine', () => {
  const o = { people: 10, lead: false, voice: false, notes: false }
  assert.equal(worst.call(o).lines, 45)
  assert.equal(worst.call({ ...o, lead: true }).lines, 9)
  const all = { lead: true, voice: true, notes: true },
    minutes = (n) => worst.call({ people: n, ...all }).minutes,
    best = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].reduce((a, b) => (minutes(b) < minutes(a) ? b : a))
  assert(best >= 5 && best <= 8, `best with ${best}`)
  assert(worst.call({ ...o, ...all }).minutes < worst.call(o).minutes / 2)
})
test('blame helps nobody, and an undo helps most', () => {
  const none = worst.evenings([])
  assert.deepEqual([none.gone, none.told], [30, 14])
  assert.equal(worst.evenings(['scold']).told, 1)
  const alone = (k) => worst.evenings([k]).gone
  assert(alone('undo') < alone('rights') && alone('rights') < alone('rule'))
})
test('the concert of the year needs three kinds of help', () => {
  const none = worst.concert([]),
    good = worst.concert(['room', 'cache', 'limit', 'number', 'zones', 'drill'])
  assert(none.fans < 10 && good.fans > 85, `${none.fans}, ${good.fans}`)
  assert.deepEqual([none.twice, good.twice, good.robots], [130, 0, 6])
  assert(good.down <= 1 && good.days < worst.concert(names(worst.kit)).days)
  for (const on of subsets(names(worst.kit))) {
    const c = worst.concert(on)
    assert(c.sold >= 0 && c.sold <= 100 && c.line.length === 61)
  }
})
