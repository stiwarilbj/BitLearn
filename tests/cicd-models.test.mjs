import assert from 'node:assert/strict'
import test from 'node:test'
import { check } from '../src/run/flow/check.ts'
import { flow } from '../src/run/flow/run.ts'
import { starts } from '../src/run/flow/scene.ts'
import { python } from '../src/run/flow/snake.ts'
import { keeps } from '../src/run/flow/tools.ts'
import { printed } from '../src/run/model.ts'
import * as ascent from '../src/sims/ascent.ts'
import * as cabins from '../src/sims/cabins.ts'
import * as cargo from '../src/sims/cargo.ts'
import * as gates from '../src/sims/gates.ts'
import * as robot from '../src/sims/robot.ts'
import * as summit from '../src/sims/summit.ts'

// The models behind the simulators of the CI/CD course. Wherever it’s possible, a second way has to give the
// same answer: a formula, plain counting, the practice pipeline, or the practice Python.
const near = (a, b, by = 1e-9) => assert(Math.abs(a - b) <= by, `${a} and not ${b}`)
const range = (n) => Array.from({ length: n }, (_, i) => i)
const sum = (l) => l.reduce((a, b) => a + b, 0)
// Every choice of some things out of a list
const some = (list) => range(2 ** list.length).map((k) => list.filter((_, i) => (k >> i) & 1))
const snake = (text, ...args) => {
  const r = python(
    {
      cwd: '/w',
      env: {},
      seed: 1,
      read: (p) => (p === 'a.py' ? text : undefined),
      write() {},
      list: () => [],
    },
    ['a.py', ...args],
  )
  assert.equal(r.err, '')
  return r.out.trim()
}

// ——— Unit 1: small cabins, often
test('steps by hand go wrong as often as the chances say, and a robot takes them away', () => {
  assert.equal(cabins.chores.length, 11)
  const none = cabins.year([]),
    all = cabins.year(cabins.chores.map((c) => c.key))
  assert.equal(none.minutes, sum(cabins.chores.map((c) => c.minutes)))
  near(none.smooth, Math.exp(sum(cabins.chores.map((c) => Math.log(1 - c.slip)))))
  // 52 weeks with a chance of 38% each: the year on the screen is close to that.
  assert(Math.abs(none.rough - 52 * (1 - none.smooth)) < 6)
  assert.deepEqual([all.minutes, all.smooth, all.rough], [0, 1, 0])
  // One more script never makes a year worse.
  for (const c of cabins.chores) assert(cabins.year([c.key]).rough <= none.rough, c.key)
})
test('merging more often never tears more lines in one go', () => {
  for (const pace of [1, 2, 3, 4, 5])
    for (const gap of range(21).map((x) => x + 1)) {
      const list = cabins.merges(gap, pace)
      assert.equal(list.length, Math.ceil(21 / gap))
      assert.equal(list.at(-1).day, 21)
      // Whoever merges once at the end finds every line that both have touched, ever.
      const whole = cabins.merges(21, pace)[0].torn
      for (const m of list) assert(m.torn <= whole)
      assert(sum(list.map((m) => m.torn)) <= whole + list.length * 5)
    }
})
test('changes that are fine alone can be red together', () => {
  const keys = cabins.edits.map((e) => e.key)
  for (const k of keys) assert.deepEqual(cabins.mixed([k]), [])
  for (const on of some(keys)) {
    const pairs = on.flatMap((a, i) => on.slice(i + 1).map((b) => cabins.mixed([a, b]).length))
    assert.equal(cabins.mixed(on).length, sum(pairs))
  }
  assert.equal(cabins.mixed(keys).length, 7)
})
test('the routine only tells the truth in an order that makes sense', () => {
  const orders = (l) =>
    l.length ? l.flatMap((x, i) => orders(l.toSpliced(i, 1)).map((o) => [x, ...o])) : [[]]
  const all = orders(cabins.moves.map((m) => m.key)),
    good = all.filter((o) => cabins.routine(o).told)
  assert.equal(all.length, 120)
  const before = (o, a, b) => o.indexOf(a) < o.indexOf(b)
  assert.deepEqual(
    good,
    all.filter(
      (o) =>
        before(o, 'python', 'tools') &&
        before(o, 'tools', 'test') &&
        before(o, 'fetch', 'test') &&
        before(o, 'test', 'tell'),
    ),
  )
  assert.equal(good.length, 3)
})
test('exit codes: the practice shell comes to the same end', () => {
  for (const broken of some(['install', 'test', 'tee', 'echo']))
    for (const stop of [false, true])
      for (const pipe of [false, true]) {
        const word = (s) => (broken.includes(s) ? 'false' : 'true')
        const lines = [
          stop ? 'set -e' : 'set +e',
          pipe ? 'set -o pipefail' : 'set +o pipefail',
          word('install'),
          `${word('test')} | ${word('tee')}`,
          word('echo'),
        ]
        const [r] = flow(
          'x=1\n@push main',
          'on: push\njobs:\n  a:\n    runs-on: ubuntu-latest\n    steps:\n      - run: |\n' +
            lines.map((l) => '          ' + l).join('\n') +
            '\n',
        ).flatMap((e) => (e.flow ? [e.flow] : []))
        const { last } = cabins.exits(broken, stop, pipe)
        assert.equal(r.state, last ? 'bad' : 'ok', [broken, stop, pipe].join())
      }
})
test('a broken main line: taking it back is quicker, and carrying on costs the most', () => {
  for (const repair of [15, 30, 60, 120, 240])
    for (const gap of [30, 60, 120, 240]) {
      const [fix, back, on] = ['fix', 'back', 'on'].map((w) => cabins.standstill(w, repair, gap))
      assert(back.until <= fix.until && back.lost <= fix.lost)
      assert.equal(back.lost, cabins.standstill('back', 15, gap).lost)
      assert.equal(fix.stacked + back.stacked, 0)
      // Counted by hand: whoever wants to go in while it’s red
      const wants = sum(on.people.map((p) => p.wants.filter((t) => t >= on.from && t < on.until).length))
      assert.equal(on.stacked, wants)
    }
})
test('cutting in half finds one change of 64 in six tests', () => {
  for (let bad = 1; bad <= cabins.many; bad++) {
    const tests = []
    for (let s = cabins.left(tests, bad); !s.found; s = cabins.left(tests, bad))
      tests.push((s.lo + s.hi) >> 1)
    assert.equal(tests.length, 6)
    assert.equal(cabins.left(tests, bad).hi, bad)
  }
  for (const round of range(30)) assert(cabins.culprit(round) >= 1 && cabins.culprit(round) <= 64)
})
test('a month: small rides, a robot and a way back, each for itself and together', () => {
  for (const gap of [1, 2, 4, 5, 10, 20])
    for (const [r, b] of [
      [false, false],
      [true, false],
      [false, true],
      [true, true],
    ]) {
      const m = cabins.month({ gap, robot: r, back: b })
      assert.deepEqual(
        m.rides.flatMap((x) => x.changes),
        range(40),
      )
      near(m.down, sum(m.rides.map((x) => x.hours)))
      // On average, a change waits for half of the gap.
      near(m.wait, gap / 2)
      if (b) assert(m.down <= cabins.month({ gap, robot: r, back: false }).down)
      if (r) assert(m.down <= cabins.month({ gap, robot: false, back: b }).down)
    }
  const best = cabins.month({ gap: 1, robot: true, back: true }),
    worst = cabins.month({ gap: 20, robot: false, back: false })
  assert(best.down <= 1 && best.team <= 5 && worst.down > 10)
})

