import assert from 'node:assert/strict'
import test from 'node:test'
import * as bigroom from '../src/sims/bigroom.ts'
import * as council from '../src/sims/council.ts'
import * as errands from '../src/sims/errands.ts'
import * as hold from '../src/sims/hold.ts'
import * as lanes from '../src/sims/lanes.ts'
import * as nearby from '../src/sims/nearby.ts'
import * as offline from '../src/sims/offline.ts'
import * as plans from '../src/sims/plans.ts'
import * as ranges from '../src/sims/ranges.ts'
import * as remodel from '../src/sims/remodel.ts'
import * as rivers from '../src/sims/rivers.ts'
import * as sketches from '../src/sims/sketches.ts'
import * as small from '../src/sims/smallstore.ts'
import * as thousand from '../src/sims/thousand.ts'

// The models behind the simulators of the course on system architecture. Wherever it’s possible, a second
// way has to give the same answer: plain counting, a formula from the books, or trying every choice.
const range = (n) => Array.from({ length: n }, (_, i) => i)
const near = (a, b, by, say) => assert(Math.abs(a - b) <= by, `${say ?? ''} ${a} is not ${b} ± ${by}`)
const sum = (list) => list.reduce((a, b) => a + b, 0)
// Every way to choose one thing from each list
const every = (...lists) =>
  lists.reduce((all, list) => all.flatMap((done) => list.map((x) => [...done, x])), [[]])
const some = (list) => range(2 ** list.length).map((k) => list.filter((_, i) => (k >> i) & 1))

test('one computer: 20 mountains with 1,000 pictures of 4 GB are 80 TB a night', () => {
  const o = plans.onebox({ sites: 20, pictures: 1000, gb: 4, keep: 'all' })
  assert.equal(o.tb, 80)
  assert.equal(o.room, 360) // 24 disks of 30 TB, all of it twice
  near(o.lasts, 4.5, 1e-9)
  near(o.writing, 80000 / 6 / 36000, 1e-9)
  // Ten hours of 192 cores are 6,912,000 seconds, and the work needs 9,600,000.
  near(o.computing, 9600000 / 6912000, 1e-9)
  for (const keep of ['half', 'changed'])
    assert(plans.onebox({ sites: 20, pictures: 1000, gb: 4, keep }).lasts > 4.5)
})
test('a cut line: each kind of data has its own right way, and no way is right for all four', () => {
  const all = every(...plans.things.map(() => plans.ways.map((w) => w[0]))).map((w) =>
    Object.fromEntries(w.map((x, i) => [plans.things[i], x])),
  )
  assert.equal(all.length, 81)
  // Only two plans hurt nobody. Both send alerts at once, line up the pictures, and stop the commands.
  const best = all.filter((w) => !plans.badNight(w).harm)
  assert.deepEqual(
    best.filter((w) => plans.badNight(w).annoyed < 2).map((w) => Object.values(w).join()),
    ['go,queue,stop,go', 'go,queue,stop,queue'],
  )
  for (const w of best) assert.deepEqual([w.alert, w.picture, w.command], ['go', 'queue', 'stop'])
  for (const [way] of plans.ways)
    assert(plans.badNight(Object.fromEntries(plans.things.map((t) => [t, way]))).harm >= 2, way)
})
test('the napkin: 4 TB in ten hours need a line of 1.1 Gbit/s', () => {
  const n = plans.napkin({ pictures: 1000, gb: 4, gbit: 1 })
  assert.equal(n.gbits, 32000)
  assert.equal(n.perPicture, 40)
  near(n.hours, 11.11, 0.01)
  near(n.need, 32000 / 36000 / 0.8, 1e-9)
  // Sent second by second gives the same time.
  let left = 32000,
    t = 0
  while (left > 0) {
    left -= 0.8
    t++
  }
  near(n.done, 20 + t / 3600, 0.001)
  // A line that’s quick enough still waits for the last picture.
  near(plans.napkin({ pictures: 1000, gb: 4, gbit: 10 }).done, 30, 0.01)
})
test('many disks: one in fifty a year means something breaks every day once there are 18,250', () => {
  for (const disks of plans.wall) {
    const y = plans.year(disks, 2)
    assert.equal(y.days.length, 365)
    assert.equal(y.broken, sum(y.days))
    near(y.broken, y.expect, 4 * Math.sqrt(y.expect) + 1, disks)
    const quiet = Math.max(
      ...y.days
        .map((d) => +!!d)
        .join('')
        .split('1')
        .map((x) => x.length),
    )
    assert.equal(y.quiet, quiet)
  }
  assert.equal(plans.year(18250, 2).expect, 365)
  assert(plans.year(50000, 2).red > 330 && plans.year(100, 2).red < 10)
})
test('the leader: one trip fewer is worth more than the best place', () => {
  for (const home of plans.sites)
    for (const copies of [0, 1, 2]) {
      const [two, one] = [2, 1].map((r) => plans.trips(home, r, copies))
      const ways = plans.sites
        .filter((s) => s !== home)
        .map((s) => plans.between(home, s))
        .sort((a, b) => a - b)
      assert.equal(two.confirm, copies ? ways[copies - 1] : 0)
      assert.equal(two.worst, 2 * ways.at(-1) + two.confirm)
      assert(one.worst < two.worst)
      assert(two.waits.find((w) => w.site === home).way === 0)
    }
})
test('counting together: small messages choke the counter, and bundles make it late', () => {
  // The counter reads 5,000 messages a second, so four busy workers with single flashes are too many.
  assert.equal(plans.counting(2, 1).busy < 1, true)
  assert.equal(plans.counting(20, 1).rate, 5000)
  for (const workers of [1, 4, 20, 100])
    for (const bundle of [1, 10, 100, 1000]) {
      const c = plans.counting(workers, bundle)
      near(c.messages * bundle, c.rate, 1e-6)
      assert(c.messages <= 5000 + 1e-9 && c.rate <= workers * 1000)
      assert(c.stale >= bundle - 1e-9)
    }
})
test('three plans: with equal weights the marks decide, and one wish alone picks its best plan', () => {
  assert.equal(plans.weigh([1, 0, 0, 0]).first, plans.plans[0].name)
  assert.equal(plans.weigh([0, 0, 1, 0]).first, plans.plans[1].name)
  assert.equal(plans.weigh([0, 0, 0, 1]).first, plans.plans[2].name)
  for (const p of plans.weigh([1, 1, 1, 1]).list)
    near(p.sum, sum(plans.plans.find((x) => x.name === p.name).marks) / 4, 1e-9)
  // Weights are shares, so twice as much of everything changes nothing.
  assert.deepEqual(plans.weigh([4, 10, 8, 4]), plans.weigh(plans.usual))
})
test('the first night: whatever was only on the dead disk is gone', () => {
  const all = every([1, 6, 48], [false, true], [0.5, 1, 2], ['here', 'palma'], [false, true]).map(
    ([buffer, twin, gbit, finder, satellite]) => ({ buffer, twin, gbit, finder, satellite }),
  )
  assert.equal(all.length, 72)
  for (const p of all) {
    const n = plans.firstNight(p)
    assert(n.lost >= 0 && n.lost <= 1000 && n.line.every((x) => x <= n.room + 0.02))
    // A twin never loses more, a larger buffer neither.
    if (!p.twin) assert(plans.firstNight({ ...p, twin: true }).lost <= n.lost)
    if (p.buffer < 48)
      assert(
        plans.firstNight({ ...p, buffer: 48, twin: true }).lost <=
          plans.firstNight({ ...p, twin: true }).lost,
      )
    assert.equal(n.late, p.finder === 'here' && p.satellite ? 1 : 180)
  }
  const good = all.filter((p) => plans.firstNight(p).lost === 0 && plans.firstNight(p).late === 1)
  assert(good.length && good.every((p) => p.twin && p.buffer > 1))
})

