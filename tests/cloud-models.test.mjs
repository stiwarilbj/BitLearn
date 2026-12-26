import test from 'node:test'
import assert from 'node:assert/strict'
import * as rent from '../src/sims/rent.ts'
import * as zones from '../src/sims/zones.ts'
import * as bytes from '../src/sims/bytes.ts'
import * as boxes from '../src/sims/boxes.ts'
import * as helpers from '../src/sims/helpers.ts'
import * as badges from '../src/sims/badges.ts'
import * as bill from '../src/sims/bill.ts'
import * as recipe from '../src/sims/recipe.ts'
import * as managed from '../src/sims/managed.ts'
import * as moving from '../src/sims/moving.ts'

const near = (a, b, by, say) => assert(Math.abs(a - b) <= by, `${say ?? ''} ${a} is not about ${b}`)
const sum = (v) => v.reduce((a, b) => a + b, 0)
const range = (n) => Array.from({ length: n }, (_, i) => i)
const names = (list) => list.map((x) => x.key)
// Every way to switch a list of things on or off
const subsets = (list) => range(2 ** list.length).map((n) => list.filter((_, i) => (n >> i) & 1))
// Every way to choose one of the options for each place
const choices = (options, places) =>
  places ? choices(options, places - 1).flatMap((c) => options.map((o) => [...c, o])) : [[]]
// Every order of a list
const orders = (list) =>
  list.length
    ? list.flatMap((x, i) => orders(list.filter((_, k) => k !== i)).map((o) => [x, ...o]))
    : [[]]
// Every mix of the settings of a simulator
const mixes = (settings) =>
  Object.entries(settings).reduce(
    (all, [key, values]) => all.flatMap((s) => values.map((v) => ({ ...s, [key]: v }))),
    [{}],
  )
// The same dice for every run
const dice = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647

// ——— Renting a Computer
test('one more machine is worth buying as long as it’s busy for more than half the day', () => {
  // By hand: owning costs $1.20 a day, renting ten cents an hour, so 12 hours is where it tips.
  for (const day of Object.keys(rent.days)) {
    const cost = range(16).map((own) => rent.rentbuy(day, own).cost),
      best = cost.indexOf(Math.min(...cost)),
      busy = (n) => rent.days[day].need.filter((x) => x >= n).length
    assert(busy(best) >= 12 && busy(best + 1) <= 12, day)
    for (const own of range(16)) {
      const r = rent.rentbuy(day, own)
      assert.equal(r.busy + r.rented, sum(rent.days[day].need))
      assert.equal(r.busy + r.idle, own * 24)
    }
  }
  assert.equal(rent.rentbuy('evening', 0).cost.toFixed(2), (sum(rent.days.evening.need) / 10).toFixed(2))
})
test('ten guests fit exactly, and only a good order gets everybody in', () => {
  const { guests, room, firstFit, hosts, fits } = rent
  // All cores and three quarters of the memory: 46 of 48 cores
  assert(
    sum(guests.map((g) => g.cores)) <= 3 * room.cores && sum(guests.map((g) => g.gb)) <= 3 * room.gb,
  )
  const roll = dice(3)
  let all = 0
  for (let i = 0; i < 400; i++) {
    const order = range(10).sort(() => roll() - 0.5),
      home = firstFit(order)
    for (const h of hosts(home)) assert(h.free.cores >= 0 && h.free.gb >= 0)
    // Whoever’s still outside really has no room anywhere.
    home.forEach((h, g) => h < 0 && range(3).forEach((k) => assert(!fits(home, g, k))))
    all += home.every((h) => h >= 0)
  }
  assert(all > 0 && all < 400, all + ' of 400 orders')
})
test('the database needs memory, the other two need cores, and only the best three stay in the budget', () => {
  const ways = mixes({ family: [0, 1, 2], size: [0, 1, 2, 3] })
  const best = rent.jobs.map((_, j) => {
    const good = ways.filter((o) => !rent.fitOut(j, o).tight)
    return good.sort((a, b) => rent.fitOut(j, a).month - rent.fitOut(j, b).month)[0]
  })
  // By hand: 50 GB fit into 64, which are 8 cores of the elephant and 32 cores of the thinker.
  assert.deepEqual(
    best.map((b) => rent.families[b.family].name),
    ['Thinker', 'Thinker', 'Elephant'],
  )
  const menu = rent.wholeMenu(best)
  assert.equal(menu.tight, 0)
  // The goal can be reached with the best three, and not with a single slip.
  assert(menu.month <= 960)
  for (const list of choices(ways, 2).slice(0, 144))
    for (const third of ways) {
      const m = rent.wholeMenu([...list, third])
      if (!m.tight) assert(m.month >= menu.month - 1e-9)
    }
})
test('credits are saved, spent and never created', () => {
  for (const size of range(3))
    for (const start of [0, 6, 12, 18, 23])
      for (const work of [0, 60, 180, 300]) {
        const c = rent.credits(size, start, work)
        const { base } = rent.small[size]
        assert(c.line.every((s) => s >= 0 && s <= c.most + 1e-9))
        c.used.forEach((u, h) => {
          assert(u <= 1 + 1e-9 && u <= c.wanted[h] + 1e-9)
          // What’s used beyond the base has to come out of the savings.
          if (base < 1) assert(u * 60 <= c.line[h] + base * 60 + 1e-6)
        })
        if (base === 1) assert.equal(c.slowed, 0)
      }
  // Sleeping through the night is what makes three hours in the evening possible.
  assert(rent.credits(1, 0, 180).slowed > 0)
})
test('whatever is in the image doesn’t have to happen in the morning', () => {
  const all = names(rent.chores)
  for (const inside of subsets(all)) {
    const b = rent.bake(inside, 7)
    assert.equal(
      b.ready,
      25 + sum(rent.chores.filter((c) => !inside.includes(c.key)).map((c) => c.time)),
    )
    assert.equal(b.leaked, +inside.includes('secret'))
    if (b.ready <= 60) assert(['updates', 'tools'].every((k) => inside.includes(k)))
  }
})
test('only one way to spread three things survives every blow for $7', () => {
  const good = choices(['own', 'net', 'box'], 3).filter((where) =>
    Object.keys(rent.blows).every((blow) => {
      const m = rent.morning(where, blow, true)
      return !m.lost && !m.stuck && m.month <= 7
    }),
  )
  // Photos in file storage, the database on a network disk, previews wherever they cost nothing
  assert.deepEqual(good, [['box', 'net', 'own']])
  assert.equal(rent.morning(['box', 'net', 'own'], 'delete', false).lost, 1)
})
test('nobody can take over the last two duties', () => {
  for (const level of range(5)) {
    const mine = rent.layers.flatMap((_, i) => (rent.whose(level, []).mine[i] ? [i] : []))
    assert(mine.includes(5) && mine.includes(6))
    // Whoever does everything that’s theirs gets through the year.
    assert.equal(rent.whose(level, mine).hit, 0)
    for (const m of mine)
      assert(
        rent.whose(
          level,
          mine.filter((x) => x !== m),
        ).hit > 0,
      )
  }
  assert.deepEqual(
    range(5).map((l) => rent.whose(l, []).duties),
    [7, 5, 4, 3, 2],
  )
})
test('the move only works with every step, from the short memory to the open door', () => {
  const run = (steps) => rent.moveOut(steps.reduce(rent.act, rent.closet()))
  // The first copy takes eight hours. The second one catches up, and the third only takes a minute.
  const good = ['short', 'copy', 'copy', 'close', 'copy', 'sign', 'open', 'off']
  assert.deepEqual([run(good).lost, run(good).moved], [0, 1])
  assert(run(good).away <= 5, run(good).away + ' minutes')
  // Leave out any of the first six, and it costs orders, or a door that stays closed.
  for (const i of range(6)) {
    const m = run(good.filter((_, k) => k !== i))
    assert(m.lost > 0 || m.away > 5 || !m.moved, 'without step ' + (i + 1))
  }
  // Without the short memory of the address, visitors stand at the closed door for an hour.
  assert(run(good.slice(1)).away >= 60)
})

