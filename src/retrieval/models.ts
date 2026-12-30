export const archive = `Blue moon atlas
A blue winter moon over the observatory
Moon maps and blue filters
Blue sky through a telescope
Moon moon moon in a field guide to lunar eclipses
Telescope repair and star maps`
export const tokens = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
export const modes = ['Any', 'All', 'Phrase'] as const
export type Mode = (typeof modes)[number]
export function indexText(text: string) {
  const docs = text
    .split('\n')
    .filter((s) => s.trim())
    .map(tokens)
    .filter((list) => list.length)
  const postings = new Map<string, Map<number, number[]>>()
  docs.forEach((words, id) =>
    words.forEach((word, i) => {
      const list = postings.get(word) ?? new Map<number, number[]>()
      const positions = list.get(id) ?? []
      positions.push(i + 1)
      list.set(id, positions)
      postings.set(word, list)
    }),
  )
  const average = docs.reduce((s, t) => s + t.length, 0) / (docs.length || 1)
  return { docs, postings, average }
}
// Each successive term must fall inside the previous term’s forward window.
function phrase(lists: number[][], extra: number) {
  let starts = lists[0] ?? []
  for (const ends of lists.slice(1)) {
    let i = 0
    starts = ends.filter((end) => {
      while (i < starts.length && starts[i] < end - extra - 1) i++
      return starts[i] < end
    })
    if (!starts.length) return false
  }
  return starts.length > 0
}
export function retrieve(
  index: ReturnType<typeof indexText>,
  query: string,
  mode: Mode,
  extra: number,
  k1 = 1.2,
  b = 0.75,
) {
  const { docs, postings, average } = index
  const words = tokens(query)
  const terms = Array.from(new Set(words)).map((word) => {
    const list = postings.get(word) ?? new Map<number, number[]>()
    return { word, list, idf: Math.log((docs.length + 1) / (list.size + 0.5)) }
  })
  const hits = docs
    .flatMap((doc, id) => {
      const lists = words.map((word) => postings.get(word)?.get(id) ?? [])
      if (
        !words.length ||
        !(mode === 'Phrase'
          ? phrase(lists, extra)
          : mode === 'All'
            ? lists.every((v) => v.length)
            : lists.some((v) => v.length))
      )
        return []
      const scale = k1 * (1 - b + (b * doc.length) / average)
      const parts = terms.map(({ list, idf }) => {
        const tf = list.get(id)?.length ?? 0
        return tf ? (idf * tf * (k1 + 1)) / (tf + scale) : 0
      })
      return [{ id, doc, parts, scale, score: parts.reduce((a, v) => a + v, 0) }]
    })
    .sort((a, b) => b.score - a.score || a.id - b.id)
  return { terms, hits }
}

export const routes = [[1, 2], [2], [0], [0, 2]]
export function jump(links: number[][], mass: number[], damping: number) {
  const n = links.length
  const next = mass.map(() => (1 - damping) / n)
  links.forEach((row, i) => {
    const share = (damping * mass[i]) / (row.length || n)
    if (row.length) row.forEach((j) => (next[j] += share))
    else next.forEach((_, j) => (next[j] += share))
  })
  return next
}
export function evaluate(grades: number[], cut: number) {
  const gains = (items: number[]) =>
    items.map((g, i) => (i < cut ? (2 ** g - 1) / Math.log2(i + 2) : 0))
  const sum = (vs: number[]) => vs.reduce((a, b) => a + b, 0)
  const ideal = grades.slice().sort((a, b) => b - a)
  const parts = gains(grades),
    best = gains(ideal)
  const total = grades.filter(Boolean).length
  let found = 0,
    ap = 0
  grades.slice(0, cut).forEach((g, i) => {
    if (g) ap += ++found / (i + 1)
  })
  return {
    parts,
    best,
    ideal,
    precision: found / cut,
    recall: total ? found / total : 0,
    ap: total ? ap / total : 0,
    ndcg: sum(parts) / (sum(best) || 1),
  }
}
export const trace = 'ABACABADAB'
export function replay(sequence: string, capacity: number) {
  const queue: string[] = []
  let hits = 0
  return Array.from(sequence, (key) => {
    const index = queue.indexOf(key)
    if (index !== -1) {
      queue.splice(index, 1)
      hits++
    }
    queue.push(key)
    const evicted = queue.length > capacity ? queue.shift() : undefined
    return { key, hit: index !== -1, hits, queue: queue.slice(), evicted }
  })
}

// First row and column compare a prefix with the empty string.
export function editTable(typed: string, target: string) {
  const a = Array.from(typed),
    b = Array.from(target)
  const costs = [Array.from({ length: b.length + 1 }, (_, j) => j)]
  a.forEach((char, i) => {
    const row = [i + 1]
    b.forEach((other, j) =>
      row.push(Math.min(row[j] + 1, costs[i][j + 1] + 1, costs[i][j] + Number(char !== other))),
    )
    costs.push(row)
  })
  return costs
}
export function suggest(index: ReturnType<typeof indexText>, query: string) {
  const terms = tokens(query)
  const position = terms.findIndex((t) => !index.postings.has(t))
  if (position < 0) return
  const missing = terms[position]
  if (Array.from(missing).length < 3) return
  let best = '',
    cost = 3
  for (const word of index.postings.keys()) {
    if (Math.abs(Array.from(word).length - Array.from(missing).length) >= cost) continue
    const distance = editTable(missing, word).at(-1)!.at(-1)!
    if (distance < cost) {
      best = word
      cost = distance
    }
  }
  if (!best) return
  terms[position] = best
  return { missing, best, cost, query: terms.join(' ') }
}

export function intersect(a: number[], b: number[]) {
  const common: number[] = [],
    steps = []
  let i = 0,
    j = 0
  while (i < a.length && j < b.length) {
    const x = a[i],
      y = b[j]
    if (x === y) common.push(x)
    steps.push({ i, j, common: common.slice() })
    if (x <= y) i++
    if (y <= x) j++
  }
  return steps
}
