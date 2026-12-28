import { dice } from './plans.ts'

// The numbers behind the simulators of “Close to the Reader”

// ——— The same data, turned around
export type View = 'star' | 'night' | 'bright' | 'color'
export const views: { key: View; name: string; say: string; gb: number }[] = [
  { key: 'star', name: 'Sorted by star', say: 'All flashes of a star lie next to each other', gb: 400 },
  {
    key: 'night',
    name: 'Counted per night',
    say: 'One row for each night, with a number in it',
    gb: 0.001,
  },
  { key: 'color', name: 'Sorted by color', say: 'The bluest ones first', gb: 400 },
  { key: 'bright', name: 'The 100 brightest', say: 'A short list that’s always up to date', gb: 0.0001 },
]
export const asked = [
  { say: 'All flashes of Mira', view: 'star', slow: 40_000, quick: 4 },
  { say: 'How many flashes per night?', view: 'night', slow: 95_000, quick: 1 },
  { say: 'The 100 brightest of the year', view: 'bright', slow: 95_000, quick: 1 },
  { say: 'What happened last night at 22:14?', view: null, slow: 6, quick: 6 },
] as const
export const answers = (on: readonly View[]) => ({
  ms: asked.map((a) => (a.view && !on.includes(a.view) ? a.slow : a.quick)),
  writes: 1 + on.length,
  gb: 400 + on.reduce((n, k) => n + views.find((v) => v.key === k)!.gb, 0),
})

// ——— Where does the index live?
export type Place = 'none' | 'own' | 'apart'
export function lookup(s: { place: Place; servers: number; reads: number }) {
  // One index entry has to be written with each new row
  const read = s.place === 'none' ? s.servers * 30 : s.place === 'own' ? s.servers : 2,
    write = s.place === 'none' ? 1 : s.place === 'own' ? 1 : 2.6
  return { read, write, work: s.reads * read + (100 - s.reads) * write }
}

// ——— Ask everyone, keep the best
const spreadOut = (seed: number, n: number) => {
  const d = dice(seed)
  return Array.from({ length: n }, () => {
    const a = d(),
      b = d()
    return a < 0.98 ? 12 + b * 26 : 250 + b * 650
  })
}
export function forty(s: { machines: number; limit: number; again: boolean; round: number }) {
  const once = (seed: number) => {
    const first = spreadOut(seed, s.machines),
      second = spreadOut(seed + 5000, s.machines)
    // Whoever hasn’t answered after 45 ms: a second copy is asked as well
    const each = first.map((t, i) => (s.again && t > 45 ? Math.min(t, 45 + second[i]) : t)),
      done = Math.min(s.limit, Math.max(...each))
    return { each, done, there: each.filter((t) => t <= s.limit).length }
  }
  const many = Array.from({ length: 400 }, (_, i) => once(i * 7 + 1)),
    sorted = many.map((m) => m.done).sort((a, b) => a - b),
    extra = s.again
      ? many.reduce((n, m) => n + m.each.filter((t) => t > 45).length, 0) / (400 * s.machines)
      : 0
  return {
    now: once(s.round * 7 + 1),
    usual: sorted[200],
    slow: sorted[396],
    whole: (many.reduce((n, m) => n + m.there, 0) / (400 * s.machines)) * 100,
    extra: extra * 100,
  }
}

// ——— The copy that lied
export type Race = {
  base: { v: number; no: number }
  cache: { v: number; no: number } | null
  hand: { v: number; no: number } | null
  reader: number // how many of its three steps are done
  writer: number // how many of its two steps are done
  raced: boolean
}
export const calm = (): Race => ({
  base: { v: 6.2, no: 1 },
  cache: null,
  hand: null,
  reader: 0,
  writer: 0,
  raced: false,
})
export const readerSteps = [
  'Look into the cache: empty',
  'Read from the database',
  'Put it into the cache',
]
export const writerSteps = ['Write 9.1 into the database', 'Throw it out of the cache']
export function readOn(r: Race, careful: boolean): Race {
  const n = { ...r, reader: r.reader + 1 }
  if (r.reader === 1) n.hand = r.base
  if (r.reader === 2) {
    // With numbers, the cache refuses anything older than what was thrown out
    const old = careful && r.writer === 2 && r.hand!.no < r.base.no
    n.cache = old ? null : r.hand
    n.raced = r.writer === 2 && r.hand!.no < r.base.no
  }
  return n
}
export function writeOn(r: Race): Race {
  const n = { ...r, writer: r.writer + 1 }
  if (r.writer === 0) n.base = { v: 9.1, no: 2 }
  else n.cache = null
  return n
}
export const lies = (r: Race) => r.reader === 3 && r.writer === 2 && !!r.cache && r.cache.no < r.base.no