// ——— Where on Earth?
test('with one house more, a dark house costs a sixth instead of half', () => {
  for (const count of [1, 2, 3])
    for (const per of range(12).map((i) => i + 1))
      for (const dark of subsets(range(count))) {
        const h = zones.houses(count, per, dark)
        assert.equal(h.refused, Math.max(0, 900 - (count - dark.length) * per * 100))
      }
  // The least that survives a dark house: 18 machines in two houses, 15 in three (5 each)
  const least = (count) => {
    for (let per = 1; ; per++) if (!zones.houses(count, per, [0]).refused) return count * per
  }
  assert.deepEqual([least(2), least(3)], [18, 15])
})
test('distances and times fit the globe', () => {
  // Vienna to Frankfurt is about 600 km, to Sydney about 16,000 km. Light in glass does 200 km in a millisecond.
  near(zones.ping('Vienna', 'Frankfurt'), 3 + (2 * 600 * 1.5) / 200, 1)
  near(zones.ping('Vienna', 'Sydney'), 3 + (2 * 15950 * 1.5) / 200, 5)
  for (const crowd of Object.keys(zones.crowds)) {
    near(sum(zones.crowds[crowd].at.map(([, s]) => s)), 1, 1e-9)
    for (const i of range(zones.places.length)) {
      const s = zones.settle(crowd, i)
      assert(
        s.ms >= Math.min(...s.ways.map((w) => w.ms)) && s.ms <= Math.max(...s.ways.map((w) => w.ms)),
      )
    }
  }
  // Exactly one place is close to Vienna, in the EU, clean and cheap at the same time.
  const good = zones.places.filter((p, i) => {
    const s = zones.settle('vienna', i)
    return p.eu && s.ms <= 40 && p.grams <= 100 && p.price <= 105
  })
  assert.deepEqual(
    good.map((g) => g.city),
    ['Stockholm'],
  )
})
test('a house can only go dark unnoticed if all four needed parts are in every house', () => {
  const needed = zones.goods.flatMap((g, i) => (g.need ? [i] : []))
  for (const wide of subsets(range(5))) {
    const r = zones.reach(wide, 'A')
    assert.equal(
      r.open,
      needed.every((i) => wide.includes(i)),
    )
    assert.equal(zones.reach(wide, 'city').open, false)
    assert.equal(zones.reach(wide, '').open, true)
  }
  // Statistics can wait. Leaving them where they are is what keeps the bill under $300.
  assert(zones.reach(needed, 'A').month <= 300 && zones.reach(range(5), 'A').month > 300)
})
test('a second kitchen is quicker the more of it is already there', () => {
  for (const trained of [true, false]) {
    const down = range(4).map((k) => zones.standby(k, 24, trained).down)
    for (const i of [1, 2, 3]) assert(down[i] < down[i - 1])
  }
  const good = mixes({ kind: range(4), every: [1, 6, 24], trained: [true, false] }).filter((s) => {
    const r = zones.standby(s.kind, s.every, s.trained)
    return r.down <= 30 && r.lost <= 1 && r.month <= 400
  })
  assert(good.length && good.every((g) => g.kind === 2 && g.trained))
})
test('the sign turns quickly only with a short memory, and asks more often for it', () => {
  const s = (ttl, every, misses, at = 1e6) => zones.signpost(ttl, every, misses, at)
  near(s(60, 10, 3).moved, 0.97, 1e-9)
  assert(s(3600, 10, 3).most > 3400 && s(60, 10, 3).most < 120)
  assert(s(60, 10, 1).alarms > 1000 && s(60, 10, 3).alarms < 1)
  assert(s(5, 10, 3).asks > s(60, 10, 3).asks)
  for (const at of range(300)) {
    const m = s(60, 10, 3, at).moved
    assert(m >= 0 && m <= 0.97 && (at >= 30 || m === 0))
  }
})
test('the order travels to Washington only without a name', () => {
  const at = [0, 1, 0, 2, 2]
  assert.deepEqual([zones.flow(at, [2, 3, 4]).leaks, zones.flow(at, [2, 3, 4]).broken], [0, 0])
  assert.equal(zones.flow(at, []).leaks, 2)
  for (const masked of subsets(range(5))) {
    const f = zones.flow(at, masked)
    assert.equal(f.leaks, [3, 4].filter((i) => !masked.includes(i)).length)
    assert.equal(f.broken, [0, 1].filter((i) => masked.includes(i)).length)
  }
})
test('small talk between the houses adds up to terabytes', () => {
  // By hand: 2 million pages × 30 days × 40 calls × 40 kB = 96 TB, and two thirds of it cross the street.
  near(zones.chat({ count: 3, home: false, zip: false, copies: false }).tb, 64, 1e-9)
  assert.equal(zones.chat({ count: 1, home: false, zip: false, copies: false }).tb, 0)
  for (const s of mixes({
    count: [2, 3],
    home: [true, false],
    zip: [true, false],
    copies: [true, false],
  })) {
    const on = zones.chat({ ...s, zip: true }),
      off = zones.chat({ ...s, zip: false })
    near(on.tb * 4, off.tb, 1e-9)
    assert(zones.chat({ ...s, home: true }).cost <= zones.chat({ ...s, home: false }).cost)
  }
})
test('leaving after as many minutes as a move costs is never worse than twice the best', () => {
  const tip = zones.moving / zones.minute
  assert.equal(tip, 45)
  for (let seed = 1; seed < 60; seed++) {
    const list = zones.outages(seed)
    for (const row of zones.rule(list, tip).rows)
      assert(row.cost <= 2 * Math.min(row.long * zones.minute, zones.moving) + 1e-9)
    const r = zones.rule(list, tip)
    assert(r.mean >= r.prophet - 1e-9)
    // Never moving and moving at once are the two ends of the dial.
    near(zones.rule(list, 1e9).mean, r.wait, 1e-9)
    near(zones.rule(list, 0).mean, r.leave, 1e-9)
  }
})

