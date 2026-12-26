import test from 'node:test'
import assert from 'node:assert/strict'
import * as cut from '../src/sims/cutting.ts'
import * as talk from '../src/sims/talking.ts'
import * as news from '../src/sims/news.ts'
import * as data from '../src/sims/whose.ts'
import * as breath from '../src/sims/breath.ts'
import * as road from '../src/sims/road.ts'
import * as see from '../src/sims/seeing.ts'

// The models behind the 52 simulators of Cloud-Native Architecture
const sum = (list) => list.reduce((a, b) => a + b, 0)
const near = (a, b, by = 0.02) =>
  assert(Math.abs(a - b) <= by * Math.max(1, Math.abs(b)), `${a} and ${b}`)
const subsets = (list) => list.reduce((all, x) => [...all, ...all.map((s) => [...s, x])], [[]])
const yes = [false, true]

// Unit 1: where to cut
test('on a bad day, each good habit saves orders, and three of them are nearly enough', () => {
  const keys = cut.habits.map((h) => h.key),
    lost = (on) => cut.badDay(on).lost
  for (const on of subsets(keys))
    for (const key of keys) if (!on.includes(key)) assert(lost([...on, key]) <= lost(on), key)
  assert(lost([]) > 700 && lost(keys) <= 1)
  const three = subsets(keys).filter((s) => s.length === 3)
  assert.equal(three.filter((s) => lost(s) <= 10).length, 1, 'exactly one of the four can wait')
})
test('teams with a track of their own go when they’re ready, unless changes need two of them', () => {
  const wait = (teams, own, shared) => cut.rails({ teams, own, shared }).wait
  assert(wait(6, false, 0) > 8 && wait(6, true, 0) < 2)
  assert(wait(6, false, 0) > wait(1, false, 0))
  for (const teams of [1, 3, 6])
    assert(wait(teams, true, 0) < wait(teams, true, 30) && wait(teams, true, 30) < wait(teams, true, 60))
  // The same work gets done, only packed in another way.
  assert.equal(cut.rails({ teams: 6, own: true, shared: 0 }).list.length, 43)
  assert.equal(cut.rails({ teams: 6, own: false, shared: 0 }).list.length, 43)
})
test('the shop has one best place for two cuts', () => {
  const weigh = (at) => cut.slice(at)
  const sizes = []
  for (let n = 0; n < 3 ** cut.jobs.length; n++) {
    let k = n
    const at = {}
    for (const { key } of cut.jobs) {
      at[key] = k % 3
      k = Math.floor(k / 3)
    }
    const s = weigh(at)
    assert.equal(sum(s.sizes), cut.jobs.length)
    if (s.parts === 3 && s.biggest <= 4) sizes.push(s.crossing)
  }
  sizes.sort((a, b) => a - b)
  // Six ways to color the same cut, and the next one crosses twice as often.
  assert.deepEqual(sizes.slice(0, 7), [9, 9, 9, 9, 9, 9, 21])
  assert.equal(weigh(Object.fromEntries(cut.jobs.map((j) => [j.key, 0]))).crossing, 0)
})
test('thirty questions cost thirty trips, and one list costs one', () => {
  const ms = (where, how) => cut.phone({ items: 30, where, how }).ms
  for (const where of ['house', 'city', 'far']) {
    assert(ms(where, 'one') > ms(where, 'six') && ms(where, 'six') > ms(where, 'list') * 0.8)
    assert(ms(where, 'one') > ms('same', 'one') * 5)
  }
  near(ms('far', 'one') / ms('far', 'list'), 15, 0.1)
  assert.equal(cut.phone({ items: 30, where: 'same', how: 'one' }).fails, 0)
})
test('a few days of tidying up take away most of the breakdowns', () => {
  const all = subsets([...cut.rooms.keys()]).map(cut.plan),
    best = (days) => Math.min(...all.filter((p) => p.days <= days).map((p) => p.broken))
  assert(best(0) > 25 && best(8) <= 7)
  for (let d = 2; d <= 16; d += 2) assert(best(d) <= best(d - 2))
})
test('the new shop grows path by path, and a mistake only hurts those who already use it', () => {
  let t = cut.tree()
  assert.equal(cut.trunk(t).old, 100)
  for (const { key } of cut.paths) {
    t = cut.graft(t, key, 5)
    if (cut.ill(t, key)) t = cut.mend(t, key)
    t = cut.graft(t, key, 100)
  }
  assert.deepEqual([cut.trunk(t).old, cut.trunk(t).moved], [0, cut.paths.length])
  const slow = t.hurt
  let rash = cut.tree()
  for (const { key } of cut.paths) rash = cut.graft(rash, key, 100)
  assert(rash.hurt > slow * 5, `${rash.hurt} and ${slow}`)
})

