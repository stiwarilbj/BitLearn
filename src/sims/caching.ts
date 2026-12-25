// The calculations behind the third unit of Scalability, Security and Reliability: remembering answers.

// ——— The second time is free
export const products = 1000,
  asked = 1000 // requests per second
export const tastes = [
  { name: 'Mostly the hits', steep: 1.1 },
  { name: 'A healthy mix', steep: 0.8 },
  { name: 'Something else each time', steep: 0 },
] as const
const weights = tastes.map((t) => {
  const w = Array.from({ length: products }, (_, i) => 1 / (i + 1) ** t.steep),
    sum = w.reduce((a, b) => a + b, 0)
  return w.map((x) => x / sum)
})
export const want = (taste: number, i: number) => weights[taste][i]
export function hits(places: number, taste: number) {
  const hit = weights[taste].slice(0, places).reduce((a, b) => a + b, 0)
  return { hit: 100 * hit, trips: asked * (1 - hit), ms: hit * 1 + (1 - hit) * 40 }
}

// ——— What stays, what goes?
export type Rule = 'first' | 'unused' | 'rare' | 'trial'
export const normal = 'ABACABDAEBAFABCAGABDAB'.split('')
export const withRobot = 'ABACABDA12345678ABAFABCAGABDAB'.split('')
export type Slot = { item: string; came: number; used: number; times: number; earned: boolean }
export type Shelf = { t: number; slots: Slot[]; hits: number; last: '' | 'hit' | 'miss'; out: string }
export const empty = (): Shelf => ({ t: 0, slots: [], hits: 0, last: '', out: '' })
export const places = 4
export function serve(s: Shelf, rule: Rule, item: string): Shelf {
  const t = s.t + 1,
    slots = s.slots.map((x) => ({ ...x })),
    found = slots.find((x) => x.item === item)
  if (found) {
    found.used = t
    found.times++
    found.earned = true
    return { t, slots, hits: s.hits + 1, last: 'hit', out: '' }
  }
  let out = ''
  if (slots.length >= places) {
    const score = (x: Slot) =>
      rule === 'first'
        ? x.came
        : rule === 'unused'
          ? x.used
          : rule === 'rare'
            ? x.times * 1000 + x.used
            : (x.earned ? 1000 : 0) + x.used
    const go = slots.reduce((a, b) => (score(b) < score(a) ? b : a))
    out = go.item
    slots.splice(slots.indexOf(go), 1)
  }
  slots.push({ item, came: t, used: t, times: 1, earned: false })
  return { t, slots, hits: s.hits, last: 'miss', out }
}

// ——— Old news
export const changes = [7, 23, 24, 41, 52] // minutes at which the price changes
export function news(keep: number, tell: boolean) {
  let since = 0,
    asks = 1
  const shown = Array.from({ length: 61 }, (_, t) => {
    if (t - since >= keep || (tell && changes.some((c) => c === t))) {
      if (t > 0) asks++
      since = t
    }
    return changes.filter((c) => c <= since).length
  })
  const truth = shown.map((_, t) => changes.filter((c) => c <= t).length),
    old = shown.filter((s, t) => s !== truth[t]).length
  let worst = 0,
    run = 0
  shown.forEach((s, t) => {
    run = s === truth[t] ? 0 : run + 1
    worst = Math.max(worst, run)
  })
  return { shown, truth, old, asks, worst }
}

// ——— Everyone at once
export const guards = [
  { key: 'one', name: 'Only one may fetch it', say: 'The others wait for that answer.' },
  { key: 'old', name: 'Show the old one meanwhile', say: 'Two seconds old is good enough.' },
  { key: 'early', name: 'Fetch it before it expires', say: 'Somebody goes a little early.' },
] as const
export type Guard = (typeof guards)[number]['key']
export function stampede(fans: number, on: readonly Guard[]) {
  const [one, old, early] = guards.map((g) => on.includes(g.key)),
    make = 2 // seconds to calculate the answer
  const trips = Array.from({ length: 40 }, (_, t) => {
    const s = t % 20 // expires every 20 seconds
    if (early) return s >= 17 && s < 17 + make ? (one ? 1 : 3) : 0
    if (s < make && t >= 20) return one ? 1 : fans * (s + 1)
    return 0
  })
  return { trips, peak: Math.max(...trips), wait: early || old ? 0 : make * 1000 }
}

