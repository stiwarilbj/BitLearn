import test from 'node:test'
import assert from 'node:assert/strict'
import * as weave from '../src/sims/weave.ts'
import * as crowns from '../src/sims/crowns.ts'
import * as tangle from '../src/sims/tangle.ts'
import * as cues from '../src/sims/cues.ts'
import * as solo from '../src/sims/solo.ts'
import * as posts from '../src/sims/posts.ts'
import * as below from '../src/sims/below.ts'
import * as sewing from '../src/sims/sewing.ts'
import { dice } from '../src/sims/goal.ts'
import * as litmus from '../src/sims/litmus.ts'
import { build } from '../src/run/threads/steps.ts'
import { explore } from '../src/run/threads/orders.ts'

// The models behind the simulators of Concurrency. Wherever it’s possible, a second way has to give the same
// answer: trying every order, a formula, or the machine that runs the programs of this course.
const shuffles = (a, b) =>
  !a.length || !b.length
    ? [[...a, ...b]]
    : [
        ...shuffles(a.slice(1), b).map((x) => [a[0], ...x]),
        ...shuffles(a, b.slice(1)).map((x) => [b[0], ...x]),
      ]
const run = (text) =>
  explore(build(text))
    .outcomes.map((o) => o.text)
    .sort()

// Unit 1: who goes first?
test('two scripts with two moves make six shows, and each one has its own comment', () => {
  const all = shuffles([0, 0], [1, 1]).map((w) => w.join(''))
  assert.deepEqual([...new Set(all)].sort(), [...weave.allShows].sort())
  assert.equal(new Set(weave.allShows.map((s) => weave.thought([...s].map(Number)))).size, 6)
})
test('the wall can lose visitors, but never more than all but two', () => {
  for (const each of [1, 2, 3, 4]) {
    const ends = weave.evenings(each)
    assert.equal(ends[0], Math.min(2, each))
    assert.equal(ends.at(-1), 2 * each)
  }
  // The same thing as a real program with threads
  const program = (n) => `import threading
visitors = 0
def door():
    global visitors
    for person in range(${n}):
        visitors = visitors + 1
crew = [threading.Thread(target=door) for i in range(2)]
for person in crew:
    person.start()
for person in crew:
    person.join()
print(visitors)`
  for (const each of [1, 2, 3]) assert.deepEqual(run(program(each)).map(Number), weave.evenings(each))
  // One by one, everything is counted.
  let h = weave.hall(3)
  for (const door of [0, 1]) for (let i = 0; i < 6; i++) h = weave.count(h, door)
  assert.deepEqual([h.wall, h.inside], [6, 6])
  assert.equal(weave.count(h, 0), h)
})
test('the number of shows matches a list of all of them', () => {
  for (let a = 0; a < 6; a++)
    for (let b = 0; b < 6; b++)
      assert.equal(weave.shuffles(a, b), BigInt(shuffles(Array(a).fill('I'), Array(b).fill('M')).length))
  assert.equal(weave.shuffles(10, 10), 184756n)
  // Three people: first mix two of them, then the third with the result
  assert.equal(weave.shuffles(3, 4, 5), weave.shuffles(3, 4) * weave.shuffles(7, 5))
  assert.equal(weave.howLong(184756n, 60), '128 days')
  assert.equal(weave.howLong(1n, 60), '1 minute')
  assert.equal(weave.howLong(70n, 60), '1.2 hours')
})
test('the chance of a bad night follows from the size of the gap', () => {
  let s = 7
  const roll = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 2 ** 32
  for (const gap of [10, 100]) {
    let bad = 0
    for (let i = 0; i < 200000; i++) bad += Math.abs(roll() - roll()) < gap / 1000
    assert(Math.abs(bad / 200000 - weave.unlucky(gap)) < 0.004, gap + ': ' + bad)
  }
  assert(Math.abs(weave.allGood(0.001, 1000) - 0.999 ** 1000) < 1e-9)
})
test('two visitors only collide if both look before anyone grabs', () => {
  for (const gap of [0.5, 1, 2, 4])
    for (let at = 0; at <= 9; at += 0.25)
      assert.equal(weave.bothGet(weave.visit(3, gap), weave.visit(at, gap)), Math.abs(at - 3) < gap)
  assert.equal(weave.risk(3, 2), 0.4)
  assert.equal(weave.risk(3, 4), 0.7)
  assert.equal(weave.risk(3, 0), 0)
})
test('the fewer names two people share, the fewer orders there are', () => {
  const at = (count, person, total) => weave.rooms({ count, person, total })
  assert.deepEqual(at(false, false, false), { orders: 2n, right: 100, ends: ['4'] })
  assert.equal(at(true, true, true).orders, 705432n)
  assert.equal(at(false, false, true).right, 40)
  for (const p of [true, false]) assert.equal(at(false, p, false).right, 100)
  for (const t of [true, false]) assert(at(true, false, t).right < 60)
})
test('the map of all shows finds the same endings as the search, and every spot can be reached', () => {
  const ends = { doors: ['1', '2'], seat: ['1', '2'], coins: ['10', '11', '9'] }
  for (const k of Object.keys(weave.plays)) {
    for (const safe of [false, true]) {
      const map = weave.worlds(k, safe),
        found = [...new Set(map.spots.filter((s) => s.end).map((s) => s.text))].sort()
      assert.deepEqual(found, safe ? [k === 'doors' ? '2' : k === 'seat' ? '1' : '10'] : ends[k])
      assert.equal(
        map.spots.some((s) => s.end === 'bad'),
        !safe,
      )
      for (const i of map.spots.keys()) {
        const way = weave.wayTo(map, i)
        assert.equal(way[0], 0)
        for (let j = 1; j < way.length; j++)
          assert(map.ways.some((w) => w.from === way[j - 1] && w.to === way[j]))
      }
    }
  }
})