// ——— Unit 2: a recipe for a robot
test('what wakes the robot: the practice pipeline reads the same `on` block', () => {
  const push = { kind: 'push', by: 'Jonna', say: '', sha: '', ref: '' }
  // Each event of the day, the way GitHub reports it
  const day = {
    code: [{ ...push, name: 'main', changed: ['price.py'] }],
    pull: [
      { ...push, name: 'fares', changed: ['price.py'] },
      { ...push, kind: 'pull_request', name: 'fares', base: 'main', changed: ['price.py'] },
    ],
    typo: [{ ...push, name: 'main', changed: ['README.md'] }],
    try: [{ ...push, name: 'try', changed: ['price.py'] }],
    tag: [{ ...push, name: 'v1.5.0', tag: true, changed: [] }],
    button: [{ ...push, kind: 'workflow_dispatch', name: 'main', changed: [] }],
    night: [{ ...push, kind: 'schedule', name: 'main', changed: [] }],
  }
  let n = 0
  for (const p of ['off', 'all', 'main'])
    for (const on of some(['pull', 'tags', 'cron', 'button', 'docs'])) {
      const w = { push: p, ...Object.fromEntries(on.map((k) => [k, true])) }
      for (const k of ['pull', 'tags', 'cron', 'button', 'docs']) w[k] ??= false
      const lines = robot.onBlock(w)
      if (!lines.length) {
        assert(robot.wakes(w).every((e) => !e.n))
        continue
      }
      const { tree } = check(
        'ci.yml',
        `on:\n${lines.join('\n')}\njobs:\n  a:\n    runs-on: ubuntu-latest\n    steps:\n      - run: ls\n`,
      )
      for (const e of robot.wakes(w)) {
        const runs = day[e.key].filter((h) => starts(tree.on, h) === true).length
        assert.equal(e.n, runs, `${e.key} with ${JSON.stringify(w)}`)
        n++
      }
    }
  assert(n > 600)
})
test('two rooms: only four steps on fresh machines bring the new cabin', () => {
  const all = some(robot.doings.map((d) => d.key))
  assert.deepEqual(
    all.filter((on) => robot.rooms(on, true).rides === 'new'),
    [['fetch', 'build', 'up', 'down']],
  )
  for (const on of all) {
    // Fresh rooms never bring back last week. A room that nobody cleans does so quietly.
    assert.notEqual(robot.rooms(on, true).rides, 'old')
    assert.equal(robot.rooms(on, true).first.includes('old'), false)
  }
  assert.equal(robot.rooms([], false).rides, 'old')
})
test('jobs in a row, side by side, and never earlier than what they need', () => {
  const jobs = robot.crewJobs
  const row = robot.wired(robot.chain, 9)
  assert.equal(row.minutes, sum(jobs.map((j) => j.min)))
  const needed = jobs.flatMap((j) => j.needs.map((n) => [n, j.key]))
  const best = robot.wired(needed, 9)
  assert.deepEqual(best.early, [])
  // The longest path through the plan: build, browser, up
  const path = (k) => {
    const j = jobs.find((x) => x.key === k)
    return j.min + Math.max(0, ...j.needs.map(path))
  }
  assert.equal(best.minutes, path('up'))
  for (const machines of [1, 2, 3, 9]) {
    const { slots, minutes } = robot.wired(needed, machines)
    assert(minutes >= Math.max(path('up'), sum(jobs.map((j) => j.min)) / machines))
    for (let t = 0; t < minutes; t++)
      assert(slots.filter((s) => s.from <= t && s.to > t).length <= machines)
    for (const lane of range(machines)) {
      const own = slots.filter((s) => s.lane === lane).sort((a, b) => a.from - b.from)
      own.slice(1).forEach((s, i) => assert(s.from >= own[i].to))
    }
  }
  assert.equal(robot.wired([], 9).early.length, 3)
})
test('a pantry: a label from the list is never wrong and nearly always there', () => {
  const kinds = (l, n) =>
    robot
      .pantry(l, n)
      .runs.map((r) => r.kind[0])
      .join('')
  assert.equal(kinds('list', false), 'mhhhmhhhmhhh')
  assert.equal(kinds('list', true), 'mhhhnhhhnhhh')
  assert.equal(kinds('commit', false), 'm'.repeat(12))
  // The same label forever: what was packed first stays, and grows old.
  assert.equal(kinds('same', false), 'mhhhnnnnnnnn')
  const time = (l, n) => robot.pantry(l, n).seconds
  assert(time('list', true) < time('list', false) && time('list', false) < time('commit', false))
  assert.equal(time('commit', false), 12 * 98)
})
test('twelve kitchens: two cells can find all four mistakes', () => {
  const cells = range(12)
  assert.equal(robot.cook(cells).found.length, 4)
  assert.equal(robot.cook(cells).cost, 4 * (1 + 2 + 10))
  const full = some(cells)
    .filter((c) => robot.cook(c).found.length === 4)
    .map((c) => [robot.cook(c).cost, c.length])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
  // Linux and Windows, one with the oldest and one with the newest Python
  assert.deepEqual(full[0], [3, 2])
})
test('what still runs after a failure: the practice pipeline agrees', () => {
  // When does a step with this condition run, if the job is fine, fails at the start, or fails in the test?
  const words = Object.fromEntries(robot.whens.map(([k, , line]) => [k, line]))
  for (const kind of ['fine', 'bad', 'always']) {
    const { rows } = robot.sweep({ log: kind, off: kind, tell: kind })
    for (const [i, codes] of [
      [0, [0, 0]],
      [1, [1, 0]],
      [2, [0, 1]],
    ]) {
      const cond = words[kind] ? `\n        ${words[kind]}` : ''
      const text = printed(
        flow(
          'x=1\n@push main',
          `on: push\njobs:\n  a:\n    runs-on: ubuntu-latest\n    steps:\n      - run: exit ${codes[0]}\n` +
            `      - run: exit ${codes[1]}\n      - run: echo swept${cond}\n`,
        ),
      )
      assert.equal(rows[2].cells[i] === 'ok', /^ {4}swept$/m.test(text), kind + i)
    }
  }
  const all = ['fine', 'bad', 'always'].flatMap((log) =>
    ['fine', 'bad', 'always'].flatMap((off) =>
      ['fine', 'bad', 'always'].map((tell) => ({ log, off, tell })),
    ),
  )
  assert.deepEqual(
    all.filter((s) => robot.sweep(s).wrong === 0),
    [{ log: 'bad', off: 'always', tell: 'bad' }],
  )
})
test('a ripple reaches everybody who uses the part, and nobody else', () => {
  const uses = (a, b) => {
    const p = robot.pieces.find((x) => x.key === a)
    return p.uses.includes(b) || p.uses.some((u) => uses(u, b))
  }
  for (const { key } of robot.pieces)
    assert.deepEqual(
      [...robot.ripple([key])].sort(),
      robot.pieces
        .map((p) => p.key)
        .filter((k) => k === key || uses(k, key))
        .sort(),
    )
  assert.equal(robot.weekOf('all').minutes, 8 * sum(robot.pieces.map((p) => p.min)))
  assert.deepEqual(
    ['all', 'only', 'users'].map((h) => robot.weekOf(h).missed),
    [0, 2, 0],
  )
  assert(robot.weekOf('users').minutes < robot.weekOf('all').minutes / 2)
})
test('forty-one minutes: every bar has its place, and ten minutes can be reached', () => {
  assert.equal(robot.ten([]).minutes, 41)
  let quick = 0
  for (const on of some(robot.cures.map((c) => c.key))) {
    const r = robot.ten(on)
    for (const lane of range(r.lanes)) {
      const own = r.bars.filter((b) => b.lane === lane).sort((a, b) => a.from - b.from)
      own.slice(1).forEach((b, i) => assert(b.from >= own[i].to - 1e-9, on.join()))
    }
    assert(r.first <= r.minutes)
    near(r.days, sum(robot.cures.filter((c) => on.includes(c.key)).map((c) => c.days)))
    if (r.minutes <= 10) quick++
  }
  assert(quick > 10 && quick < 128)
})

