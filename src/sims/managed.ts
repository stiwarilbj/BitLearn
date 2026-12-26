// The calculations behind the ninth unit of Cloud Computing: databases and other rented services

// ——— The understudy
export type Second = 'none' | 'standby' | 'copy'
export type Stage = { second: Second; auto: boolean; memory: number; retry: boolean }
export const memories = [5, 60, 300]
const perSecond = 2
// At second 0, the main database goes dark.
export function failover({ second, auto, memory, retry }: Stage) {
  const notice = 20,
    // A stand-in that’s switched over by hand needs somebody who’s awake.
    ready =
      second === 'none'
        ? 3600
        : second === 'standby'
          ? notice + (auto ? 25 : 780)
          : notice + 40 + (auto ? 60 : 780),
    // The shop has to forget the old address before it can find the new one.
    found = ready + memory,
    back = found + (retry ? 2 : 180),
    // The standby always has everything. A read copy is a few seconds behind.
    lost = second === 'none' ? 0 : second === 'copy' ? 4 * perSecond : 0
  return { notice, ready, found, back, lost, missed: Math.round(back * perSecond) }
}

// ——— The stove and the pantry
// How many stoves are needed in each hour of an evening with a newsletter
export const hungry = [1, 1, 1, 1, 1, 1, 1, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 5, 9, 8, 6, 4, 2, 1]
export type Kitchen = { apart: boolean; data: number; low: number; high: number }
export function cook({ apart, data, low, high }: Kitchen) {
  // A machine with its own disk first has to copy all the data, 500 GB an hour.
  const delay = apart ? 0 : Math.max(1, Math.ceil(data / 500)),
    clamp = (n: number) => Math.min(high, Math.max(low, n)),
    on = hungry.map((_, h) => {
      const wish = (i: number) => clamp(hungry[(i + 24) % 24])
      // New ones only help after the copy. Those already there may go at once.
      return Math.min(wish(h - delay), Math.max(wish(h), low)) === wish(h)
        ? wish(h)
        : Math.max(low, Math.min(wish(h - delay), wish(h)))
    }),
    waiting = hungry.reduce((n, need, h) => n + Math.max(0, need - on[h]), 0),
    stoves = on.reduce((a, b) => a + b, 0),
    most = Math.max(...on),
    // With its own disk, every machine keeps the full data. Apart, they share one pantry.
    copies = apart ? 1 : most,
    cost = stoves * 0.5 + (copies * data * (apart ? 0.1 : 0.08)) / 30
  return { on, delay, waiting, stoves, copies, cost }
}

// ——— Read less, pay less
export const columns = ['date', 'city', 'name', 'street', 'book', 'text', 'price', 'photos'] as const
export type Column = (typeof columns)[number]
const width: Record<Column, number> = {
  date: 2,
  city: 3,
  name: 6,
  street: 9,
  book: 8,
  text: 38,
  price: 2,
  photos: 32,
}
export const months = 12
export type Query = { shape: 'rows' | 'columns'; split: boolean; all: boolean; march: boolean }
export const wanted: Column[] = ['date', 'city', 'price']
export function scan({ shape, split, all, march }: Query) {
  const cells = columns.map((c) =>
      Array.from({ length: months }, (_, m) => {
        const month = !march || !split || m === 2,
          column = shape === 'rows' || all || wanted.includes(c)
        return month && column
      }),
    ),
    share = columns.reduce(
      (n, c, i) => n + (width[c] / 100) * (cells[i].filter(Boolean).length / months),
      0,
    ),
    tb = 6 * share
  return { cells, share, tb, cost: tb * 5 }
}
export const widths = width

// ——— A drawer with a good name
export type Order = { nr: number; name: string; day: number; city: string }
const people = ['Eva', 'Ben', 'Noor', 'Mina', 'Ada', 'Theo', 'Kim', 'Ida']
export const orders: Order[] = Array.from({ length: 48 }, (_, i) => ({
  nr: 101 + i,
  name: people[(i * 5 + (i % 7)) % 8],
  day: 1 + Math.floor(i / 8),
  city: i % 5 < 3 ? 'Vienna' : i % 5 === 3 ? 'Oslo' : 'Rome',
}))
export type Key = 'name' | 'day' | 'city' | 'nr'
export type Sort = 'none' | 'day'
const mix = (s: string) => {
  let h = 8
  for (const c of s) h = (h * 13 + c.charCodeAt(0)) % 9973
  return h % 4
}
export function drawers(key: Key, sort: Sort) {
  const at = (o: Order) => mix(key + o[key]),
    all = [0, 1, 2, 3].map((d) => orders.filter((o) => at(o) === d)),
    eva = orders.filter((o) => o.name === 'Eva'),
    today = orders.filter((o) => o.day === 6),
    loads = [0, 1, 2, 3].map((d) => today.filter((o) => at(o) === d).length / today.length)
  // “Eva’s last three orders”: with the name as the key, it’s one drawer. Otherwise, all of them have to be searched.
  const open = key === 'name' ? 1 : 4,
    read = key === 'name' ? (sort === 'day' ? 3 : eva.length) : orders.length
  return { all, open, read, loads, hottest: Math.round(Math.max(...loads) * 100) }
}

