import assert from 'node:assert/strict'
import { createCipheriv, createHash } from 'node:crypto'
import test from 'node:test'
import * as crypt from '../src/security/crypt.ts'
import { sign, stork, birdKey } from '../src/security/pictures.ts'
import * as borders from '../src/security/sims/borders.ts'
import * as doors from '../src/security/sims/doors.ts'
import * as forget from '../src/security/sims/forget.ts'
import * as letters from '../src/security/sims/letters.ts'
import * as line from '../src/security/sims/line.ts'
import * as night from '../src/security/sims/night.ts'
import * as page from '../src/security/sims/page.ts'
import * as strangers from '../src/security/sims/strangers.ts'
import * as trail from '../src/security/sims/trail.ts'
import { dice, range } from '../src/structures/bench.ts'

// The calculations behind the simulators of this course. Every answer is found a second time: with the
// real thing from Node, by trying everything, or by counting what happens minute by minute.
const sum = (a) => a.reduce((x, y) => x + y, 0)
const near = (a, b, by, what) => assert(Math.abs(a - b) <= by, `${what}: ${a} and ${b}`)
const orders = (a) =>
  a.length ? a.flatMap((x, i) => orders(a.toSpliced(i, 1)).map((o) => [x, ...o])) : [[]]
const groupsOf = (a) => range(2 ** a.length).map((bits) => a.filter((_, i) => (bits >> i) & 1))
const set = (b, values, s = b.start({})) =>
  Object.entries(values).reduce((now, [what, v]) => b.act(now, what, v), s)
const bytesOf = (roll, n) => range(n).map(() => Math.floor(roll() * 256))
const node = (name, key, iv, data) => {
  const c = createCipheriv(name, Buffer.from(key), iv && Buffer.from(iv)).setAutoPadding(false)
  return [...c.update(Buffer.from(data)), ...c.final()]
}
const nodeSha = (data) => [...createHash('sha256').update(Buffer.from(data)).digest()]
const bits = (a, b) => sum(a.map((x, i) => (x ^ b[i]).toString(2).replaceAll('0', '').length))

test('the cipher, the counter and the fingerprint give the same bytes as Node’s', () => {
  const roll = dice(5)
  for (let i = 0; i < 60; i++) {
    const key = bytesOf(roll, 16),
      data = bytesOf(roll, 16 * (1 + (i % 4))),
      start = bytesOf(roll, 12)
    assert.deepEqual(crypt.bookMode(data, key), node('aes-128-ecb', key, null, data))
    assert.deepEqual(
      crypt.counterMode(data, key, start),
      node('aes-128-ctr', key, [...start, 0, 0, 0, 0], data),
    )
  }
  for (let n = 0; n < 200; n++) {
    const data = bytesOf(roll, n)
    assert.deepEqual(crypt.sha(data), nodeSha(data))
  }
})
test('powers on a clock and the way back agree with large whole numbers', () => {
  const roll = dice(9)
  for (let i = 0; i < 300; i++) {
    const clock = [23, 10007, 2147483647][i % 3],
      base = 2 + Math.floor(roll() * (clock - 3)),
      up = Math.floor(roll() * Math.min(clock, 4000))
    let slow = 1n
    for (let k = 0; k < up; k++) slow = (slow * BigInt(base)) % BigInt(clock)
    assert.equal(crypt.power(base, up, clock), Number(slow))
    const back = crypt.undo(base, clock)
    assert.equal((BigInt(back) * BigInt(base)) % BigInt(clock), 1n)
  }
})