// ——— Now or when somebody asks?
export const famous = [
  { name: 'Mira', fans: 900_000, posts: 40 },
  { name: 'Vega', fans: 210_000, posts: 6 },
  { name: 'Algol', fans: 30_000, posts: 20 },
  { name: 'Izar', fans: 4_000, posts: 10 },
  { name: '10,000 others', fans: 90, posts: 20_000 },
] as const
export function fanned(limit: number) {
  // Each star tells its fans at once if there are fewer than the limit. The rest is fetched when reading.
  const pushed = famous.map((f) => f.fans <= limit),
    writes = famous.reduce((n, f, i) => n + (pushed[i] ? f.fans * f.posts : f.posts), 0),
    // How many stars a visitor has to ask by themselves: 1 for each famous one, 30 for the small ones
    fetch = famous.reduce((n, _, i) => n + (pushed[i] ? 0 : i === 4 ? 30 : i < 2 ? 1 : 0.4), 0),
    peak = Math.max(...famous.map((f, i) => (pushed[i] ? f.fans : 1)))
  return { pushed, writes, ms: 4 + 5 * fetch, peak: peak / 50_000 }
}

// ——— Closer than the data center
export function layers(s: { browser: number; edge: number; copies: boolean }) {
  // 12,000 pictures a second, 600 different ones, asked for from 200 places of the edge
  const all = 12_000,
    own = s.browser === 0 ? 0 : s.browser < 30 ? 0.15 : s.browser < 300 ? 0.35 : 0.5,
    left = all * (1 - own),
    // Each edge place fetches each picture once per lifetime
    most = s.edge ? (600 * 200) / s.edge : Infinity,
    miss = Math.min(left, most),
    far = s.copies ? 35 : 130,
    edgeMs = 14
  return {
    own: all * own,
    near: left - miss,
    home: miss,
    ms: (own * 0 * all + left * edgeMs + miss * far) / all,
    old: s.browser + s.edge,
  }
}

// ——— Throw it away, build it again
export function rebuilt(s: { helpers: number; keep: boolean; early: boolean }) {
  // Ten years of flashes: 30 billion rows. One helper does 40,000 a second, and 278 new ones come in.
  const all = 3e10,
    speed = s.helpers * 40_000,
    hours = all / (speed - 278) / 3600,
    line = Array.from({ length: 49 }, (_, h) => Math.max(0, 100 * (1 - h / hours)))
  return {
    hours,
    line,
    // Without the old one, visitors see nothing until the new one is ready
    dark: s.keep ? 0 : hours,
    // If you switch too early, they see gaps
    gaps: s.keep && s.early && hours > 4 ? hours - 4 : 0,
    back: s.keep,
    load: speed / 40_000 / 64,
  }
}

// ——— A sky map for a million visitors
export type Aid = 'tiles' | 'edge' | 'share' | 'copies' | 'light'
export function millions(on: readonly Aid[]) {
  const has = (a: Aid) => on.includes(a),
    visitors = 1_000_000,
    // Each visitor wants 20 pictures within the first minute
    asks = (visitors * 20) / 60,
    // 200 places, 2,000 different pictures, renewed every 60 s
    edge = has('edge') ? (200 * 2000) / 60 : asks,
    // In one place, a hundred people ask for the same missing picture at once
    rush = has('edge') && !has('share') ? edge * 25 : edge,
    home = Math.min(asks, rush),
    // Cutting a picture takes 40 ms, reading a finished one takes 1 ms
    work = has('tiles') ? 1 : 40,
    servers = Math.ceil((home * work) / 1000 / 20),
    kb = has('light') ? 40 : 220,
    ms =
      (has('edge') ? 25 : has('copies') ? 45 : 140) +
      (home > asks / 2 ? 60 : 0) +
      kb / 2.2 +
      (has('tiles') ? 0 : has('edge') ? 6 : 40)
  return { home, servers, ms, tb: (visitors * 20 * kb) / 1e9, dark: has('copies') || has('edge') }
}
