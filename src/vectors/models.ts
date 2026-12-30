export type Point = readonly [number, number]
export const metrics = ['L2', 'Cosine', 'Dot'] as const
export type Metric = (typeof metrics)[number]
export const letter = (id: number) => String.fromCharCode(65 + id)
export const catalog: Point[] = [
  [9, 12],
  [25, 23],
  [42, 9],
  [56, 18],
  [71, 7],
  [89, 23],
  [16, 43],
  [32, 53],
  [44, 36],
  [63, 43],
  [79, 54],
  [92, 36],
]
export const centers: Point[] = [
  [25, 15],
  [75, 15],
  [25, 45],
  [75, 45],
]
export const distance = ([x, y]: Point, [u, v]: Point) => Math.hypot(x - u, y - v)
export function score(q: Point, p: Point, mode: Metric) {
  if (mode === 'L2') return distance(q, p)
  const dot = q[0] * p[0] + q[1] * p[1]
  if (mode === 'Dot') return dot
  const divisor = Math.hypot(...q) * Math.hypot(...p)
  if (!divisor) throw new Error('A zero vector has no direction')
  return dot / divisor
}
function rank(q: Point, points: Point[], mode: Metric, ids = points.map((_, id) => id)) {
  const direction = mode === 'L2' ? 1 : -1
  return ids
    .map((id) => ({ id, value: score(q, points[id], mode) }))
    .sort((a, b) => direction * (a.value - b.value) || a.id - b.id)
}
export type Hit = ReturnType<typeof rank>[number]
export const recall = (gold: Hit[], hits: Hit[]) =>
  gold.filter((g) => hits.some((h) => g.id === h.id)).length / gold.length
export const lists = catalog.map((p) => rank(p, centers, 'L2')[0].id)
export function search(q: Point, mode: Metric, k: number, probes: number) {
  const open = rank(q, centers, 'L2')
    .slice(0, probes)
    .map((h) => h.id)
  const ids = lists.flatMap((cell, i) => (open.includes(cell) ? [i] : []))
  const exact = rank(q, catalog, mode).slice(0, k),
    found = rank(q, catalog, mode, ids).slice(0, k)
  return { open, ids, exact, found, recall: recall(exact, found) }
}
export function rounding(q: Point, bits: number, pool: number) {
  const levels = 2 ** bits - 1
  const decoded = catalog.map(([x, y]): Point => [
    (Math.round((x * levels) / 100) * 100) / levels,
    (Math.round((y * levels) / 60) * 60) / levels,
  ])
  const approx = rank(q, decoded, 'L2')
  const exact = rank(q, catalog, 'L2')
  const reranked = rank(
    q,
    catalog,
    'L2',
    approx.slice(0, pool).map((h) => h.id),
  )
  return { decoded, approx, exact, reranked, recall: recall(exact.slice(0, 3), reranked.slice(0, 3)) }
}
// Two hand-built proximity layers. The long path around C needs a second candidate.
export const nodes: Point[] = [
  [8, 12],
  [26, 15],
  [54, 13],
  [12, 44],
  [35, 41],
  [56, 51],
  [73, 36],
  [89, 14],
  [91, 48],
]
export const edges = [
  [0, 1],
  [1, 2],
  [0, 3],
  [3, 4],
  [1, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [6, 8],
  [7, 8],
]
export const upperEdges = [
  [0, 4],
  [4, 6],
]
export function graph(q: Point, ef: number, upper: boolean, entry: number) {
  const seen = new Set<number>()
  function cost(i: number) {
    seen.add(i)
    return distance(q, nodes[i])
  }
  const byDistance = (a: number, b: number) => cost(a) - cost(b) || a - b
  const adjacent = (edges: number[][], i: number) =>
    edges.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : []))
  const frames: {
    layer: string
    expanded: number
    seen: number[]
    frontier: number[]
    kept: number[]
  }[] = []
  const record = (layer: string, expanded: number, frontier: number[], kept: number[]) =>
    frames.push({ layer, expanded, seen: [...seen], frontier: [...frontier], kept: [...kept] })
  let start = entry
  cost(start)
  if (upper)
    while (true) {
      const next = adjacent(upperEdges, start)
      for (const id of next) cost(id)
      const winner = [start, ...next].sort(byDistance)[0]
      record('Upper', start, next, [winner])
      if (winner === start) break
      start = winner
    }
  const known = new Set([start]),
    frontier = [start],
    kept = [start]
  while (frontier.length) {
    const node = frontier.sort(byDistance).shift()!
    if (kept.length === ef && cost(node) > cost(kept[ef - 1])) break
    for (const id of adjacent(edges, node)) {
      if (known.has(id)) continue
      known.add(id)
      if (cost(id) < cost(kept.at(-1)!) || kept.length < ef) {
        frontier.push(id)
        kept.push(id)
        kept.sort(byDistance).splice(ef)
      }
    }
    record('Base', node, frontier.sort(byDistance), kept)
  }
  return { frames, winner: kept[0], exact: rank(q, nodes, 'L2')[0].id }
}
// Rank positions are supplied by two fictional retrievers, then filtered and fused here.
export const passages = [
  ['Charger', 'EN', 'Battery stays empty'],
  ['Charger', 'EN', 'Socket inspection'],
  ['Reset', 'FR', 'E42 · redémarrer'],
  ['Sensor', 'EN', 'E24 · low current'],
  ['Cable', 'FR', 'E42 · câble'],
  ['Battery', 'FR', 'Batterie vide'],
  ['Display', 'EN', 'E42 · blank screen'],
  ['Reset', 'FR', 'E42 · mise à jour'],
]
const dense = [0, 1, 3, 5, 2, 4, 6, 7],
  words = [6, 2, 7, 4, 3, 0]
