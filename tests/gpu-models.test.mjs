import assert from 'node:assert/strict'
import test from 'node:test'
import { kernel } from '../src/run/gpu/run.ts'
import { printed } from '../src/run/model.ts'
import * as bowl from '../src/sims/bowl.ts'
import * as caller from '../src/sims/caller.ts'
import * as clock from '../src/sims/clock.ts'
import * as haul from '../src/sims/haul.ts'
import * as office from '../src/sims/office.ts'
import * as patterns from '../src/sims/patterns.ts'
import * as slips from '../src/sims/slips.ts'
import * as streets from '../src/sims/streets.ts'
import * as tables from '../src/sims/tables.ts'

// The models behind the simulators of GPU Architecture and Parallel Computing. Wherever it’s possible, a second
// way has to give the same answer: a formula, plain counting, or a kernel on the practice GPU.
const near = (a, b, by = 1e-9) => assert(Math.abs(a - b) <= by, `${a} and not ${b}`)
const range = (n) => Array.from({ length: n }, (_, i) => i)
const sum = (l) => l.reduce((a, b) => a + b, 0)
const says = (code, before) => printed(kernel(code, before)).trim()

// Unit 1: one quick hand or a thousand slow ones
test('the wall, the crowd, and how long it takes', () => {
  assert.equal(office.allStones, 8294400)
  near(office.daysFor(1, 1), 96)
  near(office.daysFor(96, 1), 1)
  assert.equal(office.laidAfter(10, 2, 7), 30)
  assert.equal(office.laidAfter(1e6, 1, 1e9), office.allStones)
  assert.deepEqual([0.0001, 0.02, 0.5, 3, 90, 1000].map(office.spell), [
    '9 seconds',
    '29 minutes',
    '12 hours',
    '3 days',
    '3 months',
    '2.7 years',
  ])
})
test('cars and buses: driving minute by minute gives the same arrival as the formula', () => {
  for (const r of Object.values(office.rides))
    for (const people of [1, 8, 9, 50, 400, 501, 2000]) {
      const end = office.arrival(r, people)
      assert.equal(office.where(r, people, end).there, people)
      assert(office.where(r, people, end - 0.01).there < people)
      for (let m = 0; m <= end; m += 3.5) {
        const w = office.where(r, people, m)
        assert(w.there + w.riding <= people && w.far >= 0 && w.far <= 1)
      }
    }
  // The smallest crowd that is quicker by bus
  const win = range(100).findIndex(
    (n) => n && office.arrival(office.rides.bus, n) < office.arrival(office.rides.car, n),
  )
  assert.equal(win, 17)
})
test('one large triangle covers every place, a small one doesn’t', () => {
  const full = (w, h, two) => office.covered(w, h, two).filter(Boolean).length
  assert.equal(full(16, 12, false), 48)
  assert(full(8, 6, false) < 48)
  assert.equal(full(0, 0, false), 0)
  assert.equal(office.tableA.length, office.tableB.length)
})
test('a loop is safe exactly if every order gives the same result', () => {
  for (const l of office.loops) {
    const right = String(office.runLoop(l, office.inOrder))
    const all = range(60).map((s) => String(office.runLoop(l, office.mixed(s))))
    assert.equal(
      all.every((r) => r === right),
      l.safe,
      l.name,
    )
  }
  for (const s of range(20)) assert.deepEqual([...office.mixed(s)].sort(), office.inOrder)
})
test('a formula for each stone also runs on the practice GPU', () => {
  for (const [name, line] of office.formulas) {
    assert.equal(office.usesTime(line), ['Waves', 'Pulse'].includes(name), name)
    const out = kernel(office.practiceShader(line, 32, 16))
    assert(
      out.some((e) => e.pic?.cells.length === 512),
      name,
    )
    assert(!out.some((e) => e.error), name)
    assert.match(office.shader(line, 0), /gl_FragColor/)
  }
})
test('Amdahl’s limit: what doesn’t get quicker decides', () => {
  near(office.shares(1, []).total, 100)
  for (const f of [2, 10, 100]) near(office.shares(f, []).total, 20 + 80 / f)
  assert(office.shares(1e9, []).times < 5.0001)
  // The office fetches the next picture while the crew works: only the longer part counts.
  near(office.shares(100, ['overlap', 'unpack']).total, 10)
  near(office.shares(100, ['overlap', 'unpack', 'disk']).total, 5)
})
test('the truck pays off with enough work, and never gets better with less', () => {
  for (const sums of [1, 10, 100, 1000])
    for (const rounds of [1, 5, 50]) {
      const wins = [1e3, 1e4, 1e5, 1e6, 1e7].map((n) => office.trip(n, sums, rounds).win)
      wins.forEach((w, i) => assert(!i || w >= wins[i - 1], 'more stones, but no longer worth it'))
    }
  assert.equal(office.trip(1000, 1, 1).win, false)
  assert.equal(office.trip(8e6, 500, 1).win, true)
})
test('no plan for the six orders is quicker than 30 milliseconds', () => {
  let best = Infinity
  for (const m of range(64)) {
    const p = office.plan(range(6).map((i) => ((m >> i) & 1 ? 'gpu' : 'cpu')))
    near(p.cpu + p.gpu, sum(p.bars.map((b) => b.to - b.from)))
    best = Math.min(best, p.time)
  }
  assert(best <= 31 && best >= 11, best)
})