// ——— Unit 3: gates you can trust
test('three nets: many small tests, some middle ones, a few big ones', () => {
  for (const n of [
    { small: 0, middle: 0, big: 40 },
    { small: 300, middle: 50, big: 20 },
  ]) {
    const r = gates.fall(n)
    near(r.minutes * 60, n.small * 0.03 + n.middle * 3 + n.big * 20)
    // A mistake that nobody holds is one that every net is too thin for.
    gates.slips.forEach((s, i) =>
      assert.equal(r.where[i] === null, n.small < s.small && n.middle < s.middle && n.big < s.big),
    )
  }
  const [thin, thick] = [
    gates.fall({ small: 0, middle: 0, big: 40 }),
    gates.fall({ small: 300, middle: 50, big: 20 }),
  ]
  assert(thick.caught > thin.caught && thick.minutes < thin.minutes && thick.find < thin.find)
})
test('gates in a row: the cheapest order comes from minutes per catch', () => {
  const keys = gates.gates.map((g) => g.key)
  const orders = (l) =>
    l.length ? l.flatMap((x, i) => orders(l.toSpliced(i, 1)).map((o) => [x, ...o])) : [[]]
  const best = orders(keys)
    .map((o) => [gates.inARow(o, false).red, o])
    .sort((a, b) => a[0] - b[0])[0][1]
  // The textbook rule: sort by time divided by the chance to stop something.
  const rule = [...gates.gates].sort((a, b) => a.min / a.stops - b.min / b.stops).map((g) => g.key)
  assert.deepEqual(best, rule)
  const wait = [true, false].map((t) => gates.inARow(best, t))
  assert(wait[0].green < wait[1].green && wait[0].paid > wait[1].paid)
  for (const w of wait) near(w.through, 100 * gates.gates.reduce((p, g) => p * (1 - g.stops), 1))
})
test('moody tests: same commit, two answers', () => {
  for (const m of gates.moods) {
    const groups = m.runs.split(' ')
    assert.equal(groups.length, 6)
    const moody = groups.some((g) => new Set(g).size > 1)
    // Only the moody ones change their mind on one commit. A real mistake is red three times.
    if (m.real) assert(!moody)
    assert.equal(moody, ['last', 'map', 'seats'].includes(m.key), m.key)
  }
  const sets = some(gates.moods.map((m) => m.key))
  const good = sets.filter((s) => gates.mood(s).wrong === 0 && gates.mood(s).lost === 0)
  assert(good.every((s) => ['last', 'map', 'seats'].every((k) => s.includes(k))))
})
test('mutants: real Python kills the same ones', () => {
  const tests = gates.checks.filter((c) => c.key !== 'tour'),
    calls = tests.map((c) => `print(${c.name.split(' == ')[0]})`).join('\n')
  const says = (lines) =>
    snake(lines.join('\n') + '\n' + calls + '\n')
      .split('\n')
      .map(Number)
  const right = says(gates.fareLines)
  assert.deepEqual(
    right,
    tests.map((c) => +c.name.split(' == ')[1]),
  )
  gates.mutants.forEach((m, i) => {
    const line = gates.fareLines[m.line],
      at = line.lastIndexOf(m.from)
    assert(at > 0, m.from)
    const now = says(
      gates.fareLines.with(m.line, line.slice(0, at) + m.to + line.slice(at + m.from.length)),
    )
    tests.forEach((c, k) =>
      assert.equal(gates.mutate([c.key]).by[i] !== null, now[k] !== right[k], `${m.to} and ${c.name}`),
    )
  })
  // Full coverage, and nothing noticed
  const tour = gates.mutate(['tour'])
  assert.deepEqual([tour.cover, tour.killed], [100, 0])
})
test('a pile for helpers: sorted by time, nobody waits long', () => {
  for (const cut of [false, true])
    for (const n of range(8).map((x) => x + 1)) {
      const total = sum(gates.heap(cut).map((f) => f.min))
      const [name, free, time] = ['name', 'free', 'time'].map((h) => gates.share(h, n, cut))
      for (const r of [name, free, time]) {
        assert.equal(sum(r.ends), total + n)
        assert.equal(r.idle, r.minutes * n - r.paid)
        assert(r.minutes >= 1 + Math.max(total / n, ...gates.heap(cut).map((f) => f.min)))
      }
      assert(time.minutes <= name.minutes && time.minutes <= free.minutes)
      // Graham’s bound for the longest first: never worse than four thirds of the best
      assert(time.minutes - 1 <= (4 / 3) * Math.max(total / n, ...gates.heap(cut).map((f) => f.min)) + 1)
    }
})
test('a line in front of main keeps it green, and guessing ahead makes it quick', () => {
  const loose = gates.lineup('loose', 1),
    fresh = gates.lineup('fresh', 1)
  assert(loose.broken > 0 && fresh.broken === 0)
  assert(loose.inside.every((t) => t >= 0))
  let last = Infinity
  for (const ahead of [1, 2, 3, 4, 5, 6]) {
    const q = gates.lineup('queue', ahead)
    assert.equal(q.inside[4], -1)
    const order = q.inside.filter((t) => t >= 0)
    assert.deepEqual(
      order,
      [...order].sort((a, b) => a - b),
    )
    assert(q.last <= last && q.last < fresh.last)
    // Each finished or canceled try is one run that somebody pays.
    assert.equal(sum(q.tries.map((t) => t.length)), q.runs)
    last = q.last
  }
})
test('a lock on main: only the right rules together stop everybody they should', () => {
  const keys = gates.locks.map((l) => l.key),
    right = (on) => gates.knock(on).filter((a) => a.right).length
  assert.deepEqual(
    some(keys).filter((on) => right(on) === gates.attempts.length),
    [keys.filter((k) => k !== 'shut')],
  )
  // A door that nobody can open keeps out the good ones, too.
  assert(gates.knock(['shut']).every((a) => !a.in))
})
test('a plan for the gates: slow ones in front teach people to walk around them', () => {
  const places = ['before', 'after', 'night', 'never']
  let most = Infinity
  for (let n = 0; n < 4 ** 6; n++) {
    const at = Object.fromEntries(
        gates.guards.map((g, i) => [g.key, places[Math.floor(n / 4 ** i) % 4]]),
      ),
      p = gates.gatePlan(at)
    near(p.before + p.after + p.night + p.guests, 100)
    assert(p.around >= 0 && p.around <= 60)
    most = Math.min(most, p.guests)
  }
  const all = gates.gatePlan(Object.fromEntries(gates.guards.map((g) => [g.key, 'before'])))
  assert(all.guests > 60 && most < 10)
})

