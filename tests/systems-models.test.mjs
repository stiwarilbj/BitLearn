import assert from 'node:assert/strict'
import test from 'node:test'
import { dice } from '../src/sims/plans.ts'
import * as proofs from '../src/sims/proofs.ts'
import * as swarm from '../src/sims/swarm.ts'

// The models behind the simulators of “Nobody in Charge” and “Limits, Liars and Proofs”, the two newest units
// of the course on distributed systems. Formulas are compared with dice, and searches with trying everything.
const range = (n) => Array.from({ length: n }, (_, i) => i)
const near = (a, b, by, say) => assert(Math.abs(a - b) <= by, `${say ?? ''} ${a} is not ${b} ± ${by}`)
const sum = (list) => list.reduce((a, b) => a + b, 0)
const every = (...lists) =>
  lists.reduce((all, list) => all.flatMap((done) => list.map((x) => [...done, x])), [[]])
const some = (list) => range(2 ** list.length).map((k) => list.filter((_, i) => (k >> i) & 1))

test('a rumor: it doubles, and everybody knows it after about log2(n) + ln(n) rounds', () => {
  const rounds = (n, lost) =>
    sum(
      range(40).map((seed) => {
        let r = swarm.rumor(n)
        while (r.knows.some((k) => !k) && r.round < 200) {
          const next = swarm.tell(r, { friends: 1, lost, seed })
          const [a, b] = [r, next].map((x) => x.knows.filter(Boolean).length)
          assert(b >= a && b <= 2 * a && next.sent === r.sent + a)
          r = next
        }
        return r.round
      }),
    ) / 40
  for (const n of [16, 64, 128]) near(rounds(n, 0), Math.log2(n) + Math.log(n), 1.5, n)
  assert(rounds(64, 0.4) > rounds(64, 0) && rounds(64, 0.4) < 2.2 * rounds(64, 0))
})
test('are you still there: a question and its answer, with helpers, compared with dice', () => {
  const s = { servers: 100, all: false, helpers: 3, lost: 0.1, patience: 0 }
  const roll = dice(3),
    through = (n) => range(n).every(() => roll() >= 0.1)
  let once = 0,
    wrong = 0
  const tries = 400_000
  for (let i = 0; i < tries; i++) {
    if (through(2)) continue
    once++
    if (
      !range(3)
        .map(() => through(4))
        .some(Boolean)
    )
      wrong++
  }
  near(once / tries, 1 - 0.9 ** 2, 0.003)
  near(swarm.watching(s).perDay / (100 * 86400), wrong / tries, 0.0006)
  near(swarm.watching(s).sends, 2 + (once / tries) * 12, 0.05)
  // Everybody asks everybody: the messages grow with the number of servers.
  assert.deepEqual(
    [10, 1000].map((servers) => swarm.watching({ ...s, all: true, servers }).sends),
    [9, 999],
  )
  assert.deepEqual(
    [10, 1000].map((servers) => swarm.watching({ ...s, servers }).sends),
    [swarm.watching(s).sends, swarm.watching(s).sends],
  )
  const patient = swarm.watching({ ...s, patience: 3 })
  assert(patient.perDay < swarm.watching(s).perDay / 900 && patient.notice > swarm.watching(s).notice)
})
test('not dead, just slow: the doubt is the logarithm of how rarely that happens', () => {
  // Known values of the normal distribution
  for (const [x, p] of [
    [0, 0.5],
    [1, 0.158655],
    [2, 0.0227501],
    [3, 0.0013499],
    [-1, 0.841345],
  ])
    near(swarm.above(x), p, 1e-6)
  near(swarm.phi(1000 + 2.3263 * 25, 1000, 25), 2, 0.001)
  near(swarm.phi(1000 + 4.7534 * 260, 1000, 260), 6, 0.01)
  const [here, far] = swarm.doubting({ suspicion: true, limit: 0, doubt: 8 })
  assert(here.at < 1200 && far.at > 2300)
  for (const w of [here, far]) assert(w.wrong < 0.001)
  // One limit for both is too slow for one line, or wrong all the time on the other.
  const [a, b] = swarm.doubting({ suspicion: false, limit: 1200, doubt: 0 })
  assert(a.wrong < 1e-6 && b.wrong > 10_000)
})
test('find the one that differs: nine fingerprints for one row of sixteen', () => {
  assert.equal(swarm.tree([]).sent, 1)
  for (const row of range(16)) assert.equal(swarm.tree([row]).sent, 9)
  for (const changed of some(range(16)).filter((_, i) => i % 7 === 0)) {
    // Walk down only where something is different
    const walk = (from, size) =>
      1 +
      (size > 1 && changed.some((c) => c >= from && c < from + size)
        ? walk(from, size / 2) + walk(from + size / 2, size / 2)
        : 0)
    const t = swarm.tree(changed)
    assert.equal(t.sent, walk(0, 16), changed.join())
    assert.deepEqual(
      t.levels[4].flatMap((d, i) => (d ? [i] : [])),
      changed,
    )
  }
})
test('ask the neighbor’s neighbor: each jump halves the way that’s left', () => {
  for (const n of [16, 64, 100, 256])
    for (const far of range(n - 1).map((i) => i + 1)) {
      const way = swarm.route(n, far, 'double')
      assert.equal(way.at(-1), far)
      // As many jumps as there are ones in the binary number
      assert.equal(way.length - 1, [...far.toString(2)].filter((c) => c === '1').length)
    }
  assert.deepEqual(swarm.calls(256, 'double'), { mean: (256 * 8) / 2 / 255, worst: 8 })
  assert.deepEqual([swarm.calls(64, 'next').worst, swarm.calls(64, 'all').worst], [63, 1])
  assert.equal(swarm.calls(64, 'jump').worst, 14) // seven of 8 and seven of 1
  assert.equal(swarm.numbers(1024, 'double').length, 10)
})
test('a photo while everyone moves: with the note, no coin comes out of the future', () => {
  let odd = 0
  for (const wish of every(...range(3).map(() => range(18).map((i) => i * 10)))) {
    const passed = swarm.photo(wish, true, true)
    assert.equal(passed.future, 0, wish.join())
    assert.equal(passed.total, 300)
    const own = swarm.photo(wish, true)
    if (!own.future) assert.equal(own.total, 300)
    else odd++
    // Money that was on its way is missing if nobody looks at the ways.
    assert.equal(swarm.photo(wish, false, true).total, 300 - passed.onWay)
  }
  assert(odd > 500)
})
test('count without a center: the shares always add up to one, unless answers get lost', () => {
  for (const n of [8, 20, 40]) {
    let s = swarm.shares(n)
    for (let i = 0; i < 40; i++) {
      s = swarm.halve(s, 0, 5)
      near(swarm.guess(s).sum, 1, 1e-12)
    }
    assert.equal(swarm.guess(s).good, 100)
    assert(swarm.guess(s).each.every((e) => Math.abs(e - n) < 0.05 * n))
    let lost = swarm.shares(n)
    for (let i = 0; i < 40; i++) lost = swarm.halve(lost, 0.3, 5)
    assert(Math.abs(swarm.guess(lost).sum - 1) > 0.02, String(n))
  }
})
test('sensors in a forest: the shortest way, found a second time by asking everyone', () => {
  const { trees } = swarm.woods
  for (const [reach, dead] of every([1, 1.5, 2, 3], [0, 20, 40])) {
    const f = swarm.forest({ reach, wake: 1, dead, once: true })
    // Bellman and Ford: repeat “one more than my nearest neighbor” until nothing changes
    const hops = trees.map((_, i) => (i === f.start ? 0 : Infinity))
    for (let changed = true; changed;) {
      changed = false
      trees.forEach((a, i) => {
        if (!f.alive[i]) return
        trees.forEach((b, j) => {
          if (f.alive[j] && Math.hypot(a.x - b.x, a.y - b.y) <= reach && hops[j] + 1 < hops[i]) {
            hops[i] = hops[j] + 1
            changed = true
          }
        })
      })
    }
    assert.deepEqual(f.hops, hops)
    assert(f.reached <= f.living)
  }
  const s = { reach: 1.5, wake: 1, dead: 0, once: true }
  assert(swarm.forest({ ...s, wake: 10 }).days > swarm.forest(s).days)
  assert(swarm.forest({ ...s, wake: 10 }).time > swarm.forest(s).time)
  assert(swarm.forest({ ...s, once: false }).days < swarm.forest(s).days)
})