test('who remembers: only what a server keeps to itself gets lost', () => {
  for (const where of ['inside', 'shared', 'visitor'])
    for (const on of every([true, false], [true, false], [true, false], [true, false])) {
      const before = sketches.seated(),
        after = sketches.leave(before, on, where)
      const moved = before.filter((g) => !on[g.server]).length
      if (!on.some(Boolean)) continue
      assert(after.every((g) => on[g.server]))
      assert.equal(after.filter((g) => g.list === 'lost').length, where === 'inside' ? moved : 0)
      // Visitors who move are dealt out evenly.
      const extra = range(4).map(
        (s) => after.filter((g, i) => g.server === s && before[i].server !== s).length,
      )
      const used = extra.filter((_, s) => on[s])
      assert(Math.max(...used) - Math.min(...used) <= 1)
    }
})
test('one boss, many or none: five vote, so two others have to be reachable', () => {
  const b = plans.between
  for (const [cut, dark] of every([false, true], [false, true])) {
    const here = plans.sites.filter((s) => !(dark && s === 'Palma'))
    for (const row of sketches.change('none', cut, dark)) {
      const others = here.filter(
        (s) => s !== row.site && !(cut && (s === 'Cape' || row.site === 'Cape')),
      )
      const waits = others.map((s) => b(row.site, s)).sort((x, y) => x - y)
      assert.equal(row.wait, here.includes(row.site) && waits.length > 1 ? waits[1] : null, row.site)
    }
    const boss = sketches.change('one', cut, dark)
    assert.equal(boss.filter((r) => r.wait !== null).length, dark ? 0 : cut ? 4 : 5)
    assert.equal(sketches.change('each', cut, dark).filter((r) => r.wait !== null).length, here.length)
  }
})
test('own disks or one pool: only own disks make data move', () => {
  assert.equal(sketches.shared('own', 24, 24, 90).moves, 0)
  assert.equal(sketches.shared('own', 24, 4, 90).moves, 100) // five sixths of 120 TB
  near(sketches.shared('own', 24, 4, 90).late, 100000 / 4 / 3600, 1e-9)
  assert.equal(sketches.shared('pool', 24, 4, 90).moves, 0)
  assert.equal(sketches.shared('pool', 24, 4, 100).slow, 8)
  assert.equal(sketches.shared('pool', 24, 4, 0).slow, 90)
})
test('the brain goes away, and the hands go on as long as they remember', () => {
  const s = { away: 180, keep: 0, skip: true }
  assert.equal(sketches.headless({ ...s, keep: 600 }).mean, 100)
  const h = sketches.headless(s)
  assert.equal(h.served.filter((x) => x === 0).length, 36)
  assert.deepEqual([h.served[11], h.served[12], h.served[47], h.served[48]], [100, 0, 0, 100])
  // One server of ten is dead, and nobody takes it off the list.
  assert.equal(Math.min(...sketches.headless({ away: 180, keep: 600, skip: false }).served), 90)
})
test('small cells: one bad visitor takes 48, 24, … or only itself down', () => {
  for (const n of sketches.cellsOf)
    for (const bad of [0, 7, 47]) assert.equal(sketches.cells(n, false, bad).down, 48 / n)
  // With two of twelve racks each, drawn by chance, 66 pairs are possible. Few share both.
  for (const bad of range(48)) {
    const c = sketches.cells(1, true, bad)
    assert.equal(c.dead.size, 2)
    assert(c.down >= 1 && c.down <= 4 && c.state[bad] === 'down')
  }
})
test('starting in the dark: the circle has to be cut somewhere', () => {
  const none = sketches.holds.map(() => false)
  assert.deepEqual(sketches.boot(none).up, ['Network'])
  for (const soft of some(sketches.holds.keys().toArray())) {
    const got = sketches.boot(sketches.holds.map((_, i) => soft.includes(i)))
    // Checked by looking for a circle among what’s still hard
    const hard = sketches.holds.filter((_, i) => !soft.includes(i))
    const reaches = (from, to, seen = new Set()) =>
      hard.some(([a, b]) => a === from && !seen.has(b) && (b === to || reaches(b, to, seen.add(b))))
    const circle = sketches.parts.some((p) => reaches(p.name, p.name))
    assert.equal(got.up.length === sketches.parts.length, !circle, soft.join())
  }
})
test('three sketches: cells survive a cut, votes survive a flood, and slowness survives a bug', () => {
  const works = (shape, on, slowly) => sketches.wall(shape, on, slowly).filter((s) => s.ok).length
  for (const shape of ['boss', 'cells', 'votes']) {
    assert.equal(works(shape, [], false), 5)
    assert.equal(works(shape, ['bug'], false), 0)
    assert.equal(works(shape, ['bug'], true), 4)
    assert.equal(works(shape, ['cut'], false), shape === 'cells' ? 5 : 4)
    assert.equal(works(shape, ['flood'], false), 4)
  }
  assert.equal(works('votes', ['cut', 'flood', 'bug'], true), 0) // only two are left, and three have to agree
  assert.equal(works('cells', ['cut', 'flood', 'bug'], true), 3)
})

test('a file that only grows: after a power cut, reading it once finds everything again', () => {
  const stars = small.starsHere
  const roll = plans.dice(3)
  for (let round = 0; round < 60; round++) {
    let t = small.blank()
    const real = new Map()
    for (let i = 0; i < 20; i++) {
      const star = stars[Math.floor(roll() * 3)],
        v = roll() < 0.2 ? null : i
      t = small.put(t, star, v)
      if (v === null) real.delete(star)
      else real.set(star, v)
    }
    for (const now of [t, small.back(small.pull(t))]) {
      assert.equal(small.alive(now), real.size)
      for (const [star, v] of real) assert.equal(now.file[now.index[star]].bright, v)
    }
    assert.equal(small.alive(small.pull(t)), 0)
    assert.equal(small.put(small.pull(t), 'Mira', 1).file.length, 21) // it’s off, so nothing is written
  }
})
test('sorted and sealed: each file is in order, nothing is missing, and the newest comes first', () => {
  for (const room of [2, 3, 4, 6])
    for (const n of [0, 5, 12, 24]) {
      const p = small.fill(n, room)
      assert.equal(p.memory.length, n % room)
      assert.equal(p.files.length, Math.floor(n / room))
      assert.deepEqual([...p.memory, ...p.files.flat()].sort(), small.written.slice(0, n).sort())
      for (const f of p.files) assert.deepEqual(f, [...f].sort())
      for (const s of small.written)
        assert.equal(small.find(p, s).found, small.written.slice(0, n).includes(s))
      if (n >= room) assert.equal(small.find(p, 'Nobody').looked, p.files.length)
    }
})
test('probably not in here: never a wrong no, and about as many wrong yeses as the formula says', () => {
  for (const [per, k] of [
    [2, 1],
    [4, 3],
    [8, 5],
    [8, 6],
    [10, 7],
  ]) {
    const m = small.maybe(per, k)
    assert(small.inside.every(m.says))
    assert(m.on.size <= per * 10)
    near(m.wrong.length / small.outside.length, m.chance, 0.25, `${per} bits`)
    // The formula against the well-known values: 10 bits and 7 hashes give 0.8 percent.
  }
  near(small.maybe(10, 7).chance, 0.0082, 0.0002)
})
test('tidying up at night: a pause only moves the work', () => {
  for (const way of ['late', 'early']) {
    const quick = small.tidy({ way, merge: 400, pause: false })
    assert(quick.stall === 0 && quick.worst <= 10)
    const lazy = small.tidy({ way, merge: 400, pause: true })
    assert(lazy.worst > quick.worst)
    // The pile only gets smaller once the merging is quicker than the writing.
    const f = small.tidy({ way, merge: 60, pause: false }).files
    assert(f[9] > f[0])
  }
})
test('the ring: a new server takes a fair share from the others and moves nothing else', () => {
  for (const each of [1, 20, 200]) {
    const [four, five] = [4, 5].map(small.crew)
    const [a, b] = [four, five].map((c) => small.points(c, each))
    const went = small.keys.filter((k) => small.owner(a, k) !== small.owner(b, k))
    assert(went.every((k) => small.owner(b, k) === 'E'))
    near(small.moved(four, five, each), small.shares(five, each).n.E / 4000, 1e-9)
    if (each === 200) near(went.length / 4000, 1 / 5, 0.04)
    // The owner is the next point clockwise, found here by looking at all of them
    for (const k of small.keys.slice(0, 40))
      assert.equal(small.owner(a, k), (a.find((p) => p.at >= k) ?? a[0]).who)
  }
  assert(small.shares(small.crew(5), 200).spread < 1.2 && small.shares(small.crew(5), 1).spread > 1.3)
})
test('three copies: the answer is fresh when reading and writing share a copy', () => {
  for (const [read, write] of every([1, 2, 3], [1, 2, 3])) {
    const groups = (n) => some([0, 1, 2]).filter((g) => g.length === n)
    const meet = groups(read).every((r) => groups(write).every((w) => r.some((x) => w.includes(x))))
    const a = small.answers({ read, write, all: true, slow: false })
    assert.equal(a.fresh, meet)
    assert.equal(a.alone, (read < 3) + (write < 3))
    // Waiting for the quickest of all three is never slower than asking a random few.
    assert(a.p99 <= small.answers({ read, write, all: false, slow: true }).p99)
  }
  assert(small.answers({ read: 2, write: 2, all: true, slow: true }).p99 < 125)
  assert(small.answers({ read: 3, write: 2, all: true, slow: true }).p99 >= 200)
})
test('a store of your own: three copies don’t help when the power fails for all of them', () => {
  for (const [safe, copies] of every(['never', 'often', 'each'], [1, 3])) {
    const g = small.garage({ safe, bits: 10, merge: true, copies })
    assert.equal(g.lostOne === 0, copies > 1)
    assert.equal(g.lostAll === 0, safe === 'each')
    near(g.disks, copies * 1.1, 1e-9)
  }
  // Ten bits for each key: 0.8 percent of the other files are opened for nothing.
  const [none, ten] = [0, 10].map(
    (bits) => small.garage({ safe: 'often', bits, merge: false, copies: 3 }).read,
  )
  near(none, 6, 1e-9)
  near(ten, 0.1 * (1 + 59 * 0.0083), 0.01)
})

