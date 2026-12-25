import { dice } from './goal.ts'

// The calculations behind the fourth unit of Networking: how routers find their way.
export type Edge = readonly [number, number]
const far = Infinity

// ——— Signposts by hand
export const posts = ['A', 'B', 'C', 'D', 'E'] as const
export const streets: Edge[] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [3, 4],
  [2, 4],
]
export const beside = (links: readonly Edge[], at: number) =>
  links.flatMap(([a, b]) => (a === at ? [b] : b === at ? [a] : []))
export type Arrows = (number | null)[]
export const startThere: Arrows = [1, 0, null, 4, null],
  startBack: Arrows = [null, 0, null, 1, 3]
// Follows the signs from `from` to `to` until the packet arrives, runs in a circle, or finds no sign.
export function follow(arrows: Arrows, links: readonly Edge[], from: number, to: number) {
  const path = [from]
  for (let at = from; at !== to;) {
    const next = arrows[at]
    if (next === null) return { path, end: 'blank' } as const
    if (!beside(links, at).includes(next)) return { path, end: 'cut' } as const
    path.push(next)
    if (path.length > 8) return { path, end: 'loop' } as const
    at = next
  }
  return { path, end: 'there' } as const
}

// ——— Ask the neighbors, and everyone gets the map
export const towns = ['Ulm', 'Bern', 'Graz', 'Lyon', 'Rome', 'Nice'] as const
export const roads: Edge[] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 4],
  [3, 5],
  [4, 5],
  [1, 2],
]
// The true distances, in hops
export function hops(links: readonly Edge[], n: number = towns.length) {
  return Array.from({ length: n }, (_, s) => {
    const d = Array(n).fill(far) as number[]
    d[s] = 0
    for (const line = [s]; line.length;) {
      const at = line.shift()!
      for (const b of beside(links, at))
        if (d[b] === far) {
          d[b] = d[at] + 1
          line.push(b)
        }
    }
    return d
  })
}
export type Table = { far: number[][]; via: (number | null)[][] }
export const blank = (n: number = towns.length): Table => ({
  far: Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : far))),
  via: Array.from({ length: n }, () => Array(n).fill(null) as (number | null)[]),
})
// One round: everybody tells its neighbors its own list, and each one takes the best offer.
// With `quiet`, nobody offers a neighbor the ways that lead through that neighbor.
export function tell(t: Table, links: readonly Edge[], quiet = true, end = 16): Table {
  const n = t.far.length,
    next = blank(n)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      if (i === j) continue
      for (const b of beside(links, i)) {
        const offer = quiet && t.via[b][j] === i ? far : t.far[b][j] + 1
        if (offer < next.far[i][j] && offer < end) {
          next.far[i][j] = offer
          next.via[i][j] = b
        }
      }
    }
  return next
}
export const known = (t: Table) => t.far.flat().filter((d) => d < far).length
export function right(t: Table, links: readonly Edge[]) {
  const true_ = hops(links, t.far.length)
  return t.far.every((r, i) => r.every((d, j) => d === true_[i][j]))
}

// ——— Bad news travels slowly
// A row of three routers. The library hangs on the first one, and that cable is cut.
export function countUp(quiet: boolean, end: number) {
  let t: { d: number; via: number }[] = [
    { d: 1, via: -1 },
    { d: 2, via: 0 },
    { d: 3, via: 1 },
  ]
  const rows = [t.map((x) => x.d)]
  t = [{ d: end, via: -1 }, t[1], t[2]]
  rows.push(t.map((x) => x.d))
  for (let k = 0; k < 80 && t.some((x) => x.d < end); k++) {
    t = t.map((_, i) => {
      const offers = [i - 1, i + 1]
        .filter((j) => j >= 0 && j < 3)
        .map((j) => ({ d: quiet && t[j].via === i ? end : Math.min(end, t[j].d + 1), via: j }))
      return offers.reduce((a, b) => (b.d < a.d ? b : a))
    })
    rows.push(t.map((x) => x.d))
  }
  return rows
}

// ——— Everyone gets the map
export type Maps = { has: number[][]; fresh: number[][] }
export const ownOnly = (): Maps => ({ has: towns.map((_, i) => [i]), fresh: towns.map((_, i) => [i]) })
export function spread(m: Maps, links: readonly Edge[]) {
  let sent = 0
  const got = m.has.map(() => new Set<number>())
  m.fresh.forEach((notes, i) => {
    for (const b of beside(links, i)) {
      sent += notes.length
      for (const x of notes) if (!m.has[b].includes(x)) got[b].add(x)
    }
  })
  return {
    maps: { has: m.has.map((h, i) => [...h, ...got[i]]), fresh: got.map((g) => [...g]) },
    sent,
  }
}
// The shortest ways from one place, in the order in which they become certain
export function dijkstra(
  links: readonly Edge[],
  cost: number[],
  from: number,
  n: number = towns.length,
) {
  const d = Array(n).fill(far) as number[],
    via = Array(n).fill(null) as (number | null)[],
    done: number[] = []
  d[from] = 0
  while (done.length < n) {
    let at = -1
    for (let i = 0; i < n; i++) if (!done.includes(i) && d[i] < far && (at < 0 || d[i] < d[at])) at = i
    if (at < 0) break
    done.push(at)
    links.forEach(([a, b], k) => {
      const to = a === at ? b : b === at ? a : -1
      if (to >= 0 && d[at] + cost[k] < d[to]) {
        d[to] = d[at] + cost[k]
        via[to] = at
      }
    })
  }
  return { far: d, via, order: done }
}
export const lengths = [3, 5, 4, 3, 6, 2, 1]