// ---- Unit 1
test('three promises: counting a year of bad luck gives the same risks', () => {
  for (const copies of [1, 2, 3])
    for (const keys of [1, 2])
      for (const [locked, sealed] of [
        [0, 0],
        [0, 1],
        [1, 0],
        [1, 1],
      ]) {
        const r = doors.risks({ copies, keys, locked: !!locked, sealed: !!sealed })
        // Every combination of “this copy is seen” and “this copy is destroyed,” with its weight
        const any = (n, p) =>
          sum(groupsOf(range(n)).map((g) => (g.length ? p ** g.length * (1 - p) ** (n - g.length) : 0)))
        const seen = any(copies, 0.03)
        near(r.secret, locked ? seen * any(keys, 0.02) : seen, 1e-12, 'seen')
        const gone = (sealed ? 0.12 : 0.08) ** copies
        near(r.there, locked ? 1 - (1 - gone) * (1 - 0.05 ** keys) : gone, 1e-12, 'gone')
      }
})
test('the cheapest way through the tree is the cheapest set of steps that leads to the goal', () => {
  const leaves = (n) => (n.kids ? n.kids.flatMap(leaves) : [n])
  const works = (n, have) =>
    n.kind === 'leaf'
      ? have.includes(n.id)
      : n.kids[n.kind === 'and' ? 'every' : 'some']((k) => works(k, have))
  const roll = dice(3)
  for (let i = 0; i < 200; i++) {
    const extra = Object.fromEntries(leaves(doors.tree).map((l) => [l.id, 10 * Math.floor(roll() * 5)]))
    const prices = groupsOf(leaves(doors.tree))
      .filter((g) =>
        works(
          doors.tree,
          g.map((l) => l.id),
        ),
      )
      .map((g) => sum(g.map((l) => l.price + extra[l.id])))
    assert.equal(doors.cheapest(doors.tree, extra).price, Math.min(...prices))
  }
})
test('the budget for the summit: no other shopping list leaves less damage than the goal asks for', () => {
  const all = groupsOf(range(doors.measures.length)).filter(
    (on) => sum(on.map((m) => doors.measures[m][1])) <= doors.BUDGET,
  )
  const rest = (on) =>
    sum(
      doors.dangers.map(([, damage, chance], i) => {
        for (const m of on) chance *= doors.measures[m][2][i] ?? 1
        return damage * chance
      }),
    )
  for (const on of all) near(sum(doors.left(on)), rest(on), 1e-9, on.join())
  const best = all.toSorted((a, b) => rest(a) - rest(b))[0]
  assert(best.length >= 2, 'one measure alone isn’t the best')
})
test('letters to everybody: the profit from counting single letters', () => {
  for (const filter of [50, 80, 99])
    for (const second of [false, true])
      for (const limit of [50, 300, 900]) {
        const open = 1e6 - 1e4 * filter,
          fall = (open * 3) / 1000,
          used = second ? fall / 25 : fall
        near(
          doors.letters({ filter, second, limit }).profit,
          used * (limit * 0.3 - 8) - 1200,
          1e-6,
          'profit',
        )
      }
})

