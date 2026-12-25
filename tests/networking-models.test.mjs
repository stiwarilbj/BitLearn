import test from 'node:test'
import assert from 'node:assert/strict'
import * as wire from '../src/sims/wire.ts'
import * as lan from '../src/sims/lan.ts'
import * as blocks from '../src/sims/blocks.ts'
import * as paths from '../src/sims/paths.ts'
import * as queues from '../src/sims/queues.ts'
import * as reliable from '../src/sims/reliable.ts'
import * as sockets from '../src/sims/sockets.ts'
import * as cloud from '../src/sims/cloud.ts'
import * as faults from '../src/sims/faults.ts'

const near = (a, b, by, say) => assert(Math.abs(a - b) <= by, `${say ?? ''} ${a} is not about ${b}`)
const sum = (v) => v.reduce((a, b) => a + b, 0)
const codes = (t) => [...t].map((c) => c.charCodeAt(0))
const seeds = [1, 2, 3, 4, 5, 6, 7, 8]
const mean = (f) => sum(seeds.map(f)) / seeds.length

// ——— Bits on a Wire
test('mistakes on a noisy wire follow the bell curve', () => {
  // Known values of the tail of the normal distribution
  near(wire.tail(0), 0.5, 1e-6)
  near(wire.tail(1), 0.158655, 1e-4)
  near(wire.tail(3), 0.00135, 2e-5)
  assert.equal(wire.textOf(wire.bitsOf('Hi!')), 'Hi!')
  const chance = (swing, line = 0.5) => wire.hear([1], swing, 0.6, line, 1).chance
  assert(chance(2) > chance(4) && chance(4) > chance(6))
  assert(chance(4) < chance(4, 0.3) && chance(4) < chance(4, 0.7))
})
test('a clock that is a little off slips only where the signal is silent', () => {
  const heard = (bits, how, off) => wire.listen(wire.encode(bits, how), off)
  for (const how of ['plain', 'both', 'four']) assert.equal(heard(wire.quiet, how, 0).count, 0, how)
  assert(heard(wire.quiet, 'plain', 8).count > 0)
  assert(heard(wire.quiet, 'plain', 8).longest > heard(wire.busy, 'plain', 8).longest)
  assert.equal(heard(wire.quiet, 'four', 5).count, 0)
  assert.equal(wire.encode(wire.quiet, 'both').length, 2 * wire.quiet.length)
  assert.equal(wire.encode(wire.quiet, 'four').length, 1.25 * wire.quiet.length)
  // In the original table, no two groups together have more than three zeros in a row.
  assert.equal(new Set(wire.four).size, 16)
  for (const a of wire.four) for (const b of wire.four) assert(!/0000/.test(a + b), a + b)
})
test('the densest map that still works is the best one, and distance decides which', () => {
  const best = (m) => {
    const rates = wire.dense.map((b) => wire.carried(b, wire.snrAt(m)).rate)
    return wire.dense[rates.indexOf(Math.max(...rates))]
  }
  const list = [2, 10, 20, 40, 60].map(best)
  assert(list.every((b, i) => !i || b <= list[i - 1]) && list[0] > list.at(-1))
  for (const m of [2, 10, 20, 40, 60])
    for (const b of wire.dense) {
      const snr = 10 ** (wire.snrAt(m) / 10)
      // Nobody gets past Shannon: 20 MHz times log2(1 + signal to noise)
      assert(wire.carried(b, wire.snrAt(m)).rate <= 20 * Math.log2(1 + snr), `${b} bits at ${m} m`)
    }
  // The share of wrong dots, counted one by one
  const drawn = wire.stars(4, 14, 20000, 5).filter((p) => !p.ok).length / 20000
  near(drawn, wire.starChance(4, 14), 0.006, 'drawn at random:')
})
test('stuffed bits never contain the mark and always come back', () => {
  for (let n = 0; n < 4096; n += 7) {
    const bits = n.toString(2).padStart(12, '0') + '111111'
    assert(!wire.stuff(bits).includes('111111'), bits)
    assert.equal(wire.unstuff(wire.stuff(bits)), bits)
  }
  const tricky = '01' + wire.flag + '10'
  assert.equal(wire.markers(wire.frameUp(tricky, true).line), 2)
  assert(wire.markers(wire.frameUp(tricky, false).line) > 2)
  assert(wire.frameUp(tricky, true).same && !wire.frameUp(tricky, false).same)
})
test('a sum misses two swapped letters, and the CRC finds them', () => {
  const [a, b] = ['PAY9', 'APY9'].map(codes)
  assert.equal(wire.sum8(a), wire.sum8(b))
  assert.notEqual(wire.crc8(a), wire.crc8(b))
  // The published check value of CRC-8 with 0x07 for “123456789”
  assert.equal(wire.crc8(codes('123456789')), 0xf4)
  // One flipped bit is always found by all three.
  for (let i = 0; i < 32; i++) {
    const c = [...a]
    c[i >> 3] ^= 1 << (i & 7)
    for (const check of Object.values(wire.checks)) assert.notEqual(check(c), check(a))
  }
})
test('Hamming repairs any single bit and is wrong about two', () => {
  for (let n = 0; n < 16; n++) {
    const data = [8, 4, 2, 1].map((v) => +!!(n & v)),
      sent = wire.protect(data)
    assert.equal(sent.length, 7)
    for (let i = 0; i < 7; i++) {
      const one = sent.map((b, k) => (k === i ? 1 - b : b))
      assert.equal(wire.mend(one).guilty, i)
      const two = one.map((b, k) => (k === (i + 1) % 7 ? 1 - b : b))
      assert.notEqual(wire.mend(two).guilty, i)
    }
  }
})
test('a budget in decibels: straight in glass, by the logarithm through the air', () => {
  const left = (kind, km, amps) => wire.budget(kind, km, 2, amps).margin
  assert(left('copper', 0.1) >= 0 && left('copper', 0.2) < 0)
  near(left('far', 40) - left('far', 80), 40 * wire.media.far.km + 1, 0.3)
  near(left('air', 1) - left('air', 10), 20, 1e-6)
  near(left('far', 160, 1) - left('far', 160, 0), 18, 1e-6)
  assert(left('far', 60) > left('near', 60))
})
test('rain hurts the higher band, and trees hurt whoever stands too low', () => {
  const rate = (band, mast, rain) => wire.link(band, 30, mast, rain).rate
  assert(rate('sixty', 14, 0) > rate('sixty', 14, 50))
  near(rate('five', 12, 0), rate('five', 12, 100), 10)
  assert(rate('five', 7, 0) < rate('five', 11, 0))
  assert.equal(rate('fiber', 1, 100), 10000)
})

