import { dice } from './goal.ts'

// The calculations behind the first unit of Scalability, Security and Reliability: how much a
// system can take, and where it gives in first.

// ——— The ceiling
export const each = 20 // milliseconds of work for one request
// How long a request takes when `load` of them arrive each second (a queue with several workers)
export function wait(load: number, workers: number) {
  const top = (workers * 1000) / each,
    busy = load / top
  if (busy >= 1) return Infinity
  const a = load * (each / 1000)
  let term = 1,
    sum = 1
  for (let k = 1; k < workers; k++) sum += term *= a / k
  const last = (term * a) / workers / (1 - busy),
    queued = last / (sum + last)
  return each + (queued * 1000) / (top - load)
}
export const top = (workers: number) => (workers * 1000) / each

// ——— The narrowest place
export const stations = [
  { name: 'Web page', each: 500, cost: 60 },
  { name: 'Shop logic', each: 150, cost: 90 },
  { name: 'Database', each: 400, cost: 300 },
  { name: 'Payment', each: 350, cost: 120 },
] as const
// `cached` means that half of the questions never reach the database.
export function flow(count: readonly number[], cached: boolean) {
  const room = stations.map((s, i) => s.each * count[i] * (i === 2 && cached ? 2 : 1)),
    through = Math.min(...room)
  return {
    room,
    through,
    tight: room.indexOf(through),
    cost: stations.reduce((sum, s, i) => sum + s.cost * count[i], 0) + (cached ? 80 : 0),
  }
}

// ——— How many are inside
export const inside = (come: number, stay: number, minutes = 40) =>
  Array.from({ length: minutes + 1 }, (_, t) => come * Math.min(t, stay))

// ——— The slowest one percent
export function answers(slow: number, n = 1000) {
  const roll = dice(7)
  return Array.from({ length: n }, (_, i) =>
    i < (n * slow) / 100 ? 700 + roll() * 900 : 30 + 70 * roll() ** 1.6,
  ).sort((a, b) => a - b)
}
export const percentile = (sorted: number[], p: number) =>
  sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1))]
// A page is slow as soon as one of its parts is
export const slowPages = (slow: number, parts: number) => 100 * (1 - (1 - slow / 100) ** parts)

// ——— What can’t be shared
// `alone` is the share that only one can do, `talk` what every pair of helpers costs
export const faster = (helpers: number, alone: number, talk = 0) =>
  1 / (alone + (1 - alone) / helpers + talk * (helpers - 1))

// ——— Bigger or more
export const sizes = [
  { name: 'Small', does: 500, cost: 40 },
  { name: 'Medium', does: 1000, cost: 85 },
  { name: 'Large', does: 2000, cost: 190 },
  { name: 'Huge', does: 4000, cost: 520 },
  { name: 'Giant', does: 7000, cost: 1700 },
] as const
export const wanted = 4000
export function fleet(size: number, count: number, broken: number) {
  const s = sizes[size],
    left = Math.max(0, count - broken)
  return {
    does: s.does * left,
    worst: s.does * Math.max(0, count - 1),
    cost: s.cost * count + (count > 1 ? 60 : 0), // a balancer in front of them
  }
}

// ——— A dress rehearsal
export const truth = 400
export const honest = [
  {
    key: 'open',
    name: 'Pretend visitors don’t wait',
    say: 'New ones arrive, even if the last ones aren’t done.',
    hours: 2,
    lie: 1.6,
  },
  {
    key: 'mixed',
    name: 'They open different pages',
    say: 'Not always the same page, which is long in the cache.',
    hours: 3,
    lie: 1.9,
  },
  {
    key: 'full',
    name: 'A full database',
    say: 'Two million orders in it, as in real life.',
    hours: 4,
    lie: 1.5,
  },
  {
    key: 'long',
    name: 'An hour instead of a minute',
    say: 'Slow leaks need time to show.',
    hours: 1,
    lie: 1.1,
  },
] as const
export type Honest = (typeof honest)[number]['key']
export function rehearse(on: readonly Honest[]) {
  const says = honest.reduce((n, h) => (on.includes(h.key) ? n : n * h.lie), truth)
  return {
    says,
    gap: (says / truth - 1) * 100,
    hours: 1 + honest.reduce((n, h) => n + (on.includes(h.key) ? h.hours : 0), 0),
  }
}
// The curve that the test draws, or the one that visitors will feel
export const feel = (limit: number, load: number) =>
  Math.min(2000, 60 / Math.max(0.03, 1 - load / limit))

// ——— The night before the sale
export const sale = { people: 40000, tickets: 5000, buy: 0.6, server: 300, pay: 600, look: 2 }
export function plan(perMinute: number, minutesToPay: number, servers: number) {
  const stay = sale.look + minutesToPay,
    crowd = perMinute * stay, // Little’s law
    clicks = crowd / 2, // everybody clicks every other second
    sold = perMinute * sale.buy
  return {
    crowd,
    clicks,
    busy: (100 * clicks) / (servers * sale.server),
    pay: (100 * sold) / sale.pay,
    minutes: sale.tickets / sold + stay,
    cost: servers * 9,
  }
}