// ---- Unit 2
test('trying all 26 places finds every letter, and a pad fits every text', () => {
  const b = letters.cyShift
  let s = b.start({})
  for (let n = 0; n < 3; n++, s = b.act(s, 'next')) {
    const right = range(26).filter((by) => b.now(b.act(s, 'by', by)).right)
    assert.equal(right.length, 1)
  }
  for (const guess of [letters.truth, 'boat eight', 'lake north']) {
    const key = letters.keyFor(guess)
    const back = [...letters.hidden].map((c, i) =>
      c === ' ' ? c : String.fromCharCode(((c.charCodeAt(0) - 97 - key[i] + 26) % 26) + 97),
    )
    assert.equal(back.join(''), guess)
  }
})
test('two texts under one pad: what you see is the other text wherever the word is right', () => {
  const b = letters.cyTwice
  for (const word of ['the ', 'meeting', 'the boat', 'twelve', 'minister', 'to the '])
    for (let at = 0; at + word.length <= letters.first.length; at++) {
      const s = b.act(set(b, { word, at }), 'keep')
      const right = [letters.first, letters.second].some((t) => t.slice(at, at + word.length) === word)
      assert.equal(b.now(s).known, right ? 2 * word.length : 0, word + at)
    }
})
test('dice from a clock: the seconds that still fit, found with large whole numbers', () => {
  const nth = (seed, n) => {
    let x = BigInt(seed) + 1n
    for (let i = 0; i <= n; i++) x = (x * 48271n) % 2147483647n
    return String(x % 10000n).padStart(4, '0')
  }
  for (const seed of [0, 1, 51234, 86399])
    for (const n of [0, 1, 5]) assert.equal(letters.code(seed, n), nth(seed, n))
  let fits = range(86400)
  for (let seen = 1; seen <= 3; seen++) {
    const shown = nth(51234, seen - 1)
    fits = fits.filter((x) => nth(x, seen - 1) === shown)
    assert.deepEqual(letters.possible({ dice: 'clock', seen }), fits)
  }
  assert.deepEqual(fits, [51234])
})
test('the picture of a bird: blocks that repeat, encrypted by Node', () => {
  for (const [name, rows] of Object.entries({ stork, sign })) {
    const data = range(12).flatMap((by) =>
      range(16).flatMap((bx) =>
        range(16).map((k) => +(rows[by * 4 + (k >> 2)][bx * 4 + (k % 4)] === '#')),
      ),
    )
    const count = (d) => {
      const all = range(d.length / 16).map((i) => d.slice(16 * i, 16 * i + 16).join())
      return all.filter((x) => all.filter((y) => y === x).length > 1).length
    }
    const now = (mode) => letters.cyBird.now({ picture: name, mode })
    assert.equal(now('plain').repeats, count(data))
    assert.equal(now('book').repeats, count(node('aes-128-ecb', birdKey, null, data)))
    assert(now('book').repeats > 50 && now('counter').repeats === 0, name)
  }
})
test('one bit is enough to turn 100 euros into 900, and a seal notices it', () => {
  const b = letters.cyFlip
  const one = range(3).flatMap((i) =>
    range(8).map((k) => b.act(b.act(b.start({}), 'tap', 'c' + (4 + i)), 'tap', 'b' + k)),
  )
  const most = Math.max(...one.map((s) => b.now(s).amount))
  assert.equal(most, 900)
  for (const s of one) assert.equal(b.now(b.act(s, 'sealed', true)).stopped, 1)
})

// ---- Unit 3
test('fingerprints: one letter changes about half of the bits, counted with Node', () => {
  const b = strangers.cyPrint,
    text = b.start({}).text
  const other = (i, c) => text.slice(0, i) + c + text.slice(i + 1)
  const found = []
  for (const i of range(text.length))
    for (const c of 'abcdefghijklmnopqrstuvwxyz') {
      if (text[i] === c) continue
      const n = b.now(b.act(b.start({}), 'text', other(i, c))).bits
      assert.equal(n, bits(nodeSha(Buffer.from(text)), nodeSha(Buffer.from(other(i, c)))))
      found.push(n)
    }
  near(sum(found) / found.length, 128, 1, 'average')
  assert.equal(b.now(b.act(b.start({}), 'text', text + 'xx')).bits, 0)
})
test('two guests with the same birthday: the formula and ten thousand parties', () => {
  near(strangers.sameDay(365, 23), 0.5073, 0.0001, '23 guests')
  assert.equal(strangers.sameDay(365, 366), 1)
  const roll = dice(77)
  for (const [days, guests] of [
    [365, 23],
    [365, 40],
    [30, 5],
  ]) {
    let twins = 0
    for (let i = 0; i < 10000; i++)
      twins += new Set(range(guests).map(() => Math.floor(roll() * days))).size < guests
    near(twins / 10000, strangers.sameDay(days, guests), 0.015, days + ' ' + guests)
  }
})
test('both sides of the clock reach the same number, and the one in the middle has two', () => {
  const pow = (b, e, n) => Number(range(e).reduce((x) => (x * BigInt(b)) % BigInt(n), 1n))
  for (const ana of [1, 3, 9, 22])
    for (const ben of [1, 7, 20]) {
      const s = strangers.agreed({ clock: 'small', ana, ben })
      assert.deepEqual(
        [s.left, s.right, s.key],
        [pow(5, ana, 23), pow(5, ben, 23), pow(5, ana * ben, 23)],
      )
      const big = strangers.agreed({ clock: 'large', ana, ben })
      assert.equal(crypt.power(big.left, big.b, big.n), big.key)
    }
  const free = strangers.halves({ ana: false, bank: false }),
    between = strangers.halves({ ana: true, bank: true })
  assert.equal(free.ana, free.bank)
  assert.deepEqual([between.ana, between.bank], [between.withAna, between.withBank])
  assert.notEqual(between.ana, between.bank)
})
test('a box from two primes opens again for every number, and the tries are counted one by one', () => {
  for (const [p, q] of [
    [11, 17],
    [17, 61],
    [61, 211],
  ]) {
    const { n, e, d } = strangers.keysFor(p, q)
    assert.equal((e * d) % ((p - 1) * (q - 1)), 1)
    for (let m = 0; m < n; m += n > 2000 ? 37 : 1)
      assert.equal(crypt.power(crypt.power(m, e, n), d, n), m)
  }
  for (const p of strangers.primes)
    for (const q of strangers.primes) {
      if (p >= q) continue
      let tries = 0
      for (let t = 3; ; t += 2) {
        tries++
        if ((p * q) % t === 0) break
      }
      assert.equal(strangers.splits(p * q), tries)
    }
})
test('a short fingerprint: the first text that fits is really the first one', () => {
  const b = strangers.cySign
  const cut = (t) => nodeSha(Buffer.from(t))[0]
  let n = 0
  while (cut('I owe Ana 9000 euros.' + (n ? ' No. ' + n : '')) !== cut('I owe Ana 10 euros.')) n++
  let s = b.start({})
  while (!b.now(s).forged) s = b.act(s, 'one')
  assert.equal(b.now(s).tries, n)
})

