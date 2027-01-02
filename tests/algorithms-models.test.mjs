import assert from 'node:assert/strict'
import test from 'node:test'
import * as after from '../src/algorithms/sims/after.ts'
import * as apart from '../src/algorithms/sims/apart.ts'
import * as count from '../src/algorithms/sims/count.ts'
import * as greedy from '../src/algorithms/sims/greedy.ts'
import * as half from '../src/algorithms/sims/half.ts'
import * as mirror from '../src/algorithms/sims/mirror.ts'
import * as notes from '../src/algorithms/sims/notes.ts'
import * as quick from '../src/algorithms/sims/quick.ts'
import * as quickest from '../src/algorithms/sims/quickest.ts'
import * as rooms from '../src/algorithms/sims/rooms.ts'
import * as search from '../src/algorithms/sims/search.ts'
import * as sort from '../src/algorithms/sims/sort.ts'
import * as trick from '../src/algorithms/sims/trick.ts'
import * as undo from '../src/algorithms/sims/undo.ts'
import { dice, range, shuffled } from '../src/structures/bench.ts'
import { buttons } from './bench-play.mjs'

// The algorithms behind the simulators of this course. Every answer is found a second time, in a slower
// way that’s hard to get wrong: trying everything, plain counting, or a formula from a textbook.
const sum = (a) => a.reduce((x, y) => x + y, 0)
const sorted = (a) => [...a].sort((x, y) => x - y)
const mixed = (n, seed) => shuffled(range(n), dice(seed)).map((i) => i + 1)
const orders = (a) =>
  a.length ? a.flatMap((x, i) => orders(a.toSpliced(i, 1)).map((o) => [x, ...o])) : [[]]
const groupsOf = (a) => range(2 ** a.length).map((bits) => a.filter((_, i) => (bits >> i) & 1))
const inversions = (a) => sum(a.map((x, i) => a.slice(i + 1).filter((y) => y < x).length))
// In how many circles do the cards have to move? Each circle saves one swap.
const circles = (a) => {
  const to = sorted(a),
    seen = new Set()
  return a.filter((x) => {
    const fresh = !seen.has(x)
    for (let y = x; !seen.has(y); y = to[a.indexOf(y)]) seen.add(y)
    return fresh
  }).length
}
// Every combination of the choices above a simulator
const settings = (b, set = {}) =>
  (b.above?.(b.start(set)) ?? []).reduce(
    (all, c) =>
      'pick' in c
        ? all.flatMap((s) => c.options.map(([v]) => b.act(s, c.pick, v)))
        : 'turn' in c
          ? all.flatMap((s) => [s, b.act(s, c.turn, !c.on)])
          : 'slide' in c
            ? all.flatMap((s) =>
                range(Math.floor((c.max - (c.min ?? 0)) / (c.step ?? 1)) + 1).map((i) =>
                  b.act(s, c.slide, (c.min ?? 0) + i * (c.step ?? 1)),
                ),
              )
            : all,
    [b.start(set)],
  )
const finish = (b, s) => {
  for (let i = 0; i < 5000 && b.more(s); i++) s = b.act(s, 'step')
  assert(!b.more(s), 'never ends')
  return s
}
const cards = (b, s) =>
  b
    .scene(s)
    .parts.filter((p) => p.cards)
    .map((p) => p.cells.map((c) => c.text))
const numbers = (b, s) => cards(b, s).map((row) => row.filter(Boolean).map(Number))
const press = (b, s, name) => {
  const e = buttons(b, s).find((x) => x.name === name || x.name.startsWith(name))
  assert(e, `no “${name}” in ${buttons(b, s).map((x) => x.name)}`)
  return e.press()
}
// The fewest moves until `done`, by looking at everything that can be reached
const fewest = (start, moves, done) => {
  const seen = new Set([JSON.stringify(start)])
  for (let line = [start], n = 0; line.length; n++) {
    if (line.some(done)) return n
    line = line.flatMap(moves).filter((s) => {
      const k = JSON.stringify(s)
      return !seen.has(k) && seen.add(k)
    })
  }
}