// ——— What does a road cost?
export type Trip = { from: number; to: number; load: number }
export const trips: Trip[] = [
  { from: 0, to: 3, load: 40 },
  { from: 0, to: 5, load: 50 },
  { from: 1, to: 5, load: 40 },
  { from: 2, to: 5, load: 30 },
]
export function traffic(cost: number[]) {
  const load = roads.map(() => 0),
    ways = trips.map((t) => {
      const { via } = dijkstra(roads, cost, t.from),
        way: number[] = [t.to]
      for (let at = t.to; at !== t.from;) {
        const p = via[at]!
        load[roads.findIndex(([a, b]) => (a === p && b === at) || (a === at && b === p))] += t.load
        at = p
        way.unshift(at)
      }
      return way
    })
  return { load, ways, peak: Math.max(...load) }
}

// ——— Two roads are better
export type Mode = 'flow' | 'packet'
export function divide(count: number, roadsOpen: number, giant: boolean, mode: Mode, seed: number) {
  const roll = dice(seed),
    calls = Array.from({ length: count }, (_, i) => ({
      size: giant && i === 0 ? count * 0.6 : 0.6 + roll() * 0.8,
      road: Math.floor(roll() * roadsOpen),
    }))
  const load = Array(roadsOpen).fill(0) as number[]
  for (const c of calls)
    if (mode === 'packet') load.forEach((_, i) => (load[i] += c.size / roadsOpen))
    else load[c.road] += c.size
  const all = load.reduce((a, b) => a + b, 0)
  return {
    calls,
    load: load.map((l) => (100 * l) / all),
    uneven: (Math.max(...load) * roadsOpen) / all,
    // Packets of one call that overtake each other, since the roads aren't equally long
    mixed: mode === 'packet' && roadsOpen > 1 ? Math.round(100 * (1 - 1 / roadsOpen) * 0.45) : 0,
  }
}

// ——— Who pays whom?
export const others = ['Customer', 'Friend', 'Big A', 'Big B'] as const
// told[from][to]: do we pass on the ways that we learned from `from`?
export type Told = boolean[][]
export const silence = (): Told => others.map(() => others.map(() => false))
export const greedy = (): Told => others.map((_, i) => others.map((_, j) => i !== j))
// Traffic in gigabits between any two of them, and what a gigabit costs or brings
const wish = [
  [0, 4, 10, 6],
  [4, 0, 30, 30],
  [10, 30, 0, 90],
  [6, 30, 90, 0],
]
export const price = [3, 0, -2, -2]
export const room = 60
export function trade(told: Told) {
  let load = 0,
    money = 0,
    leak = 0
  const flows: { a: number; b: number; gb: number; paid: boolean }[] = []
  for (let a = 0; a < 4; a++)
    for (let b = a + 1; b < 4; b++) {
      // Traffic only runs through us if each side has heard about the other one from us.
      if (!told[b][a] || !told[a][b]) continue
      const gb = wish[a][b],
        paid = a === 0
      flows.push({ a, b, gb, paid })
      load += gb
      money += gb * (price[a] + price[b])
      if (!paid) leak += gb
    }
  const reach = [1, 2, 3].filter((x) => told[x][0] && told[0][x]).length
  return { flows, load, money, leak, reach }
}

// ——— The ring around the city
export type Failure = 'cut' | 'frozen'
// Everything that has to happen before the ambulance calls get through again, in milliseconds
export function outage(o: {
  every: number
  misses: number
  light: boolean
  ready: boolean
  kind: Failure
}) {
  const seen = o.light && o.kind === 'cut' ? 5 : o.every * o.misses,
    tell = o.ready ? 0 : 35,
    think = o.ready ? 0 : 20,
    switch_ = o.ready ? 5 : 60
  return { seen, tell, think, switch: switch_, all: seen + tell + think + switch_ }
}
// Short bursts of trouble in the air or in the glass swallow a few greetings. If that's enough to give
// up on the line, the ring switches for nothing. Counted per week.
const bursts = [12, 18, 22, 25, 30, 34, 38, 45, 60, 85]
export const alarms = (every: number, misses: number) => bursts.filter((b) => b >= every * misses).length