// ---- Unit 4
test('the same origin, compared with what Node makes of the addresses', () => {
  const b = page.cyTabs
  const all = b
    .above(b.start({}))
    .reduce((list, c) => list.flatMap((s) => c.options.map(([v]) => b.act(s, c.pick, v))), [b.start({})])
  assert(all.length > 20)
  for (const x of all)
    for (const y of all)
      assert.equal(
        page.sameOrigin(x, y),
        new URL(page.address(x)).origin === new URL(page.address(y)).origin,
        page.address(x) + ' ' + page.address(y),
      )
})
test('a wristband, minute by minute', () => {
  const used = [480, 490, 500, 720, 725, 760, 1080, 1100, 1140, 1260]
  const idles = [5, 15, 30, 60, 120, 480],
    mosts = [60, 240, 720, 1440]
  for (const [i, idle] of idles.entries())
    for (const [m, most] of mosts.entries()) {
      let [began, last, logins, sits, thief] = [-1e9, -1e9, 0, 0, 0]
      let open = false
      for (let t = 0; t < 3000; t++) {
        const alive = t - last <= idle && t - began <= most
        if (used.includes(t)) {
          if (!alive) {
            began = t
            logins++
          }
          last = t
        }
        // The copy is made at 12:05, and then it’s used all the time.
        if (t === 725) thief = began + most - t
        // At 15:00, somebody sits down at the open computer. The guest’s own visits keep it open.
        if (t === 900) open = alive
        else if (open && alive) sits++
        else if (t > 900) open = false
      }
      const d = page.day({ idle: i, most: m })
      assert.deepEqual([d.logins, d.thief, d.sits], [logins, thief, sits], idle + ' ' + most)
    }
})
test('a guest book: only the list of allowed things lets the good ones in and keeps the bad ones out', () => {
  const b = page.cyClean
  const good = ['raw', 'ban', 'text', 'allow'].flatMap((way) =>
    [false, true].flatMap((attrs) =>
      [false, true].flatMap((links) => {
        const now = b.now({ way, attrs, links })
        return now.bad === 0 && now.right === 3 ? [[way, attrs, links].join()] : []
      }),
    ),
  )
  assert.deepEqual(good, ['allow,true,true'])
})