// ——— One Cable, Many Talkers
test('the better the manners, the more of the cable is useful', () => {
  for (const people of [4, 8, 12]) {
    const useful = (m) => mean((s) => lan.ether(people, 200, m, s).useful)
    assert(useful('talk') < useful('listen') && useful('listen') < useful('stop'), people + ' people')
  }
})
test('the wrapping around a frame weighs little for large ones', () => {
  const extra = (size, tag = false) => lan.dissect('ana', 'ip', size, tag).extra
  assert(extra(1) > 90 && extra(1500) < 3)
  assert.equal(
    lan.dissect('ana', 'ip', 1500, true).frame - lan.dissect('ana', 'ip', 1500, false).frame,
    4,
  )
})
test('a shout in a ring never ends, and in a tree it reaches everybody and dies', () => {
  let ring = lan.shout(lan.ring, 0)
  for (let i = 0; i < 12; i++) ring = lan.onward(lan.ring, ring)
  assert(sum(ring.map((c) => c.n)) > 4)
  for (let cut = -1; cut < lan.ring.length; cut++) {
    const links = lan.ring.filter((_, i) => i !== cut),
      { open } = lan.tree(links, 0)
    assert.equal(open.length, 4, 'a tree of five has four cables')
    for (let from = 0; from < 5; from++) {
      let copies = lan.shout(open, from),
        rounds = 0
      while (copies.length && rounds < 9) {
        copies = lan.onward(open, copies)
        rounds++
      }
      assert(rounds < 6, 'still running after ' + rounds)
    }
  }
})
test('hidden talkers do better if they ask first', () => {
  const useful = (hidden, ask) => mean((s) => lan.air(hidden, ask, s).useful)
  assert(useful(true, false) < useful(false, false) - 15)
  assert(useful(true, true) > useful(true, false) + 15)
})
test('every fault in the cupboard shows up somewhere else', () => {
  const well = new Set()
  for (const t of lan.troubles) {
    const said = JSON.stringify(lan.calls(lan.office(t)))
    assert(!well.has(said) || t === 'stranger', t)
    well.add(said)
  }
  assert(well.size >= 3)
})

