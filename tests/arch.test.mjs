import test from 'node:test'
import assert from 'node:assert/strict'
import { architecture, isArchitecture, isLanguage, courseOf, isLast } from '../src/courses.ts'
import { archLabs, archLabByUnit, archLinks } from '../src/arch/course.ts'
import { nums, gate, gates, signed, mini, reg, pipe, predict, cache } from '../src/arch/tools.ts'
import { add4, latch, runCPU, dram, msi, roof } from '../src/arch/simulation.ts'
import { empty, validate } from '../src/progress.ts'

const { lessons, units } = architecture
test('Architecture curriculum, route boundaries, unique challenges and valid links', () => {
  assert.equal(units.length, 20)
  assert.equal(lessons.length, 160)
  for (const read of [(l) => l.title, (l) => l.prompt, (l) => l.task[0]])
    assert.equal(new Set(lessons.map(read)).size, 160)
  assert.equal(new Set(archLabs.map((l) => l[0])).size, 11)
  for (const i of nums(20)) {
    assert.ok(archLabs[archLabByUnit[i]])
    assert.ok(archLinks[i].every((x) => x > i && x < units.length))
    assert.ok(!i || archLinks.some((l) => l.includes(i)))
  }
  for (const [i, l] of lessons.entries()) {
    assert.ok(isArchitecture(l) && !isLanguage(l))
    assert.equal(l.unit, Math.floor(i / 8))
    assert.equal(l.id, 545 + i)
    assert.equal(courseOf(l.id), architecture)
    assert.equal(l.title.startsWith('Challenge · '), i % 8 === 7)
    assert.equal(isLast(l.id), i === 159)
    assert.ok(l.hint && l.why && l.task[3] && l.minutes <= 10)
    assert.equal(new Set(l.choices).size, 3)
  }
})
test('All diagrams have valid dimensions and all interactive goals are reachable', () => {
  for (const { demo: d, title, task } of lessons) {
    assert.equal(task[2], d.key)
    if (d.max) {
      assert.notEqual(+d.key, d.start, title)
      for (const x of [d.start, +d.key])
        assert.ok(x >= (d.min ?? 0) && nums(d.max + 1).includes(x), title)
    } else {
      assert.equal(new Set(d.key).size, d.key.length)
      assert.ok([...d.key].every((x) => d.items[x]))
      if (d.mode === 'order') assert.equal(d.key.length, d.items.length)
      else assert.equal(d.key, [...d.key].sort().join(''))
    }
    for (const x of nums(d.max + 1).slice(d.min ?? 0)) {
      const f = d.view(x)
      assert.doesNotMatch(JSON.stringify(f), /undefined/, title)
      if (f.kind === 'word') {
        const bits = f.parts.map((p) => p.v).join('')
        assert.match(bits, /^[01]+$/)
        if (f.editable) {
          assert.equal(parseInt(bits, 2), x)
          assert.equal(d.max, 2 ** bits.length - 1)
        }
      }
      if (f.kind === 'signal') {
        assert.equal(f.values.length, f.labels.length)
        assert.ok(f.values[f.focus])
      }
      if (f.kind === 'scope') {
        assert.ok(f.waves.every((s) => s.length === 8 && s[f.focus]))
        assert.equal(f.names.length, f.waves.length)
      }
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
test('Architecture attempts survive backup validation, including an eight-step final answer', () => {
  const p = empty()
  for (const l of lessons) p.work[l.id] = { at: l.id, step: 1, answer: l.demo.key }
  const restored = validate(JSON.parse(JSON.stringify(p)))
  for (const l of lessons) assert.equal(restored.work[l.id].answer, l.demo.key)
  assert.equal(restored.work[704].answer, '53174602')
  for (const [id, answer] of [
    [545, '16'],
    [609, '0'],
    [704, '77'],
    [704, '11'],
    [704, 'x'],
  ])
    assert.throws(() => validate({ ...p, work: { [id]: { step: 1, at: 1, answer } } }))
})
test('All gate rows and every four-bit add and subtraction agree with modular arithmetic', () => {
  const expected = ['0001', '0111', '0110', '1110', '1000', '1001']
  gates.forEach((op, i) =>
    assert.equal(
      nums(4)
        .map((n) => gate(op, n, '').out)
        .join(''),
      expected[i],
    ),
  )
  for (const a of nums(16))
    for (const b of nums(16))
      for (const sub of [false, true]) {
        const r = add4(a, b, sub)
        assert.equal(r.result, (a + (sub ? -b : b)) & 15)
        assert.equal(r.carry, +(sub ? a >= b : a + b > 15))
        const exact = signed(a) + (sub ? -1 : 1) * signed(b)
        assert.equal(r.overflow, exact < -8 || exact > 7)
        r.columns.forEach((c, i) => {
          assert.equal(c.carry, i ? r.columns[i - 1].out : +sub)
          assert.equal(c.left + c.right + c.carry, 2 * c.out + c.sum)
        })
      }
})
test('Enable and edge sampling differ from level-sensitive storage', () => {
  const s = '00110011',
    e = '11001111'
  assert.equal(reg(s, e, 2, '').waves[3], '00000001')
  assert.equal(latch(s, e), '00000011')
  assert.equal(reg('11000011', e, 5, '').waves[3], '01111001')
})
test('Tiny float preserves signed zero, spacing, monotonic positives and special encodings', () => {
  assert.ok(Object.is(mini(128).value, -0))
  for (const i of nums(112)) {
    const { value, e } = mini(i)
    assert.equal(mini(i + 128).value, -value)
    if (i < 111) assert.equal(mini(i + 1).value - value, 2 ** ((e || 1) - 7))
  }
  assert.equal(mini(200).value, -3)
  assert.equal(mini(240).value, -Infinity)
  assert.equal(nums(256).filter((i) => Number.isNaN(mini(i).value)).length, 30)
})
test('Fetch and decode lead to the correct byte for addition, wraparound and a changed opcode operand', () => {
  for (const a of nums(256))
    for (const b of [0, 1, 100, 254, 255])
      for (const twice of [false, true]) {
        const log = runCPU(a, b, twice),
          end = log.at(-1)
        assert.deepEqual(
          log.filter((s) => s.stage === 'Fetch').map((s) => s.ir),
          [8, twice ? 72 : 73, 138, 192],
        )
        assert.equal(end.memory[10], (a + (twice ? a : b)) & 255)
        assert.equal(end.stage, 'Halted')
        assert.equal(end.acc, end.memory[10])
        assert.ok(
          log
            .slice(
              0,
              log.findIndex((s) => s.stage === 'Store'),
            )
            .every((s) => s.memory[10] === 0),
        )
      }
})
test('Forwarding, load-use bubbles and branch saturation', () => {
  for (const source of [0, 1, 2])
    for (const f of [true, false]) {
      const m = pipe(source, f, 0)
      assert.equal(m.cycles, 7 + (f ? [0, 0, 1] : [0, 2, 2])[source])
      assert.equal(m.diagram.data[1].indexOf('E'), 3 + m.stalls)
      for (const r of m.diagram.data) assert.equal(r.length, m.cycles)
    }
  assert.deepEqual(
    predict('TTTTNNNN', 2).map((r) => r.state),
    [1, 2, 3, 3, 2, 1, 0, 0],
  )
  assert.equal(predict('TTTNT', 2)[4].hit, true)
  assert.equal(predict('TTTNT', 1)[4].hit, false)
})
test('Four-line LRU cache preserves exact byte fields, recency, conflicts and capacity', () => {
  assert.deepEqual(
    cache([0, 4, 0, 4], 1, 1).map((r) => r.hit),
    [false, false, false, false],
  )
  assert.deepEqual(
    cache([0, 4, 0, 4], 2, 1).map((r) => r.hit),
    [false, false, true, true],
  )
  assert.equal(cache([0, 2, 0, 4], 2, 1).at(-1).victim, 2)
  for (const ways of [1, 2, 4])
    for (const size of [1, 2, 4, 8]) {
      const rows = cache(nums(64), ways, size)
      assert.equal(rows.filter((r) => !r.hit).length, 64 / size)
      for (const r of rows) {
        assert.ok(r.rows.every((row) => row.length <= ways))
        assert.equal((r.tag * (4 / ways) + r.set) * size + r.offset, r.addr)
        assert.equal(r.rows[r.set][0], r.block)
      }
    }
})
test('DRAM read commands and throughput limits', () => {
  assert.deepEqual(dram(-1, 2, 0).commands, ['Activate', 'Read'])
  assert.equal(dram(2, 2, 1).latency, 3)
  assert.equal(dram(2, 3, 0).latency, 10)
  assert.equal(dram(2, 3, 0).value, 12)
  assert.deepEqual(roof(80, 20, 2), { rate: 40, knee: 4, bound: 'Memory bound' })
  assert.equal(roof(80, 20, 4).bound, 'Balanced')
  assert.equal(roof(80, 20, 5).rate, 80)
})
test('All MSI histories through six operations preserve single-writer and latest-data invariants', () => {
  function walk(history) {
    const m = msi(history)
    if (!m.states.includes('M')) assert.equal(m.ram, m.writes)
    m.states.forEach((s, i) => {
      if (s === 'M') assert.equal(m.states[1 - i], 'I')
      if (s !== 'I') assert.equal(m.data[i], m.writes)
    })
    if (history.length < 6) for (const e of nums(6)) walk([...history, e])
  }
  walk([])
})