// ——— Who writes first?
export type Order = 'cacheFirst' | 'baseFirst' | 'ticket'
export const steps: Record<Order, { reader: string[]; writer: string[] }> = {
  cacheFirst: {
    reader: ['Look in the cache', 'Read the database', 'Put it in the cache'],
    writer: ['Clear the cache', 'Write $8 to the database'],
  },
  baseFirst: {
    reader: ['Look in the cache', 'Read the database', 'Put it in the cache'],
    writer: ['Write $8 to the database', 'Clear the cache'],
  },
  ticket: {
    reader: [
      'Look in the cache, take a ticket',
      'Read the database',
      'Put it in, if the ticket still counts',
    ],
    writer: ['Write $8 to the database', 'Clear the cache and all tickets'],
  },
}
export type Scene = {
  r: number
  w: number
  base: number
  cache: number | null
  hand: number | null
  ticket: boolean
  log: string[]
}
export const scene = (): Scene => ({
  r: 0,
  w: 0,
  base: 9,
  cache: null,
  hand: null,
  ticket: false,
  log: [],
})
export function act(s: Scene, order: Order, who: 'reader' | 'writer'): Scene {
  const n = { ...s, log: [...s.log] },
    say = (x: string) => n.log.push((who === 'reader' ? 'Reader: ' : 'Boss: ') + x)
  if (who === 'reader') {
    if (s.r === 0) {
      n.ticket = true
      if (s.cache !== null) {
        n.r = 3
        say(`finds $${s.cache} in the cache`)
        return n
      }
      say('nothing in the cache')
    } else if (s.r === 1) {
      n.hand = s.base
      say(`reads $${s.base} from the database`)
    } else if (order === 'ticket' && !s.ticket)
      say('the ticket doesn’t count anymore, so nothing is stored')
    else {
      n.cache = s.hand
      say(`puts $${s.hand} into the cache`)
    }
    n.r++
  } else {
    const write = order === 'cacheFirst' ? 1 : 0
    if (s.w === write) {
      n.base = 8
      say('writes $8 into the database')
    } else {
      n.cache = null
      n.ticket = false
      say('clears the cache')
    }
    n.w++
  }
  return n
}
export const settled = (s: Scene) => s.r >= 3 && s.w >= 2
export const wrong = (s: Scene) => settled(s) && s.cache !== null && s.cache !== s.base
// Every possible order of the five steps, and how many of them leave an old price behind
export function orders(order: Order) {
  let all = 0,
    bad = 0
  const go = (s: Scene) => {
    if (settled(s)) {
      all++
      if (wrong(s)) bad++
      return
    }
    if (s.r < 3) go(act(s, order, 'reader'))
    if (s.w < 2) go(act(s, order, 'writer'))
  }
  go(scene())
  return { all, bad }
}

// ——— Layer upon layer
export const layers = [
  { name: 'Browser', hit: 0.35, clear: false },
  { name: 'Edge server', hit: 0.8, clear: true },
  { name: 'Shop’s memory', hit: 0.6, clear: false },
  { name: 'Shared cache', hit: 0.9, clear: true },
] as const
// A copy can be as old as all limits together: each layer may take an old copy from the next one.
export function onion(seconds: readonly number[], purge: boolean) {
  let left = 2000
  const reach = layers.map((l, i) => {
    const before = left
    left *= 1 - (seconds[i] ? l.hit * Math.min(1, 0.45 + seconds[i] / 100) : 0)
    return before
  })
  return {
    reach,
    base: left,
    oldest: seconds.reduce((n, s, i) => n + (purge && layers[i].clear ? 0 : s), 0),
  }
}

// ——— The celebrity
export const nodes = 12,
  node = 1000 // requests per second that one of them can take
export function fame(fans: number, copies: number, near: boolean) {
  const all = 6000,
    hot = (all * fans) / 100,
    rest = (all - hot) / nodes,
    // With a copy inside each web server, only a few questions a second remain.
    ask = near ? Math.min(hot, 40) : hot
  const load = Array.from({ length: nodes }, (_, i) => rest + (i < copies ? ask / copies : 0))
  return { load, top: Math.max(...load), writes: copies + (near ? 30 : 0), age: near ? 2 : 0 }
}

// ——— The cache is empty
export const crowd = 5000,
  base = 500 // what the database can do per second
export function warm(start: number, more: number, first: boolean) {
  let known = first ? 0.62 : 0,
    let_ = start
  const rows = Array.from({ length: 31 }, () => {
    const come = (crowd * Math.min(100, let_)) / 100,
      trips = come * (1 - known),
      over = trips > base,
      done = Math.min(trips, base) * (over ? 0.35 : 1)
    const row = { let: Math.min(100, let_), come, trips, known: known * 100, over }
    // Every answer that gets through is kept, and popular ones come back soon. When the
    // database chokes, hardly any answer is finished.
    known = Math.min(0.96, known + (0.96 - known) * Math.min(0.5, done / 1400))
    let_ += more
    return row
  })
  const full = rows.findIndex((r) => r.let >= 100 && !r.over),
    peak = Math.max(...rows.map((r) => r.trips))
  return {
    rows,
    full: full < 0 ? 99 : full,
    peak: (100 * peak) / base,
    stuck: rows.filter((r) => r.over).length,
  }
}