// ——— Unit 4: one cabin, all the way up
test('packed once, it’s the same everywhere. Packed three times, only if everything is held still', () => {
  const keys = cargo.things.map((t) => t.key)
  for (const gap of [0, 1, 7, 14])
    for (const fixed of some(keys)) {
      assert.equal(cargo.stations('once', gap, fixed).same, 3)
      const each = cargo.stations('each', gap, fixed)
      assert.equal(each.same === 3, !each.differs.some(Boolean))
      if (gap === 14)
        assert.equal(
          each.same === 3,
          ['libs', 'base', 'tool', 'time'].every((k) => fixed.includes(k)),
        )
    }
})
test('the same bytes only if order, time, owner and the clock of gzip are held still', () => {
  const all = ['order', 'time', 'owner', 'zip']
  for (const care of some(all)) {
    const r = cargo.twice(care)
    assert.equal(r.a.length, r.b.length)
    assert.equal(r.differ === 0, care.length === 4, care.join())
    assert.equal(r.prints[0] === r.prints[1], r.differ === 0)
  }
})
test('wishes for versions mean the same as in pip', () => {
  const spec = { exact: '==1.4.2', patch: '~=1.4.2', minor: '>=1.4.2,<2', any: '' }
  for (const [wish, rule] of Object.entries(spec))
    for (const r of cargo.releases) assert.equal(cargo.allowed(wish, r.v), keeps(r.v, rule), wish + r.v)
  const [loose, held, helped] = [
    cargo.halfYear('any', false, false),
    cargo.halfYear('minor', true, false),
    cargo.halfYear('minor', true, true),
  ]
  assert(loose.broken > 0)
  // A lock file alone never breaks and never gets a repair. With a robot that tests, both are good.
  assert.deepEqual([held.broken, held.open], [0, cargo.WEEKS - 7])
  assert.deepEqual([helped.broken, helped.open], [0, 1])
})
test('a label can be moved, a fingerprint can’t', () => {
  for (const name of ['latest', 'minor', 'exact']) assert(cargo.month(name, false, 0).bad > 0, name)
  const own = cargo.month('print', false, 0)
  assert.deepEqual([own.bad, own.late], [0, 10])
  for (const wait of range(11)) {
    const r = cargo.month('print', true, wait)
    // The bad box stood on the shelf for two days. Whoever waits longer never sees it.
    assert.equal(r.bad, Math.max(0, 2 - wait))
    assert.equal(r.late, Math.min(10, wait))
  }
})
test('signs at the start: one cabin, three places, and an empty sign stops it', () => {
  for (const set of [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [0, 1, 2].map((i) => !!((k >> i) & 1)))) {
    const stop = cargo.signs('start', 'stop', set),
      quiet = cargo.signs('start', 'default', set)
    assert.equal(stop.silent, 0)
    assert.equal(stop.right, set.filter(Boolean).length)
    assert(quiet.silent + quiet.right === 3)
  }
  assert.deepEqual(
    [cargo.signs('built', 'stop', []).builds, cargo.signs('code', 'stop', []).silent],
    [3, 2],
  )
})
test('a key that was in the code: only a new one helps', () => {
  for (const done of some(['delete', 'rewrite', 'rotate'])) {
    const r = cargo.mat(done, 60)
    assert.equal(r.works, !done.includes('rotate'))
    assert(r.copies >= 3)
    if (r.works) assert.equal(r.use, Infinity)
  }
  assert.equal(cargo.mat(['rotate'], 60).use, 56)
  assert.deepEqual([cargo.mat(['block'], 60).copies, cargo.mat(['block'], 60).use], [0, 0])
})
test('who gets a melting key: the pattern on the letter decides', () => {
  // A second reading of the rule: stars stand for anything.
  const like = (rule, sub) =>
    new RegExp('^' + rule.replace(/[.+?^${}()|[\]\\/]/g, '\\$&').replaceAll('*', '.*') + '$').test(sub)
  let right = 0
  for (const repo of ['any', 'ours', 'lift'])
    for (const spot of ['any', 'main', 'production']) {
      const { list, wrong } = cargo.melt(repo, spot, 1, 'up')
      for (const l of list)
        assert.equal(l.in, like(cargo.letterRule(repo, spot), l.sub), repo + spot + l.key)
      if (!wrong) right++
    }
  assert.equal(right, 1)
  assert.equal(cargo.melt('lift', 'production', 12, 'all').harm, 120)
})
test('a list of parts finds the cabins, also those that never ordered the part', () => {
  for (const part of cargo.partNames) {
    const deep = cargo.hold(part, 'deep', true, true)
    assert.equal(deep.missed, 0)
    const own = cargo.hold(part, 'own', true, true)
    assert.equal(
      own.missed,
      cargo.fleet24.filter((c) => c.deep.includes(part) && !c.own.includes(part)).length,
    )
  }
  assert(cargo.hold('knot', 'own', true, true).missed > 5)
  assert.deepEqual(
    [
      [true, true],
      [true, false],
      [false, true],
    ].map(([a, b]) => cargo.hold('maps', 'deep', a, b).fake),
    [0, 1, 1],
  )
})

