import assert from 'node:assert/strict'
import test from 'node:test'
import { dice, range, shuffled } from '../src/structures/bench.ts'
import * as cellar from '../src/structures/sims/cellar.ts'
import * as chain from '../src/structures/sims/chain.ts'
import * as counter from '../src/structures/sims/counter.ts'
import * as groups from '../src/structures/sims/groups.ts'
import * as letters from '../src/structures/sims/letters.ts'
import * as level from '../src/structures/sims/level.ts'
import * as locker from '../src/structures/sims/locker.ts'
import * as map from '../src/structures/sims/map.ts'
import * as nearly from '../src/structures/sims/nearly.ts'
import * as shelf from '../src/structures/sims/shelf.ts'
import * as stretch from '../src/structures/sims/stretch.ts'
import * as treeSims from '../src/structures/sims/tree.ts'
import * as urgent from '../src/structures/sims/urgent.ts'
import * as where from '../src/structures/sims/where.ts'
import * as work from '../src/structures/sims/work.ts'
import * as tree from '../src/structures/tree.ts'

// The structures behind the simulators of this course. Each one is asked many random things, and a second,
// slower way has to give the same answer: a sorted list, plain counting, or trying everything.
const sum = (a) => a.reduce((x, y) => x + y, 0)
const near = (a, b, by, say = '') => assert(Math.abs(a - b) <= by, `${say} ${a} isn’t close to ${b}`)
const sorted = (a) => [...a].sort((x, y) => x - y)
const mixed = (n, seed) => shuffled(range(n), dice(seed))

