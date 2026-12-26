import { apart, roundTrip, type City } from '../read/world.ts'
import { dice } from './goal.ts'

// The calculations behind the second unit of Cloud Computing: houses, cities and what happens when
// one of them goes dark

// ——— Three houses, one city
export const each = 100 // requests a second that one machine can handle
export function houses(count: number, per: number, dark: readonly number[], need = 900) {
  const lit = count - dark.length,
    room = lit * per * each,
    served = Math.min(need, room)
  return {
    machines: count * per,
    lit,
    room,
    // How full the machines are in every house that still has light
    full: room ? need / room : Infinity,
    refused: need - served,
    month: count * per * 60,
    // Machines that would be enough if nothing ever happened
    bare: Math.ceil(need / each),
  }
}

// ——— Close, cheap or clean?
// Prices and grams are invented for this course. Their order resembles the real one.
export const places = [
  { city: 'Washington', price: 100, grams: 370, eu: false },
  { city: 'Montreal', price: 107, grams: 30, eu: false },
  { city: 'São Paulo', price: 155, grams: 100, eu: false },
  { city: 'London', price: 114, grams: 210, eu: false },
  { city: 'Frankfurt', price: 115, grams: 340, eu: true },
  { city: 'Stockholm', price: 104, grams: 25, eu: true },
  { city: 'Mumbai', price: 102, grams: 650, eu: false },
  { city: 'Sydney', price: 121, grams: 550, eu: false },
] as const satisfies { city: City; price: number; grams: number; eu: boolean }[]
export const crowds = {
  vienna: { name: 'Vienna and around', at: [['Vienna', 1]] },
  ocean: {
    name: 'Half New York, half Vienna',
    at: [
      ['Vienna', 0.5],
      ['New York', 0.5],
    ],
  },
  world: {
    name: 'All over the world',
    at: [
      ['Vienna', 0.25],
      ['New York', 0.25],
      ['São Paulo', 0.15],
      ['Mumbai', 0.2],
      ['Sydney', 0.15],
    ],
  },
} as const satisfies Record<string, { name: string; at: (readonly [City, number])[] }>
export type Crowd = keyof typeof crowds
// There and back in milliseconds. Cables take detours, so the way is half as long again.
export const ping = (a: City, b: City) => 3 + roundTrip(apart(a, b)) * 1.5
export function settle(crowd: Crowd, at: number) {
  const p = places[at],
    ways = crowds[crowd].at.map(([city, share]) => ({ city, share, ms: ping(city, p.city) }))
  return { ...p, ways, ms: ways.reduce((n, w) => n + w.share * w.ms, 0) }
}

// ——— How far does it reach?
export const goods = [
  { name: 'Machines', one: 60, all: 90, need: true, how: 'three smaller ones' },
  { name: 'Database', one: 80, all: 160, need: true, how: 'a double in house B' },
  { name: 'Photos', one: 8, all: 10, need: true, how: 'a copy in each house' },
  { name: 'Address', one: 4, all: 18, need: true, how: 'a door for all houses' },
  { name: 'Statistics', one: 20, all: 60, need: false, how: 'three of them' },
] as const
export type Dark = '' | 'A' | 'B' | 'city'
export function reach(wide: readonly number[], dark: Dark) {
  const rows = goods.map((g, i) => {
    const all = wide.includes(i)
    return {
      ...g,
      wide: all,
      month: all ? g.all : g.one,
      down: dark === 'city' || (dark === 'A' && !all),
      houses: (['A', 'B', 'C'] as const).map(
        (h) => (all ? g.name !== 'Database' || h !== 'C' : h === 'A') && dark !== 'city' && dark !== h,
      ),
    }
  })
  return {
    rows,
    open: rows.every((r) => !r.need || !r.down),
    month: rows.reduce((n, r) => n + r.month, 0),
  }
}

// ——— A second kitchen
export const kitchens = [
  { key: 'recipe', name: 'Only a backup', cost: 40, build: 40, load: 90, grow: 8 },
  { key: 'pantry', name: 'The data, always fresh', cost: 150, build: 25, load: 0, grow: 8 },
  { key: 'small', name: 'A small copy that runs', cost: 340, build: 0, load: 0, grow: 8 },
  { key: 'full', name: 'A second shop, just as big', cost: 1000, build: 0, load: 0, grow: 0 },
] as const
export function standby(kind: number, every: number, trained: boolean) {
  const k = kitchens[kind],
    parts = [
      { name: 'Notice it', time: 5 },
      { name: 'Decide', time: trained ? 5 : 45 },
      { name: 'Build machines', time: k.build },
      { name: 'Load the data', time: k.load },
      { name: 'Grow', time: k.grow },
      { name: 'Turn the sign', time: 5 },
    ].filter((p) => p.time)
  let at = 0
  return {
    parts: parts.map((p) => ({ ...p, from: at, to: (at += p.time) })),
    down: at,
    // Minutes of orders that nobody will ever see again, on the worst day
    lost: kind ? 0.1 : every * 60,
    month: k.cost + (trained ? 20 : 0),
  }
}