// ——— Unit 5: the ride to the top
test('in the dark, many guests are needed to meet the rare case', () => {
  for (const share of [1, 10, 50, 100])
    for (const d of [1, 3, 7]) {
      const r = ascent.dark(share, d, false, false)
      assert.equal(r.ran, (d * ascent.DAY * share) / 100)
      // About as many as the shares say
      for (const q of r.seen) near(q.n, r.ran / q.every, 6 + 0.3 * (r.ran / q.every))
      assert(share < 100 ? r.felt === 0 : r.slow)
    }
  assert(ascent.dark(10, 1, true, false).felt > 0)
})
test('a rolling swap never has fewer cabins than promised', () => {
  for (const step of [1, 2, 3, 4, 6, 12])
    for (const spare of [false, true])
      for (const doors of [false, true]) {
        const good = ascent.swap(step, spare, doors, false)
        assert.equal(good.least, spare ? 12 : 12 - step)
        assert(good.film.at(-1).cabins.every((c) => c === 'new'))
        assert.equal(good.minutes, (12 / step) * (doors ? 3 : 2))
        const sick = ascent.swap(step, spare, doors, true)
        // Whoever checks the doors never lets guests into a broken cabin.
        assert.equal(sick.bad, doors ? 0 : 12)
        assert.equal(sick.halted, doors)
      }
})
test('two cables: the lever is quick, and quick back as well', () => {
  const play = (...moves) =>
    moves.reduce((s, m) => {
      assert(ascent.canDo(s, m), m)
      return ascent.pull(s, m)
    }, ascent.twoStart)
  const back = play('build', 'test', 'lever', 'lever', 'fix', 'lever'),
    stay = play('build', 'test', 'lever', 'fix')
  assert.equal(back.errors, 1)
  assert.equal(stay.errors, 26)
  assert.equal(back.minute, 12 + 5 + 1 + 25)
  assert(!ascent.canDo(play('build', 'lever', 'down'), 'lever'))
  for (const m of ['test', 'lever', 'fix']) assert(!ascent.canDo(ascent.twoStart, m), m)
})
test('the first cabin: the bell rings as often as the binomial distribution says', () => {
  // Exact chances with logarithms, without the shortcut that the simulator takes
  const exact = (n, p, from) => {
    let left = 0,
      log = n * Math.log(1 - p)
    for (let k = 0; k < from; k++) {
      left += Math.exp(log)
      log += Math.log((n - k) / (k + 1)) + Math.log(p / (1 - p))
    }
    return 1 - left
  }
  for (const share of [5, 10, 34, 50])
    for (const min of [10, 30, 60])
      for (const rate of [0.01, 0.02, 0.05]) {
        const r = ascent.first(share, min, rate)
        assert.equal(r.rode, Math.round((2000 / 60) * min * (share / 100)))
        near(r.alarm, exact(r.rode, ascent.USUAL, r.bell), 0.01)
        near(r.seen, exact(r.rode, rate, r.bell), 0.02)
        assert(r.alarm <= 0.05)
      }
})
test('a switch by name: the same guest, the same answer', () => {
  for (const how of ['dice', 'name', 'both'])
    for (const share of [0, 10, 50, 100]) {
      const r = ascent.drawn(how, share)
      near(r.on, (50 * share) / 100, 11)
      if (how !== 'dice') assert.equal(r.flicker, 0)
      if (share === 100) assert.equal(r.on, 50)
    }
  assert(ascent.drawn('dice', 30).flicker > 20)
  // By name alone, the same people get every experiment.
  const same = ascent.drawn('name', 30)
  assert.equal(same.twice, same.on)
  assert(ascent.drawn('both', 30).twice < same.twice)
  // A larger share only adds guests, nobody drops out.
  for (let s = 5; s < 100; s += 5) {
    const [a, b] = [s, s + 5].map((x) => ascent.lot('both', x, 'snow', 0))
    a.forEach((on, i) => assert(!on || b[i]))
  }
})
test('old and new column: a simulated table comes to the same fate', () => {
  // Which releases read what, and what is in the table after riding up to `now` and going back to `back`?
  for (let read = 1; read <= 6; read++)
    for (let stop = read; stop <= 7; stop++)
      for (let drop = stop; drop <= 8; drop++) {
        const { rows } = ascent.wayDown(read, stop, drop)
        for (let now = 0; now <= ascent.LAST; now++)
          for (let back = 0; back <= now; back++) {
            // One guest books in each release that was up there.
            const old = range(now + 1).map((r) => r < stop),
              reads = back >= read ? 'new' : 'old'
            let fate = 'ok'
            if (now >= drop && (reads === 'old' || back < stop)) fate = 'crash'
            else if (reads === 'old' && old.includes(false)) fate = 'lost'
            else if (reads === 'new' && now === 1 && back === 1) fate = 'lost'
            assert.equal(rows[now][back], fate, [read, stop, drop, now, back].join())
          }
      }
  const good = ascent.wayDown(2, 4, 6)
  assert(good.wrong === 0 && good.back >= 1)
})
test('back or forward: the minutes add up, and without a table that fits there’s no way back', () => {
  for (const ready of some(['alarm', 'shelf', 'button', 'table'])) {
    const r = ascent.outage(ready, 40, 12)
    assert.equal(r.down, ready.includes('table') ? sum(r.back.map((x) => x.len)) : Infinity)
    assert.equal(r.fix, sum(r.forth.map((x) => x.len)))
  }
  assert.equal(ascent.outage(['alarm', 'shelf', 'button', 'table'], 40, 12).down, 6)
})
test('Friday: closing the door moves the trouble to Monday', () => {
  const none = ascent.season([]),
    closed = ascent.season(['friday']),
    ready = ascent.season(['tests', 'first', 'back'])
  assert.equal(none.days.length, 60)
  assert(closed.wait > none.wait && closed.monday >= none.monday)
  assert.equal(closed.ruined, 0)
  assert.equal(ready.bad, 0)
  assert.equal(sum(none.days.map((d) => d.size)), 120)
})