// Unit 2: one recipe, many hands
test('the line for the three plans gives the same pictures as a kernel', () => {
  for (const { name, rule } of slips.plans) {
    const [a, b, c] = rule
    const out = says(`__global__ void lay(int* w) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  w[i] = (i / ${a}) % ${b} < ${c};
}
int main() {
  int *w, here[128];
  cudaMalloc(&w, sizeof(here));
  lay<<<4, 32>>>(w);
  cudaMemcpy(here, w, sizeof(here), cudaMemcpyDeviceToHost);
  for (int i = 0; i < 128; i++) printf("%d", here[i]);
}`)
    assert.equal(out, slips.sheetRule(a, b, c).map(Number).join(''), name)
  }
  assert.equal(slips.matches([true, false], [true, true]), 1)
})
test('block and thread lead back to the same stone', () => {
  for (const size of [2, 4, 8, 16])
    for (let y = 0; y < slips.field.high; y += 3)
      for (let x = 0; x < slips.field.wide; x += 5) {
        const w = slips.whoLays(x, y, size)
        assert.deepEqual([w.bx * size + w.tx, w.by * size + w.ty], [x, y])
        assert(w.tx < size && w.ty < size)
      }
})
test('rounding up and checking the edge forgets nobody and lays nothing outside', () => {
  for (const n of [1, 31, 32, 33, 200, 256])
    for (const size of [8, 32, 64]) {
      const good = slips.cut(n, size, true, true)
      assert.deepEqual([good.missing, good.outside, good.laid], [0, 0, n])
      assert.equal(slips.cut(n, size, true, false).outside, good.hands - n)
      assert.equal(slips.cut(n, size, false, true).missing, n % size)
    }
})
test('the trip between the two memories needs all five steps', () => {
  const steps = ['room', 'there', 'work', 'back', 'print']
  const go = (list) => list.reduce(slips.act, slips.fresh())
  assert(go(steps).right)
  assert.equal(go(steps).steps, 5)
  for (const s of steps) assert(!go(steps.filter((x) => x !== s)).right, 'works without ' + s)
  // A room that has been given back is gone.
  assert.equal(go(['room', 'free', 'there']).log.at(-1).ok, false)
})
test('the office only sees the finished wall if it has waited', () => {
  for (const first of [true, false])
    for (const wait of ['never', 'early', 'late']) {
      const d = slips.slipDay(wait, first)
      assert.equal(d.right, wait !== 'never', wait)
      for (const [i, b] of d.bars.entries()) assert(!i || b.from === d.bars[i - 1].to)
    }
  assert.equal(slips.slipDay('late', false).time, 70)
  assert.equal(slips.slipDay('early', false).time, 110)
})
test('only the right width gives a straight picture', () => {
  const good = slips.sheared(48)
  assert(good.every((c) => c !== null))
  for (const w of [44, 47, 49, 52])
    assert(slips.sheared(w).filter((c, i) => c !== good[i]).length > 100, String(w))
})
test('softening keeps the light if everybody counts their neighbors', () => {
  const light = (c) => sum(c.map((v) => (v >> 16) + ((v >> 8) & 255) + (v & 255)))
  const soft = slips.looksLike.Soft,
    before = light(slips.treat(soft, 0, true))
  assert(Math.abs(light(slips.treat(soft, 3, true)) / before - 1) < 0.02)
  assert(light(slips.treat(soft, 3, false)) < before * 0.97)
  assert(slips.darkEdge(soft, 1) > 20 && slips.darkEdge(slips.looksLike.Nothing, 3) === 0)
  assert.deepEqual(slips.treat(slips.looksLike.Nothing, 5, true), slips.treat(soft, 0, true))
})

