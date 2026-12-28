// The numbers behind the simulators of “Nobody in Charge”
import { dice } from './plans.ts'

// ——— A rumor gets around
export type Rumor = { knows: boolean[]; round: number; sent: number; best: number[] }
export const rumor = (n: number): Rumor => ({
  knows: Array.from({ length: n }, (_, i) => i === 0),
  round: 0,
  sent: 0,
  best: [1],
})
/** One round: everybody who knows it tells a few others, chosen by chance */
export function tell(r: Rumor, s: { friends: number; lost: number; seed: number }): Rumor {
  const roll = dice(s.seed * 1009 + r.round * 31 + 7),
    n = r.knows.length,
    knows = [...r.knows]
  let sent = r.sent
  r.knows.forEach((k, i) => {
    if (!k) return
    for (let f = 0; f < s.friends; f++) {
      const to = (i + 1 + Math.floor(roll() * (n - 1))) % n
      sent++
      if (roll() >= s.lost) knows[to] = true
    }
  })
  return { knows, round: r.round + 1, sent, best: [...r.best, knows.filter(Boolean).length] }
}

// ——— Are you still there?
export function watching(s: {
  servers: number
  all: boolean
  helpers: number
  lost: number
  patience: number
}) {
  // One round is a second. A question and its answer both have to get through.
  const q = 1 - s.lost,
    once = 1 - q * q,
    // Through a helper, four messages have to arrive
    ask = s.all ? 1 - q : once * (1 - q ** 4) ** s.helpers,
    // While it’s only suspected, it hears about it and can say “I’m alive”
    wrong = ask * (s.all ? (1 - q) ** 2 : s.lost ** s.patience),
    pairs = s.all ? s.servers * (s.servers - 1) : s.servers,
    spread = s.all ? 0 : Math.log2(s.servers) / 2
  return {
    // Messages that each server sends per second
    sends: s.all ? s.servers - 1 : 2 + once * s.helpers * 4,
    perDay: pairs * wrong * 86_400,
    notice: s.all ? 3 : 1.58 + s.patience + spread,
  }
}

// ——— Not dead, just slow
/** The chance that a normally distributed value is larger than x */
export function above(x: number) {
  const z = Math.abs(x),
    t = 1 / (1 + 0.2316419 * z),
    d = 0.3989423 * Math.exp((-z * z) / 2),
    p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))))
  return x >= 0 ? p : 1 - p
}
export const phi = (silent: number, mean: number, spread: number) =>
  Math.min(16, -Math.log10(Math.max(1e-16, above((silent - mean) / spread))))
export const ways = [
  { name: 'In the same room', mean: 1000, spread: 25 },
  { name: 'Over the ocean', mean: 1000, spread: 260 },
]
export function doubting(s: { suspicion: boolean; limit: number; doubt: number }) {
  return ways.map((w) => {
    let at = s.limit
    if (s.suspicion) {
      at = w.mean
      while (phi(at, w.mean, w.spread) < s.doubt && at < 9000) at += 5
    }
    return {
      ...w,
      at,
      wrong: 86_400 * above((at - w.mean) / w.spread),
      curve: Array.from({ length: 41 }, (_, i) => phi(500 + i * 75, w.mean, w.spread)),
    }
  })
}

// ——— Find the one that differs
/** All fingerprints of a tree over 16 rows, from the top down. Returns which ones are different and which are sent. */
export function tree(changed: readonly number[]) {
  const levels = Array.from({ length: 5 }, (_, d) =>
    Array.from({ length: 2 ** d }, (_, i) => changed.some((c) => c >> (4 - d) === i)),
  )
  let sent = 1
  const asked = levels.map((row, d) => row.map((_, i) => d === 0 || levels[d - 1][i >> 1]))
  asked.slice(1).forEach((row) => (sent += row.filter(Boolean).length))
  return { levels, asked, sent }
}

// ——— Ask the neighbor’s neighbor
export type Book = 'next' | 'jump' | 'double' | 'all'
export function numbers(n: number, how: Book) {
  if (how === 'next') return [1]
  if (how === 'all') return Array.from({ length: n - 1 }, (_, i) => i + 1)
  if (how === 'jump') return [1, Math.round(Math.sqrt(n))]
  return Array.from({ length: Math.ceil(Math.log2(n)) }, (_, i) => 2 ** i)
}
/** The way of a call from server 0 to the server that’s `far` places on */
export function route(n: number, far: number, how: Book) {
  const book = numbers(n, how),
    way = [0]
  let at = 0
  while (at < far) {
    at += Math.max(...book.filter((b) => at + b <= far))
    way.push(at)
  }
  return way
}
export function calls(n: number, how: Book) {
  let all = 0,
    worst = 0
  for (let far = 1; far < n; far++) {
    const h = route(n, far, how).length - 1
    all += h
    worst = Math.max(worst, h)
  }
  return { mean: all / (n - 1), worst }
}