// Unit 2: only one crown
test('the crown has to cover both lines that use the wall, and nothing else is quicker', () => {
  const all = [false, true].flatMap((late) =>
    [0, 1, 2, 3, 4].flatMap((from) =>
      [0, 1, 2, 3, 4]
        .filter((to) => to >= from)
        .map((to) => ({ late, from, to, list: crowns.duty(late) }))
        .map((x) => ({
          ...x,
          ok: crowns.covered(x.list, x.from, x.to),
          ...crowns.evening(x.list, x.from, x.to),
        })),
    ),
  )
  const best = all.filter((x) => x.ok).sort((a, b) => a.end - b.end)
  assert.deepEqual([best[0].late, best[0].from, best[0].to, best[0].end], [true, 1, 2, 16])
  assert.equal(best.filter((x) => x.end === 16).length, 1)
  // Four people who wear the crown all the time are as slow as one.
  assert.equal(crowns.evening(crowns.duty(false), 0, 4).end, 40)
  // Nobody wears the crown while somebody else does.
  for (const x of all) {
    const worn = x.rows
      .flatMap((r) => r.bars.filter((b) => b.kind === 'hot'))
      .sort((a, b) => a.from - b.from)
    worn.forEach((b, i) => assert.ok(!i || b.from >= worn[i - 1].to))
  }
})
test('three kinds of manners fail, each in its own way, and Peterson’s doesn’t', () => {
  const kinds = Object.keys(crowns.manners).map((k) => crowns.flaw(k)?.kind ?? 'fine')
  assert.deepEqual(kinds, ['both', 'stuck', 'alone', 'fine'])
  // The way that the search shows really leads there.
  const go = (k, way) => way.reduce((n, i) => crowns.polite(k, n, i), crowns.calm())
  assert.deepEqual(crowns.onStage('look', go('look', crowns.flaw('look').way)), [0, 1])
  assert.ok([0, 1].every((i) => !crowns.may('note', go('note', crowns.flaw('note').way), i)))
})
test('a swap lets in one person at a time, two moves don’t', () => {
  let h = crowns.hook()
  for (const i of [0, 1, 0, 1]) h = crowns.reach(h, i, false)
  assert.deepEqual(h.inside, [0, 1])
  // Every order of six swaps by three people, with everyone leaving whenever they’re asked again
  const signs = (x) => [x.hook, ...x.hands].filter((s) => s === 'free').length
  for (let n = 0; n < 3 ** 6; n++) {
    let x = crowns.hook()
    for (let k = 0, r = n; k < 6; k++, r = Math.floor(r / 3)) {
      const i = r % 3
      x = x.inside.includes(i) ? crowns.leave(x, i) : crowns.reach(x, i, true)
      assert.ok(x.inside.length <= 1)
      assert.equal(signs(x), 1)
    }
  }
})
test('looking for as long as a nap costs is never worse than twice the best', () => {
  assert.ok(Math.abs(crowns.worst(10) - 2) < 0.001)
  for (const limit of [0, 1, 2, 5, 20, 50, 100, 1000])
    assert.ok(crowns.worst(limit) > 2.9, String(limit))
})
test('more keys help until somebody needs all of them', () => {
  const ends = (counts) =>
    [1, 2, 3, 4, 6, 12].map((k) => crowns.cabinet(crowns.wishes(48, 20, counts), k).end)
  const none = ends(0),
    six = ends(6)
  assert.equal(Math.min(...none), none[5])
  assert.equal(Math.min(...six), six[4])
  assert.equal(none[0], 48 * 2.25)
  assert.equal(crowns.wishes(48, 20, 6).filter((j) => j.drawers === 'all').length, 6)
})
test('lookers share the poster, painters don’t, and a line lets painters in', () => {
  for (const rule of ['one', 'readers', 'line'])
    for (const every of [1, 2, 3, 6]) {
      const g = crowns.gallery(crowns.guests(every, 4), rule)
      for (const a of g.done)
        for (const b of g.done)
          if (a !== b && a.from < b.to && b.from < a.to)
            assert.ok(rule !== 'one' && !a.paints && !b.paints)
    }
  assert.ok(crowns.gallery(crowns.guests(2, 4), 'readers').painter > 30)
  // Whoever’s inside may finish: that’s four minutes at most.
  for (const every of [0.5, 1, 2, 3, 6])
    assert.ok(crowns.gallery(crowns.guests(every, 4), 'line').painter <= 4)
})
test('the drawers add up, and 28 percent for the busiest key is possible, but not less than 25', () => {
  assert.equal(
    crowns.drawers.reduce((s, d) => s + d[1], 0),
    100,
  )
  assert.equal(crowns.load(crowns.byRow).busiest, 62)
  assert.equal(crowns.load(crowns.byTurn).busiest, 36)
  assert.equal(crowns.load([0, 1, 2, 2, 3, 1, 1, 2, 3, 3, 3, 3, 3, 3, 3, 3]).busiest, 26)
})