// ——— Bytes for Rent
test('object storage moves the whole file for a few letters', () => {
  const [block, file, object] = bytes.store({ size: 100, bite: 4, times: 10, users: 1 })
  assert.deepEqual([block.moved, file.moved, object.moved], [0.04, 0.04, 1000])
  assert.equal(object.amp, 25000)
  assert(bytes.store({ size: 1, bite: 4, times: 1, users: 2 })[0].fails)
})
test('a prefix finds what starts with it, and folders are only drawn', () => {
  for (const plan of Object.keys(bytes.plans)) {
    const all = bytes.keys(plan)
    assert.equal(all.length, 10)
    for (const k of all)
      for (const cut of [0, 1, 3, 5, 8]) {
        const p = k.slice(0, cut),
          l = bytes.list(plan, p, false)
        assert.deepEqual(
          l.hits,
          all.filter((x) => x.startsWith(p)),
        )
        assert.equal(l.vienna + l.extra, l.hits.length)
        // With folders, nothing gets lost. It’s only shown in groups.
        const f = bytes.list(plan, p, true)
        assert.equal(f.files.length + sum(f.groups.map(([, n]) => n)), l.hits.length)
      }
  }
  // Only with the city first is there one beginning for all of Vienna.
  const one = (plan) =>
    range(12).some((n) => {
      const p = bytes
        .keys(plan)
        .find((k) => k.includes('vienna'))
        .slice(0, n)
      const l = bytes.list(plan, p, false)
      return l.vienna === 5 && !l.extra
    })
  assert.deepEqual(['year', 'city', 'flat'].map(one), [false, true, false])
})
test('any four of six pieces are enough, and a dark house takes a third', () => {
  for (const need of [2, 4, 6, 10])
    for (const spare of range(7)) {
      const all = need + spare
      for (const broken of [[], [0], [0, 1, 2], range(spare), range(spare + 1)]) {
        const s = bytes.shards(
          need,
          spare,
          broken.filter((i) => i < all),
          [],
        )
        assert.equal(s.alive, all - broken.filter((i) => i < all).length >= need)
        assert.equal(s.space, all / need)
      }
      assert.equal(bytes.shards(need, spare, [], [0]).alive, spare >= Math.ceil(all / 3))
    }
})
test('small pieces survive the tunnel, and one large one never does', () => {
  // By hand: 5,000 MB in one go take 1,000 s at 5 MB a second. No stretch between two tunnels is that long.
  assert.equal(bytes.upload(5000, 1, 60, 0).finished, Infinity)
  const good = mixes({ part: [5, 10, 50, 100, 500], lanes: [1, 3, 5, 8], tunnel: [40, 60, 90] })
  for (const { part, lanes, tunnel } of good) {
    const u = bytes.upload(part, lanes, tunnel, 0)
    assert.equal(u.pieces, Math.ceil(5000 / part))
    // Nobody’s faster than the road: 25 MB a second.
    assert(u.finished >= 200)
    assert(u.curve.every((v, i) => !i || v >= u.curve[i - 1] - 1e-9))
  }
})
test('a signed link opens one file until its time is up, and no letter may change', () => {
  const url = bytes.link('photos/eva.jpg', 600)
  assert.equal(bytes.door(url, 599).why, 'open')
  assert.equal(bytes.door(url, 601).why, 'late')
  assert.equal(bytes.door(url.replace('eva', 'ben'), 1).why, 'sign')
  assert.equal(bytes.door(url.replace('600', '900'), 1).why, 'sign')
  for (const i of range(url.length)) {
    const wrong = url.slice(0, i) + (url[i] === 'x' ? 'y' : 'x') + url.slice(i + 1)
    assert(!bytes.door(wrong, 1).ok, wrong)
  }
})
test('with versions, even a program that runs wild can be undone', () => {
  const wild = bytes.wild(bytes.fresh(), true)
  assert.equal(bytes.look(wild).fine, 0)
  const back = range(4).reduce((s, i) => bytes.drop(s, i), wild)
  assert.deepEqual(back, bytes.fresh())
  // Without them, there’s nothing to go back to.
  const gone = bytes.wild(bytes.fresh(), false)
  assert.equal(bytes.look(range(4).reduce((s, i) => bytes.drop(s, i), gone)).fine, 0)
})
test('the cheapest month for a move is where keeping and reading cross', () => {
  const costs = range(25).flatMap((back) =>
    range(25)
      .filter((c) => c >= back)
      .map((cellar) => ({ back, cellar, ...bytes.shelf(back, cellar) })),
  )
  // By hand: the back room saves $11 and costs $10 for each time everything’s read: from 1.1 on.
  const best = costs.filter((c) => c.cellar >= 12).sort((a, b) => a.cost - b.cost)[0]
  assert.equal(
    best.back,
    range(24).findIndex((m) => 10 * bytes.wanted(m) < 11),
  )
  assert.equal(best.waits, 0)
  assert(costs.filter((c) => c.cost <= 210 && !c.waits).length > 0)
  assert(bytes.shelf(24, 24).cost > 500)
})
test('one vault gets through the year for $250', () => {
  const keys = Object.keys(bytes.choices)
  const all = mixes(Object.fromEntries(keys.map((k) => [k, range(bytes.choices[k].length)])))
  const good = all.filter((v) => bytes.vault(v).ok === 5 && bytes.vault(v).cost <= 250)
  assert.deepEqual(good, [{ way: 1, pieces: 1, homes: 1, past: 1, age: 1, show: 1 }])
})