test('files that close: a log keeps a little more than it promised, and never less', () => {
  for (const [hours, keep, day] of every([1, 6, 24], [1, 3, 7], [1, 4, 10, 14])) {
    const s = lanes.segments({ hours, keep, day })
    near(sum(s.all.map((f) => f.gb)), day * 80, 1e-9)
    assert(s.oldest >= Math.min(keep, day) - 1e-9 && s.oldest <= Math.min(day, keep + hours / 24) + 1e-9)
    assert.equal(s.all.at(-1).how, 'open')
    near(s.gb, sum(s.all.filter((f) => f.how !== 'gone').map((f) => f.gb)), 1e-9)
  }
})
test('lanes: nothing gets lost when they’re dealt out, and a big site clogs one', () => {
  for (const [n, by, helpers] of every([1, 4, 8, 12], ['any', 'star', 'site'], [1, 4, 12])) {
    const s = lanes.spread(n, by, helpers)
    near(sum(s.load), 100, 1e-6)
    near(sum(s.work), 100, 1e-6)
    assert(s.speed <= 300 * helpers + 1)
    assert(s.idle >= Math.max(0, helpers - n))
  }
  assert.equal(lanes.spread(12, 'any', 12).speed, 3600)
  // The largest site has 55 percent, and a small one with 6 percent landed in the same lane.
  assert.equal(lanes.spread(12, 'site', 12).speed, Math.round(300 / 0.61))
})
test('up to date or not: “all” loses nothing that was confirmed, in every order of events', () => {
  // All stories of six steps: send, or the leader falls
  for (const ack of ['0', '1', 'all'])
    for (const slow of [false, true])
      for (const story of every(...range(6).map(() => ['send', 'fall']))) {
        let t = lanes.start()
        for (const s of story) {
          t = s === 'send' ? lanes.send(t, ack, 2, slow) : lanes.fall(t)
          assert(t.safe <= t.end && t.copies.every((c) => !c.up || c.has <= t.end))
        }
        if (ack === 'all') assert.equal(t.lost, 0, story.join())
      }
  let t = lanes.start()
  for (const s of ['send', 'send', 'fall'])
    t = s === 'send' ? lanes.send(t, '1', 1, false) : lanes.fall(t)
  assert.equal(t.lost, 1)
})
test('a team of readers: everyone keeps what they have, and nobody gets more than their share', () => {
  const roll = plans.dice(8)
  for (const n of [6, 8, 12]) {
    let team = ['A', 'B', 'C'],
      got = lanes.share(n, team)
    for (let i = 0; i < 40; i++) {
      const next =
        roll() < 0.5 && team.length < 6 ? [...team, 'New' + i] : team.length > 1 ? team.slice(1) : team
      const kept = lanes.keepShare(n, next, got),
        fresh = lanes.share(n, next)
      for (const g of [kept, fresh])
        assert.deepEqual(
          Object.values(g)
            .flat()
            .sort((a, b) => a - b),
          range(n),
        )
      const sizes = Object.values(kept).map((g) => g.length)
      assert(Math.max(...sizes) - Math.min(...sizes) <= 1, sizes.join())
      assert(lanes.moves(got, kept) <= lanes.moves(got, fresh))
      ;[team, got] = [next, kept]
    }
  }
})
test('ten million flashes: 224 MB a second at the peak, three times on disk', () => {
  const n = lanes.night({ lanes: 16, machines: 3, copies: 3, keep: 1, helpers: 16, dead: false })
  assert.equal(n.disk, 224)
  assert.equal(n.net, 448)
  assert.equal(n.gb, 800)
  assert.deepEqual([n.speed, n.late, n.idle], [3200, false, 0])
  const less = lanes.night({ lanes: 8, machines: 3, copies: 1, keep: 1, helpers: 16, dead: true })
  assert.deepEqual([less.speed, less.late, less.idle, less.lost], [1600, true, 8, 1])
})

test('the council: a majority on one mountain is quick, and gone with that mountain', () => {
  const one = council.council({ Palma: 3, Andes: 1, Cape: 1, Hilo: 0, Alice: 0 })
  assert.deepEqual([one.n, one.need, one.ms, one.dark], [5, 3, 1, 0])
  for (const seats of every([0, 1, 2, 3], [0, 1, 2], [0, 1], [0, 1], [0, 1])) {
    const s = Object.fromEntries(plans.sites.map((x, i) => [x, seats[i]])),
      n = sum(seats)
    if (!n) continue
    const c = council.council(s)
    assert.equal(c.need, Math.floor(n / 2) + 1)
    assert.equal(c.spare, Math.ceil(n / 2) - 1)
    // Which mountains may go dark? Every choice, tried
    const used = plans.sites.filter((x) => s[x])
    const fine = (k) =>
      some(used)
        .filter((g) => g.length === k)
        .every((g) => n - sum(g.map((x) => s[x])) >= c.need)
    let dark = 0
    while (dark < used.length && fine(dark + 1)) dark++
    assert.equal(c.dark, dark, seats.join())
  }
})
test('two people and one note: with the version nothing is lost, whatever the order', () => {
  const does = [
    (t, c) => council.writes(t, 'Pilar', c),
    (t, c) => council.writes(t, 'Elin', c),
    (t) => council.reads(t, 'Pilar'),
    (t) => council.reads(t, 'Elin'),
  ]
  let lost = 0
  for (const story of every(...range(5).map(() => does))) {
    assert.equal(story.reduce((t, f) => f(t, true), council.note()).lost, 0)
    lost += story.reduce((t, f) => f(t, false), council.note()).lost > 0
  }
  assert(lost > 100)
  const both = council.writes(council.writes(council.note(), 'Pilar', true), 'Elin', true)
  assert.deepEqual([both.refused, both.version, both.value.length], [1, 2, 1])
})
test('a lock that runs out: a longer lease is calmer, and leaves a longer gap', () => {
  const [short, long] = [4, 20].map((ttl) => council.lease({ ttl, beat: 2 }))
  assert(short.wrong > long.wrong && short.gap < long.gap)
  near(short.wrong, 40 / Math.E, 1e-9)
  assert.equal(short.messages, 300)
})
test('the guard who fell asleep: the number helps, whenever the nap begins', () => {
  let harm = 0
  for (const [ttl, at, nap] of every([5, 10, 15, 30], range(9), range(41))) {
    const [with_, without] = [true, false].map((number) => council.guard({ ttl, at, nap, number }))
    assert.equal(with_.wrong, 0)
    assert.equal(with_.refused, without.wrong)
    // Nobody can be hurt while the lock is still valid.
    if (without.command <= ttl) assert.equal(without.wrong, 0)
    harm += without.wrong
  }
  assert(harm > 50)
})
test('tell me when it changes: asking is late, telling forgets, and a line does neither', () => {
  const [ask, tell, line] = ['ask', 'tell', 'line'].map((w) => council.listens(w, 10, 100))
  assert(line.wrong < tell.wrong && tell.missed === 1 && line.missed === 0)
  assert(ask.wrong > line.wrong && ask.load === 10)
  // The only thing that a line doesn’t know is what happened while it was cut: from 33 to 38
  near(line.wrong, 5 + 4 * 0.05, 0.4)
  for (const w of [ask, tell, line]) {
    assert.equal(w.bars[0].from, 0)
    assert.equal(w.bars.at(-1).to, 60)
    for (const [i, b] of w.bars.slice(1).entries()) assert.equal(b.from, w.bars[i].to)
  }
})
test('what belongs to the council: three small things together, and no signs of life', () => {
  const keys = council.loads.map((l) => l.key)
  for (const on of some(keys)) {
    const b = council.burden(on, 5)
    near(b.writes, sum(council.loads.filter((l) => on.includes(l.key)).map((l) => l.writes)), 1e-9)
    if (on.every((k) => ['boss', 'rules', 'lock'].includes(k))) assert(b.ms < 2.1 && b.mb <= 4)
  }
  assert(council.burden(keys, 5).busy > 1)
  assert(council.burden(['boss'], 7).busy > council.burden(['boss'], 3).busy)
})
test('who points the telescope: only the number never points twice', () => {
  for (const [ttl, seats, dead] of every([2, 5, 10, 25, 30], [1, 3, 5], [false, true])) {
    const [send, check, number] = ['send', 'check', 'number'].map((aim) =>
      council.pointing({ ttl, aim, seats, dead }),
    )
    assert.equal(number.wrong, 0)
    assert(send.wrong >= check.wrong)
    assert.equal(send.works, !(dead && seats === 1))
  }
  // The breaks longer than the lease, and three real troubles
  assert.equal(council.pointing({ ttl: 5, aim: 'send', seats: 3, dead: false }).swaps, 4 + 3)
})