// ——— Planning Addresses
test('blocks of addresses, checked with bits', () => {
  for (const ip of ['0.0.0.0', '10.1.66.5', '255.255.255.255'])
    assert.equal(blocks.dots(blocks.num(ip)), ip)
  assert.deepEqual([24, 19, 30, 16].map(blocks.maskOf), [
    '255.255.255.0',
    '255.255.224.0',
    '255.255.255.252',
    '255.255.0.0',
  ])
  const [ana, ben] = ['ana', 'ben'].map((n) => blocks.num(blocks.homes[n])),
    bits = (n) => n.toString(2).padStart(32, '0')
  let common = 0
  while (bits(ana)[common] === bits(ben)[common]) common++
  assert.equal(common, 19)
  assert(blocks.inside(ben, ana, 19) && !blocks.inside(ben, ana, 20))
})
test('a way out only helps if it lies in your own network', () => {
  const all = (front, door) => Object.keys(blocks.targets).every((t) => blocks.route(front, door, t).ok)
  assert(all(24, '10.0.0.1'))
  assert(!all(16, '10.0.0.1') && !all(24, '10.0.1.1') && !all(24, 'none'))
})
test('one line for many networks, with the exception on top', () => {
  assert.deepEqual(
    [blocks.cover(0, 21, true), blocks.cover(0, 21, false)].map((c) => [c.wrong, c.missed]),
    [[0, 0], [1, 0]],
  ) // prettier-ignore
  assert(blocks.cover(0, 24, false).missed > 0)
  assert.equal(blocks.blocksFor([8, 9, 10, 11]).length, 1)
  assert.equal(blocks.blocksFor([9, 10, 11, 12]).length, 3)
  assert.equal(blocks.cidr({ from: 8, many: 4 }), '10.8.0.0/14')
})
test('a silent firewall swallows whatever is too large for the tunnel', () => {
  const good = blocks.journey(1420, true)
  assert(good.done)
  // 60,000 bytes in pieces of 1,380, because 40 bytes of each packet are labels
  assert.equal(good.packets, 44)
  assert(!blocks.journey(1421, true).done)
  assert.equal(blocks.journey(1500, true).told, 0)
  assert.equal(blocks.journey(1500, false).told, 1420)
  assert(blocks.journey(600, true).extra > 2 * good.extra)
})
test('an address made from the card gives you away, and a random one doesn’t', () => {
  const places = Object.keys(blocks.places)
  const tails = (maker, days = [1]) =>
    new Set(places.flatMap((p) => days.map((d) => blocks.tail(maker, p, d)))).size
  assert.equal(tails('card', [1, 2]), 1)
  assert.equal(tails('fixed', [1, 2]), places.length)
  assert.equal(tails('daily', [1, 2]), 2 * places.length)
})

