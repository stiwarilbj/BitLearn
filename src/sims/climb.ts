import { dice, reseed } from './goal.ts'

// Landscapes with 61 places. A climber only feels the ground right next to it.
export type Land = 'one' | 'two' | 'many' | 'bumpy' | 'flat'
export const width = 61
export const ground = (land: Land) =>
  Array.from({ length: width }, (_, x) => {
    const bump = (at: number, high: number, wide: number) => high * Math.exp(-(((x - at) / wide) ** 2))
    const y =
      land === 'one'
        ? 8 + bump(38, 86, 15)
        : land === 'two'
          ? 6 + bump(13, 50, 8) + bump(45, 88, 9)
          : land === 'flat'
            ? 12 + bump(12, 34, 6) + bump(50, 84, 5)
            : land === 'bumpy'
              ? 14 + bump(41, 70, 17) + 7 * Math.sin(x * 1.05 + 2.3)
              : 10 +
                bump(6, 30, 4) +
                bump(17, 52, 4.5) +
                bump(29, 38, 4) +
                bump(41, 88, 4.5) +
                bump(54, 60, 4)
    return Math.round(y * 10) / 10
  })
export type Way = 'climb' | 'restart' | 'cool'
export type Climb = {
  at: number
  steps: number
  tries: number
  heat: number
  best: number
  stuck: boolean
  trail: number[]
  seed: number
}
export const camp = (at: number, heat = 0): Climb => ({
  at,
  steps: 0,
  tries: 1,
  heat,
  best: at,
  stuck: false,
  trail: [at],
  seed: 5,
})
export function climb(c: Climb, land: number[], way: Way, reach: number, cooling: number): Climb {
  const roll = dice(c.seed)
  let { at, tries, heat, stuck } = c
  const near = []
  for (let d = -reach; d <= reach; d++) if (d && land[at + d] !== undefined) near.push(at + d)
  if (way === 'cool') {
    // A random neighbor. Better ones are always taken, and worse ones only while it's warm.
    const to = near[Math.floor(roll() * near.length)]
    const loss = land[at] - land[to]
    if (loss <= 0 || roll() < Math.exp(-loss / Math.max(heat, 0.01))) at = to
    heat *= 1 - cooling
    stuck = heat < 0.3 && near.every((n) => land[n] <= land[at])
  } else {
    const up = near.reduce((a, b) => (land[b] > land[a] ? b : a), at)
    if (up !== at) at = up
    else if (way === 'restart') {
      at = Math.floor(roll() * width)
      tries++
    } else stuck = true
  }
  return {
    at,
    tries,
    heat,
    stuck,
    steps: c.steps + 1,
    best: land[at] > land[c.best] ? at : c.best,
    trail: [...c.trail, at].slice(-24),
    seed: reseed(c.seed),
  }
}

// Round trips through a few cities
export type Spot = [x: number, y: number]
export function scatter(n: number, seed: number): Spot[] {
  const roll = dice(seed),
    out: Spot[] = []
  while (out.length < n) {
    const p: Spot = [Math.round(20 + roll() * 320), Math.round(18 + roll() * 184)]
    if (out.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 38)) out.push(p)
  }
  return out
}
const gap = (a: Spot, b: Spot) => Math.hypot(a[0] - b[0], a[1] - b[1])
export const trip = (s: Spot[], tour: number[]) =>
  tour.reduce((sum, c, i) => sum + gap(s[c], s[tour[(i + 1) % tour.length]]), 0)