// Unit 2: how the parts talk
test('adding is safe, renaming is not', () => {
  const ok = (key, strict) => talk.readers(talk.message([key]), strict).map((r) => r.ok)
  const added = ['note', 'card', 'grower']
  for (const key of added) assert(ok(key, false).every(Boolean), key)
  assert(ok('note', true).includes(false), 'a strict reader stumbles over a new field')
  for (const key of ['rename', 'vase', 'price', 'late']) assert(ok(key, false).includes(false), key)
  // Both names for a while: that’s how a field gets a new name.
  assert(ok('both', false).every(Boolean))
})
test('small numbers take one byte, and a used number is never used again', () => {
  assert.deepEqual(talk.varint(1), [1])
  assert.deepEqual(talk.varint(300), [0xac, 0x02])
  // The label of a field is its number times eight, plus three bits for the kind.
  const label = (no) => talk.pack([{ key: 'x', no, value: 1 }]).filter((b) => b.job === 'label').length
  assert.deepEqual([1, 15, 16, 2047, 2048].map(label), [1, 1, 2, 2, 3])
  for (const low of yes)
    for (const list of yes) {
      const w = (weight) => talk.wire({ low, list, weight })
      assert.deepEqual([w('no').wrong, w('three').wrong, w('seven').wrong].map(Number), [0, 1, 0])
      assert(w('seven').bytes.length > w('no').bytes.length)
      assert(w('seven').bytes.length < talk.json.length)
    }
})
test('a long call stays with the copy that picked up', () => {
  const at = (way, callers, copies = 6) => talk.longCall({ way, copies, callers, every: 2 })
  assert.equal(Math.round(at('once', 1).most), 100)
  assert(at('once', 12).idle > 0, 'new copies get nothing')
  for (const way of ['proxy', 'self']) for (const n of [1, 4, 12]) near(at(way, n).most, 100 / 6, 0.05)
  assert(at('renew', 12).most < at('once', 12).most)
  for (const way of talk.ways) near(sum(at(way.key, 4).share), 100)
})
test('a shorter wait before striking off a copy also strikes off healthy ones', () => {
  for (const miss of [1, 3, 5])
    for (const keep of [5, 30])
      for (const [a, b] of [
        [2, 5],
        [5, 10],
        [10, 30],
      ]) {
        const [quick, slow] = [a, b].map((beat) => talk.book({ beat, miss, keep }))
        assert(quick.wrong < slow.wrong && quick.kicked >= slow.kicked && quick.asks > slow.asks)
      }
  assert.equal(talk.book({ beat: 5, miss: 3, keep: 5 }).kicked, 0)
})
test('asking whether everything is perfect takes down everything', () => {
  const lost = (ask, misses, trust) => talk.doctor({ ask, misses, trust }).lost
  assert(lost('deep', 1, false) > 30 && lost('deep', 1, true) < 1)
  assert(lost('self', 3, false) < 1 && lost('alive', 3, false) > 5)
})
test('one assistant for each program costs memory, one for each machine doesn’t', () => {
  const at = (home, services, smart = true) => talk.mesh({ home, services, hops: 4, smart })
  assert(at('side', 20).mb > at('node', 20).mb * 10)
  assert.equal(at('side', 40).mb, 2 * at('side', 20).mb)
  assert(at('code', 20).days > at('side', 20).days && at('side', 20).days > at('node', 20).days)
  assert(!at('node', 20, false).retries && at('node', 20).retries)
})
test('without a deadline that travels along, services work for customers who have left', () => {
  const at = (pass, spare, slow, tries = 1) => talk.relay({ pass, spare, patience: 800, slow, tries })
  for (const slow of [80, 380, 980, 2480]) {
    assert.equal(at(true, false, slow).wasted, 0)
    assert.equal(at(true, true, slow).happy, true)
    assert(at(true, true, slow).done <= 800)
  }
  assert(at(false, false, 2480).wasted > 1500)
  assert(at(false, false, 2480, 3).wasted > at(false, false, 2480, 1).wasted * 2)
})
test('a page is as slow as the part it waits for', () => {
  const plan = (how) => Object.fromEntries(talk.dishes.map((d) => [d.key, how]))
  const must = { catalog: 'need', prices: 'need' }
  const row = talk.dinner({ plan: plan('need'), together: false, cap: 300 }),
    once = talk.dinner({ plan: plan('need'), together: true, cap: 300 }),
    calm = talk.dinner({ plan: { ...plan('maybe'), ...must }, together: true, cap: 150 })
  assert(once.typical < row.typical && once.slow < row.slow)
  near(once.broken, row.broken)
  assert(calm.slow < once.slow && calm.broken < once.broken)
})