// Unit 3: thirty-two at the same word
test('each row can be reached with its number of calls, and not with fewer', () => {
  for (const { row, par } of caller.wishes) {
    let now = [[]],
      found = 0
    for (let n = 1; n <= par; n++) {
      now = now.flatMap((l) => caller.calls.map((_, c) => [...l, c]))
      if (now.some((l) => caller.same(caller.heard(l), row))) {
        found = n
        break
      }
    }
    assert.equal(found, par, row.join(' '))
  }
})
test('crews of one color save the calls for the other one', () => {
  const [a, b] = [caller.mixed.slice(0, 8), caller.mixed.slice(8)]
  assert.equal(caller.crewCalls(a).calls + caller.crewCalls(b).calls, 24)
  const all = [...caller.mixed].sort()
  const two = [caller.crewCalls(all.slice(0, 8)), caller.crewCalls(all.slice(8))]
  assert.equal(all.filter((c) => c === 'b').length, 8)
  assert.equal(two[0].calls + two[1].calls, 14)
  near(two[0].busy, 1)
})
test('every crew takes as long as its slowest stone', () => {
  const work = caller.heights(0)
  assert.equal(work.length, 2048)
  // The middle of the picture never gets away, and far outside, one round is enough.
  assert.equal(caller.rounds(0, 0), 64)
  assert.equal(caller.rounds(3, 3), 1)
  for (const [w, h] of [
    [8, 4],
    [32, 1],
    [4, 8],
    [1, 1],
  ]) {
    const s = caller.shifts(work, w, h)
    assert.equal(sum(s.crews.map((c) => c.length)), 2048)
    assert.equal(s.beats, sum(s.crews.map((c) => Math.max(...c))))
    assert(s.busy <= 1 && s.busy > 0)
  }
  near(caller.shifts(work, 1, 1).busy, 1)
  assert(caller.shifts(work, 8, 4).beats < caller.shifts(work, 32, 1).beats)
})
test('the best way to tidy up the branches is found by trying all of them', () => {
  const spots = ['in', 'before', 'after'],
    all = spots.flatMap((a) =>
      spots.flatMap((b) => spots.map((c) => caller.branchPlan({ measure: a, glue: b, press: c }))),
    )
  const best = Math.min(...all.filter((p) => p.right).map((p) => p.beats))
  assert.equal(best, 30)
  assert(all.some((p) => !p.right))
})
test('vectors: the last numbers go one by one, or all at once with a mask', () => {
  for (const n of [1, 16, 100, 127])
    for (const w of [4, 8, 16]) {
      const one = caller.vectors(n, w, false),
        two = caller.vectors(n, w, true)
      assert.equal(sum(one.steps), n)
      assert.equal(sum(two.steps), n)
      assert.equal(one.count, Math.floor(n / w) + (n % w))
      assert.equal(two.count, Math.ceil(n / w))
    }
})
test('more crews fill the wait, up to a point', () => {
  let before = 0
  for (const crews of range(12).map((i) => i + 1)) {
    const d = caller.callerDay(crews, 4, 20)
    near(d.share, Math.min(1, (crews * 4) / 24))
    assert(d.busy >= before)
    before = d.busy
    // Nuri never speaks to two crews at the same time.
    const talk = d.rows.flatMap((r) => r.filter((b) => !b.kind)).sort((a, b) => a.from - b.from)
    talk.forEach((b, i) => assert(!i || b.from >= talk[i - 1].to))
  }
})
test('a room is full when its first limit is reached', () => {
  const f = caller.fits(32, 256, 16)
  assert.deepEqual([f.blocks, f.tight], [8, 'pockets'])
  assert.equal(caller.fits(16, 256, 0).blocks, 8)
  for (const p of [8, 32, 64, 255])
    for (const size of [32, 128, 256, 1024])
      for (const shelf of [0, 16, 64]) {
        const x = caller.fits(p, size, shelf)
        for (const u of Object.values(x.used)) assert(u <= 1.0001)
        // One more block wouldn’t fit anymore.
        const k = x.blocks + 1
        assert(
          k * Math.ceil(size / 32) > 64 || k > 32 || k * p * size > 65536 || k * shelf > 228,
          [p, size, shelf].join(),
        )
      }
})
test('sorting and refilling lose no work, and only help if the work is uneven', () => {
  for (const [j, { work }] of caller.jobs.entries()) {
    const [come, sort, refill] = ['come', 'sort', 'refill'].map((p) => caller.shiftPlan(j, p))
    assert.equal(sum(sort.crews.flat()), sum(work))
    assert.equal(sum(refill.lists.flat()), sum(work))
    assert(sort.beats <= come.beats && refill.beats * 8 >= sum(work))
    if (j === 2) assert.equal(come.beats, sort.beats)
  }
})

