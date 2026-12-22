import { dot, merge, nums, softmax, sum } from './model.ts'
export const vocabulary = ['the', 'cat', 'dog', 'runs', 'sits', 'END']
export const embeddings = [
  [1, -0.2, 0],
  [0, 1, 0.4],
  [0, 1, -0.6],
  [-0.6, 0.7, -0.9],
  [-0.6, 0.7, 0.9],
  [-1, -0.9, 0],
]
export const queryW = [
  [0, 1, 0],
  [1, 0, 0],
  [0, 0, 1],
]
export const keyW = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]
export const valueW = [
  [0, 1, 0],
  [0, 0, 1],
  [1, 0, 0],
]
export const upW = [
  [1, -1, 0],
  [-1, 1, 0],
  [0, 0, 1],
  [0, 0, -1],
]
export const downW = [
  [0, -0.6, 0, 0],
  [0.35, 0, -0.8, -0.8],
  [0, 0, 0.4, -0.4],
]
const project = (x: number[], w: number[][]) => w.map((row) => dot(row, x))
const add = (a: number[], b: number[]) => a.map((x, i) => x + b[i])
function rms(x: number[]) {
  const d = Math.sqrt(dot(x, x) / x.length + 1e-5)
  return x.map((v) => v / d)
}
// Column-vector convention. A single pre-norm block with identity output
// projection, sinusoidal features and an untied output head.
export const outputW = [
  [0, -1, 0],
  [1, 0.25, 0.35],
  [1, 0.25, -0.35],
  [0, 1, -1],
  [0, 1, 1],
  [-1, -0.7, 0],
]
export function forward(ids: number[], strength = 1) {
  const tokens = ids.map((i) => vocabulary[i])
  const positions = ids.map((_, i) => [0.2 * Math.cos(i), 0, 0.2 * Math.sin(i)])
  const h = ids.map((id, i) => add(embeddings[id], positions[i]))
  const norm = h.map(rms)
  const q = norm.map((v) => project(v, queryW)),
    k = norm.map((v) => project(v, keyW)),
    v = norm.map((x) => project(x, valueW))
  const scores = q.map((row, i) =>
    k.map((source, j) => (j <= i ? dot(row, source) / Math.sqrt(3) : -Infinity)),
  )
  const weights = scores.map((row) => softmax(row))
  const mix = weights.map((row) => nums(3).map((j) => sum(row.map((a, i) => a * v[i][j]))))
  const residual = h.map((row, i) =>
    add(
      row,
      mix[i].map((n) => n * strength),
    ),
  )
  const expanded = residual.map((row) => project(rms(row), upW).map((x) => Math.max(0, x)))
  const final = residual.map((row, i) => add(row, project(expanded[i], downW)))
  const last = rms(final[final.length - 1])
  const logits = project(last, outputW)
  return {
    tokens,
    positions,
    h,
    norm,
    q,
    k,
    v,
    scores,
    weights,
    mix,
    residual,
    expanded,
    final,
    last,
    logits,
    prob: softmax(logits),
  }
}

export function bpe(corpus: string, input: string, steps: number) {
  // Treat whitespace as word boundaries in this deliberately small BPE.
  let words = corpus
    .trim()
    .split(/\s+/u)
    .map((w) => Array.from(w))
  let encoded = input
    .trim()
    .split(/\s+/u)
    .map((w) => Array.from(w))
  const rules: string[] = []
  for (let i = 0; ; i++) {
    const counts = new Map<string, { pair: [string, string]; count: number }>()
    for (const w of words)
      for (let j = 1; j < w.length; j++) {
        const pair: [string, string] = [w[j - 1], w[j]]
        const id = JSON.stringify(pair)
        counts.set(id, { pair, count: (counts.get(id)?.count ?? 0) + 1 })
      }
    const top = [...counts.values()].sort((a, b) => b.count - a.count)
    if (!top.length || i >= steps) return { words, encoded, rules, top }
    const [a, b] = top[0].pair
    rules.push(a + ' + ' + b + ' → ' + a + b)
    words = words.map((w) => merge(w, a, b))
    encoded = encoded.map((w) => merge(w, a, b))
  }
}

const trainSets = [
  [
    [0, 6, 2, 0],
    [0, 0, 0, 6],
    [0, 0, 0, 2],
    [8, 0, 0, 0],
  ],
  [
    [0, 2, 6, 0],
    [0, 0, 0, 2],
    [0, 0, 0, 6],
    [8, 0, 0, 0],
  ],
  [
    [0, 4, 4, 0],
    [0, 0, 0, 4],
    [0, 0, 0, 4],
    [8, 0, 0, 0],
  ],
]
export function fit(set: number, rate: number, steps: number) {
  const counts = trainSets[set],
    n = sum(counts.flat())
  const logits = counts.map((row) => row.map(() => 0))
  const history: number[] = []
  for (let step = 0; ; step++) {
    const prob = logits.map((row) => softmax(row))
    const loss = -sum(counts.map((row, i) => sum(row.map((v, j) => v * Math.log(prob[i][j]))))) / n
    history.push(loss)
    const gradient = counts.map((row, i) => row.map((v, j) => (sum(row) * prob[i][j] - v) / n))
    if (step === steps) return { counts, prob, history, logits, gradient }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) logits[i][j] -= rate * gradient[i][j]
  }
}
export function memory(
  layers: number,
  heads: number,
  width: number,
  bytes: number,
  context: number,
  batch: number,
) {
  return (2 * layers * heads * width * bytes * context * batch) / 2 ** 20
}

// Each one-hot input selects one row of the query projection. Keys are the
// three basis vectors. Values are a permutation of three one-hot outputs.
// Thus -log P(correct value) = -log attention[matching key].
export function copyHead(weights: number[][], examples: number) {
  const scale = Math.sqrt(3)
  const attention = weights.map((q) => softmax(q.map((w) => w / scale)))
  const loss = -sum(nums(examples).map((i) => Math.log(attention[i][i]))) / examples
  const gradient = attention.map((row, i) =>
    row.map((p, j) => (i < examples ? (p - Number(i === j)) / (examples * scale) : 0)),
  )
  return { attention, loss, gradient, weights }
}
export function trainCopy(steps: number, rate: number, examples: number) {
  let weights = nums(3).map(() => [0, 0, 0])
  const history: number[] = []
  for (let s = 0; ; s++) {
    const model = copyHead(weights, examples)
    history.push(model.loss)
    if (s === steps) return { ...model, history }
    weights = weights.map((row, i) => row.map((w, j) => w - rate * model.gradient[i][j]))
  }
}

export function copyRead(attention: number[][], query: number, keys: number[], values: number[]) {
  const weights = keys.map((k) => attention[query][k])
  const output = nums(3).map((i) => sum(keys.map((k, j) => weights[j] * Number(values[k] === i))))
  return { weights, output, target: values[query] }
}