// Unit 3: news instead of orders
test('whoever only tells doesn’t wait, and doesn’t fall with the listener', () => {
  const soft = news.jobs.filter((j) => !j.must).map((j) => j.key)
  let before = news.hears([], false).ms
  for (let i = 1; i <= soft.length; i++) {
    const { ms } = news.hears(soft.slice(0, i), false)
    assert(ms < before)
    before = ms
  }
  assert(news.hears([], true).lost > 0)
  assert.equal(news.hears(soft, true).lost, 0)
  // Payment has to be asked. Saying “thank you” before it answers is wrong.
  assert(news.hears([...soft, 'pay'], false).wrong > 0)
})
test('a diary can be read again, and only sums should be', () => {
  assert.equal(news.truth, 128)
  const wrong = news.readAll(news.freshDiary, 'count')
  assert.notEqual(wrong.counted, news.truth)
  const again = news.readAll(
    { ...news.freshDiary, fixed: true, counted: 0, at: { ...news.freshDiary.at, count: 0 } },
    'count',
  )
  assert.equal(again.counted, news.truth)
  // Every reader has a bookmark of their own.
  const on = news.readOn(news.freshDiary, 'mail')
  assert.equal(on.at.count, news.freshDiary.at.count)
})
test('letters stay in order exactly when the key is the order', () => {
  for (const lanes of [2, 3, 4, 6, 8])
    for (const slow of yes) {
      const at = (by) => news.sorted({ by, lanes, slow })
      assert.equal(at('order').mixed + at('city').mixed + at('one').mixed, 0)
      assert(at('any').mixed > 0)
      assert(at('one').wait > at('order').wait)
      for (const by of ['any', 'order', 'city', 'one']) assert.equal(sum(at(by).busy), 40)
    }
})
test('a power cut never charges twice if the letter carries a number', () => {
  // The plug is pulled after every possible step.
  const run = (notes, stamp, at) => {
    let k = news.freshKitchen(notes, stamp)
    for (let i = 0; i < 40; i++) k = i === at ? news.cut(k) : news.cook(k)
    return k
  }
  let twice = 0
  for (let at = 0; at < 14; at++) {
    const safe = run(true, true, at)
    // Four steps, and the card is the second one.
    assert.deepEqual(safe.did, [1, 1, 1, 1], 'cut after ' + at)
    twice += run(false, false, at).did[1] > 1
  }
  assert(twice > 0)
})
test('a letter that can’t be read is put aside, and somebody hears about it', () => {
  const desks = [1, 2, 3, 5, 99].flatMap((tries) =>
    ['drop', 'wait', 'box'].flatMap((after) =>
      yes.flatMap((watch) =>
        yes.flatMap((outbox) => yes.map((compare) => ({ d: { tries, after, watch, outbox, compare } }))),
      ),
    ),
  )
  for (const x of desks) Object.assign(x, news.stuck(x.d))
  const good = desks.filter((x) => !x.silent && x.late <= 1 && !x.behind && x.calls <= 5)
  assert(good.length > 0)
  for (const { d } of good) assert(d.after === 'box' && d.watch && d.outbox, JSON.stringify(d))
  for (const x of desks) if (x.d.after === 'drop' && !x.d.compare) assert(x.silent > 0)
})