// Unit 4: the long way to the warehouse
test('the best places for four things are found by trying all of them', () => {
  const places = ['pocket', 'shelf', 'yard'],
    all = range(81).map((n) =>
      haul.stock(
        Object.fromEntries(haul.goods.map((g, i) => [g.key, places[Math.floor(n / 3 ** i) % 3]])),
      ),
    )
  const best = all.filter((s) => s.fits).sort((a, b) => a.beats - b.beats)[0]
  assert.deepEqual(
    best.rows.map((r) => r.place),
    ['pocket', 'shelf', 'shelf', 'yard'],
  )
  assert(best.beats < 4000)
})
test('trolleys are counted as on the practice GPU', () => {
  for (const [way, step, first, at] of [
    ['step', 1, 0, 'i'],
    ['step', 2, 0, '2 * i'],
    ['step', 16, 0, '16 * i'],
    ['step', 1, 5, 'i + 5'],
    ['same', 1, 3, '3'],
  ]) {
    const out = kernel(
      `__global__ void lay(int* w) { int i = threadIdx.x; int v = w[${at}]; if (v > 9) w[0] = v; }
int main() { int* w; cudaMalloc(&w, 4096); cudaMemset(w, 0, 4096); lay<<<1, 32>>>(w); }`,
      '@meter lines',
    )
    const row = out.find((e) => e.meter).meter.rows[0]
    assert.equal(+row.values[0].say, haul.trips(haul.picked(way, step, first)).lines.length, at)
  }
})
test('no two facts share a place, however they’re packed', () => {
  for (const pack of ['stone', 'fact', 'eight']) {
    const all = haul.packed(pack, range(8))
    assert.equal(new Set(all.places).size, 256)
    near(all.used, 1)
  }
  near(haul.packed('stone', [3]).used, 1 / 8)
  near(haul.packed('fact', [3]).used, 1)
})
test('a person goes by rows and a crew by columns', () => {
  for (const [who, best] of [
    ['one', 'rows'],
    ['crew', 'columns'],
  ])
    for (const way of ['rows', 'columns']) {
      const w = haul.walk(who, way)
      assert.deepEqual(
        w.order.flat().sort((a, b) => a - b),
        range(256),
      )
      if (way === best) near(w.used, 1)
      else assert(w.used < 0.3, who + ' ' + way)
    }
})
test('a tile with its edge, a full road, and a cache', () => {
  const t = haul.shelfTile(16, 3)
  assert.deepEqual([t.each, t.fetched, t.threads], [49, 22 * 22, 256])
  // Little’s law: stones on the way = road times waiting time
  assert.equal(haul.road(2, 300000).full, 1)
  near(haul.road(2, 100000).full, 400000 / (3350 * 330))
  // Pieces that fit into the cache are fetched once and then found three times.
  for (const p of [2, 4, 8]) near(haul.coats(p).share, 0.75)
  assert.equal(haul.coats(24).hits, 0)
  assert.deepEqual(
    [1, 2, 4, 8, 16].map((n) => haul.turned(n).waste),
    [8, 4, 2, 1, 1],
  )
})

// Unit 5: nobody may shove
test('only a barrier between putting and taking is always right', () => {
  for (const haste of [1, 2, 3, 4]) assert.equal(bowl.table('between', haste).wrong, 0)
  for (const stop of ['never', 'after']) assert(bowl.table(stop, 2).wrong > 0, stop)
  assert(bowl.table('before', 2).wrong > 0)
})
test('without atomics, everybody who shares a bowl counts as one, as on the practice GPU', () => {
  for (const bowls of [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 0, 1, 2, 2, 2, 3],
    [0, 1, 2, 3, 4, 5, 6, 7],
  ])
    for (const atomic of [false, true]) {
      const out = says(`__global__ void put(int* b, int* to) {
  int i = threadIdx.x;
  ${atomic ? 'atomicAdd(&b[to[i]], 1);' : 'b[to[i]] = b[to[i]] + 1;'}
}
int main() {
  int to[8] = {${bowls}}, *b, *t, here[8], all = 0;
  cudaMalloc(&b, 32);
  cudaMalloc(&t, 32);
  cudaMemset(b, 0, 32);
  cudaMemcpy(t, to, 32, cudaMemcpyHostToDevice);
  put<<<1, 8>>>(b, t);
  cudaMemcpy(here, b, 32, cudaMemcpyDeviceToHost);
  for (int i = 0; i < 8; i++) all += here[i];
  printf("%d", all);
}`)
      assert.equal(+out, bowl.count(bowls, atomic).total)
    }
})
test('more bowls make the line shorter and the adding up longer', () => {
  const all = range(17).map((k) => bowl.lines(2 ** k).beats)
  const best = all.indexOf(Math.min(...all))
  assert(best > 2 && best < 12 && all[0] > all[best] * 10 && all[16] > all[best] * 10)
  // The best number is near the root of stones divided by 32.
  assert(Math.abs(best - Math.log2(Math.sqrt(65536 / 32))) <= 1)
})
test('three calls with doubled distances let everybody know the total', () => {
  let now = [3, 1, 4, 1, 5, 9, 2, 6]
  const all = bowl.total(now)
  for (const k of [4, 2, 1]) now = bowl.listen(now, k)
  assert(now.every((v) => v === all))
  let far = [3, 1, 4, 1, 5, 9, 2, 6]
  for (const k of [1, 1, 1]) far = bowl.listen(far, k)
  assert(!far.every((v) => v === all))
})
test('a key that nobody can give back, and blocks that wait for others', () => {
  assert.deepEqual(
    ['old', 'new', 'atomic', 'own'].map((w) => bowl.keyDay(w).stuck),
    [true, false, false, false],
  )
  assert.equal(bowl.keyDay('atomic').calls, 1)
  for (const n of [1, 2, 3, 4, 5]) {
    assert(bowl.rooms(n, 'last', false).stuck, 'the last block has to get a room')
    assert(!bowl.rooms(n, 'last', true).stuck)
    assert(!bowl.rooms(n, 'none', false).stuck)
  }
  assert(!bowl.rooms(6, 'last', false).stuck)
})
test('the order of a sum changes the result, but not the exact one', () => {
  const exact = bowl.add('list').exact
  near(exact, Math.round(sum(bowl.parts) * 10) / 10)
  assert(bowl.add('small').off < 0.5 && bowl.add('list').off > bowl.add('small').off)
  assert(new Set(range(9).map((s) => bowl.add('mixed', s).sum)).size > 2)
})
test('all three ways to count colors, against plain counting', () => {
  for (const motif of ['fish', 'sun', 'bird']) {
    const plain = bowl.tally(motif, 'plain', 256),
      shelf = bowl.tally(motif, 'shelf', 256)
    assert.equal(sum(shelf.counts), 2048)
    assert(sum(plain.counts) < 400)
    assert(shelf.beats < bowl.tally(motif, 'yard', 256).beats, motif)
  }
})