// ——— Boxes in Boxes
test('the best order builds in three seconds, and the list has to come before the libraries', () => {
  const all = orders(Object.keys(boxes.lines).filter((k) => k !== 'base' && k !== 'start')),
    of = (o) => boxes.bake(['base', ...o, 'start'], 'code', true, true)
  const good = all.filter((o) => of(o).ok && of(o).secs <= 5)
  assert(good.length)
  for (const o of good) {
    assert(o.indexOf('list') < o.indexOf('libs') && o.indexOf('libs') < o.indexOf('code'))
    assert.equal(of(o).secs, 2)
  }
  // A new library is work, whatever the order.
  for (const o of all.filter((x) => of(x).ok))
    assert(boxes.bake(['base', ...o, 'start'], 'list', true, true).secs >= 90)
})
test('without a system in each box, three times as many fit', () => {
  // By hand: 64,000 / 1,400 = 45 and 64,000 / 420 = 152
  assert.deepEqual(
    range(3).map((k) => boxes.fill(k, 0).room),
    [45, 152, 148],
  )
  for (const k of range(3))
    for (const n of [0, 1, 40, 100, 200]) {
      const f = boxes.fill(k, n)
      assert(f.apps + f.extra <= boxes.host)
      assert.equal(f.n + f.turned, n)
      if (n) assert.equal(f.hits, k === 1 ? f.n : 1)
    }
})
test('the watcher always gets back to what was wanted, as long as there’s room', () => {
  const roll = dice(9)
  let f = boxes.fleet()
  for (let i = 0; i < 400; i++) {
    const want = Math.floor(roll() * 9)
    const dark = roll() < 0.3 ? [Math.floor(roll() * 3)] : []
    f = { ...f, dark, pods: f.pods.filter((p) => !dark.includes(p.on) && roll() > 0.2) }
    f = boxes.watch(f, want)
    assert.equal(f.pods.length, want)
    assert.equal(new Set(f.pods.map((p) => p.id)).size, want)
    for (const h of range(3)) assert(f.pods.filter((p) => p.on === h).length <= boxes.slots)
  }
  // Two machines have eight places. The ninth box waits.
  assert.equal(boxes.watch({ ...f, pods: [], dark: [0] }, 9).pods.length, 8)
})
test('twelve boxes fit on one machine if nobody asks for more than they need', () => {
  const good = mixes({
    mem: [250, 500, 650, 1000, 2000],
    most: [500, 700, 800, 1000, 2000],
    cpu: [0.1, 0.25, 0.5, 1],
    fast: [0.25, 0.5, 1, 2],
    machines: [1],
  }).filter((a) => {
    const r = boxes.room(a)
    return a.most >= a.mem && r.placed === 12 && !r.killed && r.slow === 1
  })
  assert(good.length)
  for (const g of good) assert(g.mem * 12 <= 8000 && g.cpu * 12 <= 4 && g.most >= 800 && g.fast >= 1)
})
test('one of the checks restarts healthy boxes, and the right two get by with one restart', () => {
  const all = mixes({ ready: [true, false], alive: ['none', 'self', 'deep'], wait: [0, 10, 30, 60] })
  for (const c of all) {
    const l = boxes.live(c)
    assert.equal(l.steps.length, 240)
    const good = l.errors <= 10 && l.restarts.length === 1
    assert.equal(good, c.ready && c.alive === 'self' && c.wait >= 30, JSON.stringify(c))
  }
  // Whoever looks before the program is up never lets it start.
  assert(boxes.live({ ready: true, alive: 'self', wait: 0 }).restarts.length > 5)
})
test('a rollout never falls below what’s allowed, and a broken version stops by itself', () => {
  for (const surge of range(9))
    for (const away of range(9)) {
      if (!surge && !away) continue
      let good = boxes.rolled(),
        bad = boxes.rolled()
      for (const _ of range(30)) {
        good = boxes.roll(good, surge, away, false)
        bad = boxes.roll(bad, surge, away, true)
        for (const r of [good, bad]) assert(r.old + r.fresh + r.warm <= 8 + surge, `${surge} ${away}`)
      }
      assert.deepEqual([good.fresh, good.old], [8, 0], `${surge} ${away}`)
      assert(good.low >= 8 - away && bad.old >= 8 - away)
      assert.equal(bad.fresh, 0)
    }
})
test('a box belongs to whoever knows its labels', () => {
  assert(boxes.hits('app=shop,version=1', 'app=shop'))
  assert(!boxes.hits('app=shop', 'app=shop,version=1'))
  assert(!boxes.hits('app=shop', ''))
  const pods = boxes.herd().map((p) => (p.sick ? { ...p, text: 'app=sick,version=1' } : p))
  // The sick one is out of the way, and the counter has already replaced it.
  const now = boxes.count(pods)
  assert.equal(now.length, 7)
  assert.equal(now.filter((p) => boxes.hits(p.text, 'app=shop')).length, 6)
  assert.deepEqual(boxes.count(now), now)
})
test('each of the five boxes is broken, and one line repairs it', () => {
  const cures = [
    { image: 'owlbook/shop:41' },
    { DATABASE: 'orders-db' },
    { memory: '800' },
    { cores: '2' },
    { port: '8080' },
  ]
  boxes.troubles.forEach((t, i) => {
    assert(t.state(t.wish))
    assert.equal(t.state({ ...t.wish, ...cures[i] }), '')
    // The hint is in the events or in what the program said.
    const hint = Object.values(cures[i])[0].replace('800', '688').replace(/^2$/, '3 cores')
    const said = t.events(t.wish) + t.log
    assert(said.includes(i ? hint : 'shop'), t.name)
  })
})