// Unit 3: tangled strings
test('the map has a trap only if the two take things in a different order', () => {
  assert.deepEqual(tangle.ways(tangle.trip(false)), { through: 2, stuck: 6 })
  assert.deepEqual(tangle.ways(tangle.trip(true)), { through: 2, stuck: 0 })
  // A program with two locks agrees: some orders get stuck, and with the same order none do.
  const program = (mara) => `import threading
crown = threading.Lock()
sword = threading.Lock()
def play(first, second):
    with first:
        with second:
            pass
crew = [threading.Thread(target=play, args=(crown, sword)), threading.Thread(target=play, args=(${mara}))]
for person in crew:
    person.start()
for person in crew:
    person.join()`
  const kinds = (mara) => explore(build(program(mara))).outcomes.map((o) => o.kind)
  assert.deepEqual(kinds('sword, crown').sort(), ['end', 'stuck'])
  assert.deepEqual(kinds('crown, sword'), ['end'])
  // Walls can’t be walked through.
  const t = tangle.trip(false)
  assert.equal(tangle.go(t, 'RU', 'R'), 'RUR')
  assert.equal(tangle.go(t, 'RUR', 'R'), 'RUR')
})
test('without any one of the four conditions, no evening gets stuck', () => {
  assert.ok(tangle.season([false, false, false, false]).frozen > 500)
  for (let k = 0; k < 4; k++) assert.equal(tangle.season([0, 1, 2, 3].map((i) => i === k)).frozen, 0)
})
test('orders get stuck exactly when the arrows make a circle', () => {
  const good = []
  for (let k = 0; k < 16; k++) {
    const flips = [0, 1, 2, 3].map((i) => !!((k >> i) & 1)),
      list = tangle.turned(flips),
      hot = tangle.circle(list.map((p) => p.takes))
    assert.equal(tangle.orders(list).stuck > 0n, hot.length > 0)
    if (!hot.length && flips.filter(Boolean).length === 1) good.push(flips.indexOf(true))
  }
  // Swapping one person is enough, but only if it’s Ivo.
  assert.deepEqual(good, [0])
})
test('the cheapest way to free everyone costs 14 minutes', () => {
  const names = tangle.dump.map((l) => l.name)
  let best = Infinity
  for (let k = 0; k < 2 ** names.length; k++) {
    const r = tangle.rescue(names.filter((_, i) => (k >> i) & 1))
    if (!r.circles) best = Math.min(best, r.lost)
  }
  assert.equal(best, 14)
  assert.equal(tangle.rescue([]).circles, 2)
  assert.equal(tangle.rescue(['Bo', 'Cleo']).circles, 2)
})
test('in the corridor, the average matches the formula', () => {
  let x = 7
  const roll = () => (x = (x * 48271) % 2147483647) / 2147483647
  for (const [p, q] of [
    [0.5, 0.5],
    [1, 0],
    [0.9, 0.2],
    [0.3, 0.3],
  ]) {
    let sum = 0
    for (let i = 0; i < 4000; i++) sum += tangle.corridor(p, q, roll).steps
    assert.ok(Math.abs(sum / 4000 - 1 / tangle.chance(p, q)) < 0.15, `${p} ${q}`)
  }
  assert.equal(tangle.corridor(1, 1, roll).steps, 0)
})
test('the bus job waits for the radio unless importance is lent', () => {
  for (const radio of [0, 5, 10, 20, 30]) {
    assert.equal(tangle.rover(false, radio).done, 10 + radio)
    assert.equal(tangle.rover(true, radio).done, 10)
    // One processor: never two jobs at once, and everybody gets all of their work done.
    for (const boost of [true, false]) {
      const bars = tangle
        .rover(boost, radio)
        .rows.flatMap((r) => r.bars.filter((b) => b.kind !== 'wait'))
      bars.sort((a, b) => a.from - b.from)
      bars.forEach((b, i) => assert.ok(!i || b.from >= bars[i - 1].to))
      assert.equal(
        bars.reduce((n, b) => n + b.to - b.from, 0),
        4 + 6 + radio,
      )
    }
  }
})
test('five spoons freeze only if everyone starts on the same side and sits down', () => {
  for (let k = 0; k < 32; k++) {
    const hands = [0, 1, 2, 3, 4].map((i) => !!((k >> i) & 1))
    for (const seats of [2, 4, 5]) {
      const s = tangle.suppers(hands, seats, 25)
      assert.equal(s.frozen > 0, tangle.canFreeze(hands, seats), `${hands} ${seats}`)
    }
  }
  const bowls = tangle.suppers([true, false, false, false, false], 5).meals.map(Math.round)
  assert.deepEqual(bowls, [24, 24, 32, 34, 36])
})

