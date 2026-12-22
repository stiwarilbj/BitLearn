import test from 'node:test'
import assert from 'node:assert/strict'
import { language, isLanguage, courseOf, isLast } from '../src/courses.ts'
import { labMenu, languageLinks, labByUnit } from '../src/llm/course.ts'
import {
  nums,
  sum,
  dot,
  rotate,
  softmax,
  merge,
  truncate,
  sample,
  showKey,
  advice,
} from '../src/llm/model.ts'
import { trainCopy, copyHead, copyRead, forward, bpe, fit, memory } from '../src/llm/math.ts'
import { empty, validate } from '../src/progress.ts'

const { lessons, units } = language
const near = (actual, expected, eps = 1e-10) =>
  assert.ok(Math.abs(actual - expected) < eps, actual + ' differs from ' + expected)
test('16 LLM units each contain seven explorations and a final challenge', () => {
  assert.equal(lessons.length, 128)
  assert.equal(units.length, 16)
  assert.equal(new Set(labMenu.map(([k]) => k)).size, 7)
  assert.equal(new Set(labByUnit).size, 7)
  for (const unique of [(l) => l.title, (l) => l.prompt, (l) => l.task[0]]) {
    assert.equal(new Set(lessons.map(unique)).size, 128)
  }
  for (const [u] of units.entries()) {
    assert.ok(labMenu[labByUnit[u]])
    assert.ok(languageLinks[u].every((i) => i > u && i < units.length))
    const rows = lessons.filter((l) => l.unit === u)
    assert.equal(rows.length, 8)
    assert.deepEqual(
      rows.map((l) => l.title.startsWith('Challenge ·')),
      nums(8).map((i) => i === 7),
    )
  }
  for (const [i, l] of lessons.entries()) {
    assert.ok(isLanguage(l))
    assert.equal(l.id, i + 273)
    assert.equal(courseOf(l.id), language)
    assert.equal(isLast(l.id), i === 127)
    assert.ok(l.minutes > 0 && l.minutes <= 10)
    assert.equal(new Set(l.choices).size, 3, l.title)
    assert.ok(l.hint && l.why && l.task[3])
    const d = l.demo
    assert.equal(l.task[2], d.key)
    assert.doesNotMatch(showKey(d), /undefined|NaN/)
    assert.ok(advice(d, ''))
    if (d.max) {
      assert.notEqual(d.start, +d.key, l.title)
      for (const x of [d.start, +d.key]) assert.ok(nums(d.max + 1).includes(x), l.title)
    } else {
      assert.ok(d.items.length <= 10)
      const ids = Array.from(d.key, Number)
      assert.equal(new Set(ids).size, ids.length)
      assert.ok(
        ids.every((i) => d.items[i]),
        l.title,
      )
      if (d.mode === 'order') assert.equal(ids.length, d.items.length)
      else assert.equal([...ids].sort().join(''), d.key)
    }
  }
})
test('Each visualization renders finite, dimensionally consistent data at every setting', () => {
  const shapes = new Set()
  for (const { demo: d, title } of lessons) {
    for (const x of nums(d.max + 1)) {
      const f = d.view(x)
      shapes.add(f.kind)
      const where = title + ' at ' + x
      assert.doesNotMatch(JSON.stringify(f), /NaN|Infinity/, where)
      const values = f.v ?? f.data?.flat() ?? f.points?.flat() ?? []
      assert.ok(
        values.every((v) => v === null || Number.isFinite(v)),
        where,
      )
      if (f.labels && f.v) assert.equal(f.v.length, f.labels.length, where)
      if (f.kind === 'fan') {
        near(sum(f.v), 1)
        assert.ok(f.labels[f.q])
        assert.ok(f.v.every((v) => v >= 0 && v <= 1))
      }
      if (f.kind === 'heat') {
        assert.equal(f.data.length, f.rows.length, where)
        assert.ok(
          f.data.every((r) => r.length === f.labels.length),
          where,
        )
      }
      if (f.kind === 'plane') assert.equal(f.points.length, f.labels.length, where)
      if (f.kind === 'curve') assert.ok(Number.isFinite(f.v[f.i]), where)
      if (f.kind === 'ribbon')
        assert.ok(
          f.hot.every((i) => f.labels[i] !== undefined),
          where,
        )
      if (f.kind === 'budget') assert.ok(f.cap > 0 && f.v.every((v) => v >= 0), where)
    }
  }
  assert.equal(shapes.size, 7)
})
test('Backups preserve all language answers and reject impossible controls', () => {
  const progress = empty()
  for (const l of lessons) progress.work[l.id] = { at: l.id, step: 1, answer: l.demo.key }
  const copy = validate(JSON.parse(JSON.stringify(progress)))
  assert.equal(copy.work[400].answer, '245130')
  for (const l of lessons) assert.equal(copy.work[l.id].answer, l.demo.key)
  for (const [id, answer] of [
    [273, '5'],
    [273, '000'],
    [400, '122'],
    [400, '8'],
    [400, 'x'],
  ]) {
    assert.throws(() => validate({ ...progress, work: { [id]: { step: 1, at: 1, answer } } }))
  }
})
test('Stable softmax, joint rotations and deterministic top-k and nucleus boundaries', () => {
  const weights = softmax([10000, 9999, -Infinity])
  near(weights[0], 1 / (1 + Math.exp(-1)))
  assert.equal(weights[2], 0)
  near(sum(weights), 1)
  assert.ok(softmax([2, 1], 0.25)[0] > softmax([2, 1], 2)[0])
  near(dot(rotate(2, 1, 0.37), rotate(3, 4, 0.37)), 10)
  const v = [0.5, 0.3, 0.15, 0.05]
  assert.deepEqual(truncate(v, 4, 0.8), [0.625, 0.3 / 0.8, 0, 0])
  assert.equal(truncate(v, 4, 0.81).filter(Boolean).length, 3)
  assert.deepEqual(truncate([0.1, 0.3, 0.6], 1), [0, 0, 1])
  assert.equal(sample(v, 0.5), 1)
  assert.equal(sample(v, 0.8), 2)
})
test('Causal single-head decoder preserves prefix states and mixes only visible values', () => {
  const a = forward([0, 1, 2]),
    b = forward([0, 1, 4])
  assert.deepEqual(a.final.slice(0, 2), b.final.slice(0, 2))
  assert.notDeepEqual(a.prob, b.prob)
  for (const [i, row] of a.weights.entries()) {
    near(sum(row), 1)
    for (const [j, w] of row.entries()) {
      if (j > i) assert.equal(w, 0)
      else near(a.scores[i][j], dot(a.q[i], a.k[j]) / Math.sqrt(3))
    }
  }
  assert.deepEqual(a.mix[0], a.v[0])
  const m = forward([0, 1])
  near(sum(m.prob), 1)
  near(m.prob[4], 0.5886, 5e-5)
  assert.deepEqual(forward([0, 1], 0).residual, m.h)
})
test('BPE learns frequent pairs, replays merges on new text and respects word boundaries', () => {
  const b = bpe('low lower low lowest', 'lower low!', 4)
  assert.deepEqual(b.rules, ['l + o → lo', 'lo + w → low', 'low + e → lowe', 'lowe + r → lower'])
  assert.deepEqual(b.encoded, [['lower'], ['low', '!']])
  assert.deepEqual(merge(['a', 'a', 'a'], 'a', 'a'), ['aa', 'a'])
  assert.equal(bpe('a b a b', 'ab', 5).rules.length, 0)
  assert.deepEqual(bpe('🦊🦊', '🦊', 0).words, [['🦊', '🦊']])
})
test('Bigram training follows the full-batch gradient and learns the supplied frequencies', () => {
  const init = fit(0, 1, 0)
  near(init.history[0], Math.log(4))
  near(init.gradient[0][1], -4 / 24)
  near(fit(0, 1, 1).logits[0][1], 4 / 24)
  const a = fit(0, 1, 40),
    b = fit(1, 1, 40),
    c = fit(2, 1, 40)
  assert.equal(a.history.length, 41)
  assert.ok(a.history.every((loss, i) => !i || loss < a.history[i - 1]))
  assert.ok(a.prob[0][1] > a.prob[0][2])
  near(a.prob[0][1], b.prob[0][2])
  near(c.prob[0][1], c.prob[0][2])
  for (const row of a.gradient) near(sum(row), 0)
})
test('KV cache in MiB includes keys and values at every layer and request', () => {
  assert.equal(memory(16, 4, 64, 2, 4096, 1), 64)
  assert.equal(memory(16, 4, 64, 2, 4096, 4), 256)
})

test('Attention gradients agree with finite differences and training transfers to reassigned values', () => {
  const trained = trainCopy(24, 4, 3)
  const w = trained.weights.map((row) => [...row])
  const h = 1e-5
  for (const i of nums(3))
    for (const j of nums(3)) {
      w[i][j] += h
      const plus = copyHead(w, 3).loss
      w[i][j] -= 2 * h
      const minus = copyHead(w, 3).loss
      w[i][j] += h
      near((plus - minus) / (2 * h), trained.gradient[i][j], 1e-8)
    }
  for (const i of nums(3)) {
    const original = copyRead(trained.attention, i, [0, 1, 2], [0, 1, 2])
    const swapped = copyRead(trained.attention, i, [2, 0, 1], [1, 2, 0])
    assert.ok(original.output[i] > 0.9)
    near(sum(swapped.output), 1)
    near(swapped.output[(i + 1) % 3], original.output[i])
  }
  const excluded = trainCopy(24, 4, 2)
  near(excluded.attention[2][2], 1 / 3)
  assert.ok(excluded.attention[0][0] > 0.9)
})