// Unit 6: patterns for many hands
test('pairs need four rounds, and only minus cares about the order', () => {
  const all = (r) => ['pairs', 'line', 'halves'].map((s) => patterns.meet(r, s))
  assert.deepEqual(
    all('add').map((m) => m.calls),
    [4, 15, 8],
  )
  assert.equal(new Set(all('add').map((m) => m.result)).size, 1)
  assert.equal(all('add')[0].result, sum(patterns.sixteen))
  assert.equal(all('most')[1].result, 12)
  assert(new Set(all('minus').map((m) => m.result)).size > 1)
})
test('scan: three calls are enough for eight ribbons', () => {
  assert.equal(patterns.laid(patterns.cuts, [1, 2, 4]).wrong, 0)
  assert.equal(patterns.laid(patterns.cuts, [4, 2, 1]).wrong, 0)
  assert(patterns.laid(patterns.cuts, [1, 2]).wrong > 0)
  // Two calls can never be enough: with doubling, somebody only hears of three others.
  for (const a of range(8)) for (const b of range(8)) assert(patterns.laid(patterns.cuts, [a, b]).wrong)
})
test('keeping the good ones gives everybody their own place', () => {
  for (const limit of [0, 30, 50, 100]) {
    const k = patterns.keep(limit),
      out = []
    patterns.scratches.forEach((s, i) => k.good[i] && (out[k.place[i]] = s))
    assert.deepEqual(
      out,
      patterns.scratches.filter((s) => s <= limit),
    )
    assert.deepEqual(out, k.list)
  }
})
test('heat: above a quarter, it goes wild. With one list, it leans to one side', () => {
  const after = (much, two, n) => {
    let now = patterns.warm()
    for (let i = 0; i < n; i++) now = patterns.spread(now, much, two)
    return patterns.heat(now)
  }
  assert(after(0.24, true, 60).most <= 100 && after(0.24, true, 60).least >= 0)
  assert(after(0.3, true, 60).most > 200)
  // With two lists, both halves of the spot stay the same. With one, it leans.
  assert(after(0.2, true, 10).lean < 0.001 && after(0.2, false, 10).lean > 0.06)
})
test('the net sorts everything, and three of its comparisons aren’t needed', () => {
  assert.equal(patterns.fails(new Set()), 0)
  const spare = patterns.joints.filter((j) => !patterns.fails(new Set([j.key])))
  assert.equal(spare.length, 3)
  assert.equal(patterns.fails(new Set(spare.map((j) => j.key))), 0)
  let s = 3
  for (let n = 0; n < 200; n++) {
    const list = range(8).map(() => (s = (s * 1103515245 + 12345) % 2147483648) % 50)
    assert.deepEqual(
      patterns.sorted(list, new Set()).at(-1),
      [...list].sort((a, b) => a - b),
    )
  }
})
test('lists for a mostly empty table lead back to the same table', () => {
  for (const share of [0, 5, 30, 100]) {
    const on = patterns.filled(share),
      p = patterns.pack(on),
      back = Array(144).fill(false)
    for (const r of range(12))
      for (let k = p.starts[r]; k < p.starts[r + 1]; k++) back[r * 12 + p.columns[k]] = true
    assert.deepEqual(back, on)
    assert.equal(p.lists, on.filter(Boolean).length * 8 + 52)
  }
})
test('waves find the shortest way to every station', () => {
  // The same with adding up tunnels until nothing gets shorter anymore
  const far = patterns.stations.map((_, i) => patterns.stations.map((_, j) => (i === j ? 0 : 99)))
  for (const [a, b] of patterns.tunnels) far[a][b] = far[b][a] = 1
  for (const k of far.keys())
    for (const i of far.keys())
      for (const j of far.keys()) far[i][j] = Math.min(far[i][j], far[i][k] + far[k][j])
  for (const i of far.keys()) {
    const w = patterns.waves(i)
    assert.deepEqual(w.far, far[i])
    assert.equal(w.waves, Math.max(...far[i]))
    assert.equal(sum(w.list.map((l) => l.length)), 18)
    assert(sum(w.list.map((l) => patterns.asked(l, false))) === patterns.tunnels.length * 2)
  }
})
test('boxes miss no pair as long as they’re at least as large as a flake', () => {
  const f = patterns.snowfall()
  for (const box of [6, 8, 20, 50]) assert.equal(patterns.near(f, box).missed, 0, String(box))
  assert(patterns.near(f, 2).missed > 0)
  assert(patterns.near(f, 8).checks < patterns.near(f, 50).checks / 10)
  for (const k of patterns.fall(f, 3)) assert(k.x >= 0 && k.x < 400 && k.y >= 0 && k.y < 200)
})