// ——— Finding the Way
// The true distances, found by relaxing all roads again and again
const truth = (roads, costs, from, n) => {
  const d = Array(n).fill(Infinity)
  d[from] = 0
  for (let i = 0; i < n; i++)
    roads.forEach(([a, b], k) => {
      d[b] = Math.min(d[b], d[a] + costs[k])
      d[a] = Math.min(d[a], d[b] + costs[k])
    })
  return d
}
test('rumors end at the truth, before and after a road is closed', () => {
  let t = paths.blank()
  for (let i = 0; i < 5; i++) t = paths.tell(t, paths.roads)
  assert(paths.right(t, paths.roads))
  paths.roads.forEach((_, gone) => {
    const left = paths.roads.filter((_, i) => i !== gone)
    if (
      truth(
        left,
        left.map(() => 1),
        0,
        6,
      ).includes(Infinity)
    )
      return
    let u = t
    for (let i = 0; i < 12; i++) u = paths.tell(u, left)
    assert(paths.right(u, left), 'without road ' + gone)
  })
  assert(paths.countUp(false, 16).length > paths.countUp(true, 16).length + 3)
})
test('a map for everybody, and the shortest ways on it', () => {
  let maps = paths.ownOnly()
  for (let i = 0; i < 4; i++) maps = paths.spread(maps, paths.roads).maps
  assert(maps.has.every((h) => h.length === 6))
  for (let from = 0; from < 6; from++) {
    const d = paths.dijkstra(paths.roads, paths.lengths, from)
    assert.deepEqual(d.far, truth(paths.roads, paths.lengths, from, 6))
    // Towns become certain in the order of their distance.
    assert(d.order.every((t, i, a) => !i || d.far[a[i - 1]] <= d.far[t]))
  }
})
test('dealing out connections is fair for many and useless for a giant', () => {
  const uneven = (count, giant) => mean((s) => paths.divide(count, 4, giant, 'flow', s).uneven)
  assert(uneven(4, false) > uneven(60, false) && uneven(60, false) > uneven(300, false))
  assert(uneven(300, true) > uneven(300, false))
  for (const s of seeds) assert.equal(paths.divide(60, 4, false, 'flow', s).mixed, 0)
  assert(paths.divide(60, 4, false, 'packet', 1).mixed > 0)
})
test('telling everybody everything means working for strangers', () => {
  assert.equal(paths.trade(paths.silence()).reach, 0)
  assert(paths.trade(paths.greedy()).leak > 0)
  const good = paths.silence()
  for (const x of [1, 2, 3]) good[x][0] = good[0][x] = true
  const { reach, leak } = paths.trade(good)
  assert.deepEqual([reach, leak], [3, 0])
})
test('asking more often finds a fault sooner and cries wolf more often', () => {
  const all = (every, ready = true) =>
    paths.outage({ every, misses: 3, light: false, ready, kind: 'frozen' }).all
  assert(all(10) < all(50) && all(50) < all(1000))
  assert(all(50) < all(50, false))
  assert(paths.alarms(5, 2) >= paths.alarms(50, 3) && paths.alarms(5, 2) > 0)
})