// ——— The sign on the door
export function signpost(ttl: number, every: number, misses: number, at: number) {
  const notice = every * misses,
    // Three in a hundred have a device that never forgets an old address.
    stubborn = 0.03,
    moved = at < notice ? 0 : (1 - stubborn) * Math.min(1, (at - notice) / ttl)
  return {
    notice,
    moved,
    // When 95 of 100 have arrived
    most: notice + (0.95 / (1 - stubborn)) * ttl,
    // One check in a hundred gets lost although everything’s fine.
    alarms: ((30 * 86400) / every) * 0.01 ** misses,
    asks: Math.round(6000 / ttl),
  }
}

// ——— Data that stays at home
export const rooms = ['Frankfurt', 'Stockholm', 'Washington'] as const
export type Spot = (typeof rooms)[number]
export const stops = [
  { name: 'Order database', may: [0, 1, 2], whole: true, why: 'needs the name to send a parcel' },
  { name: 'Backup', may: [0, 1, 2], whole: true, why: 'has to be complete' },
  { name: 'Error messages', may: [0, 1, 2], whole: false, why: 'only needs a number' },
  { name: 'Statistics', may: [2], whole: false, why: 'only runs in Washington' },
  { name: 'Help at night', may: [2], whole: false, why: 'the night team is in Washington' },
] as const
export function flow(at: readonly number[], masked: readonly number[]) {
  const rows = stops.map((s, i) => {
    const hidden = masked.includes(i)
    return {
      ...s,
      at: rooms[at[i]],
      hidden,
      sees: hidden ? 'customer 5512, order 81' : 'Eva Novak, Vienna, order 81',
      leaks: at[i] === 2 && !hidden,
      broken: s.whole && hidden,
    }
  })
  return {
    rows,
    leaks: rows.filter((r) => r.leaks).length,
    broken: rows.filter((r) => r.broken).length,
    apart: +(at[0] !== at[1]),
  }
}

// ——— Small talk costs money
export type Talk = { count: number; home: boolean; zip: boolean; copies: boolean }
// Two million pages a day. Each one takes 30 calls to the cart and 10 to the database, 40 kB each.
export function chat({ count, home, zip, copies }: Talk) {
  const month = (calls: number) => (2e6 * 30 * calls * 40e3) / 1e12, // terabytes
    away = (count - 1) / count,
    size = zip ? 0.25 : 1,
    cart = month(30) * size * (home ? 0 : away),
    data = month(10) * size * (copies ? 0 : away),
    // Every change goes to each copy, about two terabytes a month.
    sync = copies ? 2 * size * (count - 1) : 0,
    tb = cart + data + sync
  return { cart, data, sync, tb, cost: tb * 1000 * 0.02 + (copies ? (count - 1) * 45 : 0) }
}

// ——— The city goes quiet
export const minute = 200 // dollars of lost sales while the shop is closed
export const moving = 9000 // what a move costs: 20 dark minutes, lost data, and the way back
// Most outages are short, and a few last for hours.
export function outages(seed: number, n = 20) {
  const roll = dice(seed)
  return Array.from({ length: n }, () => Math.round(Math.min(600, 6 / Math.max(0.004, roll()) ** 1.25)))
}
export function rule(list: readonly number[], after: number) {
  const rows = list.map((long) => {
    const go = long > after
    return { long, go, cost: go ? after * minute + moving : long * minute }
  })
  const mean = (f: (long: number) => number) => list.reduce((n, l) => n + f(l), 0) / list.length
  return {
    rows,
    mean: rows.reduce((n, r) => n + r.cost, 0) / list.length,
    wait: mean((l) => l * minute),
    leave: mean(() => moving),
    // Somebody who can see the future pays the smaller of the two.
    prophet: mean((l) => Math.min(l * minute, moving)),
    worst: Math.max(...rows.map((r) => r.cost)),
  }
}
