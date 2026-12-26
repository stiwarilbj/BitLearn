// The calculations behind the first unit of Cloud-Native Architecture: where to cut
import { dice } from './goal.ts'

// ——— Built for bad days. Three events, and what each of them costs with a program that’s ready or not.
export const habits = [
  {
    key: 'outside',
    name: 'Keeps baskets outside',
    say: 'in a small shared store, not in its own memory',
  },
  { key: 'many', name: 'Runs as three copies', say: 'on different machines, and as four in a rush' },
  { key: 'quick', name: 'Starts in ten seconds', say: 'instead of ten minutes' },
  { key: 'polite', name: 'Finishes before it leaves', say: 'takes no new work, then ends' },
] as const
export type Habit = (typeof habits)[number]['key']
export function badDay(on: readonly Habit[]) {
  const has = (h: Habit) => on.includes(h),
    start = has('quick') ? 1 / 6 : 10
  // At three at night, half an order a minute, and five open baskets
  const machine = has('many')
    ? { orders: 0, baskets: has('outside') ? 0 : 2 }
    : { orders: Math.round((5 + start) * 0.5), baskets: has('outside') ? 0 : 5 }
  // With several copies, the next click often lands at a copy that doesn’t know the basket.
  const mixed = has('many') && !has('outside') ? 140 : 0
  // At eleven, four orders a minute, and sixty open baskets
  const update =
    (has('many') ? 0 : Math.round(start * 4)) + (has('outside') ? 0 : 60) + (has('polite') ? 0 : 6)
  // At five, twenty orders a minute for forty minutes. One copy can do five a minute.
  const crowd = has('many') ? Math.round(start * 5) : 600
  const parts = [
    {
      key: 'machine',
      at: '3:00',
      name: 'A machine dies',
      open: 20,
      lost: machine.orders + machine.baskets,
    },
    { key: 'mixed', at: 'all day', name: 'Clicks go to any copy', open: 400, lost: mixed },
    { key: 'update', at: '11:00', name: 'A new version', open: 120, lost: update },
    { key: 'crowd', at: '17:00', name: 'Everybody comes at once', open: 800, lost: crowd },
  ]
  return { parts, lost: parts.reduce((n, p) => n + p.lost, 0) }
}

// ——— The train waits for everyone. Six weeks of work, seen as waiting time per change.
export type Rails = { teams: number; own: boolean; shared: number }
export type Change = { team: number; done: number; live: number; bad: boolean; both: boolean }
export function rails({ teams, own, shared }: Rails) {
  const list: Change[] = [],
    days = 42
  for (let t = 0; t < teams; t++) {
    const roll = dice(7 + t * 31)
    for (let d = 1 + Math.floor(roll() * 4); d < days - 7; d += 3 + Math.floor(roll() * 4))
      list.push({
        team: t,
        done: d,
        live: 0,
        bad: roll() < 0.07,
        both: roll() * 100 < shared,
      })
  }
  if (own)
    // Everybody ships the day after. A broken change goes back and costs its own team two days.
    // Whatever two teams have to do together takes a week of talking.
    for (const c of list) c.live = c.done + 1 + (c.bad ? 2 : 0) + (c.both ? 7 : 0)
  else {
    // One train leaves every seventh day. If one wagon is broken, the whole train stays in the station.
    let waiting: Change[] = []
    const left = [...list].sort((a, b) => a.done - b.done)
    for (let day = 7; day < 200 && (left.length || waiting.length); day += 7) {
      while (left.length && left[0].done <= day) waiting.push(left.shift()!)
      if (waiting.some((c) => c.bad && c.live === 0)) {
        for (const c of waiting) if (c.bad) c.live = -1
        continue
      }
      for (const c of waiting) c.live = day
      waiting = []
    }
  }
  const waits = list.map((c) => c.live - c.done)
  const together = new Map<number, number>()
  for (const c of list) together.set(c.live, (together.get(c.live) ?? 0) + 1)
  return {
    list,
    days: Math.max(days, ...list.map((c) => c.live)),
    wait: waits.reduce((a, b) => a + b, 0) / waits.length,
    most: own ? Math.max(...waits) : Math.max(...together.values()),
    trains: own ? list.length : together.size,
  }
}