test('chunks: small ones fill the index, and large ones leave servers with nothing to do', () => {
  const c = bigroom.chunked(64, 100)
  assert.deepEqual([c.n, c.rounds], [64, 1])
  near(c.seconds, 0.328, 1e-9)
  near(c.index, 9.375, 1e-9) // 94 million chunks with 100 bytes each, in GB
  for (const mb of bigroom.cuts) {
    const x = bigroom.chunked(mb, 100)
    assert.equal(x.n * mb, 4096)
    near(x.index * mb, 600, 1e-6)
  }
})
test('the desk: whoever only hands out addresses isn’t in the way', () => {
  const through = bigroom.desk({ readers: 1000, through: true, remember: false }),
    apart = bigroom.desk({ readers: 1000, through: false, remember: true })
  near(through.speed, 1.2, 1e-9)
  assert.equal(through.gbs, 200)
  assert.deepEqual([apart.gbs, apart.speed, apart.asks], [0, 200, 20])
})
test('three copies: two on one shelf and one on another survive a shelf with one trip between', () => {
  const all = some(range(12)).filter((g) => g.length === 3)
  assert.equal(all.length, 220)
  for (const at of all) {
    const p = bigroom.placed(at),
      rows = at.map((i) => Math.floor(i / 4))
    assert.equal(p.left, Math.min(...range(3).map((r) => rows.filter((x) => x !== r).length)))
    assert.equal(p.cross, p.used - 1)
  }
  assert.equal(
    all.filter((at) => bigroom.placed(at).left >= 1 && bigroom.placed(at).cross === 1).length,
    144,
  )
})
test('any six of nine: every possible loss of three pieces is repaired', () => {
  for (const [k, m] of [
    [6, 3],
    [4, 2],
    [9, 3],
  ]) {
    const all = bigroom.pieces(k, m),
      text = bigroom.word.slice(0, k)
    assert.equal(all.length, k + m)
    for (const broken of some(range(k + m))) {
      if (broken.length <= m) assert.equal(bigroom.rebuilt(all, broken, k), text)
      else assert.equal(bigroom.rebuilt(all, broken, k), '')
    }
    // The additional pieces are on the same curve as the letters, checked with plain sums: for a straight
    // line through two letters, the third value is twice the second one minus the first one.
    assert.equal(
      bigroom.curve(
        [
          [1, 10],
          [2, 13],
        ],
        3,
      ),
      16,
    )
  }
})
test('repairs: more helpers mean shorter windows, and a third copy is worth a lot', () => {
  const s = { copies: 3, tb: 20, helpers: 100, share: 25 }
  const r = bigroom.repairs(s)
  near(r.hours, 20000 / (100 * 0.2 * 0.25) / 3600, 1e-9)
  assert(bigroom.repairs({ ...s, helpers: 1 }).hours > 100)
  assert(bigroom.repairs({ ...s, copies: 2 }).perYear > 1000 * r.perYear)
  assert.equal(r.windows.length, 20)
})
test('small things: one box and a list in memory save two of three trips', () => {
  const [files, disk, memory] = ['files', 'disk', 'memory'].map((way) =>
    bigroom.packing({ millions: 500, way, kb: 200 }),
  )
  assert.deepEqual([files.trips, disk.trips, memory.trips], [3, 2, 1])
  assert.deepEqual([files.reads, disk.reads, memory.reads], [50, 75, 150])
  assert.equal(memory.memory, 5)
  assert.equal(files.full, 250)
  assert.equal(memory.tb, 100)
  assert.equal(memory.files, 1000) // boxes of 100 GB
})
test('twenty terabytes before breakfast: only sending early gets there', () => {
  const late = bigroom.morning({ early: false, small: false, scheme: 'three' })
  near(late.hours, 8000 / 0.125 / 3600, 1e-9)
  assert(late.ready > 20)
  // Second by second, with the line cut from 01:00 to 04:00
  for (const [small_, scheme] of every([false, true], ['three', 'local', 'spread'])) {
    const m = bigroom.morning({ early: true, small: small_, scheme })
    let left = m.tb * 1000,
      t = 20
    while (left > 0) {
      if (t < 25 || t >= 28) left -= 0.125 * 36
      t += 0.01
    }
    near(m.end, Math.max(t, 30.1), 0.03, scheme)
  }
})

test('bring the work to the data: then the lines between the racks stay empty', () => {
  const far = thousand.moving({ machines: 100, near: false, wait: false }),
    near_ = thousand.moving({ machines: 100, near: true, wait: true })
  near(far.net, 20 * 0.97, 1e-9)
  near(near_.net, 0.4, 1e-9)
  near(far.travel, 19400 / 10 / 60, 1e-9)
  assert(near_.total < far.total / 5)
})
test('map, shuffle, reduce: the same counts, with less on the way', () => {
  for (const by of [0, 1, 2]) {
    const plain = new Map()
    for (const n of thousand.night) plain.set(String(n[by]), (plain.get(String(n[by])) ?? 0) + 1)
    for (const combine of [false, true]) {
      const m = thousand.mapped(by, combine)
      assert.deepEqual(new Map(m.groups.map(([k, v]) => [k, sum(v)])), plain)
      assert.equal(m.sent, sum(m.groups.map(([, v]) => v.length)))
      if (!combine) assert.equal(m.sent, 12)
    }
    assert(thousand.mapped(by, true).sent < 12)
  }
})
test('waiting for the last one: the second try starts late and saves the most', () => {
  for (const [tasks, slow] of every([8, 16, 48, 96, 240], [1, 2, 4, 8])) {
    const [one, two] = [false, true].map((backup) => thousand.lastone({ tasks, slow, backup }))
    assert(two.end <= one.end + 1e-9)
    // Nobody works on two things at once, and every task is finished exactly once.
    for (const o of [one, two]) {
      for (const row of o.rows)
        for (const [i, s] of row.slice(1).entries()) assert(s.from >= row[i].to - 1e-9)
      const done = o.rows
        .flat()
        .filter((r) => r.how !== 'lost')
        .map((r) => r.task)
        .sort((a, b) => a - b)
      assert.deepEqual(done, range(tasks))
    }
    near(one.end >= 120, true, 0)
  }
  assert.equal(thousand.lastone({ tasks: 8, slow: 4, backup: false }).end, 480)
  assert.equal(thousand.lastone({ tasks: 8, slow: 4, backup: true }).end, 240)
})
test('a heavy key: only cutting it into pieces helps, and nothing is lost', () => {
  const all = sum(thousand.heavy.map((h) => h[1]))
  assert.equal(all, 8140)
  for (const [pots, cut, many] of every([4, 8, 16, 32], [1, 2, 4, 8, 16], [0, 1, 2])) {
    const s = thousand.shared({ pots, cut, many })
    near(sum(s.load), all, 1e-6)
    if (!many || cut === 1) assert(Math.max(...s.load) >= 4200)
  }
  assert(thousand.shared({ pots: 32, cut: 1, many: 0 }).worst > 16)
  assert(thousand.shared({ pots: 8, cut: 8, many: 1 }).worst < 3)
})
test('a plan: each trick moves less, and all together turn minutes into a second', () => {
  const [none, all] = [[], ['early', 'columns', 'small']].map((on) => thousand.planned(on))
  assert.deepEqual([none.read, none.moved], [20, 20])
  for (const on of some(['early', 'columns', 'small'])) {
    const p = thousand.planned(on)
    for (const more of ['early', 'columns', 'small'])
      assert(thousand.planned([...new Set([...on, more])]).seconds <= p.seconds)
  }
  assert(none.seconds > 60 && all.seconds < 2)
})
test('who gets which machine: simple rules need four, and exactly one way needs three', () => {
  const machines = (seat) => new Set(Object.values(seat)).size
  for (const order of ['come', 'big']) {
    const seat = thousand.packed(order)
    assert.equal(Object.keys(seat).length, 8)
    assert.equal(machines(seat), 4)
    for (const m of range(5)) {
      const u = thousand.used(seat, m)
      assert(u.cores <= 16 && u.gb <= 64)
    }
  }
  // Every way to use three machines, tried. They’re the same one with the machines in another order.
  const all = every(...thousand.wishes.map(() => [0, 1, 2]))
    .map((at) => Object.fromEntries(at.map((m, i) => [thousand.wishes[i].name, m])))
    .filter((seat) =>
      [0, 1, 2].every((m) => thousand.used(seat, m).cores <= 16 && thousand.used(seat, m).gb <= 64),
    )
  assert.equal(all.length, 6)
  for (const m of [0, 1, 2]) assert.deepEqual(thousand.used(all[0], m), { cores: 16, gb: 64 })
})
test('the whole sky by Monday: 500,000 hours of one core, and cheap machines cost less after all', () => {
  const s = { machines: 200, cheap: 0, minutes: 30, backup: true }
  const dear = thousand.weekend(s),
    cheap = thousand.weekend({ ...s, cheap: 100 })
  near(dear.hours, (500000 * (1 + 0.5 / 30)) / 12800 + 0.5, 1e-9)
  assert(cheap.hours > dear.hours && cheap.cost < dear.cost / 2)
  assert(thousand.weekend({ ...s, cheap: 100, minutes: 600 }).lost > 20 * cheap.lost * 0.9)
})