export function nearest(s: Spot[]) {
  const tour = [0]
  while (tour.length < s.length) {
    const here = s[tour.at(-1)!]
    const left = s.map((_, i) => i).filter((i) => !tour.includes(i))
    tour.push(left.reduce((a, b) => (gap(here, s[b]) < gap(here, s[a]) ? b : a)))
  }
  return tour
}
// Turn the piece from i to k around. That's the smallest change that removes a crossing.
export const turn = (tour: number[], i: number, k: number) => [
  ...tour.slice(0, i),
  ...tour.slice(i, k + 1).reverse(),
  ...tour.slice(k + 1),
]
export function untangle(s: Spot[], tour: number[]) {
  let best = tour,
    length = trip(s, tour) - 1e-6
  for (let i = 1; i < tour.length; i++)
    for (let k = i + 1; k < tour.length; k++) {
      const t = turn(tour, i, k),
        l = trip(s, t)
      if (l < length) [best, length] = [t, l]
    }
  return best
}
export function crossings(s: Spot[], tour: number[]) {
  const n = tour.length
  const side = (a: Spot, b: Spot, c: Spot) =>
    Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]))
  let count = 0
  for (let i = 0; i < n; i++)
    for (let k = i + 2; k < n; k++) {
      if (!i && k === n - 1) continue
      const [a, b, c, d] = [tour[i], tour[i + 1], tour[k], tour[(k + 1) % n]].map((x) => s[x])
      if (side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b)) count++
    }
  return count
}
// Shake hard at first and then less and less.
export function cool(s: Spot[], tour: number[], rounds: number, seed: number) {
  const roll = dice(seed)
  let now = tour,
    length = trip(s, now),
    best = now,
    least = length
  for (let r = 0; r < rounds; r++) {
    const heat = 60 * (1 - r / rounds) ** 2 + 0.01
    const [a, b] = [1, 1].map(() => 1 + Math.floor(roll() * (tour.length - 1)))
    const t = turn(now, Math.min(a, b), Math.max(a, b)),
      l = trip(s, t)
    if (l < length || roll() < Math.exp((length - l) / heat)) [now, length] = [t, l]
    if (length < least) [best, least] = [now, length]
  }
  return best
}
// The shortest of all round trips, by building up every group of cities once
export function perfect(s: Spot[]) {
  const n = s.length - 1,
    all = 1 << n
  const d = s.map((a) => s.map((b) => gap(a, b)))
  const best = Array.from({ length: all }, () => new Float64Array(n).fill(Infinity))
  for (let i = 0; i < n; i++) best[1 << i][i] = d[0][i + 1]
  for (let set = 1; set < all; set++)
    for (let i = 0; i < n; i++) {
      const so = best[set][i]
      if (so === Infinity) continue
      for (let k = 0; k < n; k++) {
        if (set & (1 << k)) continue
        const next = set | (1 << k),
          l = so + d[i + 1][k + 1]
        if (l < best[next][k]) best[next][k] = l
      }
    }
  return Math.min(...[...best[all - 1]].map((l, i) => l + d[i + 1][0]))
}

// Walkers that are born with a fixed list of steps and never see where they're going
export const field = { wide: 16, high: 9, start: 4 * 16, goal: 4 * 16 + 15, life: 34 }
export const rocks = [
  ...[0, 1, 2, 3, 4, 5].map((y) => y * 16 + 5),
  ...[3, 4, 5, 6, 7, 8].map((y) => y * 16 + 10),
]
const moves = [1, 16, -1, -16]
const legal = (at: number, m: number) => {
  const x = at % 16,
    to = at + moves[m]
  if ((m === 0 && x === 15) || (m === 2 && !x) || to < 0 || to >= 144 || rocks.includes(to)) return at
  return to
}
// How far it still is from every square, around the rocks
export const left = (() => {
  const far = Array(144).fill(99),
    line = [field.goal]
  far[field.goal] = 0
  for (const i of line)
    for (const m of [0, 1, 2, 3]) {
      const to = legal(i, m)
      if (far[to] === 99) line.push(to) && (far[to] = far[i] + 1)
    }
  return far as number[]
})()
export function hike(genes: number[]) {
  const way = [field.start]
  for (const m of genes) {
    if (way.at(-1) === field.goal) break
    way.push(legal(way.at(-1)!, m))
  }
  return way
}
// Low is good: the distance that's left, and a little for every step
export const fitness = (genes: number[]) => {
  const way = hike(genes)
  return left[way.at(-1)!] + (way.at(-1) === field.goal ? way.length / 100 : 1)
}
export const people = (n: number, seed: number) => {
  const roll = dice(seed)
  return Array.from({ length: n }, () =>
    Array.from({ length: field.life }, () => Math.floor(roll() * 4)),
  )
}
export function breed(crowd: number[][], mix: boolean, change: number, seed: number) {
  const roll = dice(seed)
  const best = [...crowd].sort((a, b) => fitness(a) - fitness(b)).slice(0, Math.ceil(crowd.length / 5))
  const one = () => best[Math.floor(roll() * best.length)]
  // The best one lives on unchanged.
  return crowd.map((_, i) => {
    if (!i) return best[0]
    const [a, b] = [one(), one()],
      cut = Math.floor(roll() * field.life)
    return a.map((g, k) => (roll() < change ? Math.floor(roll() * 4) : mix && k >= cut ? b[k] : g))
  })
}
export const variety = (crowd: number[][]) => new Set(crowd.map((g) => g.join(''))).size
