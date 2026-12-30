// Everything in the studio is fictional and local. Each item has mystery, travel and nature coordinates.
export const books = [
  { title: 'Night Key', tags: [9, 1, 0], pop: 92 },
  { title: 'Red Door', tags: [9, 0, 1], pop: 84 },
  { title: 'Last Clue', tags: [8, 2, 1], pop: 89 },
  { title: 'By Rail', tags: [1, 9, 1], pop: 77 },
  { title: 'Summits', tags: [0, 6, 7], pop: 73 },
  { title: 'Orchids', tags: [0, 0, 9], pop: 52 },
  { title: 'Ice Trail', tags: [5, 2, 7], pop: 61 },
  { title: 'Lost City', tags: [6, 7, 0], pop: 66 },
  { title: 'Wild Seas', tags: [1, 1, 8], pop: 74 },
  { title: 'Orbit', tags: [3, 7, 3], pop: 47 },
]
export const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0)
export const cosine = (a: number[], b: number[]) =>
  dot(a, b) / (Math.hypot(...a) * Math.hypot(...b) || 1)
export function rank(profile: number[], personal: number, pool: number, diversity: number) {
  const mix = profile.some(Boolean) ? personal / 100 : 0
  const candidates = books
    .map((b, id) => ({
      ...b,
      id,
      score: mix * cosine(profile, b.tags) + ((1 - mix) * b.pop) / 100,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, pool)
  const chosen: ((typeof candidates)[number] & { cost: number })[] = []
  while (chosen.length < 4 && candidates.length) {
    const next = candidates
      .map((c) => ({
        ...c,
        cost: (diversity / 100) * Math.max(0, ...chosen.map((d) => cosine(d.tags, c.tags))),
      }))
      .sort((a, b) => b.score - b.cost - (a.score - a.cost))[0]
    chosen.push(next)
    candidates.splice(
      candidates.findIndex((c) => c.id === next.id),
      1,
    )
  }
  return chosen
}
export function metrics(ids: number[], relevant: number[]) {
  const hits = ids.filter((id) => relevant.includes(id)).length
  const pairs = ids.flatMap((id, i) =>
    ids.slice(i + 1).map((k) => 1 - cosine(books[id].tags, books[k].tags)),
  )
  return {
    precision: hits / ids.length,
    recall: relevant.length ? hits / relevant.length : null,
    distance: pairs.reduce((x, y) => x + y, 0) / pairs.length,
  }
}

export const readers = ['You', 'Ari', 'Jo', 'Kai', 'Nia']
export const historySeed = [
  [1, 1, 0, 0, 0],
  [1, 1, 1, 0, 0],
  [1, 0, 0, 1, 0],
  [0, 0, 0, 1, 1],
  [0, 1, 0, 0, 1],
]
export function neighbors(matrix: number[][], shrink: number) {
  const [me, ...rest] = matrix
  const sims = rest.map((row) => {
    const shared = dot(me, row)
    const union = dot(me, me) + dot(row, row) - shared
    return ((shared / (union || 1)) * shared) / (shared + shrink || 1)
  })
  const unseen = me
    .map((v, i) => ({ i, v, parts: rest.map((r, j) => sims[j] * r[i]) }))
    .filter((x) => !x.v)
  return {
    sims,
    results: unseen
      .map((x) => ({ ...x, score: x.parts.reduce((a, b) => a + b, 0) }))
      .sort((a, b) => b.score - a.score),
  }
}

export const ratings = [
  [5, 4, 1, 0],
  [1, 2, 5, 4],
  [4, 0, 2, 1],
]
export const seedFactors = {
  users: [
    [0.45, 0.1],
    [-0.45, 0.25],
    [0.2, -0.3],
  ],
  items: [
    [0.35, -0.2],
    [0.1, -0.2],
    [-0.35, 0.3],
    [-0.1, 0.4],
  ],
}
export type Factors = typeof seedFactors
export function predict(f: Factors) {
  return f.users.map((u) => f.items.map((v) => 3 + dot(u, v)))
}
export function fit(f: Factors, rate: number, penalty: number, table = ratings) {
  const estimates = predict(f)
  const errors = table.map((row, i) => row.map((v, j) => (v ? v - estimates[i][j] : 0)))
  // Compute both gradients at the same factors. A zero rating is an unobserved entry.
  const users = f.users.map((row, i) =>
    row.map(
      (x, k) =>
        x +
        rate *
          (dot(
            errors[i],
            f.items.map((v) => v[k]),
          ) -
            penalty * x),
    ),
  )
  const items = f.items.map((row, j) =>
    row.map(
      (x, k) =>
        x +
        rate *
          (dot(
            errors.map((r) => r[j]),
            f.users.map((v) => v[k]),
          ) -
            penalty * x),
    ),
  )
  return { users, items }
}
export function rmse(f: Factors, table = ratings) {
  const estimates = predict(f)
  const squares = table.flatMap((row, i) =>
    row.flatMap((v, j) => (v ? [(v - estimates[i][j]) ** 2] : [])),
  )
  return Math.sqrt(squares.reduce((a, b) => a + b, 0) / squares.length)
}

// One independent, repeatable tape of potential rewards per visit. Both policies use the same tape.
export function trial(rounds: number, epsilon: number, challenger: number, seed: number) {
  let state = seed
  const rand = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
  const rates = [0.42, 0.28, challenger / 100],
    counts = [0, 0, 0],
    saves = [0, 0, 0]
  const trail = []
  let regret = 0
  for (let t = 0; t < rounds; t++) {
    const explore = rand() < epsilon / 100,
      draw = Math.floor(rand() * 3)
    const means = saves.map((s, i) => s / (counts[i] || 1))
    const arm = t < 3 ? t : explore ? draw : means.indexOf(Math.max(...means))
    const outcomes = rates.map((rate) => Number(rand() < rate))
    counts[arm]++
    saves[arm] += outcomes[arm]
    regret += Math.max(...rates) - rates[arm]
    trail.push({ arm, reward: outcomes[arm], regret, explore: t >= 3 && explore })
  }
  return { counts, saves, rates, trail, regret, total: saves.reduce((x, y) => x + y, 0) }
}
