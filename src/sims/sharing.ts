import { dice } from './goal.ts'

// The calculations behind the second unit of Scalability, Security and Reliability: many servers
// that share the work.

// ——— Any server will do
export type Keep = 'server' | 'store' | 'cookie'
export const goods = ['Book', 'Lamp', 'Tea', 'Socks', 'Kite', 'Soap', 'Map', 'Bell'] as const
export type Shop = {
  keep: Keep
  baskets: string[][] // what each server remembers, if it does
  shared: string[] // the store that all servers can read, or the note that the shopper carries
  dead: boolean[]
  last: number
  put: number
  used: boolean[]
}
export const openShop = (keep: Keep): Shop => ({
  keep,
  baskets: [[], [], []],
  shared: [],
  dead: [false, false, false],
  last: -1,
  put: 0,
  used: [false, false, false],
})
export function click(s: Shop): Shop {
  let to = s.last
  for (let k = 0; k < 3; k++) {
    to = (to + 1) % 3
    if (!s.dead[to]) break
  }
  if (s.dead[to]) return s
  const item = goods[s.put % goods.length]
  return {
    ...s,
    last: to,
    put: s.put + 1,
    used: s.used.map((u, i) => u || i === to),
    baskets: s.keep === 'server' ? s.baskets.map((b, i) => (i === to ? [...b, item] : b)) : s.baskets,
    shared: s.keep === 'server' ? s.shared : [...s.shared, item],
  }
}
export const breakOne = (s: Shop, i: number): Shop => ({
  ...s,
  dead: s.dead.map((d, k) => (k === i ? !d : d)),
  // What was only in its memory is gone, also after a restart.
  baskets: s.baskets.map((b, k) => (k === i ? [] : b)),
})
export const seen = (s: Shop) => (s.last < 0 ? [] : s.keep === 'server' ? s.baskets[s.last] : s.shared)

// ——— Who gets the next one?
export type Way = 'turns' | 'dice' | 'least' | 'two'
export const asks: Record<Way, number> = { turns: 0, dice: 0, least: 8, two: 2 }
export type Hall = {
  t: number
  lines: number[][]
  done: number
  worst: number
  roll: number
  hits: number
}
export const hall = (): Hall => ({
  t: 0,
  lines: Array.from({ length: 8 }, () => []),
  done: 0,
  worst: 0,
  roll: 5,
  hits: 0,
})
export function deal(h: Hall, way: Way, lame: boolean): Hall {
  const roll = dice(h.roll * 7919 + h.t),
    lines = h.lines.map((l) => [...l]),
    left = (l: number[], i: number) => l.reduce((a, b) => a + b, 0) * (lame && i === 2 ? 3 : 1)
  let hits = h.hits
  // Six new jobs in each step, of very different sizes
  for (let k = 0; k < 6; k++) {
    const size = roll() < 0.2 ? 3 : 1,
      a = Math.floor(roll() * 8),
      b = Math.floor(roll() * 8)
    const to =
      way === 'turns'
        ? hits % 8
        : way === 'dice'
          ? a
          : way === 'two'
            ? left(lines[a], a) <= left(lines[b], b)
              ? a
              : b
            : lines.reduce((best, l, i) => (left(l, i) < left(lines[best], best) ? i : best), 0)
    lines[to].push(size)
    hits++
  }
  let done = h.done
  lines.forEach((l, i) => {
    if (!l.length || (lame && i === 2 && h.t % 3)) return
    let work = 1.35
    while (l.length && work > 0) {
      const w = Math.min(work, l[0])
      l[0] = +(l[0] - w).toFixed(3)
      work -= w
      if (l[0] <= 0) {
        l.shift()
        done++
      }
    }
  })
  return {
    t: h.t + 1,
    lines,
    done,
    hits,
    roll: h.roll,
    worst: Math.max(h.worst, ...lines.map((l) => l.length)),
  }
}

// ——— Same guest, same table
export const guests = 48
const mix = (s: string) => {
  let h = 2166136261
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  h ^= h >>> 15
  h = Math.imul(h, 2246822507)
  h ^= h >>> 13
  return h >>> 0
}
export type Rule = 'modulo' | 'highest'
// `highest`: every table makes a bid for the guest, and the highest one wins (rendezvous hashing).
export const seat = (guest: number, tables: number[], rule: Rule) =>
  rule === 'modulo'
    ? tables[mix('g' + guest) % tables.length]
    : tables.reduce((best, t) => (mix(guest + '@' + t) > mix(guest + '@' + best) ? t : best))
export function moved(before: number[], after: number[], rule: Rule) {
  let n = 0
  for (let g = 0; g < guests; g++) if (seat(g, before, rule) !== seat(g, after, rule)) n++
  return n
}