test('two clocks: with the camera’s time and exact clocks, every minute is right', () => {
  const all = sum(rivers.real)
  for (const cut of [0, 3, 6, 10]) {
    assert.equal(rivers.minutes({ clock: 'camera', cut, exact: true }).wrong, 0)
    const arrival = rivers.minutes({ clock: 'arrival', cut, exact: true })
    assert.equal(arrival.wrong > 0, cut > 0)
    assert.equal(sum(arrival.seen), all) // late, but not lost
  }
  assert.equal(rivers.minutes({ clock: 'camera', cut: 0, exact: true }).peak, 5)
})
test('buckets: fixed ones count everything once, sliding ones as often as they overlap', () => {
  const n = rivers.moments.length
  for (const size of [5, 10, 15, 30]) {
    assert.equal(sum(rivers.buckets({ kind: 'fixed', size, step: 5, gap: 5 }).list.map((b) => b.n)), n)
    const best = Math.max(
      ...rivers.moments.map((a) => rivers.moments.filter((t) => t >= a && t < a + size).length),
    )
    for (const step of [1, 2, 5])
      assert(rivers.buckets({ kind: 'sliding', size, step, gap: 5 }).most <= best)
    assert(
      rivers.buckets({ kind: 'fixed', size, step: 5, gap: 5 }).most <=
        rivers.buckets({ kind: 'sliding', size, step: 1, gap: 5 }).most,
    )
  }
  for (const gap of [2, 5, 8, 12]) {
    const p = rivers.buckets({ kind: 'pause', size: 10, step: 5, gap })
    assert.equal(sum(p.list.map((b) => b.n)), n)
    assert.equal(
      p.count,
      1 + rivers.moments.slice(1).filter((t, i) => t - rivers.moments[i] > gap).length,
    )
  }
})
test('is anybody still coming: every flash is counted, corrected or lost', () => {
  for (const [wait, again] of every([0, 1, 5, 60, 600, 10800], [0, 60, 3600, 10800])) {
    const d = rivers.door({ wait, again })
    assert.equal(d.first + d.fixed + d.lost, 1000)
  }
  assert.deepEqual([1, 5, 60, 10800].map(rivers.arrived), [700, 940, 984, 1000])
})
test('a memory that survives: crash whenever you like, and the sum is right in the end', () => {
  // Every story of seven steps: a second passes, the marker is sent, or the power fails
  const play = (story, wait) => {
    let s = rivers.spring()
    for (const x of story)
      s =
        x === 'mark'
          ? s.draft
            ? s
            : rivers.marker(s)
          : x === 'crash'
            ? rivers.crash(s)
            : rivers.flow(s, wait)
    for (let i = 0; i < 30 && !rivers.still(s); i++) s = rivers.flow(s, wait)
    return s
  }
  let wrong = 0
  for (const story of every(...range(7).map(() => ['go', 'mark', 'crash']))) {
    const s = play(story, true)
    assert.equal(s.sum, rivers.total, story.join())
    wrong += play(story, false).sum !== rivers.total
  }
  // Without waiting for the second marker, some of them are wrong.
  assert(wrong > 0)
})
test('once, as seen from outside: holding back or a number, but never twice', () => {
  for (const every_ of [5, 10, 15, 20]) {
    const [now, hold, number] = ['now', 'hold', 'number'].map((how) =>
      rivers.rings({ how, every: every_ }),
    )
    const between = rivers.bangs.filter(([, at]) => at > now.last && at < rivers.broken).length
    assert.equal(now.twice, between)
    assert.deepEqual([hold.twice, number.twice, number.quiet], [0, 0, between])
    assert(hold.wait > 0 && number.wait === 0)
    for (const r of [now, hold, number])
      assert.equal(r.list.filter((x) => x.how === 'first').length, rivers.bangs.length)
  }
})
test('too fast for the last one: a log loses nothing, and more people make it short', () => {
  for (const on of some(['log', 'drop', 'people'])) {
    const s = rivers.squeezed(on)
    if (!on.includes('drop')) assert.equal(s.dropped, 0)
    if (on.includes('log')) assert.equal(s.crashed, 0)
    if (on.includes('people')) assert(s.worst <= rivers.squeezed(on.filter((x) => x !== 'people')).worst)
  }
  assert.equal(rivers.squeezed([]).crashed, 1)
  // 1,800 too many each second, for ten minutes
  assert.equal(rivers.squeezed(['log']).most, 1800 * 600)
})
test('two rivers meet: waiting costs memory and finds the right partner', () => {
  const newest = rivers.meet({ wait: 0, keep: 60, newest: true })
  assert(newest.wrong > 80 && newest.alone === 0)
  for (const [wait, keep] of every([0, 1, 2, 5], [1, 5, 10, 60])) {
    const m = rivers.meet({ wait, keep, newest: false })
    near(m.right + m.alone, 100, 1e-9)
    assert.equal(m.wrong, 0)
    if (wait === 5 && keep >= 10) assert.equal(m.right, 100)
  }
})
test('a flash in sixty seconds: the steps add up, and only the mountain is quick enough', () => {
  const all = every(
    ['palma', 'mountain'],
    [2, 5, 10, 30],
    ['none', 'list', 'photo'],
    ['mail', 'push', 'both'],
  ).map(([place, every_, check, reach]) => ({ place, every: every_, check, reach }))
  for (const s of all) {
    const c = rivers.chain(s)
    near(c.typical, sum(c.steps.map((x) => x.typical)), 1e-9)
    assert(c.slow >= c.typical)
    if (s.place === 'palma') assert(c.slow > 60)
    if (s.reach === 'mail') assert(c.slow > 60)
  }
  assert(all.some((s) => rivers.chain(s).slow <= 60 && rivers.chain(s).wrong <= 4))
})

test('small kingdoms: every row belongs to one of them, wherever the cuts are', () => {
  const total = sum(ranges.blocks.map((b) => b[1]))
  for (const cuts of [[], [3], [6, 9], [7, 8, 3], [2, 5, 7, 8, 10]]) {
    const k = ranges.kingdoms(cuts, {})
    assert.equal(k.list.length, cuts.length + 1)
    assert.equal(sum(k.list.map((x) => x.mb)), total)
    near(sum(k.load), 100, 1e-9)
  }
  assert.equal(ranges.kingdoms([], {}).worst, 100)
  // “Mi” alone has 26 of 86 writes. No cut can make that less.
  assert.equal(Math.round(ranges.kingdoms([7, 8], {}).worst * 0.86) >= 26, true)
})
test('where the leader lives: a write waits for the way there and for two of the other four', () => {
  const b = plans.between
  for (const lead of plans.sites) {
    // All pairs of helpers: the best pair is as quick as its slower one.
    const rest = plans.sites.filter((s) => s !== lead)
    const best = Math.min(
      ...some(rest)
        .filter((g) => g.length === 2)
        .map((g) => Math.max(...g.map((s) => b(lead, s)))),
    )
    assert.equal(ranges.quorum(lead), best)
    for (const s of plans.sites)
      assert.equal(ranges.writeFrom(s, lead), best + (s === lead ? 0 : b(s, lead)))
  }
  const still = plans.sites.map((lead) => ranges.leaders({ lead, follow: false, every: 6 }))
  assert(still.every((x) => x.moves === 0))
  for (const every_ of [1, 2, 6, 12]) {
    const f = ranges.leaders({ lead: 'Palma', follow: true, every: every_ })
    assert(f.mean <= Math.min(...still.map((x) => x.mean)) + 1e-9, every_ + ' hours')
  }
  for (const h of range(24)) assert(ranges.awake(h).length >= 1, h + ':00')
})
test('a clock that admits it: waiting is right exactly as long as the promise is honest', () => {
  for (const [unsure, drift] of every([1, 2, 4, 7, 10, 20], [0, 2, 6, 10, 14, 30])) {
    const h = ranges.honest({ unsure, drift, wait: true })
    assert.equal(h.waited, 2 * unsure)
    assert.equal(h.honest, drift / 2 <= unsure)
    if (h.honest) assert(h.right, `±${unsure} ms, ${drift} ms apart`)
  }
  assert.equal(ranges.honest({ unsure: 7, drift: 10, wait: false }).right, false)
  assert.equal(ranges.honest({ unsure: 2, drift: 14, wait: true }).right, false)
})
test('clocks without atoms: with a counter, no message ever arrives before it was sent', () => {
  for (const who of every(...range(6).map(() => Object.keys(ranges.offsets)))) {
    const mixed = ranges.stamped(who, true)
    assert(
      mixed.every((n) => !n.back),
      who.join(),
    )
    for (const [i, n] of mixed.slice(1).entries())
      assert(n.time > mixed[i].time || (n.time === mixed[i].time && n.count > mixed[i].count))
  }
  assert(ranges.stamped(['Andes', 'Hilo'], false)[1].back)
})
test('read the past: a value that’s three seconds old is next door', () => {
  assert.equal(ranges.past({ from: 'Hilo', age: 0, keep: 24 }).ms, plans.between('Hilo', 'Palma'))
  assert.equal(ranges.past({ from: 'Hilo', age: 5, keep: 24 }).ms, 1)
  assert.deepEqual(ranges.past({ from: 'Hilo', age: 0, keep: 24 }).seen, [0.4, 9.1])
  assert.equal(ranges.past({ from: 'Hilo', age: 60, keep: 24 }).seen[1], 3.4)
  assert.equal(ranges.past({ from: 'Hilo', age: 86400, keep: 6 }).gone, true)
})
test('a change in two kingdoms: with a record, nobody ever sees half of it', () => {
  for (const safe of [true, false]) {
    let half = 0
    for (const dies of range(ranges.steps(safe).length + 1)) {
      let d = ranges.fresh()
      for (let i = 0; i < dies; i++) {
        d = ranges.onward(d, safe)
        half += ranges.look(d).read.filter((x) => x === 'new').length === 1
      }
      const after = ranges.look({ ...d, dead: true })
      half += after.read[0] !== after.read[1]
      if (safe) assert(!after.cells.includes('draft') && !after.read.includes('wait'))
    }
    if (safe) assert.equal(half, 0)
    else assert(half > 0)
  }
})
test('what are you waiting for: a trip saved on every page is a year for the visitors', () => {
  const far = ranges.year({ catalog: 'palma', plan: 'many', trips: 6 }),
    close = ranges.year({ catalog: 'near', plan: 'many', trips: 1 })
  near(far.sunny, (361 * 200000 * 0.57) / 3600, 1e-6)
  assert.deepEqual([far.page, close.page, far.failed, close.failed], [570, 5, 20000, 0])
})
test('one catalog for five mountains: the numbers come from the same distances', () => {
  const b = plans.between,
    far = (f) => Math.round(Math.max(...plans.sites.map(f)))
  // Always the mountain that waits the longest
  const { home, palma, copies } = ranges.ways
  assert.equal(
    home.read,
    far((s) => Math.max(...plans.sites.filter((x) => x !== s).map((x) => b(s, x)))),
  )
  assert.equal(home.write, far(ranges.quorum))
  assert.equal(
    palma.read,
    far((s) => (s === 'Palma' ? 0 : b(s, 'Palma'))),
  )
  assert.equal(
    palma.write,
    far((s) => ranges.writeFrom(s, 'Palma')),
  )
  // Each table has at least one way that suits it, and no way suits all of them.
  for (const [i, t] of ranges.tables.entries())
    assert(
      Object.keys(ranges.ways).some((w) => ranges.suits(i, w).all),
      t.name,
    )
  for (const w of Object.keys(ranges.ways))
    assert(
      ranges.tables.some((_, i) => !ranges.suits(i, w).all),
      w,
    )
  assert.equal(copies.read, 1)
})

