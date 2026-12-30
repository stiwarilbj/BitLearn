// Deliberately small, editable examples. Keep original offsets separate from normalized tokens.
export function spans(input: string) {
  const encoder = new TextEncoder()
  return Array.from(input.matchAll(/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}]+)*|[^\s]/gu), (m) => {
    const before = input.slice(0, m.index)
    const byte = encoder.encode(before).length
    return {
      word: m[0],
      start: before.length,
      end: before.length + m[0].length,
      byte,
      stop: byte + encoder.encode(m[0]).length,
    }
  })
}
const words = (str: string) => spans(str.normalize('NFC').toLowerCase()).map((m) => m.word)
export function nextWords(source: string, prefix: string, alpha: number) {
  const sequences = source
    .split('\n')
    .map(words)
    .filter((s) => s.length)
  const vocab = new Set(sequences.flat().concat('∎'))
  const context = words(prefix)
  const counts = new Map<string, number>()
  let n = 0
  for (const line of sequences)
    for (const [i, w] of [...line, '∎'].entries()) {
      if (i < context.length || !context.every((term, j) => line[i - context.length + j] === term))
        continue
      counts.set(w, (counts.get(w) ?? 0) + 1)
      n++
    }
  return Array.from(vocab, (w) => {
    const hits = counts.get(w) ?? 0
    return { w, hits, p: n + alpha * vocab.size ? (hits + alpha) / (n + alpha * vocab.size) : 0 }
  }).sort((a, b) => b.hits - a.hits)
}
export function route(message: string, refunds: string, changes: string) {
  const one = words(refunds),
    two = words(changes)
  const vocab = new Set([...one, ...two])
  function chance(word: string, bag: string[]) {
    return (1 + bag.filter((w) => w === word).length) / (bag.length + vocab.size)
  }
  const evidence = words(message).map((w) => ({
    w,
    score: vocab.has(w) ? Math.log(chance(w, one) / chance(w, two)) : 0,
  }))
  const total = evidence.reduce((s, t) => s + t.score, 0)
  return { evidence, total, refund: 1 / (1 + Math.exp(-total)) }
}
// Two hidden tags N and V. A learner sets the local weights, then sees both backpointers.
export function tag(weights: number[], switching: number) {
  let scores = [0.5, 0.5]
  const steps = weights.map((w, i) => {
    const round = [w, 1 - w].map((emission) => {
      return { emission, best: 0, parent: -1 }
    })
    for (const [tag, state] of round.entries()) {
      const options = scores.map(
        (prev, j) => prev * (!i ? 1 : j === tag ? 1 - switching : switching) * state.emission,
      )
      state.best = Math.max(...options)
      if (i) state.parent = options.indexOf(state.best)
    }
    scores = round.map((s) => s.best)
    return round
  })
  const path: number[] = []
  let at = Number(scores[1] > scores[0])
  for (let i = steps.length - 1; i >= 0; i--) {
    path[i] = at
    at = steps[i][at].parent
  }
  return { steps, path, score: Math.max(...scores) }
}
export function interpret(context: string) {
  const evidence = words(context)
  const prototypes = [
    ['river', 'water', 'river', 'bridge', 'shore', 'boat'],
    ['finance', 'cash', 'loan', 'credit', 'money', 'deposit'],
  ]
  return prototypes.map(([label, ...terms]) => {
    const shared = terms.filter((t) => evidence.includes(t))
    const similarity = shared.length / Math.sqrt(Math.max(1, new Set(evidence).size) * terms.length)
    return { label, terms, shared, similarity }
  })
}
export const phrase = ['the', 'train', 'passed', 'the', 'bridge', 'near', 'it']
// Two hand-set features per token keep each attention weight reproducible.
export const keys = [
  [0, 0],
  [2, 1],
  [0, 1],
  [0, 0],
  [1, 2],
  [0, 1],
  [1, 1],
]
export function attend(index: number, temperature: number, masked: boolean, focus: number) {
  const [x, y] = keys[index]
  const logits = keys.map(([u, v], i) =>
    masked && i > index ? -Infinity : ((x + focus) * u + y * v) / Math.sqrt(2),
  )
  const max = Math.max(...logits)
  const raw = logits.map((s) => Math.exp((s - max) / temperature))
  const total = raw.reduce((s, v) => s + v, 0)
  return raw.map((v, i) => ({ word: phrase[i], logit: logits[i], weight: v / total }))
}
export function decode(width: number, first: number, follow: number) {
  const openings = [
    { word: 'take', p: first },
    { word: 'catch', p: 1 - first },
  ]
  const live = [...openings].sort((a, b) => b.p - a.p).slice(0, width)
  const branches = openings.flatMap((o, i) => {
    const p = i ? 0.9 : follow
    return ['the train', 'a cab'].map((tail, j) => ({
      line: o.word + ' ' + tail,
      p: o.p * (j ? 1 - p : p),
      active: live.includes(o),
    }))
  })
  const ranked = [...branches].sort((a, b) => b.p - a.p)
  return { branches, openings, chosen: ranked.find((o) => o.active)!, best: ranked[0] }
}
export function passages(question: string, doc: string) {
  const terms = (s: string) =>
    new Set(
      words(s).filter(
        (w) =>
          /[\p{L}\p{N}]/u.test(w) &&
          !['what', 'where', 'when', 'the', 'is', 'a', 'at', 'for', 'does'].includes(w),
      ),
    )
  const query = terms(question)
  return (doc.match(/[^.!?\n]+[.!?]?/gu) ?? [])
    .map((line) => {
      const tokens = terms(line),
        common = Array.from(query).filter((w) => tokens.has(w))
      return {
        line: line.trim(),
        common,
        score: common.length / Math.max(1, tokens.size + query.size - common.length),
      }
    })
    .filter((hit) => hit.line)
    .sort((a, b) => b.score - a.score)
}
export const queues = [
  [9, 8, -7, 6, -5, 4, -3, -2],
  [-9, 8, 7, -6, 5, -4, 3, -1],
]
export function audit(scores: number[], cut: number) {
  const hits = scores.filter((s) => s >= cut && s > 0).length,
    misses = scores.filter((s) => s > 0 && s < cut).length
  const alarms = scores.filter((s) => s < 0 && -s >= cut).length
  return {
    hits,
    misses,
    alarms,
    correct: scores.length - hits - misses - alarms,
    f1: (2 * hits) / Math.max(1, 2 * hits + alarms + misses),
  }
}