// ——— Unit 6: the view from the summit
test('the diary of a month: small rides are more often fine, and habits work together', () => {
  for (const h of some(['small', 'tests', 'alarm', 'back', 'sign', 'night'])) {
    const m = summit.month(h),
      rides = m.rides.filter((r) => r.state !== 'repair')
    assert.equal(m.often, rides.length)
    near(m.fail, (100 * rides.filter((r) => r.state === 'bad').length) / rides.length)
    // Whoever waits for a signature rides once a week, whatever else is true.
    if (h.includes('sign')) assert(m.often <= 4)
    if (!h.includes('small')) assert.equal(m.often, 2)
  }
  assert(summit.month(['small']).fail < summit.month([]).fail)
})
test('Little’s law holds for the board', () => {
  for (const limit of [2, 3, 4, 6, 8, 12, 16])
    for (const batch of [1, 4])
      for (const auto of [true, false]) {
        const b = summit.board(limit, batch, auto, 200)
        // Measured from the diary of every single change, not from the law
        const late = b.took.slice(-Math.round(b.perDay * 60)),
          mean = sum(late) / late.length
        near(b.wait, mean, 0.15 * mean + 0.35)
      }
  assert(summit.board(4, 1, true).wait < summit.board(16, 1, true).wait / 3)
})
test('the robot at the mountain turns everything back to the plan', () => {
  let w = summit.turnScrew(summit.watchStart, 'real', 'cabins', 2)
  assert.equal(w.real.cabins, 14)
  const told = summit.compare(w, 'tell')
  assert.equal(told.real.cabins, 14)
  assert.match(told.notes.at(-1).say, /should be 12, but it’s 14/)
  w = summit.compare(w, 'turn')
  assert.deepEqual([w.real, w.undone], [w.plan, 1])
  // In the plan, it stays.
  w = summit.turnScrew(w, 'plan', 'cabins', 2)
  for (const i of range(3)) {
    w = summit.compare(w, 'turn')
    assert.deepEqual([w.real.cabins, w.lasting], [14, i + 1])
  }
  assert.equal(summit.compare(summit.watchStart, 'off').notes.length, 0)
})
test('test mountains: waiting costs time, forgetting costs money', () => {
  const at = (...a) => summit.hills(...a)
  assert(at('one', 'never', false, false).wait > 10)
  assert.equal(at('each', 'merged', false, false).wait, 0)
  // Counted by hand: one for each open pull request, and nothing is left over.
  const days = range(summit.DAYS).map(
    (d) => summit.visits.filter((v) => v.from <= d && d < v.from + v.len).length,
  )
  const swept = at('each', 'merged', false, false)
  assert.deepEqual(swept.used, days)
  assert.equal(swept.cost, Math.round(sum(days) * 12 * 1.1))
  assert(at('each', 'never', false, false).cost > 5 * swept.cost)
  assert(at('each', 'merged', true, true).cost < 100)
})
test('nine hundred lines: the first real mistake is in the middle, not at the end', () => {
  assert.equal(summit.logbook.length, summit.LINES)
  const reasons = range(summit.LINES).filter((i) => summit.judge(i + 1) === 'reason')
  assert.deepEqual(reasons, [summit.REASON - 1])
  // Nothing before it is a mistake, although words like “error” appear there.
  for (let n = 1; n < summit.REASON; n++)
    assert(!['follows', 'end'].includes(summit.judge(n)), String(n))
  assert(summit.logbook.slice(0, 480).some((l) => /error/i.test(l)))
  // The summary counts what is really there.
  const [, bad, good] = summit.logbook[897].match(/(\d+) failed, (\d+) passed/).map(Number)
  assert.equal(summit.logbook.filter((l) => / FAILED$/.test(l)).length, bad)
  assert.equal(summit.logbook.filter((l) => / PASSED$/.test(l)).length, good)
})
test('the robot is ill: a recipe in the drawer is quicker than waiting, and nothing is given up', () => {
  const ready = summit.detour('hand', ['recipe', 'key', 'pair'], 120, false)
  assert.deepEqual([ready.minutes, ready.kept], [21, 4])
  assert(summit.detour('hand', [], 120, false).minutes > 100)
  assert.equal(summit.detour('hand', [], 120, false).kept, 0)
  // If the whole house is ill, a second robot in it is ill, too.
  assert.equal(
    summit.detour('second', ['second'], 120, true).minutes,
    summit.detour('wait', [], 120, true).minutes,
  )
})
test('who agrees: a colleague finds more than a committee in two minutes', () => {
  for (const every of [2, 7, 14, 28]) {
    const [board, friend, both] = ['committee', 'colleague', 'both'].map((e) =>
      summit.agree(e, every, true),
    )
    assert(friend.found > board.found && both.found >= friend.found && both.risky > friend.risky)
    assert(friend.wait < both.wait && both.wait < board.wait)
    assert.equal(board.together, 3 * every)
  }
  assert.equal(summit.agree('colleague', 7, false).proof, false)
})
test('the whole line: each mistake is stopped by the first station that can see it', () => {
  const order = ['style', 'small', 'big', 'stage', 'sign', 'cabin']
  for (const parts of some(summit.stations.map((s) => s.key))) {
    const w = summit.whole(parts)
    assert.equal(w.top, 14)
    for (const f of summit.flaws) {
      const first = order.find((k) => parts.includes(k) && f.by.includes(k)) ?? 'hurt'
      assert.equal(w.fate[f.change - 1].at, first, f.name)
    }
    near(w.hurt, sum(w.fate.map((f) => f.hurt)))
  }
  assert.equal(summit.whole(['small', 'big', 'split', 'stage', 'cabin', 'back']).minutes, 28)
})