test('the same data, turned around: each view answers one question and has to be kept up', () => {
  const keys = nearby.views.map((v) => v.key)
  for (const on of some(keys)) {
    const a = nearby.answers(on)
    assert.equal(a.writes, 1 + on.length)
    for (const [i, q] of nearby.asked.entries())
      assert.equal(a.ms[i], q.view && !on.includes(q.view) ? q.slow : q.quick)
  }
  // The view by color helps with none of these questions.
  assert.deepEqual(nearby.answers(['color']).ms, nearby.answers([]).ms)
})
test('where the index lives: apart pays off when reading, next to the rows when writing', () => {
  const work = (place, reads) => nearby.lookup({ place, servers: 40, reads }).work
  for (const reads of [0, 50, 90, 99]) assert(work('own', reads) <= work('none', reads))
  assert(work('own', 0) < work('apart', 0) && work('apart', 90) < work('own', 90))
  assert.equal(nearby.lookup({ place: 'own', servers: 40, reads: 50 }).read, 40)
})
test('ask forty: the slowest one decides, and a second try takes the edge off', () => {
  const s = { machines: 40, limit: 1000, again: false, round: 1 }
  const [one, all, twice] = [{ ...s, machines: 1 }, s, { ...s, again: true }].map(nearby.forty)
  // Two in a hundred are slow. Of 40, at least one is slow in 55 of 100 cases: 1 − 0.98^40
  assert(one.usual < 45 && all.usual > 250)
  assert(twice.usual < 90 && twice.extra > 0.5 && twice.extra < 4)
  assert.equal(all.whole, 100)
  assert(nearby.forty({ ...s, limit: 60 }).slow === 60 && nearby.forty({ ...s, limit: 60 }).whole > 97)
})
test('the copy that lied: one order of five steps goes wrong, and numbers fix it', () => {
  // All orders of three steps of the reader and two of the writer
  const stories = some(range(5))
    .filter((g) => g.length === 2)
    .map((g) => range(5).map((i) => (g.includes(i) ? 'w' : 'r')))
  assert.equal(stories.length, 10)
  const play = (story, careful) =>
    story.reduce((r, x) => (x === 'r' ? nearby.readOn(r, careful) : nearby.writeOn(r)), nearby.calm())
  assert.deepEqual(
    stories.filter((x) => nearby.lies(play(x, false))).map((x) => x.join('')),
    ['rrwwr'],
  )
  for (const x of stories) assert(!nearby.lies(play(x, true)), x.join(''))
})
test('now or when somebody asks: the famous ones are fetched, everyone else is sent', () => {
  const all = nearby.fanned(1e9),
    none = nearby.fanned(0)
  assert.equal(all.writes, sum(nearby.famous.map((f) => f.fans * f.posts)))
  assert.equal(none.writes, sum(nearby.famous.map((f) => f.posts)))
  const mixed = nearby.fanned(50_000)
  assert(mixed.writes < all.writes / 10 && mixed.ms < none.ms / 5)
})
test('layers: every picture comes from one of three places', () => {
  for (const [browser, edge, copies] of every([0, 5, 60, 600], [0, 5, 60, 3600], [false, true])) {
    const l = nearby.layers({ browser, edge, copies })
    near(l.own + l.near + l.home, 12000, 1e-6)
    assert.equal(l.old, browser + edge)
    if (!edge) assert.equal(l.near, 0)
  }
  assert.equal(nearby.layers({ browser: 0, edge: 60, copies: false }).home, 2000)
})
test('build it again: ten years in half a day, and the old one stays until then', () => {
  const r = nearby.rebuilt({ helpers: 16, keep: true, early: false })
  near(r.hours, 3e10 / (640000 - 278) / 3600, 1e-9)
  assert.deepEqual([r.dark, r.gaps], [0, 0])
  assert.equal(nearby.rebuilt({ helpers: 16, keep: false, early: false }).dark, r.hours)
})
test('a million visitors: every aid can be left out, and then it shows', () => {
  const aids = ['tiles', 'edge', 'share', 'copies', 'light']
  const all = nearby.millions(aids)
  near(nearby.millions([]).home, 1e6 / 3, 1)
  near(all.home, (200 * 2000) / 60, 1e-6)
  assert.equal(all.servers, 1)
  for (const a of ['tiles', 'edge', 'share', 'light']) {
    const less = nearby.millions(aids.filter((x) => x !== a))
    assert(less.servers > all.servers || less.ms > all.ms || less.tb > all.tb || less.home > all.home, a)
  }
})

test('three weeks: photos cost little, and without them it never ends', () => {
  for (const [every_, save] of every([3, 5, 9, 14], [0, 1, 3, 7])) {
    const w = errands.weeks({ every: every_, save })
    // Played by hand once more
    let at = 0,
      safe = 0,
      day = 0
    while (at < 21 && day < 63) {
      day++
      at++
      if (save && at % save === 0) safe = Math.max(safe, at)
      if (day % every_ === 0 && at < 21) at = safe
    }
    assert.equal(w.done, at === 21 ? day : 999)
    if (w.done < 999) assert.equal(w.days.filter((d) => d.how === 'new').length, 21)
  }
  assert.equal(errands.weeks({ every: 5, save: 0 }).done, 999)
})
test('a diary: whenever the lights go out, each step is done once', () => {
  for (const crashes of some(range(5))) {
    let d = errands.morning(),
      plain = errands.morning()
    for (const i of range(5)) {
      ;[d, plain] = [errands.onward(d, true), errands.onward(plain, false)]
      if (crashes.includes(i)) d = errands.awake(errands.lights(d), true)
    }
    assert.deepEqual(d.did, [1, 1, 1, 1, 1], crashes.join())
    assert.equal(d.crashes, crashes.length)
  }
  let t = errands.onward(errands.onward(errands.morning(), false), false)
  t = errands.onward(errands.awake(errands.lights(t), false), false)
  assert.deepEqual(t.did, [2, 1, 0, 0, 0])
})
test('wake me in nine days: sorted is enough, and memory forgets', () => {
  const b = (way) => errands.bells({ way, count: 7_776_000, every: 10, spread: 0 })
  assert.equal(b('all').looked, 777_600)
  near(b('sorted').looked, 10.1, 1e-9)
  assert.deepEqual([b('sorted').lost, b('memory').lost], [0, 7_776_000])
  assert.equal(errands.bells({ way: 'sorted', count: 60_000, every: 10, spread: 10 }).peak, 20)
})
test('when step four says no: only undoing leaves nothing behind', () => {
  for (const [news, fails] of every(range(4), range(5)))
    for (const undo of some(range(3))) {
      const s = errands.saga({ news, fails, undo })
      const order = [...range(3)]
      order.splice(news, 0, 3)
      const left = fails > 3 ? [] : order.slice(0, fails).filter((k) => !undo.includes(k))
      assert.equal(s.left, left.length, JSON.stringify({ news, fails, undo }))
    }
  // A mail can’t be undone, so it comes last.
  assert(errands.saga({ news: 0, fails: 2, undo: [0, 1, 2] }).left > 0)
  assert.equal(errands.saga({ news: 3, fails: 2, undo: [0, 1, 2] }).left, 0)
})
test('waiting for a person: a reminder helps some, and a deputy helps everybody', () => {
  const [none, mail, both] = [
    [0, 0],
    [24, 0],
    [24, 48],
  ].map(([remind, deputy]) => errands.people({ remind, deputy }))
  assert.deepEqual([none.stuck, mail.stuck, both.stuck], [8, 8, 0])
  assert(mail.line[36] > none.line[36] && both.slow < 60)
  assert.equal(none.mails, 1)
  for (const p of [none, mail, both])
    for (const [i, x] of p.line.slice(1).entries()) assert(x >= p.line[i])
})
test('a new recipe: 4,000 errands are under way, however they change over', () => {
  assert.equal(errands.old(0), 4000)
  assert.equal(errands.old(28), 0)
  const [all, wait, each] = ['all', 'wait', 'each'].map((way) => errands.swapped({ way, gone: 28 }))
  assert(all.broken > 2000 && wait.refused > 5000)
  assert.deepEqual([each.broken, each.refused, each.days], [0, 0, 28])
  assert.equal(errands.swapped({ way: 'each', gone: 7 }).broken, errands.old(7))
})
test('ten thousand at once: every order does all the work, and only taking turns is kind', () => {
  for (const [way, helpers] of every(['one', 'turns', 'cap'], [10, 50, 100])) {
    const l = errands.lineup({ way, helpers, minute: 0 })
    let big = 0,
      small_ = 0,
      last = 0
    for (let t = 0; t < l.all; t++) {
      const now = errands.lineup({ way, helpers, minute: t }).now
      big += now.filter((x) => x === 'big').length
      const s = now.filter((x) => x === 'small').length
      small_ += s
      if (s) last = t + 1
    }
    assert.deepEqual([big, small_], [9000, 990], way + ' ' + helpers)
    assert.equal(l.small, last, way)
  }
  const [one, turns] = ['one', 'turns'].map((way) => errands.lineup({ way, helpers: 50, minute: 0 }))
  assert(turns.small * 9 < one.small && turns.all === one.all)
})
test('from a flash to a spectrum: exactly the guards that are needed', () => {
  const guards = ['diary', 'key', 'alarm', 'deputy', 'undo', 'lock', 'own']
  const good = some(guards).filter((on) => {
    const t = errands.trip(on)
    return t.done && !t.twice && !t.left && !t.blocked
  })
  assert.deepEqual(good.sort((a, b) => a.length - b.length)[0], [
    'diary',
    'key',
    'alarm',
    'deputy',
    'undo',
  ])
  assert(good.every((on) => !on.includes('lock')))
})