// ——— What is a rose? Which place needs which fact about it?
export const facts = [
  { key: 'number', name: 'Number', show: '#4711' },
  { key: 'title', name: 'Title', show: 'A Dozen Thanks' },
  { key: 'price', name: 'Price', show: '$49' },
  { key: 'stem', name: 'Stem length', show: '60 cm' },
  { key: 'age', name: 'Days in water', show: '2 days' },
  { key: 'weight', name: 'Weight', show: '1.2 kg' },
  { key: 'upright', name: 'Has to stand', show: 'this side up' },
] as const
export type Fact = (typeof facts)[number]['key']
export const places = [
  { key: 'shop', name: 'Shop', job: 'show it and sell it', needs: ['number', 'title', 'price'] },
  { key: 'florist', name: 'Florist', job: 'bind it while it’s fresh', needs: ['number', 'stem', 'age'] },
  {
    key: 'courier',
    name: 'Courier',
    job: 'bring it in one piece',
    needs: ['number', 'weight', 'upright'],
  },
] as const
export type Knows = Record<string, Fact[]>
export const knowsAll = (): Knows =>
  Object.fromEntries(places.map((p) => [p.key, facts.map((f) => f.key)]))
export function roses(k: Knows) {
  const missing = places.flatMap((p) =>
    p.needs.filter((f) => !k[p.key].includes(f)).map((f) => [p.key, f]),
  )
  const shared = facts.filter((f) => places.filter((p) => k[p.key].includes(f.key)).length > 1)
  // Whoever knows a fact has to be asked before it changes.
  const talks = facts.reduce(
    (n, f) => n + Math.max(0, places.filter((p) => k[p.key].includes(f.key)).length - 1),
    0,
  )
  return { missing, shared, talks }
}

// ——— Cut where it’s thin. Which parts were changed together, in the last hundred changes?
export const jobs = [
  { key: 'basket', name: 'Basket', x: 62, y: 46 },
  { key: 'cards', name: 'Cards', x: 112, y: 136 },
  { key: 'search', name: 'Search', x: 62, y: 214 },
  { key: 'pay', name: 'Payment', x: 200, y: 30 },
  { key: 'bill', name: 'Invoice', x: 336, y: 46 },
  { key: 'refund', name: 'Refund', x: 336, y: 128 },
  { key: 'stock', name: 'Stock', x: 200, y: 140 },
  { key: 'diary', name: 'Calendar', x: 200, y: 226 },
  { key: 'route', name: 'Route', x: 336, y: 214 },
] as const
export type Job = (typeof jobs)[number]['key']
export const pulls: [Job, Job, number][] = [
  ['basket', 'cards', 14],
  ['basket', 'search', 9],
  ['cards', 'search', 6],
  ['basket', 'pay', 3],
  ['pay', 'bill', 13],
  ['pay', 'refund', 11],
  ['bill', 'refund', 12],
  ['stock', 'diary', 15],
  ['diary', 'route', 10],
  ['stock', 'route', 8],
  ['stock', 'search', 3],
  ['refund', 'route', 2],
  ['cards', 'stock', 1],
]
export type Side = 0 | 1 | 2
export function slice(at: Record<string, Side>) {
  const over = pulls.filter(([a, b]) => at[a] !== at[b]),
    sizes = [0, 1, 2].map((s) => jobs.filter((j) => at[j.key] === s).length)
  return {
    over,
    sizes,
    crossing: over.reduce((n, [, , w]) => n + w, 0),
    all: pulls.reduce((n, [, , w]) => n + w, 0),
    biggest: Math.max(...sizes),
    parts: sizes.filter(Boolean).length,
  }
}