// ——— No Servers in Sight
test('a helper that writes into its own bucket triples forever', () => {
  let loop = helpers.drop(helpers.studio(), 1),
    good = loop
  for (const n of range(8)) {
    loop = helpers.work(loop, true)
    good = helpers.work(good, false)
    assert.equal(loop.busy, 3 ** (n + 1))
    assert.deepEqual([good.busy, good.runs, good.out], [0, 1, 3])
  }
  assert.equal(loop.runs, (3 ** 8 - 1) / 2)
})
test('more memory costs the same as long as it’s used for computing', () => {
  // By hand: the photo needs 1,200 ms of a full core. With half a core, it takes twice as long.
  assert.equal(helpers.blink('image', 1769).ms, 1280)
  near(helpers.blink('image', 1769 / 2).ms, 80 + 2400, 1)
  for (const job of Object.keys(helpers.jobs)) {
    const all = helpers.steps.map((m) => helpers.blink(job, m))
    all.slice(1).forEach((x, i) => assert(x.ms <= all[i].ms))
    // Beyond a full core, it only gets more expensive.
    assert.equal(helpers.blink(job, 4096).ms, helpers.blink(job, 1769).ms)
    assert(helpers.blink(job, 4096).cost > helpers.blink(job, 1769).cost)
  }
  // The mail mostly waits, so the smallest helper is the cheapest.
  const mail = helpers.steps.map((m) => helpers.blink('mail', m).cost)
  assert.equal(mail.indexOf(Math.min(...mail)), 0)
})
test('nothing gets lost in the flood, it’s either done, refused or still waiting', () => {
  for (const f of mixes({
    burst: [0, 50, 100, 1000, 5000],
    most: [10, 100, 400, 1000],
    queue: [true, false],
    share: [true, false],
  })) {
    const r = helpers.flood(f)
    const left = f.queue ? r.rows.at(-1).wait : 0
    assert.equal(r.done + r.failed + left, f.burst, JSON.stringify(f))
    assert(r.rows.every((x) => x.helpers <= f.most))
    if (f.queue) assert.equal(r.failed, 0)
  }
  // By hand: 3,000 orders, 100 at a time, are done after 30 seconds.
  assert.equal(helpers.flood({ burst: 3000, most: 100, queue: true, share: false }).secs, 30)
})
test('a letter that’s hidden for too short is printed twice, unless somebody keeps a list', () => {
  for (const f of mixes({
    work: [10, 45, 90],
    hide: [30, 60, 120, 600],
    crash: [true, false],
    once: [true, false],
  })) {
    const h = helpers.hidden(f.work, f.hide, f.crash, f.once)
    assert.equal(h.printed === 1, f.once || f.work <= f.hide, JSON.stringify(f))
    if (f.crash) assert(h.secs >= f.hide)
  }
})
test('a bad letter blocks the line, and a small box lets everybody else through', () => {
  for (const p of mixes({
    batch: [1, 5, 10],
    tries: [1, 2, 3, 5],
    box: [true, false],
    split: [true, false],
  })) {
    const r = helpers.post(p),
      say = JSON.stringify(p)
    assert.equal(r.state.length, 30)
    if (!p.box) assert.equal(r.stuck > 0, true, say)
    else assert.deepEqual([r.stuck, r.done + r.aside], [0, 30], say)
    // Only whoever confirms each letter on its own never throws away healthy ones.
    if (p.box && p.split) assert.deepEqual([r.done, r.innocent], [28, 0], say)
    if (p.box && !p.split && p.batch > 1) assert(r.innocent > 0, say)
  }
})
test('rules on the bus let through exactly what they say', () => {
  const [paid] = helpers.happenings
  assert(helpers.fits('kind = order.paid and country = at', paid))
  assert(helpers.fits('kind = order.*, total < 46', paid))
  assert(!helpers.fits('kind = order.paid and total > 45', paid))
  for (const bad of ['', 'paid', 'color = red', 'kind order.paid', 'total >'])
    assert(!helpers.fits(bad, paid))
  const good = [
    'kind = order.paid',
    'kind = order.paid and country != at',
    'kind = order.paid and total > 200',
  ]
  assert.equal(helpers.bus(good).right, 3)
  assert.equal(helpers.bus(['', '', '']).right, 0)
})
test('every bad day ends clean with retries, notes and two ways back', () => {
  const calm = (tries, undo, notes) =>
    ['none', 'hiccup', 'jam', 'crash'].every((t) => helpers.flow(t, tries, undo, notes).clean)
  for (const tries of [1, 2, 3, 4])
    for (const undo of subsets([0, 1, 3]))
      for (const notes of [true, false]) {
        // A hiccup with too few tries is also fine, as long as everything’s undone.
        const all = undo.includes(1) && undo.includes(0)
        assert.equal(calm(tries, undo, notes), all && notes, `${tries} ${undo} ${notes}`)
      }
  assert(helpers.flow('hiccup', 3, [], true).book && !helpers.flow('hiccup', 2, [], true).book)
  assert.equal(helpers.flow('crash', 3, [0, 1], false).charged, 2)
})
test('four choices in the way of an order, and only one mix gets through the evening', () => {
  const all = mixes({ first: [0, 1], crew: [0, 1], trash: [0, 1], print: [0, 1] })
  const good = all.filter((l) => {
    const e = helpers.evening(l)
    assert.equal(e.good + e.lost + e.stuck + e.aside + (l.first ? 0 : 3), 400, JSON.stringify(l))
    return !e.lost && !e.twice && !e.stuck && e.links <= 100
  })
  assert.deepEqual(good, [{ first: 1, crew: 1, trash: 1, print: 1 }])
})

// ——— Who Holds the Keys?
test('a badge is worth less every minute, and renewing early bridges the closed desk', () => {
  for (const life of badges.lives)
    for (const early of [true, false]) {
      const s = badges.shift({ badge: true, life, early, narrow: true })
      assert(s.thief <= life && s.thief > 0)
      assert.equal(s.doors, 1)
      // While a badge is valid, nobody’s locked out. The gaps are what’s left of the day.
      // Counted in half minutes, because the shortest badges are renewed every 7.5 minutes.
      const covered = range(2880).filter((h) => s.spans.some((x) => x.from <= h / 2 && h / 2 < x.to))
      assert.equal((2880 - covered.length) / 2, s.broken)
    }
  const good = mixes({ badge: [true, false], life: badges.lives, early: [true, false] }).filter((e) => {
    const s = badges.shift({ ...e, narrow: true })
    return s.thief <= 60 && !s.broken
  })
  assert.deepEqual(good, [
    { badge: true, life: 30, early: true },
    { badge: true, life: 60, early: true },
  ])
})
test('a no always beats a yes, and without a yes the answer is no', () => {
  const of = (...lines) => badges.judge(lines).rows.map((r) => r.may)
  assert(of().every((x) => !x))
  assert(of('allow * *').every((x) => x))
  assert(of('deny * *', 'allow * *').every((x) => !x))
  assert.deepEqual(of('allow read photos/*'), [true, false, false, true, false, false])
  const good = ['allow read photos/*', 'allow read,write pages/*', 'deny * photos/private/*']
  // The order of the lines doesn’t matter.
  for (const lines of orders(good)) assert.equal(badges.judge(lines).right, 6)
  for (const i of range(3)) assert(badges.judge(good.filter((_, k) => k !== i)).right < 6)
  // A dot is a dot, not a joker.
  assert(!badges.judge(['allow read photos/evaxjpg']).rows[0].may)
  assert.deepEqual(badges.judge(['allow everything']).broken, [0])
})
test('90 days of watching aren’t enough to see what happens once a year', () => {
  assert.equal(badges.all, 24)
  assert.equal(badges.trimmed(badges.unused(90)).broken.length, 1)
  assert.equal(badges.trimmed(badges.unused(30)).broken.length, 2)
  const year = badges.trimmed(badges.unused(365))
  assert.deepEqual([year.left, year.broken.length, year.sharp], [6, 0, 0])
})
test('a visitor needs a yes on both sides, and the number tells apart who sent them', () => {
  const good = mixes({
    trust: ['nobody', 'counter', 'everybody'],
    sent: [true, false],
    number: [true, false],
  }).filter((v) => badges.visit(v.trust, v.sent, v.number).right === 3)
  assert(good.some((g) => g.trust === 'counter'))
  for (const g of good) assert(g.sent && g.number)
  // Without the number, the crook comes in along with Countwell.
  assert(badges.visit('counter', true, false).rows[1].in)
})
test('the catalog can be shown without opening the diary, in two ways', () => {
  for (const l of mixes({
    all: [true, false],
    rule: [true, false],
    own: [true, false],
    door: [true, false],
  })) {
    const o = badges.open(l)
    if (l.all) assert.equal(o.leaked, 0)
    assert.equal(o.leaked, l.rule && !l.all && !l.own ? 2 : 0)
    assert.equal(o.shown, l.door || (l.rule && !l.all))
  }
})
test('three accounts are too few for four kinds of harm', () => {
  const good = (n) =>
    choices(range(n), 6).filter((at) => {
      const b = badges.blast(at)
      return !b.playHurts && !b.shopHurts && b.calm
    })
  assert.equal(good(3).length, 0)
  assert(good(4).length > 0)
  for (const at of good(4)) {
    assert.equal(at[2] === at[0], false)
    assert(at[4] !== at[5] && at[4] !== at[0] && at[5] !== at[0])
  }
})
test('a lock is changed without a single error only by adding, moving everybody, and removing', () => {
  const run = (steps) => steps.reduce(badges.act, badges.lock())
  const good = run(['add', 0, 1, 2, 3, 'look', 'remove'])
  assert.deepEqual([good.errors, good.has], [0, ['new']])
  // Whoever is forgotten is locked out as soon as the old one is gone.
  for (const i of range(4)) assert(run(['add', ...range(4).filter((k) => k !== i), 'remove']).errors > 0)
  assert(run(['replace', 0, 1, 2, 3]).errors > 0)
  for (const order of orders(range(4))) assert.equal(run(['add', ...order, 'remove']).errors, 0)
})
test('seven ways in, and closing the main login only closes two', () => {
  assert.equal(badges.leave([], false).left.length, 7)
  assert.equal(badges.leave(['login'], false).left.length, 5)
  const all = badges.ways.map((w) => w.key)
  for (const done of subsets(all)) {
    const l = badges.leave(done, true)
    assert.equal(
      l.left.length === 0,
      all.every((k) => done.includes(k) || (k === 'console' && done.includes('login'))),
    )
  }
  assert(badges.leave(all, false).broken && !badges.leave(all, true).broken)
})

