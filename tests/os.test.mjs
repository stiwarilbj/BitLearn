import test from 'node:test'
import assert from 'node:assert/strict'
import { operating, isOperating, isLanguage, courseOf, isLast } from '../src/courses.ts'
import { osLabs, osLabByUnit, osLinks } from '../src/os/course.ts'
import { nums, sum } from '../src/os/tools.ts'
import {
  schedule,
  interleave,
  lockState,
  resolve,
  replace,
  pipeState,
  disk,
  crash,
} from '../src/os/simulation.ts'
import { empty, validate } from '../src/progress.ts'

const { lessons, units } = operating
test('OS curriculum, route boundaries, unique challenges and valid links', () => {
  assert.equal(units.length, 18)
  assert.equal(lessons.length, 144)
  for (const read of [(l) => l.title, (l) => l.prompt, (l) => l.task[0]])
    assert.equal(new Set(lessons.map(read)).size, 144)
  assert.equal(new Set(osLabs.map((l) => l[0])).size, 8)
  for (const i of nums(18)) {
    assert.ok(osLabs[osLabByUnit[i]])
    assert.ok(osLinks[i].every((x) => x > i && x < units.length))
    assert.ok(!i || osLinks.some((l) => l.includes(i)))
  }
  for (const [i, l] of lessons.entries()) {
    assert.ok(isOperating(l) && !isLanguage(l))
    assert.equal(l.unit, Math.floor(i / 8))
    assert.equal(l.id, 401 + i)
    assert.equal(courseOf(l.id), operating)
    assert.equal(l.title.startsWith('Challenge · '), i % 8 === 7)
    assert.equal(isLast(l.id), i === 143)
    assert.ok(l.hint && l.why && l.task[3] && l.minutes <= 15)
    assert.equal(new Set(l.choices).size, 3)
  }
})
test('All diagrams have valid dimensions and all interactive goals are reachable', () => {
  for (const { demo: d, title, task } of lessons) {
    assert.equal(task[2], d.key)
    if (d.max) {
      assert.notEqual(+d.key, d.start, title)
      for (const x of [d.start, +d.key]) assert.ok(nums(d.max + 1).includes(x), title)
    } else {
      assert.equal(new Set(d.key).size, d.key.length)
      assert.ok([...d.key].every((x) => d.items[x]))
      if (d.mode === 'order') assert.equal(d.key.length, d.items.length)
      else assert.equal(d.key, [...d.key].sort().join(''))
    }
    for (const x of nums(d.max + 1)) {
      const f = d.view(x)
      assert.doesNotMatch(JSON.stringify(f), /NaN|undefined|Infinity/, title)
      assert.ok(f.note, title)
      if (f.kind === 'tracks') {
        assert.equal(f.labels.length, f.data.length, title)
        assert.ok(
          f.data.every((r) => r.length === f.data[0].length && r.every(Boolean)),
          title,
        )
      }
      if (f.kind === 'ribbon')
        assert.ok(
          f.hot.every((i) => f.labels[i]),
          title,
        )
      if (f.kind === 'heat') {
        assert.equal(f.rows.length, f.data.length)
        assert.ok(f.data.every((r) => r.length === f.labels.length))
      }
      if (f.v) {
        assert.ok(f.v.every(Number.isFinite))
        if (f.labels) assert.equal(f.labels.length, f.v.length, title)
        if (f.max) assert.ok(Math.max(...f.v) <= f.max, title)
      }
    }
  }
})
test('OS attempts survive backup validation, including a seven-step final answer', () => {
  const p = empty()
  for (const l of lessons) p.work[l.id] = { at: l.id, step: 1, answer: l.demo.key }
  const restored = validate(JSON.parse(JSON.stringify(p)))
  for (const l of lessons) assert.equal(restored.work[l.id].answer, l.demo.key)
  assert.equal(restored.work[544].answer, '4136052')
  for (const [id, answer] of [
    [401, '9'],
    [544, '77'],
    [544, '11'],
    [544, 'x'],
  ])
    assert.throws(() => validate({ ...p, work: { [id]: { step: 1, at: 1, answer } } }))
})
test('Schedule timelines obey arrival, service and waiting invariants for every lab setting', () => {
  for (const policy of nums(4))
    for (const delay of nums(5))
      for (const length of nums(7))
        for (const quantum of [1, 2, 3, 4, 5]) {
          const bursts = [length + 2, 2, 3],
            arrival = [0, delay, 2]
          const r = schedule(bursts, arrival, policy, quantum)
          assert.equal(r.ticks.length, sum(bursts))
          for (const i of nums(3)) {
            const id = 'ABC'[i]
            assert.ok(r.ticks.indexOf(id) >= arrival[i])
            assert.equal(r.ticks.filter((x) => x === id).length, bursts[i])
            const total = r.ticks.lastIndexOf(id) + 1 - arrival[i]
            assert.deepEqual(r.stats[i], [r.ticks.indexOf(id) - arrival[i], total - bursts[i], total])
          }
        }
  assert.equal(schedule([6, 2, 3], [0, 1, 2], 2, 1).ticks.join(''), 'ABBCCCAAAAA')
  assert.equal(schedule([6, 2, 3], [0, 1, 2], 3, 2).ticks.join(''), 'AABBCCAACAA')
})
test('Two increments can lose a write and locking serializes them', () => {
  const interleaved = [0, 1, 0, 1, 0, 1]
  assert.equal(interleave(interleaved, false).shared, 1)
  assert.equal(interleave([0, 0, 0, 1, 1, 1], true).shared, 2)
  assert.deepEqual(interleave([1], true).enabled, [false, true])
  for (const bits of nums(64)) {
    const trace = nums(6).map((i) => (bits >> i) & 1)
    const r = interleave(trace, true)
    if (r.pc.every((x) => x === 3)) assert.equal(r.shared, 2)
  }
})
test('Explore all worker choices to termination under both lock policies', () => {
  function terminals(trace, ordered) {
    const m = lockState(trace, ordered)
    assert.ok(trace.length < 9)
    const moves = nums(2).filter((i) => m.wait[i] === -1 && m.step[i] < 3)
    if (!moves.length) {
      assert.ok(m.cycle || m.step.every((n) => n === 3))
      return [m.cycle]
    }
    return moves.flatMap((i) => terminals([...trace, i], ordered))
  }
  assert.deepEqual(new Set(terminals([], false)), new Set([false, true]))
  assert.deepEqual(new Set(terminals([], true)), new Set([false]))
})
test('A cached page maps all its offsets while missing pages fault', () => {
  assert.equal(resolve(19, []).physical, null)
  for (const i of nums(8)) {
    const v = resolve(i, [0])
    assert.equal(v.physical, 24 + i)
    assert.ok(v.hit)
    assert.equal(resolve(i, []).hit, false)
  }
})
test('Page replacement matches Belady’s example, second chances and the optimal lower bound', () => {
  const a = Array.from('123412512345', Number)
  const faults = (r, n, m) => replace(r, n, m).at(-1).faults
  assert.deepEqual(
    [2, 3, 4].map((n) => faults(a, n, 0)),
    [12, 9, 10],
  )
  assert.deepEqual(
    [1, 2, 3].map((m) => faults(a, 3, m)),
    [10, 9, 7],
  )
  assert.deepEqual(replace([1, 2, 3, 4], 3, 2)[3].cleared, [0, 1, 2])
  for (const n of nums(3 ** 6)) {
    const r = nums(6).map((i) => Math.floor(n / 3 ** i) % 3)
    for (const m of nums(3)) assert.ok(faults(r, 2, m) >= faults(r, 2, 3))
  }
})
test('Pipe order, capacity and writer lifetime govern blocking and EOF', () => {
  const events = ['Send byte', 'Send byte', 'Send byte', 'Close writer', 'Read byte', 'Read byte']
  const state = (n) => pipeState(events.slice(0, n), 2, true)
  assert.equal(state(2).sender, 'Would block')
  assert.deepEqual(state(5).read, ['A'])
  assert.deepEqual(state(6).read, ['A', 'B'])
  assert.equal(state(6).reader, 'Would block')
  assert.equal(pipeState([...events, 'Close duplicate'], 2, true).reader, 'EOF')
  assert.equal(pipeState(events, 2, false).reader, 'EOF')
})
test('Disk policies visit every track once and accumulate absolute movement', () => {
  const queue = [90, 15, 70, 30, 12, 80]
  assert.equal(disk(45, queue, 0).distance.at(-1), 301)
  assert.deepEqual(disk(45, queue, 2).route, [45, 70, 80, 90, 30, 15, 12])
  assert.deepEqual(disk(45, queue, 3).route, [45, 30, 15, 12, 70, 80, 90])
  for (const policy of nums(4))
    for (const head of nums(100)) {
      const { route, distance } = disk(head, queue, policy)
      assert.deepEqual(route.slice(1).sort(), queue.slice().sort())
      for (let i = 1; i < route.length; i++)
        assert.equal(distance[i] - distance[i - 1], Math.abs(route[i] - route[i - 1]))
    }
})
test('Recovery at all durable boundaries preserves exactly the committed state', () => {
  for (const n of nums(6)) {
    const state = crash(n, true)
    assert.ok(state.consistent)
    assert.deepEqual(state.after, n >= 2 ? [1, 1] : [0, 0])
  }
  assert.deepEqual(
    nums(3).map((n) => crash(n, false).consistent),
    [true, false, true],
  )
})