// Unit 4: wait for the cue
test('asking is late or wasteful, being told is neither', () => {
  for (const gap of cues.gaps) {
    const { looks, late } = cues.asking(gap)
    assert.equal(looks, Math.round(1200 / gap))
    // Half a gap late: the same as the average over all moments between two looks
    let sum = 0
    for (let k = 0; k < 1000; k++) sum += gap - ((k + 0.5) / 1000) * gap
    assert.ok(Math.abs(sum / 1000 - late) < 1e-6)
    assert.ok(looks > 10 || late >= 1)
  }
  assert.ok(cues.called.looks === 1 && cues.called.late < 1)
})
test('with if, somebody can reach into an empty box, and with while, nobody ever does', () => {
  const walk = (loop) => {
    const seen = new Set(),
      ends = { empty: 0, fine: 0, stuck: 0 }
    const go = (b) => {
      const key = JSON.stringify([b.moons, b.who, b.put, b.empty])
      if (seen.has(key)) return
      seen.add(key)
      const can = [0, 1, 2].filter((i) => cues.canGo(b, i))
      if (!can.length)
        ends[b.empty.length ? 'empty' : b.who.every((w) => w === 'done') ? 'fine' : 'stuck']++
      for (const i of can) go(cues.play(b, i, loop))
    }
    go(cues.box())
    return ends
  }
  assert.ok(walk(false).empty > 0)
  assert.deepEqual([walk(true).empty, walk(true).stuck], [0, 0])
  assert.ok(walk(true).fine > 0)
})
test('a call gets lost without the board, and in the gap without the crown', () => {
  const red = (care) =>
    cues
      .night(care)
      .flat()
      .filter((x) => !x).length
  // Calls at 0:30 to 8:30 and Ivo asleep from minute 1 to 9: everything on and below the diagonal is lost.
  assert.deepEqual(['call', 'board', 'both'].map(red), [45, 9, 0])
  const program = (wait, first = 'with bell:\n        ') =>
    explore(
      build(`import threading
bell = threading.Condition()
ready = False
def ivo():
    ${first}${wait}
def bo():
    global ready
    with bell:
        ready = True
        bell.notify()
crew = [threading.Thread(target=ivo), threading.Thread(target=bo)]
for person in crew:
    person.start()
for person in crew:
    person.join()`),
    ).outcomes.map((o) => o.kind)
  assert.ok(program('bell.wait()').includes('stuck'))
  assert.ok(!program('while not ready:\n            bell.wait()').includes('stuck'))
  // Reading the board before taking the crown leaves the gap open.
  const gap = 'if not ready:\n        with bell:\n            bell.wait()'
  assert.ok(program(gap, '').includes('stuck'))
})
test('lanterns are never lost, and only an uncounted one lets in a fourth', () => {
  let x = 3
  const roll = (n) => (x = (x * 48271) % 2147483647) % n
  let b = cues.bowl()
  for (let k = 0; k < 3000; k++) {
    const i = roll(5)
    b = roll(9) === 0 ? cues.extra(b, true) : b.on.includes(i) ? cues.back(b, i) : cues.take(b, i)
    assert.equal(b.left + b.on.length, 3)
    assert.ok(!b.line.length || !b.left)
  }
  let c = [0, 1, 2, 3].reduce(cues.take, cues.bowl())
  assert.deepEqual([c.on.length, c.line.length], [3, 1])
  c = cues.extra(c, false)
  assert.deepEqual([c.on.length, c.line.length], [4, 0])
})
test('a longer shelf never slows anybody down, and eight places reach 95 percent', () => {
  for (const spread of [0, 25, 50, 75, 100]) {
    const all = cues.sizes.map((s) => cues.pace(s, spread))
    all.forEach((p, i) => assert.ok(!i || p >= all[i - 1]))
    if (!spread) assert.ok(all.every((p) => p === 100))
  }
  const wild = cues.sizes.filter((s) => cues.pace(s, 100) >= 95)
  assert.equal(wild[0], 8)
  // Nothing is lost on the way, and the shelf never holds more than it can.
  for (const size of [1, 3, 8])
    assert.ok(cues.rooms(size, 100).film.every((n) => n >= 0 && n <= size + 1))
})
test('the curtain opens after ten minutes at best', () => {
  let best = Infinity
  for (let k = 0; k < 3 ** 7; k++) {
    const who = Array.from({ length: 7 }, (_, i) => Math.floor(k / 3 ** i) % 3)
    best = Math.min(best, cues.act(who).open)
  }
  assert.equal(best, 10)
  assert.equal(cues.act(cues.chores.map((c) => c.who)).open, 18)
})
test('the scenery needs exactly four cues', () => {
  const good = []
  for (let k = 0; k < 128; k++) {
    const on = cues.signals.map((_, i) => !!((k >> i) & 1)),
      s = cues.season(on)
    if (!s.crashed && !s.late) good.push(on)
  }
  const few = good.filter((on) => on.filter(Boolean).length <= 4)
  assert.deepEqual(few, [cues.signals.map((s) => s.needed)])
  // Three of them look fine without any delays: that’s the trap.
  const lucky = [true, true, true, false, false, false, false]
  assert.equal(cues.change(lucky).crashes.length, 0)
  assert.ok(cues.season(lucky).crashed > 0)
})

// Unit 5: one person, many puppets
test('one person finishes five puppets in 27 minutes, and in 75 one after the other', () => {
  const all = [0, 1, 2, 3, 4]
  assert.equal(solo.bench([...all, ...all]).now, 27)
  assert.equal(solo.bench(all.flatMap((i) => [i, i])).now, solo.apart)
  assert.equal(solo.apart, 75)
  // No order is better: try many random ones.
  let x = 7
  const roll = (n) => (x = (x * 48271) % 2147483647) % n
  for (let k = 0; k < 4000; k++) {
    const left = [...all, ...all],
      way = []
    while (left.length) way.push(left.splice(roll(left.length), 1)[0])
    const b = solo.bench(way)
    assert.ok(b.now >= 27)
    assert.equal(b.now, 5 * (solo.glue + solo.paint) + b.idle)
  }
})
test('the model of the event loop prints in the same order as the real one', async () => {
  const real = async (kinds) => {
    let out = ''
    const print = (l) => (out += l)
    kinds.forEach((k, i) => {
      const l = solo.letters[i]
      if (k === 'now') print(l)
      else if (k === 'next') Promise.resolve().then(() => print(l))
      else setTimeout(() => print(l), 0)
    })
    await new Promise((done) => setTimeout(done, 12))
    return out
  }
  let right = 0
  for (let k = 0; k < 729; k++) {
    const kinds = Array.from({ length: 6 }, (_, i) => solo.whens[Math.floor(k / 3 ** i) % 3])
    const out = solo.order(kinds).at(-1).out
    assert.equal([...out].sort().join(''), [...solo.letters].sort().join(''))
    if (out === solo.word) right++
    if (k % 24 === 0) assert.equal(await real(kinds), out)
  }
  assert.equal(right, 1)
})
test('a page with four errands needs eight seconds, or three', () => {
  const keys = solo.errands.map((e) => e.key),
    all = Object.fromEntries(keys.map((k) => [k, true]))
  assert.equal(solo.page(keys, all).time, 8)
  const orders = (a) =>
    a.length < 2 ? [a] : a.flatMap((x, i) => orders(a.toSpliced(i, 1)).map((o) => [x, ...o]))
  let best = Infinity
  for (const o of orders(keys))
    for (let k = 0; k < 16; k++) {
      const p = solo.page(o, Object.fromEntries(keys.map((key, i) => [key, !!((k >> i) & 1)])))
      if (!p.broken.length) best = Math.min(best, p.time)
    }
  assert.equal(best, 3)
  assert.deepEqual(solo.page(keys, { ...all, king: false }).broken, ['photo'])
})
test('only pieces of 50 milliseconds are quick to answer and cheap', () => {
  const good = solo.pieces.filter((p) => solo.speech(p).worst <= 50 && solo.speech(p).extra <= 5)
  assert.deepEqual(good, [50])
  for (const p of solo.pieces) {
    const s = solo.speech(p)
    assert.ok(s.answered.every((a) => a.wait >= 0 && a.wait <= p + solo.pause))
    assert.ok(s.frames.length <= s.all + 1)
  }
})
test('an old answer covers up the new one only if nobody checks', () => {
  let wrong = 0
  for (let a = 100; a <= 1500; a += 200)
    for (let b = 100; b <= 1500; b += 200)
      for (let c = 100; c <= 1500; c += 200) {
        if (!solo.search([a, b, c], 'any').right) wrong++
        assert.ok(solo.search([a, b, c], 'newest').right)
        assert.ok(solo.search([a, b, c], 'pause').right)
      }
  assert.ok(wrong > 0)
  assert.ok(solo.search([300, 300, 300], 'any').right)
})
test('ten posters at a time from one pile is the quickest way without a refusal', () => {
  const all = []
  for (let n = 1; n <= solo.posters; n++)
    for (const way of ['pool', 'groups']) all.push({ n, way, ...solo.printer(n, way) })
  const good = all.filter((r) => !r.refused && r.time <= 14)
  assert.deepEqual(
    good.map((r) => [r.n, r.way]),
    [[10, 'pool']],
  )
  assert.equal(solo.printer(10, 'groups').time, 24)
  for (const r of all) if (r.n > solo.room) assert.ok(r.refused > 0)
})
test('loose tasks go on alone, and tied ones never do', () => {
  assert.equal(solo.loose(solo.trip(solo.hang(false), 0)), 5)
  assert.equal(solo.loose(solo.trip(solo.hang(false), 2)), 2)
  for (let i = 0; i < 6; i++) {
    const h = solo.trip(solo.hang(true), i)
    assert.equal(solo.loose(h), 0)
    assert.ok(h.heard && h.mood.every((m) => m !== 'runs'))
    assert.ok(!solo.trip(solo.hang(false), i).heard)
  }
})