test('memory: records have no gap that the rules don’t ask for', () => {
  for (const fields of [
    ['letter', 'number'],
    ['number', 'letter', 'address'],
    ['letter', 'letter', 'number'],
  ]) {
    const cells = where.pack(fields)
    const wide = Math.max(...fields.map((f) => where.bytes[f]))
    assert.equal(cells.length % wide, 0)
    fields.forEach((f, i) => {
      const own = cells.flatMap((c, at) => (c.of === i ? [at] : []))
      assert.equal(own.length, where.bytes[f])
      assert.equal(own[0] % where.bytes[f], 0, f + ' begins at a wrong address')
      assert.equal(own.at(-1) - own[0], own.length - 1)
    })
  }
  // The largest first is never worse than any other order.
  const orders = (a) =>
    a.length ? a.flatMap((x, i) => orders(a.toSpliced(i, 1)).map((o) => [x, ...o])) : [[]]
  const all = orders(['letter', 'number', 'letter', 'address']).map((o) => where.pack(o).length)
  assert.equal(where.pack(['address', 'number', 'letter', 'letter']).length, Math.min(...all))
})
test('memory: rows use a whole handful, and columns waste it', () => {
  // 64 cells come in eight handfuls. Column by column, each look needs another one, until all eight fit.
  for (const hold of range(8)) {
    assert.equal(where.walked('rows', hold + 1), 8)
    assert.equal(where.walked('columns', hold + 1), hold === 7 ? 8 : 64)
  }
})
test('shelves: doubling moves less than twice as much as there is, and one by one moves half a square', () => {
  for (const n of [1, 2, 3, 17, 100, 1000, 1025]) {
    const double = shelf.growth('double', n)
    assert(double.moved < 2 * n && double.room >= n && double.room < 2 * Math.max(n, 1) + 1)
    assert.equal(sum(double.costs), n + double.moved)
    assert.equal(shelf.growth('one', n).moved, (n * (n - 1)) / 2)
    assert(shelf.growth('half', n).moved <= 3 * n)
  }
  // Three coins for each thing are always enough, and two aren’t.
  const low = (pay) => {
    let s = { n: 0, room: 1, jar: 0, pay, low: 0, paid: 0, last: 0 }
    for (const _ of range(300)) s = shelf.enter(s)
    return s.low
  }
  assert(low(3) >= 0 && low(2) < 0)
})
test('shelves: giving back at a half goes back and forth, at a quarter it doesn’t', () => {
  const trouble = (rule) => {
    let s = { n: 8, room: 8, rule, moved: 0, last: 0, log: '' }
    for (const i of range(40)) {
      s = shelf.change(s, i % 2 ? -1 : 1)
      assert(s.n <= s.room)
    }
    return s.moved
  }
  assert(trouble('half') >= 8 * 39)
  assert.equal(trouble('quarter'), 8)
})
test('chains: the quick finger meets the slow one exactly when there’s a ring', () => {
  for (const tail of range(9))
    for (const ring of range(9)) {
      if (!tail && !ring) continue
      let s = { tail, ring, slow: 0, fast: 0, steps: 0, met: false }
      for (let i = 0; i < 40 && !s.met; i++) s = chain.stride(s)
      assert.equal(s.met, ring > 0, `${tail} ${ring}`)
      // It never takes more steps than there are pieces.
      if (ring) assert(s.steps <= tail + ring)
    }
})
test('chains: free places and used places never mix', () => {
  let s = { things: ['a', 'b', 'c', 'd', 'e'], next: [1, 2, 3, 4, -1], first: 0, free: -1, put: 0 }
  const roll = dice(4)
  for (const _ of range(200)) {
    const used = chain.walkFree(s, s.first)
    s =
      roll() < 0.5 && used.length > 1
        ? chain.freed(s, used[Math.floor(roll() * used.length)])
        : chain.taken(s)
    const [now, free] = [chain.walkFree(s, s.first), chain.walkFree(s, s.free)]
    assert.deepEqual(sorted([...now, ...free]), range(5))
    for (const i of free) assert.equal(s.things[i], null)
    for (const i of now) assert(s.things[i])
  }
})
test('waiting lines: nobody gets lost at noon', () => {
  for (const rule of Object.keys(counter.rules))
    for (const come of [3, 5, 8]) {
      const r = counter.noon({ rule, come, room: 20 })
      // Everybody is served, was sent away, has waited too long, or is still waiting for at most ten minutes.
      const known = r.happy + r.away + r.late + r.gone
      assert(known <= 60 * come && known >= 60 * come - 11 * come, `${rule} ${come}: ${known}`)
      assert(r.happy + r.late <= 60 * counter.ABLE)
      if (rule === 'room') assert(Math.max(...r.lengths) <= 20)
    }
})
test('lockers: the birthday number, the looks, and the formulas from the books', () => {
  assert(locker.chanceOfTwo(22) < 0.5 && locker.chanceOfTwo(23) > 0.5)
  near(locker.chanceOfTwo(23), 0.5073, 0.0001)
  assert.equal(
    locker.numberOf('hat'),
    'hat'.charCodeAt(0) * 961 + 'hat'.charCodeAt(1) * 31 + 'hat'.charCodeAt(2),
  )
  // In strings of 0, 1, 2 and 3 things, the six things take 1, 1+2 and 1+2+3 looks.
  assert.equal(locker.looksOn([0, 1, 2, 3]), (1 + 3 + 6) / 6)
  // Knuth: ½(1 + 1/(1 − α)) looks for a hit, and ½(1 + 1/(1 − α)²) for a miss
  for (const full of [25, 50, 75]) {
    const a = full / 100
    const many = range(12).map((seed) => locker.measure(full, 'next', seed + 1))
    const mean = (k) => sum(many.map((m) => m[k])) / many.length
    near(mean('hit') / ((1 + 1 / (1 - a)) / 2), 1, 0.12, full + '% hit')
    near(mean('miss') / ((1 + 1 / (1 - a) ** 2) / 2), 1, 0.3, full + '% miss')
    const string = range(12).map((seed) => locker.measure(full, 'string', seed + 1).hit)
    near(sum(string) / 12, 1 + a / 2, 0.06, full + '% strings')
  }
})
test('lockers: every way through the crowd visits places inside the table', () => {
  for (const way of Object.keys(locker.ways))
    for (const who of range(200)) {
      const seen = range(locker.PLACES).map((i) => locker.visit(way, who, i))
      assert(seen.every((p) => Number.isInteger(p) && p >= 0 && p < locker.PLACES))
      assert.equal(seen[0], who % locker.PLACES)
      // One after the other and an own step reach every place. Jumping may miss some.
      if (way !== 'jump') assert.equal(new Set(seen).size, locker.PLACES, way + ' ' + who)
    }
})
test('lockers: moving a few at a time gets everybody over, and no day is long', () => {
  const [once, slowly] = [work.moving({ each: 1, all: true }), work.moving({ each: 2, all: false })]
  assert.equal(sum(once.work), work.COME + 8 + 16 + 32 + 64)
  // At 64 things, the table moved for the last time. Since then, eight days with two of them each.
  assert.deepEqual([once.left, slowly.left], [0, 64 - 8 * 2])
  const short = range(5).map((n) => work.moving({ each: n + 1, all: false }))
  assert(short.every((r, n) => r.left === 64 - 8 * (n + 1) && Math.max(...r.work) === n + 2))
  assert.equal(Math.max(...slowly.work), 3)
  assert(Math.max(...once.work) >= 65)
  assert.equal(sum(once.work), sum(slowly.work) + slowly.left)
})
test('trees: they find, keep and give back the same as a sorted list', () => {
  for (const seed of range(30)) {
    const roll = dice(seed)
    let t = null,
      own = []
    for (const _ of range(80)) {
      const n = Math.floor(roll() * 50)
      if (roll() < 0.6) {
        t = tree.plant(t, n)
        own = sorted(new Set([...own, n]))
      } else {
        t = tree.cut(t, n)
        own = own.filter((x) => x !== n)
      }
      assert.deepEqual(tree.inOrder(t), own)
      assert.equal(tree.size(t), own.length)
      assert.equal(!!tree.find(t, n), own.includes(n))
    }
    const [a, b] = sorted([Math.floor(roll() * 50), Math.floor(roll() * 50)])
    const r = treeSims.between(t, a, b)
    assert.deepEqual(
      r.hits,
      own.filter((n) => n >= a && n <= b),
    )
    // Nobody is asked twice, and at most the two edges of the range are asked for nothing.
    assert.equal(new Set(r.asked).size, r.asked.length)
    assert(r.asked.length <= r.hits.length + 2 * tree.height(t))
  }
})
test('trees: four walks that see everybody, and turning never changes the order', () => {
  const t = tree.grow(mixed(25, 3))
  for (const how of Object.keys(treeSims.walks))
    assert.deepEqual(sorted(treeSims.order(t, how)), range(25))
  assert.deepEqual(treeSims.order(t, 'between'), range(25))
  // The order in which the floors are read grows the same tree again. So does “me first”.
  for (const how of ['before', 'floors']) assert.deepEqual(tree.grow(treeSims.order(t, how)), t)
  assert.deepEqual(tree.inOrder(tree.turnLeft(t)), range(25))
  assert.deepEqual(tree.inOrder(tree.turnRight(t)), range(25))
  for (const k of range(25)) {
    const up = level.lift(t, k)
    assert.deepEqual(tree.inOrder(up), range(25))
    assert.equal(tree.way(up, k).length, Math.max(1, tree.way(t, k).length - 1))
    assert.deepEqual(tree.way(level.splay(t, k), k), [k])
    assert.deepEqual(tree.inOrder(level.splay(t, k)), range(25))
  }
})
test('balanced trees: never more than 1.45 times as high as the lowest one', () => {
  for (const seed of range(8))
    for (const keys of [range(200), mixed(200, seed), range(200).reverse()]) {
      let t = null
      for (const k of keys) {
        t = tree.plant(t, k)
        // From the bottom up, until nobody leans any more
        for (let n = level.crooked(t); n; n = level.crooked(t)) t = tree.at(t, n.key, level.straighten)
      }
      assert.deepEqual(tree.inOrder(t), range(200))
      assert(tree.height(t) <= 1.45 * Math.log2(202), String(tree.height(t)))
    }
  // Each of the four ways to lean ends with 20 at the top.
  for (const keys of Object.values(level.kinds)) {
    const t = level.straighten(tree.grow(keys))
    assert.deepEqual([t.key, t.left.key, t.right.key], [20, 10, 30])
  }
})
test('drawers with two numbers are red-black trees in disguise', () => {
  for (const seed of range(20)) {
    const keys = mixed(60, seed).slice(0, 20 + seed)
    const d = keys.reduce((d, k) => (d ? level.add(d, k) : { keys: [k], kids: [] }), null)
    const t = level.colored(d)
    assert.deepEqual(tree.inOrder(t), sorted(keys))
    const red = []
    const visit = (n) => n && (n.color === 'red' && red.push(n.key), visit(n.left), visit(n.right))
    visit(t)
    const r = level.rules(t, red)
    assert(r.root && r.even && !r.pairs.length, JSON.stringify(r))
    assert.equal(r.ways[0], level.floors(d))
    assert(tree.height(t) <= 2 * level.floors(d))
  }
})
test('dice trees: the highest roll is at the top everywhere', () => {
  const heights = range(40).map((seed) => {
    const t = level.treap(range(100), dice(seed))
    assert.deepEqual(tree.inOrder(t), range(100))
    const visit = (n) => {
      for (const k of [n.left, n.right]) if (k) (assert(k.note <= n.note), visit(k))
    }
    visit(t)
    return tree.height(t)
  })
  // A random tree with 100 numbers is about 13 high. A chain would be 100.
  near(sum(heights) / 40, 13, 3)
})
test('express lanes: a ride finds every stop, and ends at the right place', () => {
  for (const seed of range(30)) {
    const high = level.lanes(seed, 0.5)
    for (const wanted of level.stops) {
      const { path } = level.ride(high, wanted)
      assert.equal(level.stops[path.at(-1)[1]], wanted)
      // It only goes down, and never takes a lane that the stop doesn’t have.
      for (const [i, [lane, at]] of path.entries()) {
        assert(high[at] > lane)
        if (i) assert(lane <= path[i - 1][0])
      }
    }
  }
})
test('heaps: whoever is next is always the smallest', () => {
  for (const seed of range(30)) {
    const roll = dice(seed)
    let a = []
    const own = []
    for (const _ of range(120)) {
      if (roll() < 0.6 || !a.length) {
        const n = Math.floor(roll() * 99)
        a = urgent.climb([...a, n], a.length).a
        own.push(n)
      } else {
        const least = Math.min(...own)
        assert.equal(a[0], least)
        own.splice(own.indexOf(least), 1)
        const end = a.at(-1)
        a = a.slice(0, -1)
        if (a.length) a = urgent.sink([end, ...a.slice(1)], 0).a
      }
      assert(urgent.good(a))
      assert.deepEqual(sorted(a), sorted(own))
    }
    for (const way of Object.keys(urgent.ways)) {
      let b = []
      const own = []
      for (const _ of range(40)) {
        const n = roll() < 0.6 || !b.length ? Math.floor(roll() * 99) : null
        const r = urgent.care(way, b, n)
        b = r.a
        if (n !== null) own.push(n)
        else {
          assert.equal(r.out, Math.min(...own), way)
          own.splice(own.indexOf(r.out), 1)
        }
      }
    }
  }
})
test('heaps: from the bottom, a heap costs less than one step for each thing', () => {
  for (const order of Object.keys(urgent.piles))
    for (const n of [7, 31, 63]) {
      const [down, up] = [urgent.build(order, n, false), urgent.build(order, n, true)]
      assert(urgent.good(down.a) && urgent.good(up.a))
      assert(down.swaps < n, `${order} ${n}: ${down.swaps}`)
    }
  const all = mixed(300, 9)
  for (const k of [1, 3, 10]) assert.deepEqual(sorted(urgent.best(k, all).a), range(300).slice(-k))
  assert.equal(urgent.middle([3, 1], [5]), 3)
  assert.equal(urgent.middle([3], [6]), 4.5)
})
test('words: a tree of letters answers like a list of words', () => {
  const words = Object.keys(letters.wanted)
  const t = letters.trie(words)
  const ends = (n, all = []) => {
    if (n.end) all.push(n.id.slice(1))
    n.kids.forEach((k) => ends(k, all))
    return all
  }
  assert.deepEqual(ends(t), [...words].sort())
  // One node for each beginning, and one for the top
  const beginnings = new Set(words.flatMap((w) => range(w.length + 1).map((i) => w.slice(0, i))))
  assert.equal(letters.count(t), beginnings.size)
  const tight = letters.squeeze(t)
  const spelled = (n, before = '', all = []) => {
    const now = n.id === '^' ? '' : before + n.text
    if (n.end) all.push(now)
    n.kids.forEach((k) => spelled(k, now, all))
    return all
  }
  assert.deepEqual(spelled(tight), [...words].sort())
  // Squeezed, it never has more than two nodes for each word.
  assert(letters.count(tight) <= 2 * words.length)
  for (const b of beginnings)
    assert.deepEqual([...letters.suggest(b)].sort(), words.filter((w) => w.startsWith(b)).sort())
})
test('words: sorted endings find a piece as often as a plain search', () => {
  for (const text of ['umbrella', 'bananarama', 'a tram to the tram depot'])
    for (const from of range(text.length))
      for (const size of [1, 2, 3]) {
        const piece = text.slice(from, from + size)
        const times = range(text.length).filter((i) => text.startsWith(piece, i)).length
        const r = letters.seek(text, piece)
        assert.equal(r.found, times, `${text}: ${piece}`)
        assert(r.looks <= Math.ceil(Math.log2(text.length + 1)))
      }
  assert.equal(letters.seek('umbrella', 'zoo').found, 0)
})
test('words: the longest rule wins, and a letter in pieces stays the same text', () => {
  for (const n of range(16)) {
    const bits = n.toString(2).padStart(4, '0')
    const fits = Object.keys(letters.rules).filter((r) => bits.startsWith(r))
    assert.equal(
      letters.route(bits).at(-1),
      fits.reduce((a, b) => (b.length > a.length ? b : a)),
    )
  }
  const pieces = [
    [false, 0, 4],
    [true, 0, 7],
    [false, 4, 14],
  ]
  const full = (p) => letters.textOf({ added: 'really ', pieces: p })
  assert.equal(full(pieces), 'One really black umbrella')
  for (const at of range(26)) {
    const [left, right] = letters.cutAt(pieces, at)
    assert.equal(full(left), full(pieces).slice(0, at))
    assert.equal(full(right), full(pieces).slice(at))
  }
})
test('stretches: totals, ladders, floors and stickers agree with adding up', () => {
  for (const seed of range(12)) {
    const roll = dice(seed + 50)
    const a = range(16).map(() => 1 + Math.floor(roll() * 9))
    const [t, f, top] = [stretch.totals(a), stretch.fenwick(a), stretch.stickers(a)]
    for (const from of range(16))
      for (let to = from; to < 16; to++) {
        const part = a.slice(from, to + 1)
        assert.equal(t[to + 1] - t[from], sum(part))
        const upTo = (i) => sum(stretch.down(i).map((k) => f[k - 1]))
        assert.equal(upTo(to + 1) - upTo(from), sum(part))
        const two = stretch.two(from, to)
        assert.equal(Math.min(top[two.k][two.left], top[two.k][two.right]), Math.min(...part))
        const { whole } = stretch.cover(16, from, to)
        // At most two pieces for each floor
        assert(whole.length <= 8)
        for (const [kind, want] of [
          ['sum', sum(part)],
          ['most', Math.max(...part)],
          ['least', Math.min(...part)],
        ]) {
          const floors = stretch.floors(a, kind)
          assert.equal(
            whole.map((i) => floors[i]).reduce((x, y) => stretch.join(kind, x, y)),
            want,
          )
        }
      }
    // A change climbs the ladder, and everything still adds up.
    const day = Math.floor(roll() * 16)
    for (const i of stretch.up(day + 1, 16)) f[i - 1] += 5
    a[day] += 5
    assert.deepEqual(f, stretch.fenwick(a))
  }
})
test('stretches: fields, notes for later and visits agree with counting', () => {
  const c = stretch.corners(stretch.field)
  const [rows, columns] = [stretch.field.length, stretch.field[0].length]
  for (const r of range(rows))
    for (let r2 = r; r2 < rows; r2++)
      for (const k of range(columns))
        for (let k2 = k; k2 < columns; k2++)
          assert.equal(
            c[r2 + 1][k2 + 1] - c[r][k2 + 1] - c[r2 + 1][k] + c[r][k],
            sum(stretch.field.slice(r, r2 + 1).flatMap((line) => line.slice(k, k2 + 1))),
          )
  // A note on a floor counts for every day below it.
  const notes = range(16).map(() => 0)
  const { whole } = stretch.cover(8, 2, 6)
  for (const i of whole) notes[i] += 3
  assert.deepEqual(
    range(8).map((day) => stretch.truth({ a: range(8).map(() => 1), notes }, day)),
    range(8).map((day) => (day >= 2 && day <= 6 ? 4 : 1)),
  )
  const roll = dice(77)
  const all = range(20)
    .map(() => Math.floor(roll() * 40))
    .sort((a, b) => a - b)
    .map((from) => [from, from + 1 + Math.floor(roll() * 12)])
  const t = stretch.visits(all)
  for (const time of range(55)) {
    const inside = all.filter(([a, b]) => a <= time && time <= b).length
    const strictly = all.filter(([a, b]) => a <= time && time < b).length
    assert([inside, strictly].includes(stretch.here(t, time).here.length), String(time))
  }
})
test('maps: the heap finds the shortest way, and the line finds the fewest stops', () => {
  const trips = []
  const walk = (at, seen, minutes) => {
    if (at === 'Museum') return void trips.push([minutes, seen.length - 1])
    for (const [a, b, m] of map.roads) {
      const to = a === at ? b : b === at ? a : null
      if (to && !seen.includes(to)) walk(to, [...seen, to], minutes + m)
    }
  }
  walk('Depot', ['Depot'], 0)
  const end = (room) => {
    let s = map.begin(room)
    while (!s.came.Museum && map.nextUp(s)) s = map.visit(s)
    return s
  }
  assert.equal(end('heap').came.Museum.minutes, Math.min(...trips.map((t) => t[0])))
  assert.equal(map.route(end('line')).length - 1, Math.min(...trips.map((t) => t[1])))
  assert(end('pile').came.Museum)
})
test('maps: groups, packed lists and the order of the morning', () => {
  assert.equal(
    map.groups(
      ['a', 'b', 'c', 'd'],
      [
        ['a', 'b'],
        ['b', 'a'],
        ['c', 'd'],
      ],
    ),
    2,
  )
  const lists = [
    [
      ['B', 2],
      ['C', 1],
    ],
    [],
    [['A', 4]],
  ]
  const p = map.pack(lists)
  assert.deepEqual(p.begin, [0, 2, 2, 3])
  lists.forEach((l, i) =>
    assert.deepEqual(
      l,
      p.to.slice(p.begin[i], p.begin[i + 1]).map((to, k) => [to, p.minutes[p.begin[i] + k]]),
    ),
  )
  // The morning can be done: there’s always a task that waits for nothing.
  const left = new Set(Object.keys(map.tasks))
  while (left.size) {
    const free = [...left].filter((t) => !map.needs.some(([a, b]) => b === t && left.has(a)))
    assert(free.length)
    left.delete(free[0])
  }
})
test('groups: who belongs together, in every way of tying', () => {
  for (const seed of range(20)) {
    const roll = dice(seed)
    for (const smaller of [true, false]) {
      let boss = range(16)
      // The slow way: everybody carries the name of a group, and a whole group is renamed.
      let names = range(16)
      for (const _ of range(20)) {
        const [a, b] = [Math.floor(roll() * 16), Math.floor(roll() * 16)]
        boss = groups.join(boss, a, b, smaller)
        names = names.map((n) => (n === names[a] ? names[b] : n))
        const c = Math.floor(roll() * 16)
        const before = range(16).map((i) => groups.top(boss, i))
        boss = groups.squash(boss, c)
        assert.deepEqual(
          range(16).map((i) => groups.top(boss, i)),
          before,
        )
        for (const x of range(16))
          for (const y of range(16)) assert.equal(before[x] === before[y], names[x] === names[y])
      }
      assert.deepEqual(
        groups.sizes(boss),
        range(16).map((i) => (boss[i] === i ? names.filter((n) => n === names[i]).length : 0)),
      )
      if (smaller) assert(groups.deepest(boss) <= 4)
    }
  }
})
test('groups: clues about distances are only refused if they can’t be true', () => {
  const real = mixed(8, 5)
  const roll = dice(8)
  let s = { boss: range(8), off: range(8).map(() => 0) }
  for (const _ of range(40)) {
    const [a, b] = [Math.floor(roll() * 8), Math.floor(roll() * 8)]
    const next = groups.learn(s, a, b, real[b] - real[a])
    assert(next, 'a true clue was refused')
    s = next
  }
  for (const a of range(8))
    for (const b of range(8)) {
      const [[x, ax], [y, by]] = [groups.spot(s, a), groups.spot(s, b)]
      assert.equal(x, y)
      assert.equal(by - ax, real[b] - real[a])
      assert.equal(groups.learn(s, a, b, real[b] - real[a] + 1), null)
    }
})
test('switches and boxes: numbers are kept in the smallest way', () => {
  for (const n of [0, 1, 7, 255, 40000, 65535])
    assert.equal(groups.ones(n), [...n.toString(2)].filter((b) => b === '1').length)
  for (const entries of [1, 100, 4096, 4097, 30000, 65536])
    for (const runs of [1, 50, 2000, 20000]) {
      const b = groups.boxes(entries, runs)
      const best = b[groups.best(entries, runs)]
      // At 4,096 entries, a list and a row of switches are the same size.
      assert(best <= Math.min(b.list, b.bits, b.runs), `${entries} ${runs}`)
    }
})
test('water: the islands are the same as somebody would count on foot', () => {
  for (const seed of range(6)) {
    const roll = dice(seed + 3)
    const land = range(6).map(() => range(9).map(() => Math.floor(roll() * 10)))
    for (const water of range(10)) {
      const seen = new Set()
      let count = 0
      const walk = (r, c) => {
        if (!(land[r]?.[c] > water) || seen.has(r + ',' + c)) return
        seen.add(r + ',' + c)
        for (const [dr, dc] of [
          [0, 1],
          [1, 0],
          [0, -1],
          [-1, 0],
        ])
          walk(r + dr, c + dc)
      }
      for (const r of range(6))
        for (const c of range(9))
          if (land[r][c] > water && !seen.has(r + ',' + c)) {
            count++
            walk(r, c)
          }
      assert.equal(groups.islands(water, land).count, count)
    }
  }
})
test('lamps: nobody who was there is ever sent away, and false alarms follow the formula', () => {
  for (const [lamps, hands] of [
    [8, 3],
    [10, 7],
    [4, 2],
  ]) {
    const names = 2000
    const size = names * lamps
    const on = new Uint8Array(size)
    const spots = (who) => range(hands).map((k) => nearly.mix(who, k) % size)
    for (const i of range(names)) for (const p of spots('guest' + i)) on[p] = 1
    for (const i of range(names)) assert(spots('guest' + i).every((p) => on[p]))
    const wrong = range(20000).filter((i) => spots('stranger' + i).every((p) => on[p])).length / 200
    near(wrong, nearly.alarms(lamps, hands), 0.25 * nearly.alarms(lamps, hands) + 0.15, lamps + ' lamps')
  }
  // Each of the two homes of a fingerprint leads to the other.
  for (const home of range(8))
    for (let print = 10; print < 100; print++) {
      const other = nearly.otherHome(home, print)
      assert(other !== home && other >= 0 && other < 8)
      assert.equal(nearly.otherHome(other, print), home)
    }
})
test('guesses: a crowd, two bags and the loudest callers', () => {
  // With 64 groups, the error is about 13 percent. The average of many crowds has to be much closer.
  const off = range(30).map((seed) => nearly.guessCrowd(nearly.crowd(3000, 64, seed)) / 3000)
  near(sum(off) / 30, 1, 0.06, 'crowd')
  const one = range(40).map((i) => 'thing' + i),
    two = range(40).map((i) => 'thing' + (i + 20))
  near(nearly.truly(one, two), 100 / 3, 0.001)
  const same = range(600).filter((k) => nearly.smallest(one, k) === nearly.smallest(two, k)).length / 6
  near(same, 100 / 3, 6, 'bags')
  // Misra and Gries: with k counters, nobody who called more than n/(k + 1) times can be missing.
  for (const order of Object.values(nearly.orders))
    for (const counters of [1, 2, 3, 4]) {
      let held = []
      for (const who of order) [held] = nearly.hear(held, who, counters)
      for (const who of new Set(order)) {
        const real = [...order].filter((w) => w === who).length
        const noted = held.find(([w]) => w === who)?.[1] ?? 0
        assert(noted <= real && noted >= real - order.length / (counters + 1), `${who} ${counters}`)
      }
    }
})
test('a fair hand: everybody has the same chance, and the two unfair rules show', () => {
  const roll = dice(31),
    rounds = 12000
  const kept = (rule) => {
    const times = range(12).map(() => 0)
    for (const _ of range(rounds)) for (const n of nearly.oneRound(rule, roll)) times[n - 1]++
    return times.map((t) => t / rounds)
  }
  for (const share of kept('fair')) near(share, 0.25, 0.02)
  assert.deepEqual(kept('first').slice(0, 4), [1, 1, 1, 0])
  // The first one has to survive nine rounds in which it goes with a chance of one in six.
  const half = kept('half')
  near(half.at(-1), 0.5, 0.02)
  near(half[0], (5 / 6) ** 9, 0.02)
})
test('the cellar: drawers stay half full, level and sorted', () => {
  for (const most of [2, 3, 4, 5])
    for (const seed of range(8)) {
      const keys = mixed(80, seed)
      let s = { root: { id: 0, keys: [], kids: [] }, most, next: 1, last: '' }
      for (const [i, k] of keys.entries()) {
        s = cellar.putIn(s, k)
        assert.deepEqual(cellar.inside(s.root), sorted(keys.slice(0, i + 1)))
      }
      const floors = new Set()
      const visit = (d, floor) => {
        assert(d.keys.length <= most && d.keys.length >= (floor ? Math.floor(most / 2) : 1))
        if (!d.kids.length) return void floors.add(floor)
        assert.equal(d.kids.length, d.keys.length + 1)
        d.kids.forEach((k) => visit(k, floor + 1))
      }
      visit(s.root, 0)
      assert.equal(floors.size, 1)
      assert.equal(cellar.deep(s.root), [...floors][0] + 1)
    }
  for (const [things, keys, floors] of [
    [1e6, 1, 20],
    [1e9, 255, 4],
    [999_999, 99, 3],
    [255, 255, 1],
  ])
    assert.equal(cellar.floorsFor(things, keys), floors)
})
test('the cellar: piles of the same size join like the digits of a number', () => {
  const after = (rule, n) =>
    range(n).reduce((s) => cellar.addPile(s), { rule, piles: [], written: 0, at: 0 })
  for (const n of range(33)) {
    const twins = after('twins', n)
    assert.deepEqual(
      twins.piles.map((p) => p / 4),
      range(6)
        .filter((i) => (n >> i) & 1)
        .map((i) => 2 ** i),
    )
    for (const rule of ['never', 'always', 'twins']) assert.equal(sum(after(rule, n).piles), 4 * n)
    assert.equal(after('never', n).written, 4 * n)
  }
  // Each thing is written once, and once more on each of the five floors of 32 piles.
  assert.equal(after('twins', 32).written, 4 * 32 * 6)
  assert.equal(after('always', 32).written, 4 * 32 + 4 * (sum(range(33)) - 1))
})
test('the cellar: squares hold every dot once, and the neighbors are the real ones', () => {
  for (const seed of range(10)) {
    const roll = dice(seed + 1)
    const dots = range(60).map(() => ({ x: 1 + roll() * 98, y: 1 + roll() * 98 }))
    const leaves = cellar.corners4(cellar.cut(dots))
    assert.deepEqual(sorted(leaves.flatMap((q) => q.dots)), range(60))
    near(sum(leaves.map((q) => q.w * q.w)), 10000, 0.01)
    for (const q of leaves)
      for (const i of q.dots)
        assert(dots[i].x >= q.x && dots[i].x <= q.x + q.w && dots[i].y >= q.y && dots[i].y <= q.y + q.w)
    for (const who of range(60)) {
      const r = cellar.nearby(dots, who)
      const real = range(60).filter(
        (i) => i !== who && Math.hypot(dots[i].x - dots[who].x, dots[i].y - dots[who].y) <= 11,
      )
      assert.deepEqual(sorted(r.near), real)
    }
  }
})
test('the cellar: with more keys, more gets done, and nobody shares a key', () => {
  const day = (people, keys) => {
    let s = {
      people,
      keys,
      tick: 0,
      hands: range(people).map((i) => ({ at: i % 8, left: 3 })),
      done: 0,
      waited: 0,
    }
    for (const _ of range(300)) {
      const next = cellar.tick(s)
      // Each key is used by at most one person at a time.
      const busy = next.hands.filter((h, i) => h !== s.hands[i]).length
      assert(busy <= keys)
      assert.equal(busy + next.waited - s.waited, people)
      s = next
    }
    return s.done
  }
  assert.equal(day(6, 1), 100)
  assert(day(6, 8) > 2.5 * day(6, 1))
  assert.equal(day(1, 8), 100)
})