// ——— More staff by the hour
export const day = Array.from({ length: 97 }, (_, i) => {
  const h = i / 4
  return Math.round(
    180 +
      520 * Math.exp(-(((h - 13) / 3.4) ** 2)) +
      900 * Math.exp(-(((h - 20) / 1.5) ** 2)) +
      (h >= 20 && h < 20.5 ? 260 : 0),
  )
})
export const does = 100 // requests per second for each server
export function staff(goal: number, start: number, least: number, plan: boolean) {
  const lag = Math.max(1, Math.round(start / 15))
  const want = day.map((d) => Math.max(least, Math.ceil(d / (does * (goal / 100)))))
  const have = want.map((_, i) => {
    // New servers take a while, and old ones leave slowly.
    const up = want[Math.max(0, i - lag)],
      calm = Math.max(...want.slice(Math.max(0, i - lag - 2), Math.max(1, i - lag + 1))),
      known = plan && i >= 74 && i <= 86 ? 19 : 0
    return Math.max(up, calm, known)
  })
  const late = day.filter((d, i) => d > have[i] * does).length * 15
  return { have, late, hours: have.reduce((a, b) => a + b, 0) / 4 }
}

// ——— The first one waits
export const visits = [0, 2, 3, 9, 11, 12, 13, 14, 14, 15, 26, 27, 41, 42, 42, 43, 44, 58]
// `keep` minutes before a sleeping program is thrown away, `warm` ones that are never thrown away
export function wake(keep: number, warm: number, boot: number) {
  const free = Array.from({ length: warm }, () => ({ at: 0, end: 60, ready: 0, always: true }))
  const all: { at: number; end: number; ready: number; always: boolean }[] = [...free]
  const cold = visits.map((v) => {
    const one = all.find((x) => x.ready <= v && x.end >= v)
    if (one) {
      one.ready = v + 0.9
      if (!one.always) one.end = v + 0.9 + keep
      return false
    }
    all.push({ at: v, end: v + 0.9 + keep, ready: v + 0.9, always: false })
    return true
  })
  const minutes = all.reduce((n, x) => n + Math.min(60, x.end) - x.at, 0)
  return {
    all,
    cold,
    waits: cold.filter(Boolean).length * boot,
    count: cold.filter(Boolean).length,
    minutes,
  }
}

// ——— Do it later
export const rush = Array.from({ length: 31 }, (_, t) => (t < 5 ? 600 : 60)) // orders per minute
export function later(aside: boolean, workers: number) {
  const each = 60 // mails per minute and worker
  let line = 0
  const at = rush.map((come) => (line = Math.max(0, line + come - workers * each)))
  const empty = at.findIndex((n, t) => t >= 4 && n === 0)
  return {
    at: aside ? at : at.map(() => 0),
    answer: aside ? 80 : 80 + 1000 + 900, // a mail and a PDF take their time
    empty: aside ? (empty < 0 ? 99 : empty) : 0,
    most: aside ? Math.max(...at) : 0,
  }
}

// ——— Wait for the bus
export const comes = 400 // passengers per second
export function ride(seats: number, patience: number) {
  const fill = (seats / comes) * 1000, // milliseconds until the bus is full
    leaves = Math.min(fill, Math.max(patience, 1000 / comes)),
    load = Math.min(seats, Math.max(1, Math.round((leaves / 1000) * comes))),
    trips = comes / load
  return { load, trips, wait: load === 1 ? 0 : leaves, busy: (trips * 4 + comes * 0.25) / 10 }
}

// ——— The sale opens at ten
export const helps = [
  { key: 'room', name: 'A waiting room', say: 'Lets in 1,000 people a minute.', cost: 60 },
  { key: 'early', name: 'Start 12 servers at 9:30', say: 'They’re awake when it begins.', cost: 90 },
  { key: 'auto', name: 'Add servers when it gets full', say: 'New ones take four minutes.', cost: 50 },
  { key: 'later', name: 'Send the mails later', say: 'Off the hot path, onto a list.', cost: 20 },
  { key: 'store', name: 'Baskets in a shared store', say: 'So any server can serve anyone.', cost: 30 },
] as const
export type Help = (typeof helps)[number]['key']
export function saleday(on: readonly Help[]) {
  const has = (k: Help) => on.includes(k),
    room = has('room'),
    minutes = Array.from({ length: 21 }, (_, t) => t)
  let sold = 0,
    lost = 0,
    servers = has('early') ? 12 : 4
  const rows = minutes.map((t) => {
    if (has('auto') && t >= 4) servers = Math.max(servers, 12)
    const want = sold >= 5000 ? 200 : room ? 1000 : 12000 * Math.exp(-t / 5),
      // People per minute that a server can serve, less if it also writes mails
      each = has('later') ? 100 : 45,
      can = servers * each * (has('store') || servers <= 4 ? 1 : 0.55),
      served = Math.min(want, can),
      bad = want > 0 ? 1 - served / want : 0
    if (sold < 5000) lost += want - served
    sold = Math.min(5000, sold + Math.min(600, served * 0.6))
    return { want, can, sold, bad }
  })
  const end = rows.findIndex((r) => r.sold >= 5000)
  return {
    rows,
    lost: Math.round(lost),
    end: end < 0 ? 99 : end,
    cost: on.reduce((n, k) => n + helps.find((h) => h.key === k)!.cost, 0),
  }
}