// Unit 6: letters, not a shared table
test('three hand-overs need one copy, and only one combination gets by with that', () => {
  const good = []
  for (let k = 0; k < 27; k++) {
    const how = [0, 1, 2].map((i) => ['share', 'move', 'copy'][Math.floor(k / 3 ** i) % 3])
    const out = how.map((h, i) => posts.pass(posts.desks[i], h))
    if (!out.some((r) => r === 'mixed' || r === 'gone')) good.push(how)
  }
  assert.ok(good.every((h) => h.includes('copy')))
  const few = good.filter((h) => h.filter((x) => x === 'copy').length === 1)
  assert.deepEqual(few, [
    ['share', 'copy', 'share'],
    ['move', 'copy', 'share'],
  ])
})
test('letters are never lost hand to hand, and all of them are somewhere', () => {
  let x = 5
  const roll = (n) => (x = (x * 48271) % 2147483647) % n
  for (const size of [0, 1, 3]) {
    let p = posts.post(size)
    for (let k = 0; k < 4000; k++) {
      p = roll(20) === 0 ? posts.dark(p) : roll(2) ? posts.send(p) : posts.take(p)
      assert.equal(p.sent, p.got + p.lost + p.shelf.length)
      assert.ok(p.shelf.length <= size)
      assert.ok(!(p.waiting && (p.shelf.length || p.held !== null)))
    }
    assert.equal(p.lost > 0, size > 0)
  }
})
test('only a fair wait keeps the back door from starving', () => {
  for (const rate of [10, 12]) {
    assert.ok(posts.doors(rate, 'front', true).worst > 30)
    assert.ok(posts.doors(rate, 'coin', true).worst <= 3)
  }
  assert.ok(posts.doors(2, 'front', true).worst < 1)
  // Whoever goes from door to door is held up by the quieter one.
  for (const rate of posts.rates) assert.ok(posts.doors(rate, 'turns', true).done <= 17)
})
test('actors lose no letters, even when one of them falls over', () => {
  let h = posts.house()
  for (let k = 0; k < 5; k++) h = posts.drop(h, 3, { from: k % 2 ? 'Mara' : 'Ivo', text: 'Hello!' })
  h = posts.drop(h, 2, { from: 'a stranger', text: '%&$', bad: true })
  let rounds = 0
  while (posts.waiting(h)) {
    h = posts.all(h)
    rounds++
  }
  // Every message goes to the two others, and the broken one is thrown away.
  assert.equal(h.read, 10)
  assert.equal(h.fell, 1)
  assert.ok(rounds < 10)
})
test('six people make a puppet every two minutes only as 2, 1 and 3', () => {
  const good = []
  for (let a = 1; a < 5; a++)
    for (let b = 1; b < 5; b++)
      for (let c = 1; c < 5; c++) {
        const l = posts.line([a, b, c])
        if (l.pace <= 2 && l.people <= 6) good.push([a, b, c])
        assert.equal(l.first, 12)
        // From the first to the last one, the line keeps to the pace of its slowest station.
        assert.ok(l.time >= l.first + (posts.order - 1) * l.pace - posts.stations[l.slow].min)
      }
  assert.deepEqual(good, [[2, 1, 3]])
})
test('copying the way to a seat takes four pieces, and old versions never change', () => {
  let path = posts.album(),
    whole = posts.album()
  for (const seat of [0, 3, 7]) {
    path = posts.change(path, seat, 'path')
    whole = posts.change(whole, seat, 'whole')
  }
  assert.deepEqual([path.made, posts.kept(path)], [12, 27])
  assert.deepEqual([whole.made, posts.kept(whole)], [45, 60])
  assert.equal(path.versions[0].seats.join(''), 'ABCDEFGH')
  assert.equal(path.versions[3].seats.join(''), 'A’BCD’EFGH’')
  assert.ok(posts.change(posts.album(), 2, 'inside').torn)
})
test('the ticket office needs an address, a number, quick letters and four windows', () => {
  const good = []
  for (const pays of ['plan', 'window'])
    for (const reply of [true, false])
      for (const number of [true, false])
        for (let windows = 1; windows <= 8; windows++) {
          const r = posts.office({ pays, reply, number, windows })
          assert.equal(r.sold, posts.seats)
          assert.equal(r.served + r.twice, posts.seats)
          if (!r.twice && !r.lost && r.worst <= 2 && r.time <= 15)
            good.push([pays, reply, number, windows])
        }
  assert.deepEqual(good[0], ['window', true, true, 4])
  assert.ok(good.every(([pays, reply, number, n]) => pays === 'window' && reply && number && n >= 4))
})