// ——— Reading the Bill
test('every way to group the bill gives the same sum, and one line explains it', () => {
  const all = bill.groups('service', {})
  assert.equal(all.count, 48)
  for (const by of ['service', 'team', 'city']) {
    const g = bill.groups(by, {})
    assert.deepEqual(
      [g.before, g.after, sum(g.rows.map((r) => r.after))],
      [all.before, all.after, all.after],
    )
  }
  const grown = [...bill.lines].sort((a, b) => b.after - b.before - (a.after - a.before))
  assert.deepEqual([grown[0].service, grown[0].team, grown[0].city], ['Diaries', 'Covers', 'Virginia'])
  // That line alone is more than nine tenths of what the bill has grown.
  assert((grown[0].after - grown[0].before) / (all.after - all.before) > 0.9)
})
test('smaller pictures save more than any contract', () => {
  // By hand: 10 TB at 9 cents, 8 TB between houses and 2 TB to another city at 2 cents each
  near(bill.traffic({ views: 10, small: false, door: false, together: false }).sum, 900 + 160 + 40, 1e-9)
  const none = { views: 10, small: false, door: false, together: false },
    saved = (k) => bill.traffic(none).sum - bill.traffic({ ...none, [k]: true }).sum
  assert(saved('small') > saved('door') && saved('door') > saved('together'))
})
test('the best promise ends where the next machine would be idle for four hours in ten', () => {
  const busy = (n) => bill.hours.filter((h) => h >= n).length / 168
  assert(busy(bill.best) >= 0.6 && busy(bill.best + 1) <= 0.6)
  for (const level of range(21)) {
    const p = bill.promise(level, false)
    assert(p.year >= bill.promise(bill.best, false).year - 1e-9)
    assert.equal(p.year < p.plain, level > 0 && p.year < p.plain)
  }
  near(bill.promise(0, false).year, bill.promise(0, false).plain, 1e-6)
})
test('with saves, cheap machines finish the night, and without them they start over', () => {
  for (let seed = 1; seed < 40; seed++)
    for (const every of bill.saves) {
      const n = bill.night({ cheap: true, every }, seed)
      n.spans.slice(1).forEach((s, i) => near(s.from, n.spans[i].to, 1e-6))
      assert(n.end <= 846 + 1e-6)
      if (every === 10 || every === 20) assert(n.ready && n.cost < 4, `${seed} ${every} ${n.cost}`)
      // A machine is gone after three hours at the latest, and the job needs ten.
      if (!every) assert(!n.ready)
    }
  const sure = bill.night({ cheap: false, every: 0 })
  assert.deepEqual([sure.ready, sure.cost, sure.stops], [true, 10, 0])
})
test('the test shop is needed for 52 of 168 hours', () => {
  const need = sum(range(7).map((d) => range(24).filter((h) => bill.needs(d, h)).length))
  assert.equal(need, 52)
  for (const l of mixes({
    from: [0, 7, 8, 10],
    to: [16, 18, 20, 24],
    weekend: [true, false],
    bell: [true, false],
  })) {
    const r = bill.lights(l)
    assert.equal(r.on - r.idle + r.missing, 52)
    if (l.bell) assert.equal(r.missing, 0)
  }
  assert.equal(bill.lights({ from: 8, to: 18, weekend: false, bell: true }).on, 52)
})
test('a bell for odd days rings on the first evening, and one for the budget much later', () => {
  const at = (kind, limit, tag) => bill.month({ kind, limit, tag })
  assert.equal(at('none', 0, true).damage, 22 * bill.extra)
  assert(at('spent', 0, true).noticed > at('odd', 100, true).noticed)
  // The planned extra work on day 28 only disturbs a bell that’s set too fine.
  assert(at('odd', 20, true).alarms.length > 0)
  const good = range(30)
    .map((i) => (i + 1) * 10)
    .filter((l) => at('odd', l, true).damage <= 400 && !at('odd', l, true).alarms.length)
  assert(good.length && Math.min(...good) >= 60)
  for (const l of good) assert(at('odd', l, false).damage > 400)
})
test('half the bill is possible in ten days, but only with the promise at the end', () => {
  const keys = names(bill.measures)
  assert.equal(bill.halved([]).sum, 6000)
  let good = 0
  for (const set of subsets(keys))
    for (const order of set.length > 5 ? [set, set.toReversed()] : orders(set)) {
      const h = bill.halved(order)
      if (h.sum > 3000 || h.days > 10) continue
      good++
      assert(!order.includes('rewrite') && !h.stuck)
      assert(order.indexOf('shrink') < order.indexOf('promise') || !order.includes('promise'))
    }
  assert(good > 0)
})