// ——— Waiting in Line
test('four delays add up, and distance stays when everything else gets faster', () => {
  for (const speed of queues.speeds) {
    const j = queues.journey({ speed, km: 600, bytes: 1500, line: 2 })
    near(sum(Object.values(j.parts)), j.all, 1e-9)
    // 600 km through glass take 3 ms, and each of the three stations sends the packet anew.
    near(j.parts.fly, 3, 1e-9)
    near(j.parts.send, (3 * 1500 * 8) / speed / 1000, 1e-9)
  }
  const far = queues.speeds.map((speed) => queues.journey({ speed, km: 600, bytes: 1500, line: 2 }).far)
  assert(far.every((f, i) => !i || f >= far[i - 1]) && far.at(-1) > 90)
})
test('the wait explodes near a full line, as the formula says', () => {
  assert.equal(queues.wait(50), 1)
  assert.equal(queues.wait(80), 4)
  assert.equal(queues.wait(95), 19)
  const average = (load) =>
    mean((s) => {
      const c = queues.counter(load, s, false, 4000)
      return sum(c) / c.length
    })
  assert(average(50) < average(80) && average(80) < average(95))
  assert(Math.max(...queues.counter(80, 1, true)) < Math.max(...queues.counter(80, 1, false)))
})
test('a large buffer makes everybody wait, and a clever one doesn’t', () => {
  assert(queues.upload(10, 1024, false).ping > 5 * queues.upload(10, 64, false).ping)
  const smart = queues.upload(10, 1024, true)
  assert(smart.ping < 70 && smart.use > 90)
})
test('taking turns protects the call, even from a liar', () => {
  const call = (rule, cheat) => queues.serve(rule, cheat).worst[0]
  assert(call('line', false) > 10 * call('turns', false))
  assert(call('first', false) <= call('turns', true) + 1)
  assert(call('first', true) > 3 * call('turns', true))
})
test('no bucket hands out more than its promise', () => {
  for (const rate of [5, 10, 12])
    for (const size of [1, 8, 16]) {
      const greedy = queues.bucket(rate, size, true, true).rows
      const sent = sum(greedy.map((x) => x.out))
      // Six seconds at the promised rate, and one full bucket on top
      assert(sent <= 6 * rate + size + 1e-9, `${rate}/${size}: ${sent}`)
      assert(greedy.every((x) => x.level >= -1e-9 && x.level <= size))
      const honest = queues.bucket(rate, size, true, false).rows
      near(sum(honest.map((x) => x.out)) + honest.at(-1).back, sum(honest.map((x) => x.come)), 1e-9)
    }
  assert(queues.promise(10, 16, false).photo < queues.promise(10, 1, true).photo)
  assert(queues.promise(10, 1, false).broken)
})
test('one early warning keeps the line full and the queue short', () => {
  for (const s of seeds) {
    const full = queues.crowd('full', 50, s),
      mark = queues.crowd('mark', 5, s)
    assert(mark.wait < full.wait && mark.use >= full.use - 4 && mark.lost <= full.lost)
  }
})
test('more reserve for a call means fewer missing words', () => {
  for (const s of seeds) {
    const lost = [0, 30, 60, 120].map(
      (spare) => queues.missed(queues.call(20, s), spare).filter(Boolean).length,
    )
    assert(lost.every((n, i) => !i || n <= lost[i - 1]) && lost[0] > lost[3])
  }
})
test('the backup finishes in the night if it lets others go first', () => {
  const d = queues.day({ start: 9, cap: 100, first: true })
  assert(!d.late && Math.min(...d.clear) >= 99)
  const rude = queues.day({ start: 9, cap: 100, first: false })
  assert(Math.min(...rude.clear) < 90)
  // 350 GB over 100 Mbit/s take at least 7.8 hours.
  assert(rude.done - 9 >= (350 * 8) / 360)
})

// ——— TCP From the Inside
test('repairing only what is missing sends the least', () => {
  for (const window of [4, 8, 12])
    for (const lost of [[], [2], [2, 5], [0, 1, 2]]) {
      const [back, pick] = ['back', 'pick'].map((m) => reliable.repeat(m, window, lost))
      assert(pick.sent <= back.sent)
      assert.equal(pick.sent, reliable.pieces + lost.length)
    }
})
test('a clock that learns waits long enough, but not forever', () => {
  let early = 0,
    fixed = 0
  for (const s of seeds) {
    const list = reliable.answers(s)
    early += reliable.timer('learn', 0, list).early
    fixed += reliable.timer('fixed', 60, list).early
    assert(reliable.timer('learn', 0, list).idle < reliable.timer('fixed', 600, list).idle)
  }
  assert(early < fixed / 4)
})
test('a sender that listens never pours past the edge of the desk', () => {
  let d = reliable.desk()
  for (let i = 0; i < 9; i++) d = reliable.deliver(d, 0, true)
  assert(d.stops > 0 && d.lost === 0 && d.stored <= reliable.shelf)
  for (let i = 0; i < 60; i++) d = reliable.deliver(d, 2, true)
  assert.equal(d.read, reliable.letter)
  let deaf = reliable.desk()
  for (let i = 0; i < 30; i++) deaf = reliable.deliver(deaf, 1, false)
  assert(deaf.lost > 0)
})
test('add slowly, cut by half: the only pair of rules that ends up fair', () => {
  const fair = (up, down) => reliable.pair(up, down, 0.5).fair
  assert(fair('add', 'cut') > 95)
  for (const [up, down] of [
    ['add', 'take'],
    ['times', 'cut'],
    ['times', 'take'],
  ])
    /* prettier-ignore */
    assert(fair(up, down) < fair('add', 'cut') - 5, up + ' and ' + down)
})
test('losses ruin the old driver over a long way, and BBR hardly notices', () => {
  const [reno, , bbr] = reliable.drivers.map((_, w) => mean((s) => reliable.minute(w, 200, 0.1, s).use))
  assert(reno < 40 && bbr > 85)
  assert(mean((s) => reliable.minute(0, 20, 0, s).use) > 80)
})
test('two polite programs wait for each other for 40 milliseconds', () => {
  const time = (split, collect, lazy) => reliable.request({ split, collect, lazy }).time
  assert(time(true, true, true) >= reliable.lazyWait)
  for (const [s, c, l] of [
    [false, true, true],
    [true, false, true],
    [true, true, false],
  ])
    /* prettier-ignore */
    assert(time(s, c, l) < reliable.lazyWait)
})
test('a connection has a birth and a proper end', () => {
  const play = (acts, probe = false) =>
    acts.reduce((l, act) => reliable.live(l, act, probe), reliable.birth())
  const end = play(['call', 'talk', 'bye', 'byeToo'])
  assert.deepEqual([end.ana, end.server], ['resting', 'closed'])
  assert.equal(reliable.live(end, 'wait', false).ana, 'gone')
  // With a cut cable, one side still believes in it, until somebody asks.
  const cut = play(['call', 'cut', 'wait'])
  assert.deepEqual([cut.ana, cut.server], ['gone', 'open'])
  assert.equal(reliable.live(cut, 'wait', true).server, 'closed')
})
test('one window per round trip, whatever the line can do', () => {
  const h = { trip: 150, window: 64, loss: 0, many: 1, smart: false, disk: 2000 }
  near(reliable.haul(h).speed, (64 * 1024 * 8) / 0.15 / 1e6, 0.4)
  near(reliable.haul({ ...h, many: 4 }).speed, 4 * reliable.haul(h).speed, 0.5)
  assert(reliable.haul({ ...h, window: 262144, smart: true }).speed >= 8000)
  assert.equal(reliable.haul({ ...h, window: 262144, smart: true, disk: 100 }).limit, 'disk')
})