test('two generals: the last letter is always the one that nobody can be sure of', () => {
  for (const [letters, riders, caught] of every([1, 2, 5, 9], [1, 3, 10], [0.1, 0.3, 0.7])) {
    const l = proofs.letters({ letters, riders, caught })
    near(l.all + l.alone + l.none, 1, 1e-12)
    assert(l.alone > 0 && l.none >= -1e-12)
    assert.equal(l.riders, letters * riders)
  }
  // Played with dice: three letters, two riders each, and every second one is caught
  const roll = dice(12)
  let [all, alone] = [0, 0]
  for (let i = 0; i < 100_000; i++) {
    let got = 0
    while (got < 3 && (roll() >= 0.5) + (roll() >= 0.5) > 0) got++
    all += got === 3
    alone += got === 2
  }
  const l = proofs.letters({ letters: 3, riders: 2, caught: 0.5 })
  near(all / 1e5, l.all, 0.006)
  near(alone / 1e5, l.alone, 0.006)
})
test('no clock, no promise: the mean network wins forever, until everyone has a coin', () => {
  let r = proofs.room()
  for (let i = 0; i < 100; i++) r = proofs.vote(r, { mean: true, coin: false, seed: 1 })
  assert(!r.done && r.round === 100)
  let rounds = 0
  for (const seed of range(200)) {
    let c = proofs.room()
    while (!c.done && c.round < 1000) c = proofs.vote(c, { mean: true, coin: true, seed })
    assert(c.done && new Set(c.want).size === 1)
    rounds += c.round / 200
  }
  // Five coins fall 3 to 2 in 20 of 32 cases, and all is open again. 4 to 1 (10 of 32) needs one more round.
  // So the average E is 1 + 20/32 · E + 10/32, which is 3.5.
  near(rounds, 3.5, 0.5)
  assert.equal(proofs.vote(proofs.room(), { mean: false, coin: false, seed: 1 }).done, true)
})
test('promise first: in every order, whoever listens never has two values chosen', () => {
  const play = (story, listen) =>
    story.reduce((o, [do_, who]) => {
      if (do_ === 'promise') return proofs.promise(o, who, listen)
      return o.asks[who].ready ? proofs.propose(o, who) : o
    }, proofs.office())
  const steps = [
    ['promise', 0],
    ['promise', 1],
    ['propose', 0],
    ['propose', 1],
  ]
  let two = 0
  for (const story of every(...range(7).map(() => steps))) {
    const o = play(story, true)
    assert(o.chosen.length <= 1, JSON.stringify(story))
    two += play(story, false).chosen.length > 1
  }
  assert(two > 100)
  // With one of three away, it still works. With two away, nothing does.
  const down = (n) => {
    const o = proofs.office()
    return proofs.promise({ ...o, keepers: o.keepers.map((k, i) => ({ ...k, up: i >= n })) }, 0, true)
  }
  assert.deepEqual(
    [0, 1, 2].map((n) => down(n).asks[0].ready),
    [true, true, false],
  )
})
test('one of us is lying: more than three times as many people as traitors are enough', () => {
  for (const [people, traitors] of [
    [4, 1],
    [5, 1],
    [6, 1],
    [7, 2],
  ])
    assert.equal(
      proofs.council({ people, traitors, rounds: traitors }).broken,
      0,
      `${people} with ${traitors}`,
    )
  for (const [people, traitors] of [
    [3, 1],
    [4, 2],
    [6, 2],
  ])
    assert(
      proofs.council({ people, traitors, rounds: traitors }).broken > 0,
      `${people} with ${traitors}`,
    )
  // Two traitors need a second round of retelling.
  assert(proofs.council({ people: 7, traitors: 2, rounds: 0 }).broken > 0)
  assert.equal(proofs.council({ people: 4, traitors: 1, rounds: 1 }).messages, 9)
  assert.equal(proofs.council({ people: 7, traitors: 2, rounds: 2 }).messages, 156)
})
test('three rounds: any two groups share an honest server when 3f + 1 of them vote with 2f + 1', () => {
  for (const [servers, liars] of every([3, 4, 5, 6, 7], [0, 1, 2]))
    for (const needed of range(servers).map((i) => i + 1)) {
      const o = proofs.overlap({ servers, liars, needed })
      const groups = some(range(servers)).filter((g) => g.length === needed)
      const least = Math.min(...groups.map((g) => g.filter((x) => x < needed).length))
      assert.equal(o.common, least, `${servers} ${needed}`)
      assert.equal(o.safe, least > liars)
      assert.equal(o.live, needed <= servers - liars)
    }
  const both = (servers, liars) =>
    range(servers).some((n) => {
      const o = proofs.overlap({ servers, liars, needed: n + 1 })
      return o.safe && o.live
    })
  assert.deepEqual(
    [3, 4, 6, 7].map((n, i) => both(n, i < 2 ? 1 : 2)),
    [false, true, false, true],
  )
})
test('a chain: one changed letter changes all names behind it, and each zero makes it 16 times harder', () => {
  const blocks = ['Ana pays Ben 5', 'Ben pays Cem 3', 'Cem pays Ana 1'].map((text) => ({
    text,
    nonce: 0,
  }))
  const before = proofs.names(blocks)
  const after = proofs.names(blocks.map((b, i) => (i === 1 ? { ...b, text: 'Ben pays Cem 4' } : b)))
  assert.equal(before[0], after[0])
  assert(before[1] !== after[1] && before[2] !== after[2])
  assert.equal(new Set(range(20000).map((i) => proofs.mix('block ' + i))).size, 20000)
  const mean = (zeros) =>
    sum(range(60).map((i) => proofs.dig({ text: 'block ' + i, nonce: 0 }, '', zeros).tries)) / 60
  near(mean(1), 16, 7)
  near(mean(2), 256, 110)
  const d = proofs.dig(blocks[0], '00000000', 3)
  assert(proofs.nameOf({ ...blocks[0], nonce: d.nonce }, '00000000').startsWith('000'))
})
test('catching up: the numbers from the Bitcoin paper', () => {
  // Section 11: q = 0.1 with z = 0, 1, 5, 10, and q = 0.3 with z = 5, 10
  for (const [q, z, p] of [
    [0.1, 0, 1],
    [0.1, 1, 0.2045873],
    [0.1, 5, 0.0009137],
    [0.1, 10, 0.0000012],
    [0.3, 5, 0.1773523],
    [0.3, 10, 0.0416605],
  ])
    near(proofs.catches(q, z), p, 6e-8, `${q} ${z}`)
  assert.equal(proofs.catches(0.5, 100), 1)
})
test('four banks: each way has its own limit of broken and lying ones', () => {
  for (const [banks, down, liars] of every([4, 7, 10], [0, 1, 2, 3], [0, 1, 2, 3])) {
    if (down + liars > banks) continue
    const l = (scheme) => proofs.ledger({ scheme, banks, down, liars })
    const f = Math.floor((banks - 1) / 3)
    assert.deepEqual([l('one').runs, l('one').honest], [!down, !liars])
    assert.equal(l('leader').runs, 2 * (banks - down - liars) > banks)
    assert.equal(l('leader').honest, !liars)
    assert.equal(l('rounds').runs && l('rounds').honest, down + liars <= f)
    // More than half of the machines have to be honest, no matter how many are switched off.
    assert.equal(l('work').honest, banks - down - liars > liars)
  }
  assert(
    proofs.ledger({ scheme: 'work', banks: 4, down: 0, liars: 1 }).wait >
      1000 * proofs.ledger({ scheme: 'rounds', banks: 4, down: 0, liars: 1 }).wait,
  )
})