// ——— Built from a Recipe
test('of four settings, one belongs into the recipe and two back to what it says', () => {
  const keys = ['size', 'port', 'backup']
  const good = choices(['recipe', 'real'], 3).filter(
    (how) => recipe.clean(keys.reduce((s, k, i) => recipe.mend(s, k, how[i]), recipe.drifted)).wise,
  )
  assert.deepEqual(good, [['real', 'recipe', 'recipe']])
  assert.equal(recipe.clean(recipe.drifted).apart, 3)
})
test('the plan says before anything happens what would be lost', () => {
  const { before, plan } = recipe,
    of = (from, to) => plan(before.replace(from, to))
  assert.deepEqual(plan(before), [])
  assert.deepEqual(plan(before + '\n\n'), [])
  assert.deepEqual([of('200', '400')[0].sign, of('200', '400')[0].loses], ['~', false])
  // A disk doesn’t shrink, and a database doesn’t move.
  assert.deepEqual([of('200', '100')[0].sign, of('200', '100')[0].loses], ['±', true])
  assert.deepEqual(
    [
      of('orders', 'purchases')
        .map((s) => s.sign)
        .join(''),
    ],
    ['+-'],
  )
  assert.equal(of('size = medium', 'size = large')[0].sign, '~')
  assert.equal(of('public = no', 'public = yes')[0].sign, '~')
  assert.equal(plan('').length, 3)
})
test('what needs nothing goes first, and the longest chain decides how long it takes', () => {
  const waves = recipe.order(),
    all = recipe.build(waves)
  assert.deepEqual([all.done.length, all.failed.length], [7, 0])
  // Network 1, firewall 1, database 6, shop 2, front door 2
  assert.equal(all.minutes, 12)
  assert.equal(recipe.build([names(recipe.things)]).failed.length, 4)
  assert.equal(
    recipe.build(names(recipe.things).map((k) => [k])).minutes,
    sum(recipe.things.map((t) => t.time)),
  )
})
test('without a lock, whoever writes last wins, and with one nothing gets lost', () => {
  const steps = [
    ['Ida', 'read'],
    ['Ida', 'write'],
    ['Theo', 'read'],
    ['Theo', 'write'],
  ]
  const run = (order, lock) =>
    order.reduce((s, [who, what]) => recipe.cook(s, who, what, lock), recipe.notebook())
  for (const order of orders(steps)) {
    // Nobody writes before they’ve read.
    const at = (who, what) => order.findIndex(([a, b]) => a === who && b === what)
    if (at('Ida', 'read') > at('Ida', 'write') || at('Theo', 'read') > at('Theo', 'write')) continue
    const turns = at('Ida', 'write') < at('Theo', 'read') || at('Theo', 'write') < at('Ida', 'read')
    assert.equal(run(order, false).real === 9, turns)
    assert.equal(run(order, true).lost, 0)
  }
})
test('each kitchen has its own dose, and the live one doesn’t fit the test', () => {
  const doses = mixes({ size: ['small', 'large'], count: range(12).map((i) => i + 1), houses: [1, 2] })
  const good = Object.fromEntries(
    names(recipe.kitchens).map((k) => [k, doses.filter((d) => recipe.serve(k, d).good)]),
  )
  for (const k of names(recipe.kitchens)) assert(good[k].length, k)
  assert(good.test.every((d) => d.size === 'small' && d.count < 3))
  assert(good.live.every((d) => !recipe.serve('test', d).good))
})
test('machines from one image are twins, and only work if every note that counts is in it', () => {
  const start = recipe.fleet()
  assert.deepEqual([recipe.twins(start).kinds, recipe.twins(start).works], [4, 1])
  const swap = (f) => [1, 2, 3, 4].reduce(recipe.swap, f)
  for (const image of subsets(names(recipe.notes))) {
    const f = swap(image.reduce(recipe.bake, start)),
      t = recipe.twins(f)
    assert.deepEqual([t.kinds, t.fresh], [1, 4])
    const ready = ['font', 'python', 'job'].every((k) => image.includes(k))
    assert.equal(t.works, ready ? 4 : 0)
    assert.equal(t.junk === 0, !image.includes('port') && !image.includes('word'))
    assert.equal(f.broken.length === 0, ready)
  }
})
test('a new start in twelve hours needs a copy elsewhere, a full recipe and a rehearsal', () => {
  const items = names(recipe.inventory).filter((k) => k !== 'data')
  const good = mixes({ recipe: subsets(items), copy: ['same', 'other'], tried: range(4) }).filter(
    (k) => {
      const r = recipe.rebuild(k)
      if (k.copy === 'same') assert.equal(r.hours, Infinity)
      return r.hours <= 12 && r.days <= 8
    },
  )
  assert(good.length)
  for (const g of good) assert(g.copy === 'other' && g.recipe.length === 5 && g.tried >= 1)
})

// ——— Somebody Else Runs It
test('back within 90 seconds takes a stand-in, a switch, a short memory and a second try', () => {
  const good = mixes({
    second: ['none', 'standby', 'copy'],
    auto: [true, false],
    memory: managed.memories,
    retry: [true, false],
  }).filter((s) => {
    const f = managed.failover(s)
    assert.equal(f.missed, Math.round(f.back * 2))
    return f.back <= 90 && !f.lost
  })
  assert.deepEqual(good, [{ second: 'standby', auto: true, memory: 5, retry: true }])
})
test('stoves without a pantry come in time, and only the hungry hours cost', () => {
  for (const k of mixes({
    apart: [true, false],
    data: [100, 1000, 2000, 5000],
    low: [1, 3],
    high: [4, 9, 12],
  })) {
    const c = managed.cook(k)
    assert.equal(c.on.length, 24)
    assert(c.on.every((n) => n >= k.low && n <= k.high))
    if (k.apart && k.high >= 9) assert.equal(c.waiting, 0)
  }
  // With 2 TB on every disk, a new one needs four hours. The newsletter is long over by then.
  assert.equal(managed.cook({ apart: false, data: 2000, low: 1, high: 12 }).delay, 4)
  assert(managed.cook({ apart: false, data: 2000, low: 1, high: 12 }).waiting > 0)
})
test('three narrow columns of one month are a tiny part of six terabytes', () => {
  assert.equal(sum(Object.values(managed.widths)), 100)
  const all = { shape: 'rows', split: false, all: true, march: false }
  near(managed.scan(all).tb, 6, 1e-9)
  // By hand: 7% of the width and a twelfth of the time
  const best = managed.scan({ shape: 'columns', split: true, all: false, march: true })
  near(best.tb, (6 * 0.07) / 12, 1e-9)
  assert(best.cost < 0.5)
  // Dividing by month doesn’t help whoever asks for the whole year.
  near(
    managed.scan({ shape: 'columns', split: true, all: false, march: false }).tb,
    managed.scan({ shape: 'columns', split: false, all: false, march: false }).tb,
    1e-9,
  )
})
test('the name on the drawer decides how many have to be opened', () => {
  const eva = managed.orders.filter((o) => o.name === 'Eva').length
  for (const key of ['name', 'day', 'city', 'nr'])
    for (const sort of ['none', 'day']) {
      const d = managed.drawers(key, sort)
      assert.equal(sum(d.all.map((x) => x.length)), 48)
      near(sum(d.loads), 1, 1e-9)
      const good = d.open === 1 && d.read <= 3 && d.hottest <= 40
      assert.equal(good, key === 'name' && sort === 'day', key + sort)
    }
  assert(eva > 3)
  // The date looks tidy, and all of today’s orders end up in one drawer.
  assert.equal(managed.drawers('day', 'none').hottest, 100)
})
test('three questions a week ahead are enough for eight times the visitors', () => {
  const keys = names(managed.limits)
  const of = (asked, pool, before) => managed.rush({ times: 8, asked, pool, before })
  const good = mixes({ asked: subsets(keys), pool: [true, false] }).filter(
    (s) => s.asked.length <= 3 && !of(s.asked, s.pool, 7).blocked,
  )
  assert.deepEqual(good, [{ asked: ['machines', 'helpers', 'mail'], pool: true }])
  // The day before, it’s too late for all but one.
  assert(of(['machines', 'helpers', 'mail'], true, 1).blocked >= 3)
  assert.equal(managed.rush({ times: 1, asked: [], pool: false, before: 0 }).blocked, 0)
})
test('three houses with three machines each need nobody in the control room', () => {
  const good = mixes({
    houses: [2, 3],
    each: range(9).map((i) => i + 1),
    grow: [true, false],
    detour: ['hand', 'ready'],
  }).filter((r) => {
    const d = managed.dark(r)
    return d.ok && !d.lost && d.total <= 9
  })
  assert(good.length)
  for (const g of good) assert(g.houses === 3 && g.each === 3 && g.detour === 'ready')
  // Growing doesn’t help while nobody can start anything.
  assert(managed.dark({ houses: 2, each: 3, grow: true, detour: 'ready' }).lost > 0)
})
test('ten years of orders for $150, if each year lies where it’s asked for', () => {
  const places = subsets(names(managed.homes))
  const good = mixes({ new: places, mid: places, old: places }).filter((s) => {
    const d = managed.decade(s)
    return d.ok === 4 && d.cost <= 150
  })
  assert(good.length)
  for (const g of good) {
    assert(g.new.includes('main') && [g.new, g.mid, g.old].every((x) => x.includes('files')))
    // The seven oldest years, two thirds of everything, aren’t in the expensive place.
    assert(!g.old.includes('main'))
  }
})