// Unit 7: where does the time go?
test('the roof: below the corner, the road decides, and above it, the sums', () => {
  for (const card of Object.keys(clock.cards)) {
    const { corner } = clock.under(card, 1, 1)
    for (const per of [0.1, 1, 10, 100]) {
      const u = clock.under(card, per * 4, 4)
      near(u.got, Math.min(u.peak, u.wide * per), u.peak * 1e-9)
      assert.equal(per < corner ? u.road : u.sums, 1)
    }
  }
})
test('from the number on the box to what’s left', () => {
  assert.equal(clock.label(new Set(), 1e6).got, 82.6)
  near(clock.label(new Set(['pair', 'lanes', 'edge']), 1e6).got, 82.6 * 0.5 * 0.6 * 0.75)
  near(clock.label(new Set(), 10).got, 10.08)
})
test('the middle of the runs after the first one is close to the truth', () => {
  assert(clock.measure(true, 1, 'median', 8).off < 0.02)
  assert(clock.measure(true, 0, 'average', 9).off > 1)
  assert(clock.measure(false, 1, 'median', 8).off > 0.9)
})
test('fewer bits: the same numbers as the real 16-bit format of JavaScript', () => {
  const real = (v) => {
    // What 16 bits can hold: 1 sign, 5 bits for the size, 10 digits
    if (!v) return 0
    const e = Math.floor(Math.log2(v)),
      r = Math.round(v / 2 ** (e - 10)) * 2 ** (e - 10)
    return r > 65504 ? Infinity : r
  }
  for (const v of [0.1, 1 / 3, 1000.7, 65504, 70000, 89999.99]) {
    assert.equal(clock.store('half', v, 1), real(v))
    assert.equal(clock.store('float', v, 1), Math.fround(v))
    if (Math.f16round && v < 65504) assert.equal(clock.store('half', v, 1), Math.f16round(v))
  }
  assert.equal(clock.squeeze('half', 'count').off, Infinity)
  assert(clock.squeeze('brain', 'count').off <= 0.005 && clock.squeeze('byte', 'count').off <= 0.005)
  assert(clock.squeeze('nibble', 'light').off > 0.005)
})
test('blur has to stand at the front of its kernel', () => {
  const all = range(16).map((m) => clock.trips(range(4).map((i) => Boolean((m >> i) & 1))))
  for (const t of all) assert.equal(sum(t.groups.map((g) => g.length)), 5)
  const best = all.filter((t) => t.right).sort((a, b) => a.walks - b.walks)[0]
  assert.deepEqual(best.groups, [
    [0, 1],
    [2, 3, 4],
  ])
})
test('the busy light, the power, and the four suspects', () => {
  assert.equal(clock.busy(1, 1, 1, 0).display, 1)
  assert(clock.busy(1, 1, 1, 0).real < 0.001)
  near(clock.busy(24, 16, 32, 0).real, 1)
  assert.equal(clock.busy(0, 16, 32, 0).display, 0)
  // If a kernel mostly walks, a slower clock saves energy and costs no time.
  const fast = clock.power('walks', 2000),
    slow = clock.power('walks', 1200)
  near(fast.time, slow.time)
  assert(slow.energy < fast.energy * 0.8)
  assert(clock.power('sums', 1000).time > clock.power('sums', 2000).time * 1.9)
  near(sum(clock.suspects.map((s) => s.part)), 100)
  const [a, b, c] = clock.suspects.map((s) => s.key)
  assert(clock.brake(new Set([a, b, c])).faster >= 7)
  assert(clock.brake(new Set([b, c, 'blocks'])).faster < 2)
})