// ---- Unit 5
test('which parts share a room: every combination of bad luck, one by one', () => {
  const parts = [
    [0, 0.4],
    [0, 0.3],
    [0, 0.2],
    [30, 0.1],
    [60, 0.01],
    [40, 0.02],
  ]
  const slow = (at) =>
    sum(
      groupsOf(range(6)).map((fell) => {
        const weight = parts.reduce((w, [, r], i) => w * (fell.includes(i) ? r : 1 - r), 1),
          open = new Set(fell.map((i) => at[i]))
        return weight * sum(parts.map(([worth], i) => (open.has(at[i]) ? worth : 0)))
      }),
    )
  const roll = dice(4)
  for (let i = 0; i < 120; i++) {
    const at = range(6).map(() => Math.floor(roll() * 4))
    near(borders.danger(at), slow(at), 1e-9, at.join(''))
  }
})
test('three bad days: the copies that are really there', () => {
  for (const [i, every] of [1, 7, 30].entries())
    for (const [k, keep] of [3, 14, 60].entries())
      for (const second of [false, true])
        for (const away of [false, true]) {
          // Each place has copies of a certain age. Today’s one is the newest.
          const ages = range(200)
            .map((n) => n * every)
            .filter((age) => age <= keep)
          const rest = {
            disk: second || away ? every : 999,
            fire: away ? every : 999,
            // Copies from the last twelve days may already have the thief in them.
            thief: away ? Math.min(999, ...ages.filter((a) => a >= 12)) : 999,
          }
          for (const what of ['disk', 'fire', 'thief'])
            assert.equal(borders.lost({ every: i, keep: k, second, away }, what), rest[what], what)
        }
})
test('a shuffled memory and a learning machine: the averages are where the math puts them', () => {
  const b = borders.cyShuffle
  let s = b.act(b.start({}), 'bits', 4)
  const crashes = range(300).map(() => {
    s = b.act(b.act(s, 'bits', 4), 'many')
    while (!b.now(s).hit) s = b.act(s, 'many')
    return b.now(s).crashes
  })
  near(sum(crashes) / 300, 15, 2.5, '2^4 − 1')
  const f = borders.cyFuzz
  let w = f.start({})
  const tried = range(60).map(() => {
    w = f.act(w, 'way', 'learn')
    while (!f.now(w).found) w = f.act(w, 'few')
    return f.now(w).tried
  })
  // Each of the four letters needs about 64 tries, and blind throws would need 65,536.
  assert(sum(tried) / 60 > 150 && sum(tried) / 60 < 420, String(sum(tried) / 60))
})
test('a worm: protected computers stay healthy, and walls slow it down', () => {
  const b = borders.cyWorm
  const end = (patched, walls) => b.act(set(b, { patched, walls }), 'all')
  for (const walls of [false, true]) {
    assert(end(0, walls).ill.length > end(90, walls).ill.length)
    for (const patched of [30, 60, 90]) {
      const shielded = (i) => dice(i * 37 + 11)() * 100 < patched
      assert(end(patched, walls).ill.every((i) => i === 42 || !shielded(i)))
    }
  }
  assert(end(0, true).ill.length < end(0, false).ill.length)
})