// ——— Moving House
test('one plan for five programs: off, buy, move, swap and stay', () => {
  const keys = names(moving.ways)
  const good = choices(keys, 5).filter((plan) => {
    const m = moving.move(Object.fromEntries(moving.programs.map((p, i) => [p.key, plan[i]])))
    return !m.bad.length && m.days <= 40 && m.month <= 600
  })
  assert(good.length)
  for (const g of good) assert(g[0] !== 'stay' && g[4] === 'stay')
  // Moving everything as it is takes longer, costs more, and the cutter stands still.
  const lift = moving.move(Object.fromEntries(moving.programs.map((p) => [p.key, 'lift'])))
  assert(lift.month > 600 && lift.bad.length === 1)
})
test('a truck beats the line once there’s enough to carry', () => {
  // By hand: a line of 1,000 Mbit/s that’s four fifths full carries 8.64 TB a day.
  near(moving.haul({ tb: 100, line: 1000, way: 'line', boxes: 1 }).perDay, 8.64, 1e-9)
  for (const line of [100, 500, 1000]) {
    const wins = range(60).map((i) => {
      const h = moving.haul({ tb: 5 + i * 10, line, way: 'truck', boxes: 5 })
      return h.byTruck < h.byLine
    })
    // Once the truck is ahead, it stays ahead.
    assert(!wins[0] && wins.at(-1) && wins.indexOf(true) === wins.lastIndexOf(false) + 1)
  }
  const both = moving.haul({ tb: 200, line: 500, way: 'both', boxes: 3 }),
    truck = moving.haul({ tb: 200, line: 500, way: 'truck', boxes: 3 })
  assert(both.pause <= 1 && truck.pause > 24)
})
test('few questions make more of a difference than the fast line', () => {
  const of = (asks, line, second, cut) => moving.halves({ asks, line, second, cut })
  assert(of(40, 'own', false, false).page > of(5, 'web', false, false).page)
  const good = mixes({ asks: [1, 5, 8, 20, 40], line: ['web', 'own'], second: [true, false] }).filter(
    (h) => {
      const cut = moving.halves({ ...h, cut: true })
      return cut.works && cut.page <= 300 && cut.cost <= 100
    },
  )
  assert(good.length)
  for (const g of good) assert(g.second && g.line === 'web' && g.asks <= 8)
})
test('neither all special nor all plain is the way out that pays', () => {
  const all = (tie) => moving.leave(Object.fromEntries(moving.pieces.map((p) => [p.key, tie])))
  assert(all('special').exit > 200 && all('plain').care > 10)
  const good = choices(['special', 'adapter', 'plain'], 5).filter((c) => {
    const l = moving.leave(Object.fromEntries(moving.pieces.map((p, i) => [p.key, c[i]])))
    return l.exit <= 100 && l.care <= 3.5
  })
  assert(good.length)
  for (const g of good) assert.equal(g[1], 'plain')
})
test('the knife stays with the camera or next to it, and only learning goes to the cloud', () => {
  const good = mixes({
    hand: ['camera', 'box', 'cloud'],
    page: ['camera', 'box', 'cloud'],
    learn: ['camera', 'box', 'cloud'],
    few: [true, false],
  }).filter(({ few, ...at }) => moving.workshop({ at, few, cut: true }).ok === 3)
  assert.equal(good.length, 2)
  for (const g of good) assert(g.hand !== 'cloud' && g.page === 'box' && g.learn === 'cloud' && g.few)
})
test('a clean hour in Frankfurt beats a cheap town, as long as it’s done in time', () => {
  const good = mixes({ town: names(moving.towns), start: range(30), tidy: [true, false] }).filter(
    (p) => {
      const w = moving.wind(p)
      assert.equal(w.ok, p.town !== 'vir' && p.start + (p.tidy ? 3 : 7) <= 30)
      return w.ok && w.kg <= 20 && w.cost <= 40
    },
  )
  assert(good.length)
  for (const g of good) assert(g.tidy)
  for (const town of names(moving.towns)) assert(moving.air(town).every((g) => g > 0 && g < 500))
  // At noon, the same work needs a third of the grams of the evening.
  const [eve, noon] = [1, 17].map((start) => moving.wind({ town: 'fra', start, tidy: true }).kg)
  assert(noon < eve * 0.4)
})
test('in December, two cities are enough, if the second one is ready', () => {
  const good = mixes({
    main: ['fra', 'vir', 'syd'],
    second: ['fra', 'vir', 'syd'],
    mode: ['copy', 'warm', 'live'],
    size: range(20).map((i) => i + 1),
    spare: range(20).map((i) => i + 1),
  }).filter((p) => {
    if (p.main === p.second) return false
    const f = moving.finale(p, true)
    return !f.turned && f.back <= 5 && f.ms <= 300 && f.cost <= 5500
  })
  assert(good.length)
  for (const g of good) {
    assert.equal(g.mode, 'live')
    // Each city has to carry everybody on its own.
    assert(g.spare >= moving.december)
  }
  near(sum(moving.crowd.map((c) => c.part)), 1, 1e-9)
})