// Unit 4: whose data is it?
test('nobody breaks if they ask instead of reading along', () => {
  const all = data.cooks.map((c) => c.key),
    shelves = data.shelves.map((s) => s.key)
  assert.deepEqual(data.pantry(shelves, all).broken, [])
  assert(data.pantry(shelves, []).broken.length >= 3)
  assert.deepEqual(data.pantry([], []).broken, [])
})
test('a copy keeps the page alive, and news keeps the copy fresh', () => {
  const of = (way) => Object.fromEntries(data.needs.map((n) => [n.key, way]))
  assert(data.fetched(of('ask'), true).dead && !data.fetched(of('ask'), false).dead)
  assert.equal(data.fetched(of('ask'), false).wrong, 0)
  assert(!data.fetched(of('news'), true).dead)
  assert(data.fetched(of('hour'), false).wrong > data.fetched(of('news'), false).wrong)
  assert(data.fetched(of('news'), false).ms < data.fetched(of('ask'), false).ms)
})
test('the sum of all pages is the stock, and a correction doesn’t erase anything', () => {
  const at = (o) => data.rose({ fix: 0, struck: false, every: 0, upto: 99, ...o })
  const r = at({})
  assert.equal(r.now, sum(r.all.map((e) => e.roses)))
  // Someone wrote 120 instead of 12.
  assert.equal(r.counted - r.now, 108)
  assert.equal(at({ fix: 108 }).now, r.counted)
  assert.deepEqual(
    [0, 20, 10].map((every) => at({ every, fix: 108 }).reads),
    [...[0, 20, 10].map((every) => at({ every, fix: 108 }).reads)].sort((a, b) => b - a),
  )
})
test('a copy between two marks is right, whatever is changed while it’s made', () => {
  let seed = 7
  const roll = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const play = (how) => {
    let d = data.freshDesk(how)
    for (let i = 0; i < 10; i++) {
      while (i < 9 && roll() < 0.5) d = data.touch(d, Math.floor(roll() * 12))
      d = data.carry(d)
    }
    return data.wrongs(d)
  }
  let after = 0
  for (let i = 0; i < 1500; i++) {
    assert.equal(play('marks'), 0)
    assert.equal(play('lock'), 0)
    after += play('after') > 0
  }
  assert(after > 300)
  assert(data.freshDesk('lock').waits === 0)
})
test('an address is only gone when every copy is', () => {
  const ears = ['shop', 'florist', 'courier', 'points', 'search', 'mail'],
    good = { ears, keys: true, dust: 14, scan: true, day: 14 }
  assert.deepEqual([data.forget(good).left, data.forget(good).law], [0, 0])
  for (const less of [
    ...ears.map((e) => ({ ears: ears.filter((x) => x !== e) })),
    { keys: false },
    { scan: false },
    { dust: 90 },
    { day: 3 },
  ])
    assert(data.forget({ ...good, ...less }).left > 0, JSON.stringify(less))
})
test('forty roses are never sold twice if they’re held for a while', () => {
  for (const minutes of [1, 3, 5, 6, 10, 15])
    for (const line of yes) {
      const s = data.sell({ how: 'hold', minutes, line })
      assert.equal(s.double, 0)
      assert(s.sold <= 40 && s.sold + s.free <= 40)
    }
  assert(data.sell({ how: 'look', minutes: 5, line: false }).double > 50)
  const held = (minutes, line) => data.sell({ how: 'hold', minutes, line })
  assert(held(1, true).angry > held(5, true).angry)
  assert.equal(held(6, true).sold, 40)
  assert(held(6, false).sold < 40, 'without a waiting list, some stay in the shop')
})