test('alone on the mountain: five small lists make everything work', () => {
  const kinds = ['stars', 'rules', 'keys', 'numbers', 'outbox', 'videos']
  const good = some(kinds).filter((kept) => offline.alone({ kept, days: 3 }).count === 6)
  assert.deepEqual(good, [kinds.slice(0, 5), kinds])
  assert.equal(offline.alone({ kept: kinds.slice(0, 5), days: 3 }).tb, 16)
  assert.equal(offline.alone({ kept: kinds, days: 0 }).works[0], false)
})
test('what did I miss: a number and tombstones, and nothing else, get everything right', () => {
  for (const [ask, fast, stones] of every(['all', 'clock', 'number'], [0, 5, 10], [false, true])) {
    const m = offline.missed({ ask, fast, stones })
    // A tablet that knew Algol and Naos, updated with what it got
    const has = new Set(ask === 'all' ? [] : ['Algol', 'Naos'])
    for (const c of m.got) c.how === 'new' ? has.add(c.star) : has.delete(c.star)
    const right = ['Izar', 'Mira', 'Spica', 'Vega']
    const fine = [...has].sort().join() === right.join()
    assert.equal(fine, !m.lost.length && !m.ghosts.length)
    assert.equal(fine, ask === 'all' || (stones && (ask === 'number' || fast < 2)))
  }
})
test('three hours of satellite: with the important things first, and going on after a break', () => {
  const keys = offline.freight.map((f) => f.key)
  const orders = (l) =>
    l.length ? l.flatMap((x, i) => orders(l.toSpliced(i, 1)).map((o) => [x, ...o])) : [[]]
  let best = 0
  for (const order of orders(keys)) {
    for (const resume of [false, true]) {
      const t = offline.sent({ order, resume })
      const gb = sum(t.done.map((k) => offline.freight.find((f) => f.key === k).gb))
      assert(gb <= 2.7 + 1e-9, order.join())
      if (resume) assert.equal(t.wasted, 0)
      best = Math.max(best, t.worth)
      // Never two at once, and never while the line is broken
      for (const [i, x] of t.parts.slice(1).entries()) assert(x.from >= t.parts[i].to - 1e-9)
      for (const x of t.parts) assert([50, 110].every((b) => x.to <= b + 1e-9 || x.from >= b - 1e-9))
    }
  }
  assert.equal(
    offline.sent({ order: ['alerts', 'entries', 'cuts', 'thumbs', 'full', 'logs'], resume: true }).worth,
    best,
  )
})
test('two notes: field by field loses less, and keeping both loses nothing', () => {
  for (const [p, e] of every(some([0, 1, 2]), some([0, 1, 2]))) {
    const m = (how) => offline.merged({ how, p, e })
    const both = p.filter((x) => e.includes(x)).length
    assert.deepEqual([m('both').lost, m('both').asked], [0, both])
    assert.equal(m('field').lost, both)
    assert.equal(m('last').lost, e.length ? p.length : 0)
    for (const how of ['last', 'field', 'both'])
      for (const i of [0, 1, 2])
        if (!p.includes(i) && !e.includes(i)) assert.equal(m(how).rows[i].say, offline.before[i])
  }
})
test('typing together: both sides end with the same text, whoever hears what first', () => {
  const roll = plans.dice(21),
    pick = (n) => Math.floor(roll() * n)
  const change = (t) => {
    const i = pick(t.length + 1)
    return roll() < 0.6
      ? t.slice(0, i) + 'xyz '.slice(0, 1 + pick(4)) + t.slice(i)
      : t.slice(0, i) + t.slice(i + 1 + pick(3))
  }
  let blind = 0
  for (let round = 0; round < 300; round++) {
    const start = offline.sheet('Mira is bright')
    let [a, b] = [start, start]
    const [fromA, fromB] = [[], []]
    for (let i = 0; i < 1 + pick(4); i++) {
      const [x, y] = [
        offline.typed(a, change(offline.text(a)), 'a'),
        offline.typed(b, change(offline.text(b)), 'b'),
      ]
      ;[a, b] = [x.sheet, y.sheet]
      fromA.push(...x.moves)
      fromB.push(...y.moves)
    }
    const [one, two] = [fromB.reduce(offline.put, a), fromA.reduce(offline.put, b)]
    assert.equal(offline.text(one), offline.text(two))
    // Hearing something a second time changes nothing.
    assert.equal(offline.text(fromB.reduce(offline.put, one)), offline.text(one))
    blind += offline.blind(offline.text(a), fromB) !== offline.blind(offline.text(b), fromA)
  }
  assert(blind > 100)
  assert.equal(offline.text(offline.typed(offline.sheet('Mira'), 'Mirror', 'a').sheet), 'Mirror')
})
test('numbers for the road: a block is enough for as many nights as it’s long', () => {
  for (const [block, days] of every([2400, 5000, 10000, 24000], [0, 1, 2, 4, 10])) {
    const n = offline.numbers({ way: 'block', block, days })
    assert.equal(n.stops === 0, days * 2400 <= block)
    assert.equal(n.need + n.unused, Math.max(block, n.need))
  }
  assert.equal(offline.numbers({ way: 'own', block: 0, days: 2 }).twice, 4800)
  assert.equal(offline.numbers({ way: 'name', block: 0, days: 30 }).stops, 0)
})
test('trust, but check: three checks stop three bad lines, and the age stops the good ones', () => {
  const good = some(['who', 'seen', 'sane', 'age']).filter((on) => {
    const g = offline.gate(on)
    return !g.slipped && !g.lost
  })
  assert.deepEqual(good, [['who', 'seen', 'sane']])
})
test('snowed in: what comes in and goes out adds up', () => {
  for (const [disk, share] of every([20, 32, 48, 60], [50, 80, 90, 100])) {
    const s = offline.snowed({ first: 'small', disk, share })
    assert(s.line.every((x) => x >= 0 && x <= disk))
    assert.equal(s.line[10], Math.min(44, disk))
    assert.equal(s.full, disk >= 44 ? 0 : 11 - Math.floor(disk / 4))
  }
  // 44 TB in the backlog, 10.8 TB a day, and 4 TB each night: 44 / 6.8 days
  assert.equal(offline.snowed({ first: 'small', disk: 48, share: 50 }).back >= Math.ceil(44 / 6.8), true)
})