test('the card trick works for all 21 cards, and after three rounds', () => {
  const b = trick.alPiles
  for (const card of range(21)) {
    for (const [place, at] of [
      ['top', 0],
      ['middle', 10],
      ['bottom', 20],
    ]) {
      let s = b.act(b.start({}), 'place', place)
      const mine = s.deck[card]
      for (const _ of range(3)) {
        const pile = range(3).find((p) => s.deck.filter((_, i) => i % 3 === p).includes(mine))
        const piles = range(3).map((p) => s.deck.filter((_, i) => i % 3 === p))
        const others = piles.filter((_, p) => p !== pile)
        const deck =
          place === 'top'
            ? [piles[pile], ...others]
            : place === 'middle'
              ? [others[0], piles[pile], others[1]]
              : [...others, piles[pile]]
        s = { ...s, deck: deck.flat() }
      }
      assert.equal(s.deck.indexOf(mine), at, `${mine} to the ${place}`)
    }
  }
})
test('the missing card is found in each of the three ways, and the largest squares fit', () => {
  for (const s of settings(trick.alMissing)) {
    const end = trick.alMissing.now(finish(trick.alMissing, s))
    assert.equal(end.found, 1)
    if (s.way === 'sum') assert(end.looks <= end.cards && end.keeps === 1)
  }
  for (const s of settings(trick.alSquares)) {
    const divides = range(21).filter((d) => d && !(s.long % d) && !(s.high % d))
    const end = trick.alSquares.now(finish(trick.alSquares, s))
    assert.equal(end.tile, Math.max(...divides, s.long === 21 && s.high === 21 ? 21 : 1))
  }
})
test('each way of sorting ends in order, with exactly as much work as the theory says', () => {
  const inOrder = (b, s) => {
    const before = numbers(b, s).flat(),
      end = finish(b, s)
    assert.deepEqual(numbers(b, end).at(0) ?? [], sorted(before), JSON.stringify(s))
    return { before, now: b.now(end) }
  }
  for (const s of settings(sort.alSelect)) {
    const { before, now } = inOrder(sort.alSelect, s)
    assert.equal(now.looks, (before.length * (before.length - 1)) / 2)
    assert.equal(now.swaps, before.length - circles(before))
  }
  for (const s of settings(sort.alBubble)) {
    const { before, now } = inOrder(sort.alBubble, s)
    assert.equal(now.swaps, inversions(before))
  }
  for (const s of settings(sort.alShell)) {
    const bars = (x) =>
      sort.alShell
        .scene(x)
        .parts.flatMap((p) => (p.bars ?? p.cells ?? []).map((c) => +(c.value ?? c.text)))
    const before = bars(s),
      end = finish(sort.alShell, s)
    assert.deepEqual(bars(end), sorted(before))
    // The same with a few lines of our own
    const a = [...before]
    let looks = 0
    for (const gap of s.gaps.split(',').map(Number))
      for (let i = gap; i < a.length; i++)
        for (let k = i; k >= gap; k -= gap) {
          looks++
          if (a[k - gap] <= a[k]) break
          ;[a[k - gap], a[k]] = [a[k], a[k - gap]]
        }
    assert.equal(sort.alShell.now(end).looks, looks)
  }
  const s = sort.alCycles.start({})
  assert.equal(s.trunks.length - circles(s.trunks), 5)
})
test('the crossings are the pairs that are the wrong way around', () => {
  let s = sort.alMess.start({})
  const r = dice(5)
  for (const _ of range(60)) {
    const all = buttons(sort.alMess, s)
    s = all[Math.floor(r() * all.length)].press()
    assert.equal(sort.alMess.now(s).crossings, inversions(s.cards))
  }
})
test('merging needs as many comparisons as a merge sort of our own', () => {
  let looks
  const merge = (a, b) => {
    const out = []
    while (a.length && b.length) {
      looks++
      out.push(b[0] < a[0] ? b.shift() : a.shift())
    }
    return [...out, ...a, ...b]
  }
  const split = (a) =>
    a.length < 2 ? [...a] : merge(split(a.slice(0, a.length >> 1)), split(a.slice(a.length >> 1)))
  for (const [deck, a] of Object.entries({
    mixed: [5, 2, 7, 1, 8, 3, 6, 4],
    sorted: range(8).map((i) => i + 1),
    back: range(8).map((i) => 8 - i),
  })) {
    looks = 0
    split(a)
    const end = finish(half.alSplit, half.alSplit.act(half.alSplit.start({}), 'deck', deck))
    assert.equal(half.alSplit.now(end).looks, looks, deck)
    const whole = half.alSplit.scene(end).parts[0].nodes.find((n) => n.id === 'a').text
    assert.equal(whole, sorted(a).join(' '))
  }
  for (const s of settings(half.alRuns)) {
    const end = half.alRuns.now(finish(half.alRuns, s))
    const runs = { parts: 3, mixed: 7 }[s.deck]
    assert.equal(end.rounds, Math.ceil(Math.log2(s.from === 'one' ? 12 : runs)), JSON.stringify(s))
  }
  for (const s of settings(half.alTaste))
    assert.equal(half.alTaste.now(finish(half.alTaste, s)).pairs, inversions(half.tastes[s.who]))
})
test('halving problems: small multiplications, the closest stars, and work on each floor', () => {
  for (const s of settings(half.alThree)) {
    const { digits, small } = half.alThree.now(s)
    assert.equal(small, Number(s.way) ** Math.log2(digits))
  }
  const far = half.stars.flatMap((a, i) =>
    half.stars.slice(i + 1).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])),
  )
  assert.equal(far.length, 190)
  for (const s of settings(half.alStars)) {
    const found = Math.min(
      ...half.alStars
        .facts(s)
        .slice(0, 3)
        .map(([, v]) => (v === 'none' ? Infinity : Number(v))),
    )
    assert.equal(found, Number(Math.min(...far).toFixed(1)), 'cut at ' + s.cut)
  }
  for (const s of settings(half.alMaster))
    assert.equal(half.alMaster.now(s).same, s.calls === 2 ** Number(s.own) ? 1 : 0, JSON.stringify(s))
})
test('recursion: calls, moves and orders', () => {
  const calls = (n) => (n < 3 ? 1 : 1 + calls(n - 1) + calls(n - 2))
  for (const s of settings(mirror.alTwice)) assert.equal(mirror.alTwice.now(s).calls, calls(s.month))
  for (const s of settings(mirror.alMemo))
    assert.equal(mirror.alMemo.now(s).calls, s.notes ? 2 * s.month - 3 : calls(s.month))
  for (const discs of [2, 3, 4]) {
    const moves = (rods) =>
      range(3).flatMap((a) =>
        range(3).flatMap((b) => {
          const disc = rods[a].at(-1)
          if (a === b || !disc || rods[b].at(-1) < disc) return []
          return [rods.map((r, i) => (i === a ? r.slice(0, -1) : i === b ? [...r, disc] : r))]
        }),
      )
    const start = [range(discs).map((i) => discs - i), [], []]
    assert.equal(
      fewest(start, moves, (r) => r[2].length === discs),
      2 ** discs - 1,
    )
  }
  for (const s of settings(mirror.alTrust)) {
    const own = (n) => {
      if (!n) return Number(s.base)
      return { one: 1 + own(n - 1), sum: n + own(n - 1), max: Math.max(n, own(n - 1)) }[s.step]
    }
    const good = range(8).filter((n) => own(n) === (n * (n + 1)) / 2).length
    assert.equal(mirror.alTrust.now(s).right === 8, good === 8, JSON.stringify(s))
  }
})
test('searching: every card, every size of van, and big steps', () => {
  const first = (wanted) => search.doubles.findIndex((v) => v >= wanted)
  for (const s of settings(search.alFirst)) {
    const end = search.alFirst.now(finish(search.alFirst, s))
    const place = { first: first(s.card), after: first(s.card + 1) }[s.want]
    // Places count from 1 here, and “after the last one” is place 13.
    if (place !== undefined) assert.equal(end.place, place < 0 ? 13 : place + 1, JSON.stringify(s))
    else if (search.doubles.includes(s.card)) assert.equal(search.doubles[end.place - 1], s.card)
    assert(end.looks <= 4)
  }
  const trips = (size) => {
    let n = 1,
      room = size
    for (const t of search.trunks) {
      if (t > room) {
        n++
        room = size
      }
      room -= t
    }
    return n
  }
  const least = range(70).find((size) => size >= 9 && trips(size) <= 4)
  let s = search.alVan.start({})
  for (let low = 9, high = 69; low < high;) {
    const size = (low + high) >> 1
    s = press(search.alVan, search.alVan.act(s, 'size', size), 'Load it')
    if (trips(size) <= 4) high = size
    else low = size + 1
    if (low === high) assert.equal(low, least)
  }
  for (const far of range(61)) {
    const { place, looks } = search.alStride.now(
      search.alStride.act(search.alStride.start({}), 'far', far),
    )
    assert(looks <= 2 * Math.ceil(Math.log2(place + 1)) + 1, `${place}: ${looks}`)
  }
})
test('counting: loops, curves and doubling', () => {
  for (const s of settings(count.alLoops)) {
    let steps = 0
    for (const i of range(s.cards))
      for (const k of range(s.cards))
        if (s.inner === 'all' || (k > i && (s.inner === 'later' || k <= i + 2))) steps++
    assert.equal(count.alLoops.now(s).steps, steps, JSON.stringify(s))
  }
  for (const s of settings(count.alFar))
    assert(Math.abs(count.alFar.now(s).more - Math.log2(Number(s.speed))) < 1)
})
test('the card that decides: places, looks and luck', () => {
  const nine = [7, 2, 9, 4, 1, 8, 5, 3, 6]
  for (const s of settings(quick.alPart)) {
    const end = finish(quick.alPart, s),
      now = quick.alPart.now(end)
    assert.equal(now.place, nine.filter((v) => v < nine[s.pivot]).length + 1)
  }
  // Each pair gets compared with a chance of 2 / (distance + 1), so this is the average for 100 cards.
  const n = 100
  const average = sum(range(n).flatMap((i) => range(n - i - 1).map((k) => 2 / (k + 2))))
  let s = quick.alDice.act(quick.alDice.start({}), 'who', 'random')
  const more = buttons(quick.alDice, s).at(-1).name
  while (s.runs.length < 400) s = press(quick.alDice, s, more)
  assert(
    Math.abs(quick.alDice.now(s).average - average) < 12,
    quick.alDice.now(s).average + ' ' + average,
  )
  for (const deck of ['sorted', 'back'])
    assert.equal(quick.alUnlucky.now({ deck, who: 'first' }).looks, (32 * 31) / 2)
  for (const s of settings(quick.alFlag)) {
    const a = numbers(quick.alFlag, finish(quick.alFlag, s))[0]
    assert.deepEqual(a, sorted(a))
  }
  // With the guard, no deck needs more than a small multiple of n log n.
  for (const s of settings(quick.alGuard)) if (s.guard) assert(quick.alGuard.now(s).looks < 2.8 * 64 * 6)
})
test('a fair shuffle is fair, and the other one isn’t', () => {
  // Three cards, and three places to choose from each time: 27 paths can’t be shared by six orders.
  const ends = {}
  for (const path of range(27)) {
    const a = ['A', 'K', 'Q']
    range(3).forEach((i) => {
      const j = Math.floor(path / 3 ** i) % 3
      ;[a[i], a[j]] = [a[j], a[i]]
    })
    ends[a.join('')] = (ends[a.join('')] ?? 0) + 1
  }
  assert.deepEqual(sorted(Object.values(ends)), [4, 4, 4, 5, 5, 5])
  const b = quick.alShuffle
  const uneven = {}
  for (const way of ['any', 'rest']) {
    let s = b.act(b.start({}), 'way', way)
    const more = buttons(b, s).at(-1).name
    while (sum(s.counts) < 9000) s = press(b, s, more)
    uneven[way] = b.now(s).uneven
  }
  // The most frequent order as a percentage of the rarest: 5 to 4, or about the same
  assert(uneven.rest < 112 && uneven.any > 118, JSON.stringify(uneven))
})
test('sorting without comparing ends in order, and nobody beats five questions for four cards', () => {
  for (const s of settings(apart.alDigits)) {
    const end = finish(apart.alDigits, s)
    assert.equal(apart.alDigits.now(end).order, s.from === 'back' ? 1 : 0)
  }
  for (const s of settings(apart.alCount)) {
    const rows = numbers(apart.alCount, finish(apart.alCount, s))
    assert(rows.length > 1)
    assert.deepEqual(rows.at(-1), sorted(rows[0]))
  }
  const all = orders(['A', 'B', 'C', 'D']).map((o) => o.join(''))
  const known = new Map()
  const questions = (left) => {
    if (left.length < 2) return 0
    const key = left.join()
    if (!known.has(key))
      known.set(
        key,
        1 +
          Math.min(
            ...['AB', 'AC', 'AD', 'BC', 'BD', 'CD'].map(([a, b]) => {
              const yes = left.filter((o) => o.indexOf(a) < o.indexOf(b)),
                no = left.filter((o) => o.indexOf(a) > o.indexOf(b))
              return yes.length && no.length ? Math.max(questions(yes), questions(no)) : Infinity
            }),
          ),
      )
    return known.get(key)
  }
  assert.equal(questions(all), 5)
  assert(2 ** 4 < all.length && all.length <= 2 ** 5)
  // A table with room for r cards makes ⌈64 / r⌉ piles and then joins r − 1 of them at a time.
  for (const s of settings(apart.alTable)) {
    let piles = Math.ceil(64 / s.room),
      trips = 1
    for (; piles > 1; trips++) piles = Math.ceil(piles / (s.room - 1))
    assert.equal(apart.alTable.now(s).trips, trips, 'room ' + s.room)
  }
})
test('after sorting: pairs, neighbors, rooms, pieces, windows and the middle', () => {
  const pairs = after.times.flatMap((a, i) => after.times.slice(i + 1).map((b) => Math.abs(a - b)))
  for (const s of settings(after.alNear)) {
    const now = after.alNear.now(finish(after.alNear, s))
    assert.equal(now.best, Math.min(...pairs))
    assert.equal(now.looks, s.sorted ? 11 : 66)
  }
  const busiest = (all, to) =>
    Math.max(...range(to).map((t) => all.filter(([a, b]) => a <= t && t < b).length))
  for (const s of settings(after.alRooms)) {
    const { rooms } = after.alRooms.now(finish(after.alRooms, s))
    assert(rooms >= busiest(after.bookings, 20))
    if (s.order === 'start') assert.equal(rooms, busiest(after.bookings, 20))
  }
  assert.equal(
    Math.max(...range(21).map((time) => after.alStage.now({ time }).on)),
    busiest(
      after.acts.map((a) => a.slice(1)),
      21,
    ),
  )
  const busy = range(24).map((t) => after.visits.some(([a, b]) => a <= t && t < b))
  const touching = busy.filter((x, t) => x && !busy[t - 1]).length
  for (const s of settings(after.alMelt))
    if (s.order === 'start') assert.equal(after.alMelt.now(finish(after.alMelt, s)).pieces, touching)
  const stretches = range(12).flatMap((a) => range(12 - a).map((k) => after.week.slice(a, a + k + 1)))
  assert.equal(Math.min(...stretches.filter((w) => sum(w) >= after.need).map((w) => w.length)), 3)
  for (const far of [true, false]) {
    const walks = range(101).map((table) => after.alMiddle.now({ table, far }).walk)
    assert.equal(walks.indexOf(Math.min(...walks)), sorted(after.people.map(([, at]) => at))[2])
  }
})
test('a lamp holds the rope exactly when no three others surround it', () => {
  for (const [lamps, dots] of Object.entries(after.sets)) {
    const side = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    const inside = dots.filter((p) =>
      dots.some((a) =>
        dots.some((b) =>
          dots.some((c) => {
            if (new Set([p, a, b, c]).size < 4) return false
            return side(a, b, p) > 0 && side(b, c, p) > 0 && side(c, a, p) > 0
          }),
        ),
      ),
    ).length
    const s = after.alRubber.act(after.alRubber.start({}), 'lamps', lamps)
    assert.equal(after.alRubber.now(finish(after.alRubber, s)).inside, inside, lamps)
  }
})
test('mazes and jugs: the fewest moves, and the same rings as with plain steps', () => {
  const pour = ([a, b]) => {
    const toLarge = Math.min(a, 5 - b),
      toSmall = Math.min(b, 3 - a)
    return [
      [3, b],
      [a, 5],
      [0, b],
      [a, 0],
      [a - toLarge, b + toLarge],
      [a + toSmall, b - toSmall],
    ]
  }
  assert.equal(
    fewest([0, 0], pour, ([, b]) => b === 4),
    6,
  )
  // Distances by relaxing all doors until nothing changes
  const floor = rooms.maze.flatMap((row, r) => [...row].flatMap((c, k) => (c === '.' ? [[r, k]] : [])))
  const near = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1
  const depth = (start) => {
    const far = new Map(floor.map((p) => [p.join(), p.join() === start ? 0 : Infinity]))
    for (let more = true; more;) {
      more = false
      for (const p of floor)
        for (const q of floor)
          if (near(p, q) && far.get(p.join()) + 1 < far.get(q.join())) {
            far.set(q.join(), far.get(p.join()) + 1)
            more = true
          }
    }
    return Math.max(...far.values())
  }
  const rings = floor.map((p) => {
    const start = p.join(),
      end = rooms.alRipple.now(finish(rooms.alRipple, { ...rooms.alRipple.start({}), start }))
    assert.equal(end.rings, depth(start), start)
    return end.rings
  })
  assert.equal(Math.min(...rings), 15)
})
test('getting dressed: as many rounds as the longest chain', () => {
  const rounds = (c) => 1 + Math.max(0, ...rooms.clothes[c][2].map(rounds))
  assert.equal(Math.max(...Object.keys(rooms.clothes).map(rounds)), 4)
})
test('the quickest ways: every way tried out', () => {
  const ways = (from, to, been = [from]) =>
    from === to
      ? [been]
      : quickest.doors.flatMap(([a, b]) => {
          const n = a === from ? b : b === from ? a : ''
          return !n || been.includes(n) ? [] : ways(n, to, [...been, n])
        })
  const price = (w) =>
    sum(w.slice(1).map((n, i) => quickest.doors.find((d) => d.includes(n) && d.includes(w[i]))[2]))
  assert.equal(Math.min(...ways('Stage', 'Gate').map(price)), 9)
  let s = quickest.alNearest.start({})
  while (quickest.alNearest.now(s).settled < 7) {
    const least = Object.keys(s.far)
      .filter((n) => !s.done.includes(n))
      .sort((a, b) => s.far[a] - s.far[b])[0]
    s = press(quickest.alNearest, s, 'Settle ' + least)
  }
  for (const [n, far] of Object.entries(s.far))
    assert.equal(far, Math.min(...ways('Stage', n).map(price)), n)
  const names = [...new Set(quickest.doors.flatMap((d) => d.slice(0, 2)))]
  let all = quickest.alChange.start({})
  for (const n of names) all = press(quickest.alChange, all, 'Change in ' + n)
  const order = Object.keys(s.far)
  assert.equal(quickest.alChange.now(all).best, 9)
  assert.equal(order.length, names.length)
  // The widest piano: the best of all ways, where each is as wide as its narrowest door
  const width = (a, b) => quickest.width[`${a}-${b}`] ?? quickest.width[`${b}-${a}`]
  const widest = Math.max(
    ...ways('Stage', 'Gate').map((w) => Math.min(...w.slice(1).map((n, i) => width(w[i], n)))),
  )
  for (const s of settings(quickest.alWide))
    assert.equal(quickest.alWide.now(s).out, s.wide <= widest ? 1 : 0, 'width ' + s.wide)
})
test('arrows that give time back: the same numbers as from all ways, and a circle only if there is one', () => {
  const ways = (from, been) =>
    from === 'F'
      ? [0]
      : quickest.arrows
          .filter(([a, b]) => a === from && !been.includes(b))
          .flatMap(([, b, n]) => ways(b, [...been, b]).map((x) => x + n))
  const { alRounds } = quickest
  const [off, on] = settings(alRounds).map((s) => finish(alRounds, s))
  assert.equal(alRounds.facts(off).at(-1)[1], String(Math.min(...ways('A', ['A']))).replace('-', '−'))
  assert.equal(alRounds.now(off).circle, 0)
  assert.equal(alRounds.now(on).circle, 1)
})
test('a nose for the direction finds a shortest way, if it also counts the steps', () => {
  const long = Object.fromEntries(
    settings(quickest.alNose).map((s) => [s.nose, quickest.alNose.now(finish(quickest.alNose, s)).long]),
  )
  const free = (r, c) => quickest.park[r]?.[c] === '.'
  const best = fewest(
    [4, 1],
    ([r, c]) =>
      [
        [r + 1, c],
        [r - 1, c],
        [r, c + 1],
        [r, c - 1],
      ].filter((p) => free(...p)),
    ([r, c]) => r === 4 && c === 11,
  )
  assert.equal(long[0], best)
  assert.equal(long[1], best)
  assert(long[9] >= best)
})
test('greedy rules against everything', () => {
  const clash = (a, b) => a[1] < b[2] && b[1] < a[2]
  const most = Math.max(
    ...groupsOf(greedy.acts)
      .filter((g) => g.every((a, i) => g.every((b, k) => i >= k || !clash(a, b))))
      .map((g) => g.length),
  )
  for (const s of settings(greedy.alActs)) {
    const { acts } = greedy.alActs.now(finish(greedy.alActs, s))
    assert(acts <= most)
    assert.equal(acts === most, s.rule === 'end', s.rule)
  }
  for (const coins of Object.values(greedy.sets))
    for (const amount of range(61)) {
      const best = fewest(
        amount,
        (n) => coins.filter((c) => c <= n).map((c) => n - c),
        (n) => !n,
      )
      assert.equal(greedy.fewest(coins, amount).length, best)
      assert(greedy.largest(coins, amount).length >= best)
    }
  const bags = groupsOf(greedy.things).filter((g) => sum(g.map((t) => t[1])) <= 10)
  assert.equal(Math.max(...bags.map((g) => sum(g.map((t) => t[2])))), 47)
  const late = (order) => {
    let t = 0
    return Math.max(...order.map((n) => (t += greedy.sewing[n][0]) - greedy.sewing[n][1]))
  }
  const all = orders(Object.keys(greedy.sewing)).map(late)
  assert.equal(Math.min(...all), 1)
  const due = Object.keys(greedy.sewing).sort((a, b) => greedy.sewing[a][1] - greedy.sewing[b][1])
  assert.equal(late(due), 1)
})
test('the cheapest ropes: no other net is cheaper', () => {
  const connected = (names, ropes) => {
    const seen = [names[0]]
    for (const n of seen)
      for (const [a, b] of ropes)
        for (const m of [a === n && b, b === n && a]) if (m && !seen.includes(m)) seen.push(m)
    return seen.length === names.length
  }
  const nets = groupsOf(greedy.ropes).filter(
    (g) =>
      g.length === 6 &&
      connected(
        [...'ABCDEFG'],
        g.map(([r]) => r),
      ),
  )
  assert.equal(Math.min(...nets.map((g) => sum(g.map((r) => r[1])))), 21)
  // Nine lamps: take the shortest rope that joins two groups, and compare with growing from each lamp.
  const g = greedy.garden,
    names = Object.keys(g)
  const far = (a, b) => Math.round(10 * Math.hypot(g[a][0] - g[b][0], g[a][1] - g[b][1]))
  const ropes = names
    .flatMap((a, i) => names.slice(i + 1).map((b) => [a, b, far(a, b)]))
    .sort((a, b) => a[2] - b[2])
  const group = Object.fromEntries(names.map((n) => [n, n]))
  let least = 0
  for (const [a, b, n] of ropes)
    if (group[a] !== group[b]) {
      const old = group[b]
      for (const m of names) if (group[m] === old) group[m] = group[a]
      least += n
    }
  assert.equal(least, 88)
  for (const first of names) {
    let s = press(greedy.alGrow, greedy.alGrow.start({}), 'Begin at ' + first)
    while (s.net.length < 9) {
      const next = ropes.find(([a, b]) => s.net.includes(a) !== s.net.includes(b))
      s = press(greedy.alGrow, s, 'Connect ' + next.slice(0, 2).find((n) => !s.net.includes(n)))
    }
    assert.equal(s.sum, least, first)
  }
})
test('short names: no tree needs fewer signals', () => {
  const known = new Map()
  const best = (list) => {
    if (list.length < 2) return 0
    const key = sorted(list).join()
    if (!known.has(key))
      known.set(
        key,
        Math.min(
          ...list.flatMap((a, i) =>
            list.slice(i + 1).map((b, k) => {
              const rest = list.filter((_, x) => x !== i && x !== i + 1 + k)
              return a + b + best([...rest, a + b])
            }),
          ),
        ),
      )
    return known.get(key)
  }
  assert.equal(best(greedy.cues.map((c) => c.n)), 161)
})
test('trying and taking back: locks, queens, doors, halves and seats', () => {
  const clues = [
    (a, b, c) => a < b && b < c,
    (a, b, c) => a + b + c === 15,
    (a, b, c) => [a, b, c].includes(7),
  ]
  const digits = range(1000).map((n) => [...String(n).padStart(3, '0')].map(Number))
  for (const on of groupsOf(['up', 'sum', 'seven'])) {
    const left = digits.filter((d) =>
      ['up', 'sum', 'seven'].every((c, i) => !on.includes(c) || clues[i](...d)),
    )
    assert.equal(undo.alLock.now({ on, at: 0 }).left, left.length, on.join())
  }
  for (const [n, want] of [
    [4, 2],
    [5, 10],
    [6, 4],
    [8, 92],
  ]) {
    // Without the simulator: rows, columns and both directions must all be different.
    const place = (row, a, b, c) =>
      row === n
        ? 1
        : sum(
            range(n).map((k) =>
              a.includes(k) || b.includes(k + row) || c.includes(k - row)
                ? 0
                : place(row + 1, [...a, k], [...b, k + row], [...c, k - row]),
            ),
          )
    assert.equal(place(0, [], [], []), want)
  }
  const real = Object.values(undo.doors)
  assert(real.every(([promise, is]) => is <= promise))
  let s = undo.alDoors.start({})
  while (undo.alDoors.now(s).left) {
    const most = Object.entries(undo.doors)
      .filter(([n]) => !s.open.includes(n))
      .sort((a, b) => b[1][0] - a[1][0])[0][0]
    s = press(undo.alDoors, s, 'Open door ' + most)
  }
  assert.equal(s.open.length, 3)
  assert.equal(Math.max(...s.open.map((d) => undo.doors[d][1])), Math.max(...real.map(([, is]) => is)))
  const exact = groupsOf(undo.LEFT).flatMap((a) =>
    groupsOf(undo.RIGHT).filter((b) => sum(a) + sum(b) === 100),
  )
  assert(exact.length)
  for (const s of settings(undo.alStop)) assert.equal(undo.alStop.now(s).found, 2)
})
test('the small grid has exactly one solution', () => {
  const given = undo.alTight.start({}).g
  const meets = (a, b) =>
    a !== b &&
    (Math.floor(a / 6) === Math.floor(b / 6) ||
      a % 6 === b % 6 ||
      (Math.floor(a / 12) === Math.floor(b / 12) && Math.floor((a % 6) / 3) === Math.floor((b % 6) / 3)))
  const solve = (g) => {
    const i = g.indexOf(0)
    if (i < 0) return 1
    return sum(
      range(6).map((d) => (g.some((x, k) => x === d + 1 && meets(i, k)) ? 0 : solve(g.with(i, d + 1)))),
    )
  }
  assert.equal(solve(given), 1)
})
test('untying a crossing always makes the tour shorter, so it has to end', () => {
  const r = dice(9)
  for (const _ of range(40)) {
    let s = undo.alUntie.start({}),
      km = undo.alUntie.now(s).km
    for (let i = 0; i < 60 && undo.alUntie.now(s).crossings; i++) {
      const all = buttons(undo.alUntie, s).filter((e) => e.name.startsWith('Untie'))
      s = all[Math.floor(r() * all.length)].press()
      assert.deepEqual(sorted(s.tour), range(12))
      assert(undo.alUntie.now(s).km <= km)
      km = undo.alUntie.now(s).km
    }
    assert.equal(undo.alUntie.now(s).crossings, 0)
  }
})
test('the shortest tour of all has the length that the simulator names', () => {
  // The best way through each set of towns, ending in each of them, starting in town 0
  const far = (a, b) =>
    Math.hypot(undo.towns[a][0] - undo.towns[b][0], undo.towns[a][1] - undo.towns[b][1])
  const n = undo.towns.length
  const best = range(2 ** n).map(() => Array(n).fill(Infinity))
  best[1][0] = 0
  for (let set = 1; set < 2 ** n; set += 2)
    for (const a of range(n))
      if (best[set][a] < Infinity)
        for (const b of range(n))
          if (!((set >> b) & 1))
            best[set | (1 << b)][b] = Math.min(best[set | (1 << b)][b], best[set][a] + far(a, b))
  const shortest = Math.round(Math.min(...range(n).map((a) => best[2 ** n - 1][a] + far(a, 0))))
  let s = undo.alUntie.start({})
  while (undo.alUntie.now(s).crossings) s = press(undo.alUntie, s, 'Untie')
  assert(undo.alUntie.say(s).includes(`The shortest tour of all has ${shortest}`), String(shortest))
})
test('notes: stairs, tolls, trunks, words and climbs, each one tried out completely', () => {
  const stairs = (at, jumps, broken) =>
    at === 10
      ? 1
      : at > 10 || broken.includes(at)
        ? 0
        : sum(jumps.map((j) => stairs(at + j, jumps, broken)))
  for (const jumps of [
    [1, 2],
    [1, 2, 3],
  ])
    for (const broken of [[], [3], [4, 7], [2, 3], [1, 5, 9]])
      assert.equal(notes.alStairs.now({ jumps, broken }).ways, stairs(0, jumps, broken))
  const walk = (r, c) => {
    if (r > 4 || c > 4) return Infinity
    return notes.TOLL[r][c] + (r === 4 && c === 4 ? 0 : Math.min(walk(r + 1, c), walk(r, c + 1)))
  }
  assert.equal(walk(0, 0), 22)
  for (const room of range(15)) {
    const bags = groupsOf(notes.GEAR).filter((g) => sum(g.map((t) => t[1])) <= room)
    assert.equal(notes.packed(room).at(-1)[room], Math.max(...bags.map((g) => sum(g.map((t) => t[2])))))
  }
  const change = (a, b) =>
    !a || !b
      ? a.length + b.length
      : a[0] === b[0]
        ? change(a.slice(1), b.slice(1))
        : 1 + Math.min(change(a.slice(1), b), change(a, b.slice(1)), change(a.slice(1), b.slice(1)))
  const r = dice(4)
  for (const word of ['lantern', 'latern', 'pattern', 'lent', 'eternal', '', 'nnnnn', 'altar']) {
    assert.equal(notes.alWords.now({ word }).changes, change(word, 'lantern'), word)
    const other = range(1 + Math.floor(r() * 6))
      .map(() => 'lante'[Math.floor(r() * 5)])
      .join('')
    const { t, todo } = notes.edits(word, other)
    assert.equal(t[word.length][other.length], change(word, other))
    assert.equal(todo.length, change(word, other))
  }
  const climbs = groupsOf(notes.DEALT).filter((g) => g.every((v, i) => !i || v > g[i - 1]))
  assert.equal(Math.max(...climbs.map((g) => g.length)), 4)
})
test('trunks: no way needs fewer swaps than the circles say', () => {
  for (const seed of range(5)) {
    const a = mixed(7, seed + 2)
    assert.equal(
      a.length - circles(a),
      fewest(
        a,
        (x) => range(7).flatMap((i) => range(i).map((k) => x.with(i, x[k]).with(k, x[i]))),
        (x) => x.every((v, i) => v === i + 1),
      ),
    )
  }
})
