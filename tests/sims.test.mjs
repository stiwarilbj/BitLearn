import test from 'node:test'
import assert from 'node:assert/strict'
import { sims } from '../src/sims/model.ts'
import { meets, rules } from '../src/sims/goal.ts'
import { execute } from '../src/sims/python.ts'
import { query } from '../src/sims/sql.ts'
import { everyMix, transfer } from '../src/sims/transfer.ts'
import { everyOrder, plan, route, claim, giveBack, emptyHeap } from '../src/sims/system.ts'
import { bars, pages as faults, search, maps, sortSteps, wide } from '../src/sims/algorithms.ts'
import { make, score, train } from '../src/sims/net.ts'
import { storm } from '../src/sims/cluster.ts'
import {
  assemble,
  cacheRun,
  circuits,
  cold,
  pipeline,
  predict,
  reading,
  runCode,
  settle,
  truth,
  use,
  walks,
} from '../src/sims/machine.ts'
import { pagesOf, screens } from '../src/read/screens.ts'
import { taught } from './lessons.mjs'
import { moves } from './moves.mjs'

const placed = Object.entries(taught).flatMap(([id, t]) =>
  (t.tries ? pagesOf(t).map((page) => ({ page })) : screens(t))
    .filter((s) => s.page?.act?.touch === 'sim')
    .map((s) => ({ at: id + ' ' + s.page.title, ...s.page.act })),
)