// Unit 7: under the stage
test('the test bench agrees with what’s known about the memory of real processors', () => {
  // Textbook, x86-TSO and ARMv8, for the usual tests: 1 means that the odd result is possible
  const known = [
    ['two signs', ['x = 1; a = y', 'y = 1; b = x'], { a: 0, b: 0 }, '011'],
    ['with fences', ['x = 1; fence; a = y', 'y = 1; fence; b = x'], { a: 0, b: 0 }, '000'],
    ['with one fence', ['x = 1; fence; a = y', 'y = 1; b = x'], { a: 0, b: 0 }, '011'],
    ['letter and flag', ['x = 1; y = 1', 'a = y; b = x'], { a: 1, b: 0 }, '001'],
    ['only release', ['x = 1; y = 1:rel', 'a = y; b = x'], { a: 1, b: 0 }, '001'],
    ['release and acquire', ['x = 1; y = 1:rel', 'a = y:acq; b = x'], { a: 1, b: 0 }, '000'],
    ['two orders', ['a = x; y = 1', 'b = y; x = 1'], { a: 1, b: 1 }, '001'],
    ['the same place twice', ['x = 1', 'a = x; b = x'], { a: 1, b: 0 }, '000'],
    [
      'my own note first',
      ['x = 1; a = x; b = y', 'y = 1; c = y; d = x'],
      { a: 1, b: 0, c: 1, d: 0 },
      '011',
    ],
    [
      'four people',
      ['x = 1', 'y = 1', 'a = x; b = y', 'c = y; d = x'],
      { a: 1, b: 0, c: 1, d: 0 },
      '001',
    ],
    [
      'four people with acquire',
      ['x = 1', 'y = 1', 'a = x:acq; b = y:acq', 'c = y:acq; d = x:acq'],
      { a: 1, b: 0, c: 1, d: 0 },
      '000',
    ],
  ]
  for (const [name, program, seen, want] of known)
    assert.equal(litmus.machines.map((m) => +litmus.can(program, m, seen)).join(''), want, name)
})
test('whatever the textbook allows, a laptop does too, and a phone does everything a laptop does', () => {
  const lines = ['x = 1', 'y = 1', 'a = x', 'a = y', 'fence']
  for (const p of lines)
    for (const q of lines)
      for (const r of lines)
        for (const s of lines) {
          const program = [`${p}; ${q}`, `${r}; ${s}`.replaceAll('a =', 'b =')].map(litmus.read)
          const [t, i, a] = litmus.machines.map(
            (m) => new Set(litmus.results(program, m).map((x) => JSON.stringify(x))),
          )
          assert.ok([...t].every((x) => i.has(x)) && [...i].every((x) => a.has(x)))
        }
})
test('both land on the stage only without fences, as in the program of the same lesson', () => {
  for (const fence of [false, true]) {
    const ends = new Set()
    const go = (s) => {
      const next = [0, 1]
        .flatMap((i) => [below.act(s, i, fence), below.carry(s, i)])
        .filter((n) => n !== s)
      if (!next.length) ends.add(s.saw.map(Number).join(''))
      next.forEach(go)
    }
    go(below.night())
    assert.deepEqual([...ends].sort(), fence ? ['01', '10', '11'] : ['00', '01', '10', '11'])
    // The practice Python with notepads finds the same results.
    const { outcomes } = explore(
      build(
        `import threading
a = 0
b = 0
def ivo():
    global a
    a = 1
    ${fence ? 'fence()' : 'pass'}
    seen["ivo"] = b
def mara():
    global b
    b = 1
    ${fence ? 'fence()' : 'pass'}
    seen["mara"] = a
seen = {}
crew = [threading.Thread(target=f) for f in [ivo, mara]]
for p in crew: p.start()
for p in crew: p.join()
print(str(seen["ivo"]) + str(seen["mara"]))`,
      ),
      { pads: 'line' },
    )
    assert.deepEqual(outcomes.map((o) => o.text).sort(), [...ends].sort())
  }
})
test('tidying up saves trips, and only a marked flag stays behind the rest', () => {
  const all = below.lines.map((l) => l.id)
  assert.equal(below.trips(all), 4)
  for (const atomic of [false, true]) {
    // Everything that can be reached by swapping neighbors
    const seen = new Set()
    const go = (o) => {
      if (seen.has(o.join())) return
      seen.add(o.join())
      o.forEach((id, i) => {
        if (below.maySwap(o, i, atomic)) go(o.map((x, k) => (k === i - 1 ? id : k === i ? o[i - 1] : x)))
      })
    }
    go(all)
    assert.equal(seen.size, atomic ? 6 : 24)
    const orders = [...seen].map((s) => s.split(','))
    assert.equal(Math.min(...orders.map(below.trips)), 2)
    assert.equal(
      orders.some((o) => below.missing(o).length),
      !atomic,
    )
    const best = below.tidy(atomic)
    assert.ok(seen.has(best.join()) && below.trips(best) === 2)
    assert.equal(below.missing(best).length, atomic ? 0 : 2)
  }
})
test('a message needs both halves on a phone, and nothing at all on a laptop', () => {
  for (const out of ['plain', 'tied', 'fence'])
    for (const back of ['plain', 'tied', 'fence']) {
      assert.equal(below.letter(out, back, 'intel').bad, 0)
      assert.equal(below.letter(out, back, 'textbook').bad, 0)
      assert.equal(below.letter(out, back, 'arm').bad > 0, out === 'plain' || back === 'plain')
    }
  assert.equal(below.letter('tied', 'tied', 'arm').cost, 2)
})
test('with compare and swap nobody gets lost, and at worst n(n−1)/2 tries are for nothing', () => {
  for (const people of [2, 3]) {
    let worst = 0
    const seen = new Set()
    const go = (r) => {
      const key = JSON.stringify([r.value, r.saw, r.done, r.fails])
      if (seen.has(key)) return
      seen.add(key)
      if (r.done.every(Boolean)) {
        assert.equal(r.value, people)
        worst = Math.max(worst, r.fails)
      } else r.done.forEach((d, i) => d || go(below.attempt(r, i)))
    }
    go(below.race(people))
    assert.equal(worst, (people * (people - 1)) / 2)
  }
  let crowd = below.race(5),
    line = below.race(5)
  for (let i = 0; i < 5; i++) {
    crowd = below.rush(crowd)
    line = below.single(line)
  }
  assert.deepEqual([crowd.value, crowd.fails, line.value, line.fails], [5, 10, 5, 0])
})
test('the puppet that comes back breaks the pile, and a number on the label prevents it', () => {
  for (const counted of [false, true]) {
    let broken = 0,
      ends = 0
    const go = (p, tries) => {
      if (below.double(p).length) broken++
      const next = []
      if (p.at < 3) next.push(below.mara(p))
      if (p.ivo === null && p.top && tries < 8) next.push(below.ivo(p, counted))
      if (!next.length) {
        ends++
        if (!below.double(p).length) {
          const all = [...below.stack(p), ...p.mara, ...(p.ivo ? [p.ivo] : [])]
          assert.deepEqual(all.sort(), ['Fox', 'King', 'Owl'])
        }
      }
      next.forEach((n) => go(n, n.refused > p.refused || n.saw !== p.saw ? tries + 1 : tries))
    }
    go(below.pile(), 0)
    assert.ok(ends > 10)
    assert.equal(broken > 0, !counted)
  }
})
test('four counters need a block each, and not a byte more', () => {
  const full = below.gaps.filter((g) => below.cache(g, true).pace === 100)
  assert.deepEqual(full, [64, 128])
  assert.equal(below.cache(64, true).bytes, 256)
  assert.ok(below.cache(8, false).pace < 1 && below.cache(32, true).pace <= 1)
})