export function hybrid(french: boolean, pre: boolean, depth: number, offset: number, unique: boolean) {
  const eligible = (i: number) => !french || passages[i][1] === 'FR'
  const prefix = (a: number[]) => (pre ? a.filter(eligible) : a).slice(0, depth)
  const vector = prefix(dense),
    lexical = prefix(words)
  const credit = (a: number[], i: number) => (a.includes(i) ? 1 / (offset + a.indexOf(i) + 1) : 0)
  const all = Array.from(new Set([...vector, ...lexical]))
    .filter(eligible)
    .map((id) => {
      const v = credit(vector, id),
        w = credit(lexical, id)
      return { id, v, w, total: v + w }
    })
    .sort((a, b) => b.total - a.total || a.id - b.id)
  const found = unique
    ? all.filter(({ id }, i) => all.findIndex((h) => passages[h.id][0] === passages[id][0]) === i)
    : all
  return { vector, lexical, found, eligible }
}
export type Revision = { version: number; deleted: boolean }
export type Store = {
  events: Revision[]
  offset: number
  visible: Revision
  rows: number
  snapshot?: { offset: number; visible: Revision; rows: number }
}
export const initial: Store = {
  events: [],
  offset: 0,
  visible: { version: 1, deleted: false },
  rows: 1,
}
export const actions = [
  'Publish edit',
  'Delete guide',
  'Late copy of v1',
  'Apply next',
  'Compact',
  'Snapshot',
  'Restore',
  'Replay log',
] as const
export type Action = (typeof actions)[number]
export function update(s: Store, action: Action): Store {
  switch (action) {
    case 'Publish edit':
    case 'Delete guide':
    case 'Late copy of v1': {
      const version =
        action === 'Late copy of v1'
          ? 1
          : Math.max(s.visible.version, ...s.events.map((e) => e.version)) + 1
      return { ...s, events: [...s.events, { version, deleted: action === 'Delete guide' }] }
    }
    case 'Apply next': {
      const e = s.events[s.offset]
      if (!e) return s
      const fresh = e.version > s.visible.version
      return {
        ...s,
        offset: s.offset + 1,
        visible: fresh ? e : s.visible,
        rows: s.rows + Number(fresh && !e.deleted),
      }
    }
    case 'Compact':
      return { ...s, rows: s.visible.deleted ? 0 : 1 }
    case 'Snapshot':
      return { ...s, snapshot: { offset: s.offset, visible: s.visible, rows: s.rows } }
    case 'Restore':
      return { ...s, ...s.snapshot }
    case 'Replay log': {
      let copy = s
      while (copy.offset < copy.events.length) copy = update(copy, 'Apply next')
      return copy
    }
  }
}
export const latest = (s: Store) =>
  s.events.reduce((head, e) => (head.version < e.version ? e : head), s.visible)