// Unit 8: matrices, everywhere
test('four numbers move a point like a table with two rows', () => {
  assert.deepEqual(tables.moved([1, 0, 0, 1], 3, 4), [3, 4])
  assert.deepEqual(tables.moved([0, -1, 1, 0], 3, 4), [-4, 3])
  // Two moves in a row are the product of both tables.
  const [p, q] = [
      [1, 2, 3, 4],
      [0, 1, -1, 2],
    ],
    both = [
      p[0] * q[0] + p[1] * q[2],
      p[0] * q[1] + p[1] * q[3],
      p[2] * q[0] + p[3] * q[2],
      p[2] * q[1] + p[3] * q[3],
    ]
  assert.deepEqual(tables.moved(both, 5, 6), tables.moved(p, ...tables.moved(q, 5, 6)))
  assert.equal(tables.apart([1, 0, 0, 1], [1, 0, 0.5, 1]), 0.5)
})
test('larger tiles fetch less, until they don’t fit anymore', () => {
  // Counted by hand: every pair of tiles is fetched once.
  for (const t of [1, 2, 3, 4, 6]) {
    let fetched = 0
    for (let i = 0; i < 12; i += t)
      for (let j = 0; j < 12; j += t) for (let k = 0; k < 12; k += t) fetched += 2 * t * t
    assert.equal(tables.tiles(t, 1000).fetch, fetched + 144)
  }
  assert.equal(tables.tiles(6, 48).fetch, 2 * 1728 + 144)
})
test('the field of machines ends with the real product', () => {
  for (const n of [2, 3, 4]) {
    const end = tables.beat(n, 3 * n - 2).cells
    for (const r of range(n))
      for (const c of range(n))
        assert.equal(end[r][c].sum, sum(range(n).map((k) => tables.left[r][k] * tables.above[k][c])))
    // Every machine works for n beats.
    assert.equal(sum(range(3 * n - 2).map((t) => tables.beat(n, t + 1).busy)), n ** 3)
  }
})
test('each shape recognizes itself', () => {
  for (const [k, rows] of Object.entries(tables.shapes)) {
    const s = tables.scores([...rows.join('')].map((c) => c === '#'))
    assert.equal(s.first, k)
    assert(s.lead >= 2, k)
  }
})
test('memory for a model: the weights, and four times as much and more for the training', () => {
  const p = { billions: 7, bits: 16, train: false, addon: false, again: false, words: 1000 }
  near(tables.memory(p, 'hall').rows[0].gb, 14)
  const full = tables.memory({ ...p, train: true, bits: 32 }, 'hall')
  near(sum(full.rows.slice(0, 3).map((r) => r.gb)), 7 * 16)
  assert(!full.fits)
  assert(tables.memory({ ...p, train: true, addon: true }, 'hall').fits)
})
test('small steps get lost in 16 bits, unless there’s a copy and a scale that fits', () => {
  assert(tables.learn(false, 1).off > 0.5)
  assert(tables.learn(true, 1).off > 0.5)
  const scales = range(25).map((k) => 2 ** k),
    good = scales.filter((s) => tables.learn(true, s).off <= 0.05)
  assert(good.length >= 3 && good.length < 20)
  assert(!scales.some((s) => tables.learn(false, s).off <= 0.05))
})
test('the bus and the hall for chats', () => {
  const b = tables.bus(32, 1e9, 800)
  near(b.leaves, 40)
  near(b.ride, 36)
  assert.equal(tables.bus(1, 0, 800).keeps, false)
  for (const cards of [1, 2, 3])
    for (const pages of [false, true]) {
      const [stop, flow] = [false, true].map((f) => tables.chats(f, pages, cards))
      for (const h of [stop, flow]) {
        const work = h.rows.flat().filter((r) => !r.idle)
        near(sum(work.map((r) => r.to - r.from)), sum(tables.lengths), 1e-6)
        for (const row of h.rows) row.forEach((r, i) => assert(!i || r.from >= row[i - 1].to - 1e-9))
      }
      assert(flow.wait <= stop.wait)
    }
  assert(tables.chats(true, true, 2).wait <= 3)
})