// ——— Programs That Talk
test('only the length tells three messages apart, however the stream is cut', () => {
  for (const s of seeds)
    for (const big of [false, true]) {
      const read = (frame, odd) => {
        const got = sockets.unwrap(frame, sockets.slices(sockets.wrap(frame, odd), s, big))
        return JSON.stringify(got)
      }
      const want = (odd) => JSON.stringify([sockets.letters[0], odd ? sockets.tricky : 'BUY 2', 'BYE'])
      assert.equal(read('length', true), want(true))
      assert.equal(read('length', false), want(false))
      assert.equal(read('line', false), want(false))
      assert.notEqual(read('line', true), want(true))
    }
})
test('a waiter per guest runs out of room, a loop doesn’t, unless one wants a feast', () => {
  const at = (staff, guests, feast) => sockets.restaurant(staff, guests, feast)
  assert(at('each', 10000, false).memory > 10 * at('loop', 10000, false).memory)
  assert(at('loop', 100, true).wait > at('helpers', 100, true).wait)
  assert(at('one', 100, false).wait > at('loop', 100, false).wait)
})
test('a roll of the dice flattens the crowd after an outage', () => {
  const peak = (rule) => mean((s) => sockets.comeback(rule, s).peak)
  assert(peak('dice') < peak('double') / 2 && peak('dice') <= 100)
  for (const s of seeds) assert(sockets.comeback('dice', s).last <= 60)
})
test('the same bytes, read from the other end', () => {
  for (const n of [1, 300, 8000, 65535])
    for (const order of ['big', 'little'])
      assert.equal(sockets.number(sockets.bytes(n, 2, order), order), n)
  assert.equal(sockets.number(sockets.bytes(300, 4, 'little'), 'big'), 738263040)
  assert.equal(sockets.number(sockets.bytes(8000, 2, 'little'), 'big'), 16415)
})
test('asking a group wakes few and finds the printer even next door', () => {
  const ask = (how, away, relay) => sockets.search(how, away, relay, true)
  assert(ask('all', false, false).woken > 5 * ask('group', false, false).woken)
  assert(ask('group', false, false).found && !ask('group', true, false).found)
  assert(ask('group', true, true).found)
})
test('a balancer that checks its servers loses almost nothing', () => {
  for (const deal of ['turn', 'least']) {
    const failed = (check) => mean((s) => sockets.balance(deal, 'broken', check, s).failed)
    assert(failed(true) < 3 && failed(false) > 10, deal)
  }
  const wait = (deal) => mean((s) => sockets.balance(deal, 'slow', true, s).wait)
  assert(wait('least') < wait('turn'))
  const got = sockets.balance('turn', 'none', false, 1).got
  assert(Math.max(...got) - Math.min(...got) <= 1)
})
test('turning back time makes the shot fair for the shooter only', () => {
  for (const ping of [80, 150, 200]) {
    const m = { ping, ticks: 64, limit: 250 }
    assert(!sockets.shot({ ...m, rewind: false }).hit)
    const back = sockets.shot({ ...m, rewind: true })
    assert(back.hit && back.unfair >= ping / 2)
  }
  assert(!sockets.shot({ ping: 200, ticks: 64, rewind: true, limit: 50 }).hit)
})