// Unit 5: growing and shrinking
test('counting the letters beats looking at the processor', () => {
  const at = (o) => breath.hour({ by: 'line', per: 20, calm: 2, ...o })
  assert(at({ by: 'cpu' }).wait > 60 && at({}).wait <= 5)
  for (const calm of [0, 2, 4, 8])
    for (const [a, b] of [
      [5, 10],
      [10, 30],
      [30, 60],
    ])
      assert(
        at({ per: a, calm }).paid > at({ per: b, calm }).paid * 0.97 &&
          at({ per: a, calm }).wait <= at({ per: b, calm }).wait,
      )
})
test('free seats bridge the 90 seconds until a machine is there', () => {
  for (const rush of [4, 8, 12, 16]) {
    const at = (spare, polite) => breath.chairs({ spare, rush, polite, at: 40 })
    assert.equal(at(24, true).standing, 0)
    assert(at(0, true).standing >= at(8, true).standing)
    // A seat that nobody gives up is of no use.
    assert(at(24, false).standing >= at(24, true).standing)
    assert.equal(breath.chairs({ spare: 0, rush, polite: false, at: 130 }).standing, 0)
  }
})
test('whoever takes only what they can carry drops nothing', () => {
  const at = (pull, second = false) => breath.belt({ pull, second, at: 20 })
  assert(at([false, false, false]).lost > 100)
  assert.equal(at([true, true, true]).lost, 0)
  // One who doesn’t take part is enough, and it’s lost at that place.
  assert.deepEqual(
    at([false, true, true]).fell.map((n) => n > 0),
    [true, false, false],
  )
  assert(at([true, true, true], true).out > at([true, true, true]).out)
})
test('a limit that feels its way finds the room there is', () => {
  const felt = breath.feel({ how: 'feel', limit: 0, spare: 3 }),
    tight = breath.feel({ how: 'fixed', limit: 14, spare: 0 }),
    wide = breath.feel({ how: 'fixed', limit: 60, spare: 0 })
  assert(felt.ms < wide.ms && felt.idle < tight.idle)
  near(tight.ms, 50)
  assert(tight.idle > 40)
})
test('a jam that feeds itself stays until fewer people are let in', () => {
  const at = (o) => breath.jam({ load: 280, tries: 3, door: 100, opens: 0, ...o })
  assert.equal(at({}).well, 0)
  assert.equal(at({ load: 180 }).well, 1)
  assert.equal(at({ tries: 1 }).well, 1)
  assert.equal(at({ door: 60, opens: 2 }).well, 1)
  assert(at({ door: 60, opens: 2 }).turned <= 15000)
  // Before the dip, everything is fine, also with three tries.
  assert(
    at({})
      .good.slice(0, 14)
      .every((g) => g > 279),
  )
})
test('eight copies give 28 hands of two, and one bad customer only takes one of them down', () => {
  assert.equal(breath.pairsOf(8, 2).length, 28)
  assert.equal(breath.pairsOf(8, 3).length, 56)
  assert.equal(new Set(breath.pairsOf(8, 2).map(String)).size, 28)
  for (let bad = 0; bad < 56; bad++) {
    const all = breath.deal({ how: 'all', cards: 2, other: true, bad }),
      fixed = breath.deal({ how: 'fixed', cards: 2, other: true, bad }),
      hands = breath.deal({ how: 'cards', cards: 2, other: true, bad })
    assert.deepEqual([all.dead, fixed.dead, hands.dead], [55, 13, 1])
  }
})
test('at midnight, orders first and a short line', () => {
  const at = (o) => breath.night({ room: 600, first: false, gentle: false, more: false, ...o })
  for (const room of [200, 600, 2000, 6000])
    for (const gentle of yes)
      for (const more of yes) {
        assert.equal(at({ room, gentle, more, first: true }).lost, 0)
        assert(at({ room, gentle, more }).lost > 0)
        assert.equal(at({ room, gentle, more }).falls > 0, !gentle)
      }
  assert(at({ room: 6000 }).wait > at({}).wait * 5)
  // Those who are sent away or lose their order are the same people, whoever goes first.
  const [a, b] = yes.map((first) => at({ first }))
  near(a.lost + a.away, b.lost + b.away)
})