// ——— It used to be free. One page, many questions, and a distance.
export const reach = [
  { key: 'same', name: 'the same program', trip: 0.00005 },
  { key: 'house', name: 'another machine', trip: 0.5 },
  { key: 'city', name: 'another house', trip: 1.2 },
  { key: 'far', name: 'another continent', trip: 90 },
] as const
export type Reach = (typeof reach)[number]['key']
export type Asking = 'one' | 'six' | 'list'
export type Bar = { from: number; to: number; n: number }
export function phone({ items, where, how }: { items: number; where: Reach; how: Asking }) {
  const trip = reach.find((r) => r.key === where)!.trip,
    // Looking up one price takes a tenth of a millisecond, wherever that happens.
    work = 0.1,
    bars: Bar[] = [{ from: 0, to: trip + work, n: 1 }]
  let at = trip + work
  if (how === 'list') {
    bars.push({ from: at, to: at + trip + work * items, n: items })
    at += trip + work * items
  } else {
    const side = how === 'one' ? 1 : 6
    for (let i = 0; i < items; i += side) {
      bars.push({ from: at, to: at + trip + work, n: Math.min(side, items - i) })
      at += trip + work
    }
  }
  const calls = 1 + (how === 'list' ? 1 : items),
    // Each trip over the network has a chance of one in ten thousand to go wrong.
    fails = where === 'same' ? 0 : 1 - 0.9999 ** calls
  return { ms: at, bars, calls, fails, wait: at - work * (1 + items) }
}

// ——— Walls before houses. Who reaches into whose drawers, and how often is there something new in them?
export const rooms = [
  { key: 'basket', name: 'Basket', moves: 12, x: 72, y: 44 },
  { key: 'pay', name: 'Payment', moves: 40, x: 328, y: 44 },
  { key: 'stock', name: 'Stock', moves: 55, x: 200, y: 128 },
  { key: 'cards', name: 'Cards', moves: 3, x: 72, y: 212 },
  { key: 'route', name: 'Delivery', moves: 9, x: 328, y: 212 },
] as const
export type Room = (typeof rooms)[number]['key']
export const grabs: [Room, Room][] = [
  ['basket', 'stock'],
  ['route', 'stock'],
  ['pay', 'stock'],
  ['basket', 'pay'],
  ['route', 'pay'],
  ['cards', 'basket'],
  ['route', 'cards'],
  ['stock', 'route'],
]
export function plan(desks: readonly number[]) {
  const open = grabs.filter((_, i) => !desks.includes(i)),
    // One rebuilt drawer in ten breaks whoever reaches into it.
    broken = open.reduce((n, [, to]) => n + rooms.find((r) => r.key === to)!.moves / 10, 0)
  return {
    open,
    days: desks.length * 2,
    broken: Math.round(broken * 10) / 10,
    free: rooms.filter((r) => !open.some(([, to]) => to === r.key)),
  }
}

// ——— A vine around the old tree. Six paths, moved one at a time.
export const paths = [
  { key: '/photos', day: 30000, bug: 0 },
  { key: '/search', day: 12000, bug: 0 },
  { key: '/prices', day: 9000, bug: 0.08 },
  { key: '/basket', day: 6000, bug: 0 },
  { key: '/orders', day: 2000, bug: 0.3 },
  { key: '/login', day: 5000, bug: 0 },
] as const
export type Part = 0 | 5 | 100
export type Tree = {
  at: Record<string, Part>
  fixed: string[]
  hurt: number
  weeks: number
  log: string[]
}
export const tree = (): Tree => ({
  at: Object.fromEntries(paths.map((p) => [p.key, 0])) as Record<string, Part>,
  fixed: [],
  hurt: 0,
  weeks: 0,
  log: [],
})
export function graft(t: Tree, key: string, to: Part): Tree {
  const p = paths.find((x) => x.key === key)!,
    from = t.at[key],
    bug = p.bug > 0 && !t.fixed.includes(key),
    // Somebody notices within an hour, and until then everybody in that share is affected.
    hurt = to > from && bug ? Math.round((((p.day / 24) * to) / 100) * p.bug) : 0,
    say = !to
      ? `${key} goes back to the old program.`
      : hurt
        ? `${key}: errors for ${hurt} ${hurt === 1 ? 'person' : 'people'} within an hour.`
        : to === 100
          ? `${key} has moved completely.`
          : `${key}: 5% go to the new program, and it looks fine.`
  return {
    ...t,
    at: { ...t.at, [key]: to },
    hurt: t.hurt + hurt,
    weeks: t.weeks + 1,
    log: [say, ...t.log].slice(0, 4),
  }
}
export const mend = (t: Tree, key: string): Tree => ({
  ...t,
  fixed: [...t.fixed, key],
  weeks: t.weeks + 1,
  log: [`${key}: the mistake is fixed.`, ...t.log].slice(0, 4),
})
export const ill = (t: Tree, key: string) =>
  t.at[key] > 0 && !t.fixed.includes(key) && paths.some((p) => p.key === key && p.bug > 0)