// ——— Data Centers and Clouds
test('one broken switch takes a part of a fabric and half of a pair of giants', () => {
  const ratio = (s, broken) => cloud.fabric('fabric', 7, s, broken).ratio
  near(ratio(4, 0), (24 * 25) / 400, 1e-9)
  near(ratio(4, 1), (24 * 25) / 300, 1e-9)
  assert.equal(cloud.fabric('fabric', 7, 3, 3).ratio, Infinity)
  assert.equal(cloud.fabric('fabric', 7, 4, 0).servers, 168)
})
test('two guests with the same address only meet the right one if they are wrapped', () => {
  const list = cloud.start.map((g) => g.host)
  assert(cloud.start.some((a, i) => cloud.start.some((b, k) => k > i && a.ip === b.ip)))
  const wrapped = cloud.deliver(cloud.start, list, 0, true),
    bare = cloud.deliver(cloud.start, list, 0, false)
  assert.notDeepEqual(wrapped, bare)
})
test('the first rule that fits wins, and replies need a memory', () => {
  const right = (order, memory) => cloud.judge(order, memory).right
  assert.equal(right([1, 0, 3, 4, 2], true), 6)
  assert(right([1, 0, 3, 4, 2], false) < 6)
  assert(right([2, 0, 1, 3, 4], true) < 6)
  const j = cloud.judge([0, 1, 2, 3, 4], true)
  assert(sum(j.used) <= cloud.probes.length)
})
test('coarse rules save questions, and fine ones save control', () => {
  const asked = (detail) => cloud.table(detail, 200, false, 1).asked
  assert(asked('talk') > 5 * asked('kind'))
  assert(cloud.table('kind', 200, false, 1).lines <= cloud.room)
})
test('forty answers at once overflow the buffer, and groups of eight don’t', () => {
  for (const s of seeds) {
    const all = cloud.incast('all', 40, 256, false, s),
      groups = cloud.incast('groups', 40, 256, false, s)
    assert(all.lost > 0 && groups.lost === 0 && groups.time < all.time)
    assert.equal(cloud.incast('all', 4, 256, false, s).lost, 0)
    // 40 answers of 32 KB over 10 Gbit/s need a millisecond in any case.
    assert(groups.time >= (40 * 32 * 1024 * 8) / 1e10 / 1e-3 / 2.6)
  }
})
test('a shop in one building doesn’t survive a fire', () => {
  const lift = (o) => cloud.lift({ web: 6, two: true, twin: true, front: true, ssh: false, ...o })
  assert.equal(lift({}).passed, 4)
  for (const o of [{ two: false }, { twin: false }, { front: false }, { ssh: true }])
    assert(lift(o).passed < 4, JSON.stringify(o))
  assert(lift({ web: 3 }).cost < lift({}).cost)
})