// ——— A photo while everyone moves
export const coins = [
  { from: 0, to: 1, at: 20, there: 55, much: 30 },
  { from: 2, to: 0, at: 35, there: 85, much: 20 },
  { from: 1, to: 2, at: 70, there: 105, much: 40 },
  { from: 0, to: 2, at: 110, there: 150, much: 25 },
  { from: 1, to: 0, at: 125, there: 160, much: 15 },
] as const
export function photo(wish: readonly number[], way: boolean, pass = false) {
  // Whoever has taken a photo tells the others. The note takes 30 ms and arrives before anything sent after it.
  const at = pass ? wish.map((w) => Math.min(w, Math.min(...wish) + 30)) : [...wish],
    has = [100, 100, 100],
    kinds = coins.map((c) => {
      const sent = c.at < at[c.from],
        got = c.there < at[c.to]
      if (sent) has[c.from] -= c.much
      if (got) has[c.to] += c.much
      return sent && got ? 'in' : sent ? 'way' : got ? 'future' : 'later'
    }),
    onWay = coins.reduce((n, c, i) => n + (kinds[i] === 'way' ? c.much : 0), 0)
  return {
    at,
    has,
    kinds,
    onWay,
    total: has[0] + has[1] + has[2] + (way ? onWay : 0),
    future: kinds.filter((k) => k === 'future').length,
    apart: Math.max(...at) - Math.min(...at),
  }
}

// ——— Count without a center
export type Shares = { has: number[]; round: number }
export const shares = (n: number): Shares => ({
  has: Array.from({ length: n }, (_, i) => (i ? 0 : 1)),
  round: 0,
})
export function halve(s: Shares, lost: number, seed: number): Shares {
  const roll = dice(seed * 733 + s.round * 17 + 3),
    n = s.has.length,
    has = [...s.has]
  for (let i = 0; i < n; i++) {
    const j = (i + 1 + Math.floor(roll() * (n - 1))) % n,
      half = (has[i] + has[j]) / 2
    // The answer gets lost: one of them has already halved, and the other one hasn’t
    if (roll() >= lost) has[i] = half
    has[j] = half
  }
  return { has, round: s.round + 1 }
}
export function guess(s: Shares) {
  const n = s.has.length,
    each = s.has.map((h) => (h ? 1 / h : Infinity)),
    good = each.filter((e) => Math.abs(e - n) <= n * 0.05).length
  return { each, good: (good / n) * 100, sum: s.has.reduce((a, b) => a + b, 0) }
}

// ——— Sensors in a forest
const wide = 14,
  high = 9
const trees = (() => {
  const roll = dice(4242)
  return Array.from({ length: wide * high }, (_, i) => ({
    x: (i % wide) + 0.25 + roll() * 0.5,
    y: Math.floor(i / wide) + 0.25 + roll() * 0.5,
    luck: roll(),
  }))
})()
export const woods = { wide, high, trees }
export function forest(s: { reach: number; wake: number; dead: number; once: boolean }) {
  const alive = trees.map((t) => t.luck >= s.dead / 100),
    start = trees.reduce(
      (b, t, i) =>
        alive[i] && Math.hypot(t.x - 2.5, t.y - 7) < Math.hypot(trees[b].x - 2.5, trees[b].y - 7)
          ? i
          : b,
      0,
    ),
    hops = trees.map(() => Infinity)
  hops[start] = 0
  let now = [start]
  while (now.length) {
    const next: number[] = []
    for (const a of now)
      trees.forEach((t, b) => {
        if (!alive[b] || hops[b] < Infinity || Math.hypot(t.x - trees[a].x, t.y - trees[a].y) > s.reach)
          return
        hops[b] = hops[a] + 1
        next.push(b)
      })
    now = next
  }
  // The tower stands in the upper right corner
  const near = trees.map((t, i) =>
      Math.hypot(t.x - wide, t.y) <= Math.max(1.3, s.reach) ? hops[i] : Infinity,
    ),
    far = Math.min(...near) + 1,
    // Each hop waits until the next one wakes up, half of the time on average
    time = far * (s.wake / 2 + 0.2),
    // Listening costs the most, then a call every hour, which needs more power the farther it goes
    heard = s.once ? 1 : 9,
    battery = 4200 / (40 / s.wake + 0.35 * s.reach ** 2 * heard)
  return {
    alive,
    hops,
    start,
    time,
    days: battery,
    reached: hops.filter((h, i) => alive[i] && h < Infinity).length,
    living: alive.filter(Boolean).length,
  }
}