// ---- Unit 6
test('rules from the top: exactly the orders in which the exception comes before its rule', () => {
  // 0 everybody, 1 guests, 2 Samir, 3 card reader never, 4 card reader to the bank
  for (const o of orders(range(5))) {
    const before = (a, b) => o.indexOf(a) < o.indexOf(b)
    assert.equal(
      line.wrongOnes(o) === 0,
      before(2, 1) && before(4, 3) && before(3, 0),
      o.join() + ' ' + line.wrongOnes(o),
    )
  }
})
test('a false answer wins the race as often as the math says', () => {
  for (const [b, size] of [0, 16, 32].entries())
    for (const [f, fakes] of [1, 20, 200].entries()) {
      const p = line.perQuestion({ bits: b, fakes: f, signed: false }),
        want = size ? fakes / 2 ** size : 1
      assert(Math.abs(p / want - 1) < 0.01, `${size} ${fakes} ${p}`)
      assert.equal(line.perQuestion({ bits: b, fakes: f, signed: true }), 0)
    }
})
test('letters with a false sender: only all five measures together do it', () => {
  const names = ['servers', 'news', 'seal', 'strict', 'mark']
  const good = groupsOf(names).filter((on) => {
    const now = line.cyMail.now(Object.fromEntries(names.map((n) => [n, on.includes(n)])))
    return now.real === 3 && now.fooled === 0
  })
  assert.deepEqual(good, [names])
})
test('questions at night, and what stops a false invoice with the least work', () => {
  for (const times of [1, 5, 30, 60]) {
    const safe = range(times).reduce((p, i) => p * (1 - 0.01 - 0.0012 * (i + 1)), 1)
    near(line.slip({ kind: 'yes', times, stop: false }).chance, 100 * (1 - safe), 0.051, 'yes ' + times)
  }
  assert.equal(
    line.slip({ kind: 'yes', times: 60, stop: true }).chance,
    line.slip({ kind: 'yes', times: 3, stop: false }).chance,
  )
  const all = ['never', 'new', 'always'].flatMap((call) =>
    ['never', 'big', 'always'].flatMap((two) => [false, true].map((wait) => ({ call, two, wait }))),
  )
  const safe = all.filter((s) => line.attacks.every((_, i) => line.stoppedBy(s, i)))
  const best = safe.toSorted((a, b) => line.minutes(a) - line.minutes(b))[0]
  assert.deepEqual([best, line.minutes(best)], [{ call: 'new', two: 'big', wait: false }, 32])
})

// ---- Unit 7
test('how many alarms are real: ten thousand logins, counted in boxes', () => {
  for (const [t, thieves] of [1, 10, 100, 1000].entries())
    for (const [k, [hit, wrong]] of [
      [0.999, 0.05],
      [0.99, 0.01],
      [0.9, 0.002],
      [0.7, 0.0005],
      [0.4, 0.0001],
    ].entries())
      for (const second of [false, true]) {
        const share = thieves / 10000,
          h = hit * (second ? 0.95 : 1),
          w = wrong * (second ? 0.05 : 1)
        const a = night.alarms({ thieves: t, strict: k, second })
        // The rule of Bayes, from the other side
        near(a.right, (100 * h * share) / (h * share + w * (1 - share)), 1e-9, 'right')
      }
})
test('a false door is opened first as often as if every walk were written down', () => {
  const first = (rooms, baits, pull, memo = {}) => {
    // Rooms have weight 1. After each of them, the thief chooses again among the rest.
    memo[rooms] ??=
      (baits * pull + (rooms ? rooms * first(rooms - 1, baits, pull, memo) : 0)) /
      (rooms + baits * pull + 3)
    return memo[rooms]
  }
  for (const baits of range(7))
    for (const [kind, pull] of [0.3, 1, 3].entries())
      near(night.metFirst({ baits, kind }), first(8, baits, pull), 1e-12, baits + ' ' + kind)
})
test('closing ways between machines: one single answer out of 1,024', () => {
  const places = [...new Set(night.ways.flatMap((w) => [w.from, w.to]))]
  const good = groupsOf(night.ways).filter((cut) => {
    // Who can reach whom, with the method of Warshall
    const on = new Set(night.ways.filter((w) => !cut.includes(w)).map((w) => w.from + '>' + w.to))
    for (const k of places)
      for (const a of places)
        for (const b of places) if (on.has(a + '>' + k) && on.has(k + '>' + b)) on.add(a + '>' + b)
    const open = ['reader', 'office'].flatMap((a) =>
      ['guests', 'copies'].filter((b) => on.has(a + '>' + b)),
    ).length
    assert.equal(night.openWays(cut.map((w) => w.id)), open)
    return !open && cut.every((w) => !w.need)
  })
  assert(good.length >= 1)
  for (const cut of good) assert(cut.length >= 3)
})
test('the first hour: every order, minute by minute', () => {
  const min = { call: 4, mail: 3, cut: 2, restart: 6, copy: 12, keys: 10 }
  let calm = 0
  for (const g of groupsOf(Object.keys(min)))
    for (const done of orders(g)) {
      let [t, out, cut, memory, proof] = [0, 0, false, true, 0]
      for (const id of done) {
        for (let m = 0; m < min[id]; m++, t++) if (!cut) out += 0.2
        if (id === 'cut') cut = true
        if (id === 'restart' || (id === 'mail' && !cut)) memory = false
        if (id === 'copy' && memory) proof = 1
      }
      const h = night.hour(done)
      assert.deepEqual([h.t, h.proof, h.out], [t, proof, cut && done.includes('keys')], done.join())
      near(h.gigabytes, out, 0.051, done.join())
      calm += h.out && h.proof && h.gigabytes <= 1.5
    }
  assert(calm > 0)
})
test('unusual nights: the edge that catches only the thief', () => {
  const b = night.cyNormal
  const own = range(19).filter((i) => {
    const r = b.now({ own: true, mb: 200, times: i + 2 })
    return r.caught && !r.false
  })
  const same = range(200).filter((i) => {
    const r = b.now({ own: false, mb: 10 * i, times: 3 })
    return r.caught && !r.false
  })
  assert(own.length > 0, 'an edge for each person works')
  assert.equal(same.length, 0, 'one edge for everybody never does')
})