// ——— Finding the Fault
test('the five lost seconds are in the recording, and only a filter shows them', () => {
  const all = faults.sift({ who: 'all', port: 0, flag: 'all' }),
    three = faults.sift({ who: 'Ana', port: 53, flag: 'all' })
  assert(all.rows.length > 2400 && all.gap < 0.2)
  assert.equal(three.rows.length, 3)
  near(three.gap, 5, 0.02)
  assert(faults.capture.every((r, i, a) => !i || r.t >= a[i - 1].t))
})
test('halving finds every fault with three questions', () => {
  for (let fault = 1; fault <= 8; fault++) {
    const tried = []
    while (faults.left(fault, tried).places > 1) {
      const { good, bad } = faults.left(fault, tried)
      tried.push((good + bad) >> 1)
    }
    assert.equal(tried.length, 3)
    assert.equal(faults.left(fault, tried).bad, fault)
  }
})
test('a speed test shows the narrowest place, never more', () => {
  const plain = { line: 1000, air: false, far: false, streams: 8, seconds: 10, others: false }
  const own = faults.speed(plain)
  assert(own.who === 'line' && own.shown > 900 && own.shown <= 1000)
  for (const o of [{ air: true }, { far: true, streams: 1 }, { others: true }, { seconds: 1 }])
    assert(faults.speed({ ...plain, ...o }).shown <= own.shown, JSON.stringify(o))
  // 4 MB per round trip of 150 ms
  near(faults.speed({ ...plain, far: true, streams: 1 }).limits.window, 213, 1)
})
test('an average keeps the amount and loses the spike', () => {
  for (const s of seeds) {
    const { load, lost } = faults.traffic(false, s),
      spread = faults.traffic(true, s)
    near(sum(load), sum(spread.load), sum(load) * 0.01)
    assert(lost > 3 && spread.lost === 0)
    for (const size of [1000, 200, 50, 10, 5]) near(sum(faults.look(load, size)) * size, sum(load), 1e-6)
    const top = (size) => Math.max(...faults.look(load, size))
    assert(top(1000) < 40 && top(1) > 240 && top(50) < top(5))
  }
})
test('whoever sets the timer first gets back in without a car', () => {
  const play = (deeds) => deeds.reduce(faults.act, faults.site())
  const safe = play(['timer', 'load', 'wait', 'wait'])
  assert(!faults.locked(safe) && safe.down <= 10 && safe.drives === 0)
  const bold = play(['load', 'wait', 'wait', 'wait'])
  assert(faults.locked(bold))
  assert(!faults.locked(faults.act(bold, 'drive')))
  assert(faults.finished(play(['read', 'timer', 'load', 'check', 'keep'])))
  assert(!faults.finished(play(['read', 'timer', 'load', 'check'])))
})
test('two lines multiply, and a shared trench adds up', () => {
  const plan = { up: 99.5, count: 1, duct: false, power: false, auto: true }
  near(faults.outage(plan).sum, 0.005 * 8766, 1e-9)
  near(faults.outage({ ...plan, count: 2 }).alone, 0.005 ** 2 * 8766, 1e-9)
  const trench = (count) => faults.outage({ ...plan, count, duct: true }).sum
  near(trench(2), trench(3), 0.3)
  const lines = faults.decade({ ...plan, up: 99 }, 3).lines[0]
  near(lines.length, (0.01 * 8766 * 10) / 4, 60)
})
test('each flood jams another door, and all three walls together keep them open', () => {
  const none = { upstream: false, cookies: false, limit: 100 }
  const jam = (wave) => {
    const { line, table, server } = faults.siege(wave, none)
    return { line, table, server }
  }
  assert(jam(0).table < 0.1 && jam(0).line === 1)
  assert(jam(1).server < 0.2)
  assert(jam(2).line < 0.1)
  for (const wave of [0, 1, 2]) {
    assert(faults.siege(wave, none).served < 20)
    assert(faults.siege(wave, { upstream: true, cookies: true, limit: 5 }).served >= 95)
  }
  assert(faults.siege(0, { upstream: true, cookies: true, limit: 1 }).served < 85)
})
test('at night, nothing is undone without a way in and a reason', () => {
  const play = (steps) => steps.reduce(faults.next, faults.night())
  assert(play(['tell', 'ask', 'side', 'undo']).fixed)
  for (const steps of [['undo'], ['side', 'undo'], ['ask', 'undo'], ['restart', 'restart']])
    assert(!play(steps).fixed, steps.join())
  assert(play(['restart', 'tell', 'ask', 'side', 'undo']).minutes > 30)
})