// Unit 6: a road that all teams like to use
test('a caretaker who looks finds what one who only listens has missed', () => {
  const day = (how) => {
    let c = road.freshCare(how)
    c = { ...c, awake: false }
    c = road.crash(road.wish(c, 0, 1), 1)
    c = { ...c, awake: true }
    for (let i = 0; i < 8; i++) c = road.round(c)
    return road.off(c)
  }
  assert.equal(day('look'), 0)
  assert(day('news') > 0)
})
test('five answers become nine files that all carry the same name', () => {
  const form = { name: 'photo-cards', team: 'cards', open: true, data: true, size: 'M', version: 2 },
    said = (f) => f.flatMap((x) => x.lines.map((l) => l.say))
  const all = road.files(form)
  assert.equal(all.length, 9)
  assert(said(all).length > 45)
  assert(said(all).every((l) => l.length < 60 && !/undefined|null/.test(l)))
  assert.equal(road.files({ ...form, open: false }).length, 8)
  assert.equal(road.files({ ...form, data: false }).length, 8)
  assert(said(road.files({ ...form, name: 'bows' })).every((l) => !l.includes('photo-cards')))
})
test('rules only stop what they should if they know an exception', () => {
  const on = road.rules.map((r) => r.key),
    at = (o) => road.guard({ on, jobs: true, mode: 'stop', ...o })
  assert.deepEqual([at({}).risky, at({}).wrong], [0, 0])
  assert(at({ jobs: false }).wrong > 0)
  assert(at({ on: [] }).risky > 0)
  for (const less of on) assert(at({ on: on.filter((r) => r !== less) }).risky > 0, less)
})
test('cities in houses of their own: one fire only hurts a few', () => {
  const hurt = (by, houses) => road.living({ by, houses, test: true, hit: 0 }).hurt
  for (const n of [1, 2, 3, 4, 6]) {
    assert.equal(hurt('service', n), 100)
    near(hurt('city', n), (100 * Math.ceil(6 / n)) / 6)
  }
  const hours = (houses) => road.living({ by: 'city', houses, test: true, hit: null }).hours
  assert.equal(hours(4) - hours(3), hours(3) - hours(2))
})
test('a note that’s handed on keeps the test away from everybody else', () => {
  const at = (pass, how = 'note', people = 12) => road.lab({ how, people, pass })
  assert.deepEqual([at([0, 1, 2]).mine, at([0, 1, 2]).calm], [true, 100])
  assert.equal(at([0, 2]).mine, false)
  assert(at([], 'shared').calm < 60)
  assert(at([], 'full').copies > at([0, 1, 2]).copies * 20)
  assert(at([], 'shared', 30).calm < at([], 'shared', 3).calm)
})
test('what teams ask for saves more than what sounds good', () => {
  const at = (picked, asked = true, must = false) => road.quarter(picked, asked, must)
  const all = subsets(road.plans.map((p) => p.key)).filter((s) => !at(s).over)
  const best = Math.max(...all.map((s) => at(s).saved))
  assert(best > 200)
  assert(at(['form', 'data', 'preview', 'rules', 'docs']).saved === best)
  assert(at(['engine', 'portal']).saved < best / 4)
  // Forcing people to use it saves less than letting them choose.
  for (const s of all) assert(at(s, true, true).saved <= at(s).saved)
})