// Unit 8: many hands
test('more people never sew slower, and never beat the scissors', () => {
  for (const cut of [0, 5, 10])
    for (const pairs of [1, 2, 3]) {
      let last = Infinity
      for (let people = 1; people <= 30; people++) {
        const r = sewing.sew(people, cut, pairs)
        assert.ok(r.time <= last)
        last = r.time
        assert.ok(r.time >= Math.max((30 * 60) / people, (30 * cut) / pairs))
        // The scissors set a limit, no matter how many people there are.
        assert.ok(r.speedup <= Math.min(people, (60 * pairs) / Math.max(cut, 1e-9)) + 0.05)
        const all = r.tracks.flatMap((t) => t.bars.filter((b) => b.kind !== 'wait'))
        assert.equal(Math.round(all.reduce((s, b) => s + b.to - b.from, 0)), 1800)
        const cutting = r.tracks.flatMap((t) => t.bars.filter((b) => b.kind === 'hot'))
        for (const a of cutting)
          assert.ok(cutting.filter((b) => b.from <= a.from && a.from < b.to).length <= pairs)
      }
    }
  assert.equal(sewing.sew(1, 10, 1).time, 1800)
})
test('a plan without idle hands stays below work ÷ people + span', () => {
  const keys = sewing.jobs.filter((j) => j.split).map((j) => j.key)
  for (let bits = 0; bits < 16; bits++) {
    const split = keys.filter((_, i) => (bits >> i) & 1)
    for (let people = 1; people <= 6; people++) {
      const r = sewing.dress(split, people)
      assert.equal(r.work, 180)
      assert.ok(r.time >= Math.max(r.span, r.work / people) && r.time <= r.work / people + r.span)
      const by = new Map(r.tracks.flatMap((t) => t.bars).map((b) => [b.say, b]))
      for (const j of sewing.plan(split))
        for (const a of j.after) assert.ok(by.get(a).to <= by.get(j.key).from)
    }
  }
  assert.deepEqual(
    [1, 2, 3, 6].map((p) => sewing.dress([], p).time),
    [180, 110, 90, 90],
  )
  // Nobody else can measure or dress, so three people need 10 + 150 ÷ 3 + 20 minutes at least.
  assert.equal(sewing.dress(['Hat', 'Coat'], 3).time, 80)
  for (const s of [[], ['Hat'], ['Coat'], ['Hat', 'Shoes'], ['Hat', 'Beard'], ['Coat', 'Shoes']])
    assert.ok(sewing.dress(s, 3).time > 80)
  // More pieces can make a greedy plan worse.
  assert.equal(sewing.dress(['Hat', 'Coat', 'Shoes'], 3).time, 85)
})
test('every way to share the piles does all the work, and the bottom is the best end', () => {
  const all = Object.fromEntries(['own', 'shared', 'top', 'bottom'].map((w) => [w, sewing.share(w)]))
  for (const r of Object.values(all)) {
    const sewn = r.film.flatMap((f) => f.doing).filter((d) => d === 'sew').length
    assert.equal(sewn, r.total)
    assert.equal(r.film.at(-1).piles.flat().length, 0)
    assert.ok(r.time >= r.total / 4)
  }
  assert.ok(all.bottom.time < all.top.time && all.bottom.fetched < all.top.fetched)
  assert.ok(all.top.time < all.own.time)
  const good = Object.keys(all).filter((w) => all[w].time <= 30 && all[w].fetched <= 15)
  assert.deepEqual(good, ['bottom'])
})
test('a tournament gives the same result exactly when the brackets don’t matter', () => {
  const same = ['plus', 'most', 'minus', 'mean', 'join'].map((o) => sewing.tournament(o, 8).same)
  assert.deepEqual(same, [true, true, false, false, true])
  assert.equal(sewing.tournament('plus', 1).result, String(sewing.numbers.reduce((a, b) => a + b)))
  assert.deepEqual(
    [1, 2, 4, 8].map((p) => sewing.tournament('plus', p).time),
    [15, 8, 5, 4],
  )
})
test('the mean values for threads and cores agree with a formula for the same circle', () => {
  // With k threads at the cores, one arrives at the rate (n − k) ÷ wait and one leaves at min(k, 8) ÷ compute.
  for (const [n, compute, wait] of [
    [1, 10, 90],
    [16, 10, 10],
    [64, 10, 90],
    [88, 10, 90],
    [128, 10, 90],
  ]) {
    const p = [1]
    for (let k = 1; k <= n; k++) p[k] = (p[k - 1] * ((n - k + 1) / wait)) / (Math.min(k, 8) / compute)
    const all = p.reduce((a, b) => a + b, 0),
      rate = p.reduce((s, x, k) => s + (x / all) * (Math.min(k, 8) / compute), 0) * 1000
    const got = sewing.pool(n, compute, wait)
    assert.ok(Math.abs(got.rate - rate) < 0.2, `${n}: ${got.rate} and ${rate}`)
  }
  // And with 64 threads that really go around, with random times
  const roll = dice(7),
    long = (mean) => -Math.log(1 - roll()) * mean
  let now = 0,
    done = 0
  const back = Array.from({ length: 64 }, () => long(90)),
    busy = [],
    line = []
  while (done < 60000) {
    const a = Math.min(...back),
      b = Math.min(Infinity, ...busy)
    now = Math.min(a, b)
    if (a <= b) {
      back.splice(back.indexOf(a), 1)
      line.push(1)
    } else {
      busy.splice(busy.indexOf(b), 1)
      back.push(now + long(90))
      done++
    }
    while (line.length && busy.length < 8) {
      line.pop()
      busy.push(now + long(10))
    }
  }
  assert.ok(Math.abs((done / now) * 1000 - sewing.pool(64, 10, 90).rate) < 10)
  const fits = sewing.sizes.filter((n) => {
    const r = sewing.pool(n, 10, 90)
    return r.busy >= 95 && r.line <= 15
  })
  assert.deepEqual(fits, [88])
  assert.equal(sewing.pool(88, 10, 90).guess, 80)
  assert.equal(sewing.pool(200, 10, 90, 40).rate, sewing.pool(80, 10, 90, 40).rate)
})
test('each tool finds what it’s made for, and only trying the orders finds all three', () => {
  const runs = Object.fromEntries(
    ['count', 'seat', 'keys'].map((b) => [
      b,
      Object.fromEntries(['orders', 'knots'].map((h) => [h, sewing.hunt(b, h)])),
    ]),
  )
  assert.deepEqual(
    Object.values(runs).map((r) => [r.orders.hit, r.knots.hit]),
    [
      [1, 1],
      [1, 0],
      [1, 0],
    ],
  )
  const best = runs.count.knots.first + runs.seat.orders.first + runs.keys.orders.first
  const only = runs.count.orders.first + runs.seat.orders.first + runs.keys.orders.first
  assert.ok(best <= 100 && only > 100, `${best} and ${only}`)
  // Shaking finds them too, but it takes a lot longer than on a quiet night, when hardly anything happens.
  const shaken = sewing.hunt('count', 'shake', 0, 600),
    quiet = sewing.hunt('count', 'run', 0, 600)
  assert.ok(shaken.hit > quiet.hit)
})
test('one crown for all three makes every night a good one, and nothing less does', () => {
  const fine = []
  for (const [movers] of sewing.rules)
    for (const pim of [false, true]) {
      const o = sewing.nights({ movers, pim })
      const good = o.outcomes.find((x) => x.text === sewing.goodNight)?.count ?? 0n
      if (good === o.total) fine.push(movers + pim)
      if (movers === 'one' && pim) assert.equal(o.total, 6n)
      if (movers === 'own' && pim) assert.deepEqual([o.total, o.total - good], [26n, 10n])
    }
  assert.deepEqual(fine, ['onetrue', 'sametrue'])
  // Pim looks while Ivo is carrying a puppet.
  const bare = { movers: 'none', pim: false }
  let w = sewing.open(bare)
  const way = [0, 0, 2, 2, 2]
  for (const i of way) w = sewing.move(w, i)
  while (!sewing.stopped(w)) {
    const i = [0, 1, 2].find((k) => sewing.may(w, k))
    way.push(i)
    w = sewing.move(w, i)
  }
  assert.equal(sewing.verdict(w), 'Pim counted 2')
  assert.equal(sewing.verdict(sewing.again({ movers: 'one', pim: true }, way)), sewing.goodNight)
  const l = sewing.look(sewing.open(bare), bare)
  assert.deepEqual([l.left, l.right, l.at.join()], [2, 1, '0,0,0'])
})