// ——— The limit nobody read
export const limits = [
  { key: 'machines', name: 'Machines', limit: 20, each: 4, more: 64, days: 2, say: '' },
  { key: 'helpers', name: 'Helpers at once', limit: 1000, each: 180, more: 3000, days: 3, say: '' },
  { key: 'doors', name: 'Public addresses', limit: 5, each: 0.25, more: 20, days: 1, say: '' },
  {
    key: 'lines',
    name: 'Lines to the database',
    limit: 500,
    each: 90,
    more: 500,
    days: 2,
    say: 'fixed',
  },
  { key: 'mail', name: 'Emails a day', limit: 50000, each: 9000, more: 200000, days: 6, say: '' },
] as const
export type Limit = (typeof limits)[number]['key']
export type Rush = { times: number; asked: readonly Limit[]; pool: boolean; before: number }
export function rush({ times, asked, pool, before }: Rush) {
  const rows = limits.map((l) => {
      const need = Math.ceil(l.each * times * (l.key === 'lines' && pool ? 0.25 : 1)),
        granted = asked.includes(l.key) && l.key !== 'lines' && before >= l.days,
        limit = granted ? l.more : l.limit
      return { ...l, need, max: limit, granted, over: need > limit }
    }),
    // Whatever is tightest decides how many visitors get through.
    part = Math.min(1, ...rows.map((r) => r.max / r.need))
  return { rows, blocked: rows.filter((r) => r.over).length, turned: Math.round((1 - part) * 100) }
}

// ——— When the control room goes dark
export type Room = { houses: 2 | 3; each: number; grow: boolean; detour: 'hand' | 'ready' }
export const busy = 6
// 2 pm: the control room fails until 5 pm. 3 pm: one house fails, too. A normal afternoon needs six machines.
export function dark({ houses, each, grow, detour }: Room) {
  const total = houses * each,
    left = (houses - 1) * each,
    before = Math.min(1, total / busy),
    // While the control room is dark, nothing new can start and no address can be changed.
    after = Math.min(1, left / busy) * (detour === 'ready' ? 1 : (houses - 1) / houses),
    later = grow ? 1 : Math.min(1, left / busy)
  return {
    total,
    left,
    // Share of visitors who get an answer: noon to 3 pm, 3 pm to 5 pm, after 5 pm
    parts: [before, after, later],
    lost: Math.round((1 - after) * 100),
    ok: before >= 1 && after >= 1,
  }
}

// ——— Ten years of orders
export const ages = [
  { key: 'new', name: 'This year', gb: 120 },
  { key: 'mid', name: 'Years 2 and 3', gb: 200 },
  { key: 'old', name: 'Years 4 to 10', gb: 680 },
] as const
export const homes = [
  { key: 'main', name: 'Main database', price: 0.4, wait: 0.02 },
  { key: 'keys', name: 'Drawers', price: 0.25, wait: 0.01 },
  { key: 'files', name: 'Columns', price: 0.023, wait: 3 },
  { key: 'deep', name: 'Deep shelf', price: 0.002, wait: 43200 },
] as const
export type Age = (typeof ages)[number]['key']
export type Home = (typeof homes)[number]['key']
export type Store = Record<Age, readonly Home[]>
export function decade(s: Store) {
  const has = (a: Age, ...h: Home[]) => h.some((x) => s[a].includes(x)),
    cost = ages.reduce(
      (n, a) => n + s[a.key].reduce((k, h) => k + a.gb * homes.find((x) => x.key === h)!.price, 0),
      0,
    ),
    asks = [
      { say: 'Shop: take a new order', ok: has('new', 'main'), why: 'needs the main database' },
      {
        say: 'Eva: order last year’s book again',
        ok: has('new', 'main', 'keys') && has('mid', 'main', 'keys'),
        why: 'Eva’s waiting, so under a second',
      },
      {
        say: 'Ida: ten years in one chart',
        ok: ages.every((a) => has(a.key, 'files')),
        why: 'needs every year in columns',
      },
      {
        say: 'Tax office: a bill from year 8',
        ok: s.old.length > 0,
        why: 'has to exist, may take a day',
      },
    ]
  return { cost, asks, ok: asks.filter((x) => x.ok).length }
}