// ---- Unit 8
test('who belongs together, found by joining two names at a time', () => {
  const letters =
    'Ana Ben,Ana Hedda,Ana Kaspar,Ben Hedda,Ben Kaspar,Hedda Kaspar,Kaspar Edda,Edda Yara,Edda Lorenz,Yara Romy,Lorenz Jasper'
      .split(',')
      .map((p) => p.split(' '))
  const names = [...new Set(letters.flat())]
  const groups = (gone) => {
    const of = Object.fromEntries(names.filter((n) => !gone.includes(n)).map((n) => [n, n]))
    for (const [a, b] of letters)
      if (of[a] && of[b]) {
        const [from, to] = [of[a], of[b]]
        for (const n in of) if (of[n] === from) of[n] = to
      }
    return new Set(Object.values(of)).size
  }
  for (const gone of groupsOf(names)) assert.equal(trail.clusters(gone).length, groups(gone))
  // Only one person holds three groups together.
  assert.deepEqual(
    names.filter((n) => groups([n]) >= 3),
    ['Edda'],
  )
})
test('a list without names: the smallest group, counted line by line', () => {
  for (const age of range(3))
    for (const code of range(3))
      for (const pet of [false, true]) {
        const rows = trail.blurred({ age, code, pet }).map(String)
        const slow = Math.min(...rows.map((r) => rows.filter((x) => x === r).length))
        assert.equal(trail.cyNames.now({ age, code, pet }).small, slow)
      }
})
test('two averages give away one wage, and it’s the right one', () => {
  const b = trail.cyAsk
  for (const i of range(8)) {
    let s = b.act(b.start({}), 'ask')
    s = b.act(b.act(s, 'tap', String(i)), 'ask')
    const found = trail.revealed(s.asked)
    assert.equal(found.wage, s.asked[0].sum - s.asked[1].sum)
    assert(!s.asked[1].on.includes(found.name))
    assert.equal(b.now(s).known, 1)
  }
})
test('dots on a map: at night, the phone lies where somebody lives', () => {
  const at = trail.week.filter((w) => w.at < 6)
  near(sum(at.map((w) => w.x)) / at.length, 2.34, 0.02, 'x')
  near(sum(at.map((w) => w.y)) / at.length, 7.12, 0.02, 'y')
  // 500 meters in both directions are a quarter of a square kilometer.
  assert.deepEqual(range(4).map(trail.homes), [1, 20, 500, 8000])
})