// Unit 7: watch it, change it, pay for it
test('only what the customer waits for makes the page faster', () => {
  const { total, rows, waits } = see.follow([])
  assert.deepEqual([total, waits], [550, 4])
  for (const { key } of see.spans) {
    const row = rows.find((r) => r.key === key)
    const quick = see.follow([key]).total
    if (row.waits) assert(quick < total, key)
    else assert.equal(quick, total, key)
  }
  // Three weeks are only enough for the right three.
  const good = subsets(see.spans.map((s) => s.key)).filter(
    (s) => s.length <= 3 && see.follow(s).total <= 330,
  )
  assert(good.length >= 1 && good.length <= 3)
})
test('whoever decides at the end sees every error that has ended', () => {
  const at = (o) => see.sample({ when: 'end', share: 5, errors: true, slow: true, wait: 9, ...o })
  assert.equal(see.traces.length, 240)
  assert.deepEqual([at({}).errors, at({}).slow], [4, 5])
  assert(at({ wait: 3 }).errors < 4)
  assert(at({ wait: 20 }).memory > at({ wait: 9 }).memory * 2)
  assert(at({ when: 'start', share: 5 }).errors < 4)
  assert.equal(at({ when: 'start' }).memory, 0)
  assert.equal(at({ share: 100 }).share, 100)
})
test('a rehearsal finds three differences, and hurts nobody if it has a dummy', () => {
  let d = { ...see.freshDark, sandbox: true, share: 50 }
  for (let i = 0; i < 3; i++) d = see.hour(d)
  for (const { key } of see.bugs) assert(d.seen[key] > 0, key)
  assert.equal(d.twice, 0)
  assert(see.hour({ ...see.freshDark, sandbox: false, share: 50 }).twice > 0)
  assert(see.darkMs(100) > see.darkMs(50) && see.darkMs(50) === see.darkMs(5))
})
test('a field goes last, after nobody reads it anymore', () => {
  const steps = (list) =>
    list.reduce(
      (g, who) =>
        typeof who === 'string' ? see.deploy(g, who) : { ...g, tested: [...g.tested, see.pair(...who)] },
      see.freshGo,
    )
  // Old readers can’t live with the new stock, and new ones can’t live with the oldest.
  assert.deepEqual(
    [1, 2, 3].map((s) => see.fits(1, s)),
    [true, true, false],
  )
  assert.deepEqual(
    [1, 2, 3].map((s) => see.fits(2, s)),
    [false, true, true],
  )
  assert.equal(steps(['Stock', 'Shop', 'App', 'Stock']).broken, 0)
  for (const wrong of [['Stock', 'Stock'], ['Shop'], ['Stock', 'Shop', 'Stock']])
    assert(steps(wrong).broken > 0, wrong.join())
})
test('the bill is what’s reserved, not what’s used', () => {
  const asks = Object.fromEntries(see.rents.map((r) => [r.key, r.asks]))
  const now = see.bill(asks)
  assert.deepEqual([now.dollars, Math.round(now.cents)], [21000, 35])
  assert.equal(now.cores, sum(see.rents.map((r) => r.asks)))
  const fit = Object.fromEntries(see.rents.map((r) => [r.key, Math.ceil((r.most * 1.15) / 5) * 5]))
  assert.equal(see.bill(fit).tight, 0)
  assert(see.bill(fit).cents <= 17 && see.bill(fit).used > 2 * now.used)
  assert(see.bill(Object.fromEntries(see.rents.map((r) => [r.key, 0]))).tight > 0)
})
test('the same tools ruin a flower shop and carry a big company', () => {
  const left = (who, on) => see.firm(who, on).left,
    all = see.tools.map((t) => t.key)
  assert(left('flower', all) < 0 && left('posy', all) >= 90)
  assert(left('posy', []) < 70)
  for (const { key } of see.firms) {
    const best = subsets(all).sort((a, b) => left(key, b) - left(key, a))[0]
    assert(left(key, best) >= 90, key)
    assert(best.includes('tests') && best.includes('rented'), key)
    if (key !== 'posy') assert.equal(best.length, 2, key)
  }
})
test('ten days are enough for a quiet Sunday, if they’re spent well', () => {
  assert.equal(sum(see.coming), 50)
  const all = subsets(see.plans10.map((t) => t.key))
    .map((on) => ({ on, ...see.sunday(on, true) }))
    .filter((r) => r.days <= see.prepDays)
  const good = all.filter((r) => r.share >= 99 && !r.twice)
  assert(good.length >= 1 && good.length <= 3)
  for (const r of good)
    assert(r.on.includes('letter') && r.on.includes('book') && r.on.includes('rehearse'))
  // A mesh and a second cluster take too long to help in time.
  for (const r of good) assert(!r.on.includes('mesh') && !r.on.includes('second'))
  assert(see.sunday([], false).share < 50)
})