export function trunk(t: Tree) {
  const all = paths.reduce((n, p) => n + p.day, 0),
    old = paths.reduce((n, p) => n + p.day * (1 - t.at[p.key] / 100), 0)
  return {
    old: (100 * old) / all,
    moved: paths.filter((p) => t.at[p.key] === 100 && !ill(t, p.key)).length,
  }
}

// ——— Put it together: cut the flower shop. Eleven jobs, four teams, and up to five programs.
export const crews = [
  { key: 'shop', name: 'Shop', hue: 'cool' },
  { key: 'money', name: 'Money', hue: 'good' },
  { key: 'green', name: 'Florists', hue: 'violet' },
  { key: 'road', name: 'Delivery', hue: 'warm' },
] as const
export const tasks = [
  { key: 'catalog', name: 'Catalog', crew: 'shop' },
  { key: 'search', name: 'Search', crew: 'shop' },
  { key: 'basket', name: 'Basket', crew: 'shop' },
  { key: 'photos', name: 'Photos', crew: 'shop' },
  { key: 'prices', name: 'Prices', crew: 'money' },
  { key: 'pay', name: 'Payment', crew: 'money' },
  { key: 'bill', name: 'Invoices', crew: 'money' },
  { key: 'stock', name: 'Stock', crew: 'green' },
  { key: 'diary', name: 'Calendar', crew: 'green' },
  { key: 'route', name: 'Routes', crew: 'road' },
  { key: 'track', name: 'Tracking', crew: 'road' },
] as const
export type Task = (typeof tasks)[number]['key']
// How often two jobs have to talk while one order is placed
const chats: [Task, Task, number][] = [
  ['catalog', 'search', 3],
  ['catalog', 'prices', 3],
  ['catalog', 'photos', 2],
  ['basket', 'prices', 2],
  ['basket', 'stock', 2],
  ['basket', 'pay', 1],
  ['prices', 'pay', 1],
  ['pay', 'bill', 3],
  ['stock', 'diary', 4],
  ['diary', 'route', 1],
  ['route', 'track', 4],
]
export function flowerShop(at: Record<string, number>) {
  const parts = [0, 1, 2, 3, 4].map((s) => tasks.filter((t) => at[t.key] === s)),
    used = parts.filter((p) => p.length)
  // Every other team in the same program is somebody to wait for. Eight changes a month per team
  const wait = used.reduce((n, p) => n + (new Set(p.map((t) => t.crew)).size - 1) * 8, 0),
    // A team whose jobs are spread over many programs is fine. A program without photos starts faster.
    talks = chats.filter(([a, b]) => at[a] !== at[b]).reduce((n, [, , k]) => n + k, 0),
    heavy = at.photos !== undefined && tasks.filter((t) => at[t.key] === at.photos).length > 1
  return {
    parts,
    count: used.length,
    wait,
    ms: 70 + talks * 8,
    care: used.length * 1.5,
    // Photos need forty times the memory. Whatever lives with them has to grow with them.
    waste: heavy ? (tasks.filter((t) => at[t.key] === at.photos).length - 1) * 30 : 0,
  }
}