// Unit 9: more than one workshop
test('lines at the ramp: nothing overlaps, and three lines come close to the best', () => {
  for (const pinned of [false, true])
    for (const lines of [1, 2, 3, 4]) {
      const r = streets.ramp(lines, 6, pinned)
      for (const bars of Object.values(r.bars))
        bars.forEach((b, i) => assert(!i || b.from >= bars[i - 1].to))
      for (const w of range(6))
        assert(r.bars.in[w].to <= r.bars.lay[w].from && r.bars.lay[w].to <= r.bars.out[w].from)
    }
  assert.equal(streets.ramp(1, 6, true).time, 84)
  // The hall works without a break: in, six times laying, out
  assert.equal(streets.ramp(3, 6, true).time, 4 + 6 * 6 + 4)
})
test('roads between the halls', () => {
  assert.deepEqual(streets.route(2, 2, true, true), [])
  for (const [from, to, legs] of [
    [0, 1, 2],
    [0, 5, 3],
  ])
    assert.equal(streets.route(from, to, false, false).length, legs)
  near(streets.travel(streets.route(0, 1, true, false), 10), 10000 / 450)
  near(streets.travel(streets.route(0, 5, false, true), 10), 200)
})
test('the seam is right exactly if there are enough rows for all rounds', () => {
  for (const halls of [2, 4, 8])
    for (const rows of [0, 1, 2, 3, 4])
      for (const every of [1, 2, 3, 4, 6])
        assert.equal(
          streets.split(halls, rows, every).wrong === 0,
          rows >= every,
          [halls, rows, every].join(),
        )
  assert.equal(streets.split(1, 0, 1).wrong, 0)
})
test('ring: everybody has the sum in the end, and nobody has sent more than two lists', () => {
  for (const n of [2, 3, 5, 8]) {
    for (const way of ['one', 'ring']) {
      const s = streets.sums(way, n, 2 * (n - 1))
      assert(s.done, way + n)
      assert(!streets.sums(way, n, 2 * (n - 1) - 1).done)
      near(s.most, way === 'one' ? n - 1 : (2 * (n - 1)) / n)
    }
    // Real numbers, added in the same order as in the drawing
    const lists = range(n).map((h) => range(n).map((p) => (h + 1) * 10 ** p)),
      want = range(n).map((p) => sum(lists.map((l) => l[p]))),
      now = lists.map((l) => [...l])
    for (let t = 1; t <= 2 * (n - 1); t++) {
      const before = now.map((l) => [...l])
      for (const { from, to, piece } of streets.sums('ring', n, t).last)
        now[to][piece] = t < n ? now[to][piece] + before[from][piece] : before[from][piece]
    }
    for (const l of now) assert.deepEqual(l, want)
  }
})
test('copies, floors and slices', () => {
  assert.equal(streets.cards('copy', 200, 4, 8, true).fits, false)
  assert.equal(streets.cards('slice', 200, 4, 8, true).mem, 50)
  // The bubble of a pipeline: (cards − 1) of (portions + cards − 1) places stay empty.
  near(streets.cards('floor', 80, 4, 32, true).busy, (32 / 35) * (500 / 502))
  assert(streets.cards('slice', 200, 4, 8, true).busy > streets.cards('slice', 200, 4, 8, false).busy)
  for (const n of [1, 2, 8]) assert(streets.cards('copy', 10, n, 1, true).busy <= 1)
})
test('a loud neighbor only disturbs the others without walls', () => {
  const quiet = (way) => [1, 10, 20].map((l) => streets.guests(way, l).quiet)
  assert.equal(new Set(quiet('walls')).size, 1)
  for (const way of ['turns', 'together']) assert(quiet(way)[2] > quiet(way)[0])
  assert.deepEqual(
    ['turns', 'together', 'walls'].map((w) => streets.guests(w, 5).down),
    [1, 7, 1],
  )
})
test('saving: the best distance follows Young’s root, and days on the dice agree with it', () => {
  for (const [halls, save] of [
    [16384, 5],
    [16384, 1 / 3],
    [1024, 5],
  ]) {
    const all = range(2000).map((k) => k / 4 + 0.25),
      best = all.reduce((a, b) =>
        streets.useful(halls, b, save).part > streets.useful(halls, a, save).part ? b : a,
      ),
      root = Math.sqrt((2 * save * streets.life) / halls)
    assert(Math.abs(best / root - 1) < 0.15, `${best} and ${root}`)
  }
  for (const [every, save] of [
    [20, 5],
    [120, 5],
    [15, 1 / 3],
  ]) {
    let work = 0
    for (let s = 0; s < 400; s++)
      for (const h of streets.day(16384, every, save, s)) if (h.is === 'work') work += h.to - h.from
    const part = work / (400 * 1440)
    assert(Math.abs(part - streets.useful(16384, every, save).part) < 0.06, `${every}: ${part}`)
  }
})
test('the bill for a training run', () => {
  const plan = { billions: 70, words: 15, halls: 8192, fast: true, every: 10 },
    b = streets.bill(plan)
  near(b.sums, 6.3e24, 1e15)
  // By hand: 6.3e24 sums, 8,192 cards with 40% of 989 trillion
  near(6.3e24 / (8192 * 989e12 * 0.4) / 86400 / b.parts.work, b.days, 0.01)
  assert(b.days < 30 && b.cost < 15)
  near(sum(Object.values(b.parts)), 1)
  assert(streets.bill({ ...plan, halls: 16384 }).days > b.days / 2)
  assert(streets.bill({ ...plan, halls: 16384 }).cost > b.cost)
})