test('every simulator page has a goal that can be measured and a recorded solution', () => {
  assert(placed.length >= 200)
  for (const s of placed) {
    assert(sims[s.sim], s.at + ' uses an unknown simulator')
    assert(s.task, s.at + ' needs a task')
    const known = sims[s.sim].numbers.split(' ')
    for (const [name] of rules(s.reach)) assert(known.includes(name), `${s.at} can’t measure ${name}`)
    assert(moves[s.at], s.at + ' has no recorded solution')
  }
  const all = new Set(placed.map((s) => s.at))
  for (const at of Object.keys(moves)) assert(all.has(at), at + ' has a solution but no page')
})
test('every simulator has a place in the gallery and in a lesson', () => {
  const used = new Set(placed.map((s) => s.sim))
  for (const [name, s] of Object.entries(sims))
    assert(s.name && s.about && s.course && used.has(name), name)
})
test('goals compare numbers and ignore missing ones', () => {
  assert(meets('a>=2 b<3', { a: 2, b: 2.9 }))
  assert(!meets('a>=2 b<3', { a: 2, b: 3 }))
  assert(!meets('a>=2', {}))
  assert(!meets('a>=2', { a: NaN }))
  assert.throws(() => rules('a is 2'))
})
test('programs, queries and circuits in the lessons can be used as they are', () => {
  for (const { at, sim, set } of placed) {
    if (sim === 'code') {
      const r = execute(set.code)
      assert(r.steps.length > 1, at)
      assert(!/SyntaxError|isn’t part/.test(r.error?.text ?? ''), at + ': ' + r.error?.text)
      for (const l of set.code.split('\n')) assert(l.length < 49, at + ' has a long line: ' + l)
    }
    if (sim === 'cpu' || sim === 'pipe') assert.equal(assemble(set.code).error, undefined, at)
    if (sim === 'sql') assert.equal(query(set.query).error, undefined, at)
    if (sim === 'gates')
      for (const id of set.miss?.split(' ') ?? [])
        assert(
          circuits[set.circuit].board.gates.some((g) => g.id === id),
          at,
        )
  }
})
// The expected output of these programs comes from Python 3.
test('the Python runner agrees with Python', () => {
  const says = (code, ...lines) => {
    const r = execute(code)
    assert.equal(r.error, undefined, code)
    assert.deepEqual(r.out, lines, code)
  }
  says('t = 0\nfor i in range(10):\n    t = t + 0.1\nprint(t == 1, t)', 'False 0.9999999999999999')
  says('print(-7 // 2, -7 % 3, 7 / 2, 2 ** 10)', '-4 2 3.5 1024')
  says('a = [1, 2]\nb = a\nb.append(3)\nprint(a, a is b, a[::-1])', '[1, 2, 3] True [3, 2, 1]')
  says('d = {}\nfor c in "abca":\n    d[c] = d.get(c, 0) + 1\nprint(d)', "{'a': 2, 'b': 1, 'c': 1}")
  says('import heapq\nh = []\nfor x in [5, 1, 4]:\n    heapq.heappush(h, x)\nprint(h)', '[1, 5, 4]')
  says('def f(n):\n    return 1 if n < 2 else n * f(n - 1)\nprint(f(10))', '3628800')
  says('def add(x, to=[]):\n    to.append(x)\n    return to\nadd(1)\nprint(add(2))', '[1, 2]')
  const bad = execute('seen = {}\nseen[[1]] = 2')
  assert.equal(bad.error.line, 2)
  assert.match(bad.error.text, /TypeError.*unhashable/)
  assert(execute('while True:\n    x = 1').cut)
})
// The expected rows come from SQLite.
test('the SQL engine treats NULL and joins the way databases do', () => {
  const rows = (sql) => query(sql).stages.at(-1).rows
  const pets = (kind) => `SELECT s.name, p.kind FROM students s ${kind} JOIN pets p ON p.student = s.id`
  assert.deepEqual(
    ['INNER', 'LEFT', 'RIGHT', 'FULL'].map((k) => rows(pets(k)).length),
    [4, 5, 5, 6],
  )
  assert.deepEqual(rows(pets('FULL')).at(-1), [null, 'dog'])
  assert.deepEqual(rows('SELECT name FROM customers WHERE id NOT IN (1, 2, NULL)'), [])
  assert.deepEqual(rows('SELECT COUNT(*), COUNT(phone) FROM customers'), [[6, 3]])
  assert.deepEqual(rows('SELECT SUM(total) FROM orders o JOIN items i ON i.order_id = o.id'), [[235]])
  assert(query('SELECT nothing FROM customers').error)
})
test('transactions go wrong exactly where their isolation level allows it', () => {
  const wrong = (story) => [0, 1, 2, 3].map((l) => everyMix(story, l).wrong.length > 0)
  assert.deepEqual(wrong('dirty'), [true, false, false, false])
  assert.deepEqual(wrong('report'), [true, true, false, false])
  assert.deepEqual(wrong('phantom'), [true, true, false, false])
  assert.deepEqual(wrong('lost'), [true, true, false, false])
  assert.deepEqual(wrong('doctors'), [true, true, true, false])
})
test('threads only go wrong without protection', () => {
  const count = (p) => everyOrder(p)
  assert.equal(count('count').all, 20)
  assert.equal(count('locked').all, 2)
  for (const p of ['locked', 'atomic', 'fenced', 'sure']) assert.equal(count(p).wrong.length, 0, p)
  for (const p of ['count', 'flags', 'seat', 'swap']) assert(count(p).wrong.length, p)
})
test('schedulers, page replacement and disks give the numbers from the lessons', () => {
  const wait = (jobs, rule) => {
    const p = plan(jobs, rule, 2, 0)
    return jobs.reduce((s, [at, work], i) => s + p.end[i] - at - work, 0) / jobs.length
  }
  assert.equal(
    wait(
      [
        [0, 8],
        [0, 2],
        [0, 2],
      ],
      'fifo',
    ),
    6,
  )
  assert.equal(
    wait(
      [
        [0, 5],
        [1, 2],
        [2, 1],
      ],
      'left',
    ).toFixed(2),
    '1.33',
  )
  const miss = (refs, frames, rule) =>
    faults([...refs].map(Number), frames, rule).filter((f) => !f.hit).length
  assert.equal(miss('123141', 3, 'fifo'), 5)
  assert.equal(miss('123141', 3, 'lru'), 4)
  // More memory and more faults: Belady’s anomaly.
  assert.equal(miss('123412512345', 3, 'fifo'), 9)
  assert.equal(miss('123412512345', 4, 'fifo'), 10)
  const far = (rule) => {
    const way = route(50, [90, 35, 58, 10], rule)
    return way.reduce((s, x, i) => s + Math.abs(x - (i ? way[i - 1] : 50)), 0)
  }
  assert.equal(far('fcfs'), 166)
  assert.equal(far('near'), 136)
  assert.equal(far('look'), 120)
})
test('freed memory grows back together', () => {
  for (const fit of ['first', 'best', 'worst', 'buddy']) {
    let h = emptyHeap()
    ;[8, 5, 16].forEach((n, i) => (h = claim(h, n, fit, i + 1)))
    ;[2, 1, 3].forEach((id) => (h = giveBack(h, id, fit)))
    assert.equal(h.length, 1, fit)
    assert.equal(h[0].size, 64)
  }
})
test('circuits follow their truth tables, and the latch remembers', () => {
  for (const [name, c] of Object.entries(circuits))
    if (c.want)
      assert(
        truth(c.board, c.want).every((r) => r.fine),
        name,
      )
  const b = circuits.latch.board
  let s = settle(b, { set: true })
  s = settle(b, {}, s.v)
  assert(s.v.q && s.calm)
  s = settle(b, { reset: true }, s.v)
  assert.equal(settle(b, {}, s.v).v.q, false)
})
test('processor, pipeline, cache and predictor give the numbers from the lessons', () => {
  const fact =
    'MOV R1, 5\nCALL fact\nHALT\nfact:\nCMP R1, 1\nBLE done\nPUSH R1\nSUB R1, R1, 1\nCALL fact\nPOP R2\nMUL R1, R1, R2\ndone:\nRET'
  assert.equal(runCode(fact).states.at(-1).regs[1], 120)
  assert(runCode(fact.replace('5', '9')).error, 'nine calls don’t fit on the stack')
  const load = 'LOAD R3, 4\nSUB R5, R3, R4\nOR R6, R1, R2'
  assert.equal(pipeline(load, false, false).stalls, 2)
  assert.equal(pipeline(load, true, false).stalls, 1)
  const hits = (walk, ...cache) => cacheRun(walks[walk], ...cache).log.filter((h) => h.hit).length
  assert.equal(hits('rows', 16, 1, 4), 48)
  assert.equal(hits('columns', 16, 1, 4), 0)
  assert.equal(hits('pair', 16, 1, 4), 0)
  assert.equal(hits('pair', 16, 2, 4), 28)
  const wrong = (kind) =>
    predict(
      [...'TTTTNTTTTNTTTTN'].map((x) => x === 'T'),
      kind,
    ).filter((g) => !g.right).length
  assert.deepEqual(['taken', 'one', 'two'].map(wrong), [3, 5, 3])
  assert.equal(reading(0xfb, 'signed'), -5)
  assert.equal(reading(0x54, 'float'), 5)
  assert.equal(reading(1, 'float'), 1 / 64)
})
test('cores never keep an old copy', () => {
  let s = cold()
  for (let i = 0; i < 300; i++) {
    s = use(s, (i * 7) % 3, i % 5 < 2)
    const st = s.state[0]
    if (st.includes('M')) assert.equal(st.filter((x) => x === 'I').length, 2)
    const seen = s.value[0].filter((_, c) => st[c] !== 'I')
    assert.equal(new Set(seen).size, 1)
  }
})
test('sorting and searching end with the right answer', () => {
  for (const kind of ['bubble', 'insertion', 'selection', 'merge', 'quick', 'heap'])
    for (const shape of ['mixed', 'sorted', 'nearly', 'backward', 'few']) {
      const start = bars(24, shape),
        end = sortSteps(kind, start).findLast((m) => m.list)?.list ?? start
      assert.deepEqual(
        end,
        [...start].sort((a, b) => a - b),
        kind + ' ' + shape,
      )
    }
  const all = maps[1].join(''),
    cost = (way) =>
      search(
        [...all].map((c) => ('SG'.includes(c) ? '.' : c)),
        all.indexOf('S'),
        all.indexOf('G'),
        way,
      ).cost
  assert.equal(all.length % wide, 0)
  assert.equal(cost('bfs'), 22)
  assert.equal(cost('dijkstra'), 18)
  assert.equal(cost('astar'), 18)
})
test('a hidden layer solves what a single neuron can’t', () => {
  const xs = [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ],
    ys = [0, 1, 1, 0]
  const best = (sizes) => {
    const net = train(make(sizes, 'tanh'), xs, ys, 0.3, 3000)
    return score(net, xs, ys)
  }
  assert.equal(best([2, 1]).accuracy, 50)
  assert.equal(best([2, 4, 1]).accuracy, 100)
})
test('lost packets arrive in the end, and chance ends a retry storm', () => {
  for (let i = 0; i < 12; i++) {
    const t = transfer({ packets: 12, delay: 5, window: 6, lost: [i] })
    assert(t.end > 26 && t.end < 100)
    assert.equal(t.trips.length, 13 + t.trips.filter((x) => x.again).length - 1)
  }
  const calls = (wait) => storm({ clients: 1000, able: 100, wait }).calls
  assert(calls('spread') < calls('fixed') / 4)
})