// ---- Unit 9
test('answers with a coin: what one “yes” is worth, and the share that comes out', () => {
  for (const p of [0, 0.25, 0.5, 0.75, 1]) {
    // A hundred thousand people in boxes: true or not, honest or with a coin
    const yes = 30000 * p + 100000 * (1 - p) * 0.5,
      real = 30000 * p + 30000 * (1 - p) * 0.5
    near(forget.sure(p), real / yes, 1e-12, 'sure ' + p)
  }
  const shares = range(200).map((roll) => forget.answers({ honest: 50, size: 2, roll }).guess)
  near(sum(shares) / 200, 0.3, 0.006, 'average of 200 tries')
})
test('noise: a spy who asks once, compared with forty thousand tries', () => {
  const roll = dice(31)
  for (const [strength, scale] of [
    [2, 1],
    [3, 2],
    [5, 5],
  ]) {
    let right = 0
    for (let i = 0; i < 40000; i++) {
      // Two exponential times, one minus the other, have the same shape as the noise.
      const noise = scale * (Math.log(1 - roll()) - Math.log(1 - roll()))
      right += 12 + noise > 11.5
    }
    near(forget.spy({ strength, times: 0, same: false }), right / 40000, 0.01, 'scale ' + scale)
  }
  const often = range(6).map((times) => forget.spy({ strength: 3, times, same: false }))
  assert(often.every((p, i) => !i || p > often[i - 1] - 0.01) && often[5] > 0.9)
  assert.equal(forget.spy({ strength: 3, times: 5, same: true }), often[0])
})
test('pieces of a code: too few of them fit every code, and enough of them fit one', () => {
  const mod = (n) => ((n % 101) + 101) % 101
  for (const need of [2, 3])
    for (const stolen of range(need + 1)) {
      const have = range(stolen).map((i) => [i + 1, forget.piece(i + 1, need)])
      // All curves with this many bends
      const codes = new Set()
      for (let n = 0; n < 101 ** need; n++) {
        const c = range(need).map((k) => Math.floor(n / 101 ** k) % 101)
        if (have.every(([x, y]) => mod(c[0] + x * (c[1] + x * (c[2] ?? 0))) === y)) codes.add(c[0])
      }
      assert.equal(codes.size, stolen < need ? 101 : 1)
      if (stolen === need) assert.deepEqual([...codes], [63])
      assert.equal(
        forget.fitting({ all: 6, need, stolen, ill: 0 }).length,
        [...codes].filter((c) => c < 100).length,
      )
    }
  // Any pieces will do, and not just the first ones.
  for (const g of groupsOf([1, 2, 3, 4, 5, 6]).filter((x) => x.length === 4))
    assert.equal(forget.atZero(g.map((x) => [x, forget.piece(x, 4)])), 63)
})
test('a cave: whoever doesn’t know the word is found out within a few rounds', () => {
  const b = forget.cyCave
  let s = b.start({})
  for (let i = 0; i < 4; i++) s = b.act(s, 'five')
  near(b.now(s).sure, 100 * (1 - 1 / 2 ** 20), 0.001, 'twenty rounds')
  s = b.act(s, 'who', 'Ruben')
  for (let i = 0; i < 6; i++) s = b.act(s, 'five')
  assert.equal(b.now(s).caught, 1)
})
test('keys that change: what a copied phone can still open, with each key followed by hand', () => {
  for (const way of ['one', 'chain', 'both'])
    for (let at = 1; at <= 10; at++) {
      // What the thief knows from the phone at message `at`
      let [root, secret, chain] = [false, -1, false]
      const open = []
      for (let m = 1; m <= 10; m++) {
        const turn = Math.floor((m - 1) / 2),
          ana = turn % 2 === 0,
          fresh = (m - 1) % 2 === 0
        // Each new turn mixes in a secret of the one who writes and the last one of the other person.
        if (fresh && way === 'both') {
          root = root && (ana ? secret === turn : secret === turn - 1)
          chain = root
        }
        if (m === at) [root, chain, secret] = [true, true, ana ? turn : turn - 1]
        if (way === 'one' || chain) open.push(m - 1)
      }
      assert.deepEqual(forget.readable({ way, at }), open, way + ' ' + at)
    }
})
test('six wishes: everything can work with almost nothing in the files', () => {
  const b = forget.cyForget
  const best = []
  for (let n = 0; n < 3 ** 6; n++) {
    const now = b.now({ ways: range(6).map((i) => Math.floor(n / 3 ** i) % 3) })
    if (now.works === 6) best.push(now.loot)
  }
  assert.equal(Math.min(...best), 1)
  assert.equal(best.filter((x) => x === 1).length, 1)
})