test('two versions at one table: read both first, then everyone, then write the new one', () => {
  const play = (steps, both) => {
    let t = remodel.seats()
    for (const x of steps) {
      if (x === 'one') t = { ...t, fresh: Math.min(10, t.fresh + 1) }
      if (x === 'format') t = { ...t, format: true }
      t = remodel.hour(t, both)
    }
    return t.broken
  }
  const ones = range(10).map(() => 'one')
  assert.equal(play([...ones, 'format'], true), 0)
  assert(play(['format', ...ones], true) > 0)
  assert(play([...ones, 'format'], false) > 0)
  // Who can’t read whom, counted pair by pair
  for (const [fresh, format, both] of every(range(11), [false, true], [false, true])) {
    let wrong = 0
    for (const [a, b] of every(range(10), range(10))) {
      if (a === b) continue
      const isNew = (i) => i < fresh,
        writes = isNew(a) && format ? 'new' : 'old',
        reads = isNew(b) ? (both ? ['new', 'old'] : ['new']) : ['old']
      wrong += !reads.includes(writes)
    }
    assert.equal(
      remodel.hour({ ...remodel.seats(), fresh, format }, both).broken,
      wrong,
      `${fresh} ${format} ${both}`,
    )
  }
})
test('fields come and go: only a new number that nobody requires is safe', () => {
  for (const [no, must] of every([1, 2, 3, 4, 5, 6], [false, true]))
    assert.equal(remodel.shelves({ no, must }).wrong === 0, no > 4 && !must, no + ' ' + must)
  assert.equal(remodel.shelves({ no: 3, must: false }).wrong, 2)
})
test('moving house: of 120 orders, exactly one is right', () => {
  const all = ['both', 'copy', 'compare', 'read', 'stop']
  const orders = (l) =>
    l.length ? l.flatMap((x, i) => orders(l.toSpliced(i, 1)).map((o) => [x, ...o])) : [[]]
  const good = orders(all).filter((o) => {
    const h = remodel.house(o)
    return !h.missing && !h.odd && !h.stale
  })
  assert.deepEqual(
    good.map((o) => o.join()),
    [all.join()],
  )
})
test('compare in the dark: rare mistakes need many questions, and unlike questions make noise', () => {
  const d = remodel.dark({ share: 10, hours: 24, same: true })
  assert.equal(d.asked, 0.1 * 3000 * 86400)
  assert.deepEqual([d.noise, d.found], [0, 2])
  assert.equal(remodel.dark({ share: 100, hours: 168, same: true }).found, 3)
  assert(remodel.dark({ share: 10, hours: 24, same: false }).noise > 1e6)
})
test('one mountain first: waiting is worth it when the flaw takes its time', () => {
  for (const [first, wait, flaw] of every([1, 2, 5], [0, 0.5, 1, 2, 3], Object.keys(remodel.flaws))) {
    const w = remodel.waves({ first, wait, flaw })
    assert.equal(w.at.at(-1).n, 5)
    assert.equal(
      w.hit,
      Math.max(...w.at.filter((x) => x.day <= remodel.flaws[flaw].after).map((x) => x.n)),
    )
  }
  assert.equal(remodel.waves({ first: 1, wait: 3, flaw: 'month' }).hit, 1)
  assert.equal(remodel.waves({ first: 1, wait: 1, flaw: 'month' }).hit, 4)
})
test('split while it’s full: the copy has to be quicker than the writing', () => {
  assert.equal(remodel.splitting({ copy: 40, write: 40, close: 100 }).hours, Infinity)
  const s = remodel.splitting({ copy: 120, write: 40, close: 100 })
  let left = 256000,
    t = 0
  while (left > 100) {
    left -= 80
    t++
  }
  near(s.hours, t / 3600, 0.001)
  assert.equal(Math.round(s.pause), Math.round((100 / 120) * 1000 + 40))
})
test('switching off: only those who count, write, help and pause get to zero', () => {
  const all = ['count', 'write', 'pause', 'help']
  const zero = some(all).filter((on) => remodel.goodbye({ on, months: 6 }).left === 0)
  assert(zero.length && zero.every((on) => on.includes('count') && on.includes('pause')))
  for (const on of some(all))
    for (const m of range(12))
      assert(remodel.goodbye({ on, months: m + 1 }).left <= remodel.goodbye({ on, months: m }).left)
})
test('a new catalog: waves that grow are done soon, and the first ones find the trouble', () => {
  for (const [first, grow, stop] of every([1, 10, 100, 8000], [1, 1.5, 2, 4], [false, true])) {
    const c = remodel.catalogue({ first, grow, stop })
    if (c.waves < 400) assert.equal(sum(c.sizes), 8000)
    if (!stop && c.waves < 400) assert.equal(c.hurt, 200)
    if (stop) assert(c.hurt <= remodel.catalogue({ first, grow, stop: false }).hurt)
  }
  assert.equal(remodel.catalogue({ first: 8000, grow: 1, stop: true }).hurt, 200)
})

test('every order there is: only two ways never book twice and never get stuck', () => {
  const found = Object.fromEntries(
    ['look', 'key', 'lease', 'fence', 'once'].map((way) => {
      const e = hold.everything({ way, people: 2, crash: true })
      return [way, [!!e.twice, !!e.stuck]]
    }),
  )
  assert.deepEqual(found, {
    look: [true, false],
    key: [false, true],
    lease: [true, false],
    fence: [false, false],
    once: [false, false],
  })
  // The shortest story that ends with two bookings: both look, and both book.
  assert.equal(hold.everything({ way: 'look', people: 2, crash: false }).twice.length, 4)
  assert.equal(hold.everything({ way: 'look', people: 1, crash: false }).twice, null)
  // Without crashes, two people who only look have 4 states each, but not all pairs are possible.
  const small_ = hold.everything({ way: 'look', people: 2, crash: false })
  const states = new Set(['start,start'])
  const walk = (a, b, n) => {
    for (const [i, x] of [a, b].entries()) {
      const next = x === 'start' ? (n ? 'no' : 'sure') : x === 'sure' ? 'has' : null
      if (!next) continue
      const [p, q] = i ? [a, next] : [next, b]
      states.add(p + ',' + q)
      walk(p, q, n + (next === 'has'))
    }
  }
  walk('start', 'start', 0)
  assert.equal(small_.states, states.size)
})
test('a thousand nights: the same seed gives the same night, and three rules make it safe', () => {
  const bad = (r) => range(1000).filter((i) => hold.night(i, 0.1, r).bad).length
  assert.deepEqual(
    hold.night(17, 0.1, { again: true, number: false, first: true }),
    hold.night(17, 0.1, { again: true, number: false, first: true }),
  )
  const all = { again: true, number: true, first: true }
  assert(bad(all) <= 1)
  for (const k of Object.keys(all)) assert(bad({ ...all, [k]: false }) > 300, k)
  assert.equal(range(300).filter((i) => hold.night(i, 0, all).bad).length, 0)
})
test('does any story fit: the search agrees with trying all orders', () => {
  const roll = plans.dice(31)
  const orders = (l) =>
    l.length ? l.flatMap((x, i) => orders(l.toSpliced(i, 1)).map((o) => [x, ...o])) : [[]]
  let yes = 0
  for (let round = 0; round < 400; round++) {
    const ops = range(4).map((i) => {
      const from = roll() * 10
      return {
        who: 'A' + i,
        from,
        to: from + 1 + roll() * 6,
        ...(roll() < 0.5 ? { writes: 'v' + i } : { reads: 'v' + Math.floor(roll() * 5 - 1) }),
      }
    })
    for (const o of ops) if (o.reads === 'v-1') o.reads = 'old'
    const right = orders(range(4)).filter((order) => {
      let value = 'old'
      return order.every((i, k) => {
        if (order.slice(k + 1).some((j) => ops[j].to < ops[i].from)) return false
        if (ops[i].writes) value = ops[i].writes
        return !ops[i].reads || ops[i].reads === value
      })
    })
    const got = hold.fits(ops, 'old')
    assert.equal(!!got, right.length > 0)
    if (got) {
      yes++
      assert(right.some((o) => o.join() === got.join()))
      const at = hold.moments(ops, got)
      for (const i of got) assert(at[i] >= ops[i].from && at[i] <= ops[i].to)
    }
  }
  assert(yes > 60 && yes < 340)
})
test('it won’t come back by itself: it needs a gate, or some have to leave', () => {
  const s = { visitors: 5000, tries: 3, gate: 0, away: 0 }
  assert.equal(hold.cellar(s).back, Infinity)
  assert(hold.cellar({ ...s, gate: 900 }).back < 60)
  // Turning people away works if it’s enough, and not so many that nobody fills the cache.
  const back = [0, 30, 70, 90].map((away) => hold.cellar({ ...s, visitors: 3000, away }).back)
  assert.deepEqual(back, [Infinity, Infinity, 40, Infinity])
  for (const c of [hold.cellar(s), hold.cellar({ ...s, gate: 900 })]) {
    assert(c.ok.every((x) => x >= 0 && x <= 100) && c.cache.every((x) => x <= 92 + 1e-9))
    assert(c.ok.slice(0, 20).every((x) => x === 100))
  }
})
test('ready before you need it: the lost place has to be spare already', () => {
  for (const [places, each] of every([2, 3, 4, 5, 6], [10, 15, 20, 30, 60])) {
    const s = hold.spare({ places, each, order: false, desk: false })
    assert.equal(s.missing === 0, (places - 1) * each >= 60, `${places} × ${each}`)
    assert.equal(s.cost, places * each)
    const n = Math.max(0, 60 - places * each) * 5 + Math.max(0, 60 - (places - 1) * each) * 26
    assert.equal(s.missing, n)
  }
  // The cheapest ones: six places with 12 machines cost 72, two places cost 120.
  assert.equal(hold.spare({ places: 6, each: 12, order: false, desk: false }).missing, 0)
  assert.equal(
    hold.spare({ places: 3, each: 20, order: true, desk: true }).missing,
    hold.spare({ places: 3, each: 20, order: false, desk: true }).missing,
  )
})
test('explain it to a stranger: six parts in five minutes, each on top of the one before', () => {
  const six = ['what', 'size', 'boxes', 'path', 'cut', 'choice']
  const t = hold.talk(six)
  assert.deepEqual([t.clear, t.lost, t.time], [6, 0, 290])
  assert.equal(hold.talk(['raft', ...six]).got[0].how, 'lost')
  for (const [i] of six.entries()) assert(hold.talk([...six].reverse()).clear <= 6 && i >= 0)
  assert(hold.talk([...six].reverse()).clear < 3)
})
test('first light: seven guards for seven troubles, and money alone doesn’t help', () => {
  const all = Object.keys(hold.guards)
  const good = some(all).filter((on) => {
    const f = hold.firstlight(on)
    return !f.lost && !f.late && !f.twice
  })
  const best = good.sort((a, b) => hold.firstlight(a).cost - hold.firstlight(b).cost)[0]
  assert.equal(best.length, 7)
  assert.equal(hold.firstlight(best).cost, 13)
  assert(!best.includes('ten') && !best.includes('double'))
  assert.equal(good.length, 4) // with or without the two that cost much and do nothing here
  assert.equal(hold.firstlight(['outbox']).twice, 7)
})
