import { dice } from './goal.ts'

// The calculations behind the seventh unit of Cloud Computing: reading the bill and making it smaller

// ——— A receipt with many lines
export const parts = {
  service: ['Machines', 'Disks', 'Traffic', 'Diaries'],
  team: ['Shop', 'Covers', 'Print', 'Playground'],
  city: ['Frankfurt', 'Virginia', 'Sydney'],
} as const
export type Part = keyof typeof parts
export type Line = { service: string; team: string; city: string; before: number; after: number }
export const lines: Line[] = (() => {
  const roll = dice(11),
    out: Line[] = []
  parts.service.forEach((service, s) =>
    parts.team.forEach((team, t) =>
      parts.city.forEach((city, c) => {
        const base = [310, 60, 45, 30][s] * [2.1, 1, 0.8, 0.4][t] * [1.5, 0.7, 0.3][c],
          before = Math.round(base * (0.8 + roll() * 0.4)),
          odd = service === 'Diaries' && team === 'Covers' && city === 'Virginia',
          tiny = service === 'Disks' && team === 'Playground' && city === 'Sydney'
        out.push({
          service,
          team,
          city,
          before,
          after: odd ? before + 1840 : tiny ? before * 4 : Math.round(before * (0.95 + roll() * 0.12)),
        })
      }),
    ),
  )
  return out
})()
export type Filter = Partial<Record<Part, string>>
export function groups(by: Part, f: Filter) {
  const hit = lines.filter((l) => (Object.keys(f) as Part[]).every((k) => !f[k] || l[k] === f[k]))
  const rows = parts[by]
    .map((name) => {
      const mine = hit.filter((l) => l[by] === name)
      return {
        name,
        before: mine.reduce((n, l) => n + l.before, 0),
        after: mine.reduce((n, l) => n + l.after, 0),
        lines: mine.length,
      }
    })
    .filter((r) => r.lines)
  return {
    rows,
    count: hit.length,
    before: hit.reduce((n, l) => n + l.before, 0),
    after: hit.reduce((n, l) => n + l.after, 0),
  }
}

// ——— It’s free to come in
export const tariff = { out: 0.09, door: 0.06, city: 0.02, house: 0.02 } // dollars for each gigabyte
export type Way = { views: number; small: boolean; door: boolean; together: boolean }
export function traffic({ views, small, door, together }: Way) {
  const seen = views * (small ? 0.25 : 1), // terabytes a month
    ways = [
      { name: 'Photos coming in', tb: 3, price: 0, say: 'free' },
      {
        name: 'Pictures to visitors',
        tb: seen,
        price: door ? tariff.door : tariff.out,
        say: door ? 'through the front door' : 'straight from the bucket',
      },
      {
        name: 'Shop to database',
        tb: 8,
        price: together ? 0 : tariff.house,
        say: together ? 'in the same house' : 'from house to house, both ways',
      },
      { name: 'Copy in a second city', tb: 2, price: tariff.city, say: 'from city to city' },
    ].map((w) => ({ ...w, sum: w.tb * 1000 * w.price }))
  return { ways, sum: ways.reduce((n, w) => n + w.sum, 0) }
}

// ——— Promise to stay
export const hours: number[] = (() => {
  const roll = dice(5)
  return Array.from({ length: 168 }, (_, h) => {
    const day = Math.floor(h / 24),
      t = h % 24,
      evening = Math.exp(-((t - 20) ** 2) / 10),
      noon = Math.exp(-((t - 12) ** 2) / 24)
    return Math.round(4 + (day > 4 ? 13 : 8) * evening + 4 * noon + roll() * 1.5)
  })
})()
export const sorted = [...hours].sort((a, b) => b - a)
export function promise(level: number, less: boolean, price = 0.6) {
  // Each machine costs 10 cents an hour. Whoever promises pays 6, used or not.
  const need = less ? hours.map((h) => Math.round(h / 2)) : hours,
    top = need.reduce((n, h) => n + Math.max(0, h - level), 0),
    idle = need.reduce((n, h) => n + Math.max(0, level - h), 0),
    week = level * 168 * 0.1 * price + top * 0.1
  return {
    need,
    year: week * 52,
    idle: level ? idle / (level * 168) : 0,
    plain: need.reduce((n, h) => n + h, 0) * 5.2,
  }
}
export const best = Array.from({ length: 21 }, (_, i) => promise(i, false).year).reduce(
  (b, x, i, all) => (x < all[b] ? i : b),
  0,
)

// ——— The cheap seats
export const saves = [0, 2, 10, 20, 60, 120] // minutes between two saves, 0 is never
export type Seat = { cheap: boolean; every: number }
export function night({ cheap, every }: Seat, seed = 3) {
  const roll = dice(seed),
    work = 600, // minutes of computing
    spans: { from: number; to: number; kind: 'work' | 'lost' | 'save' | 'wait' }[] = []
  let at = 0,
    done = 0,
    stops = 0,
    paid = 0
  let next = cheap ? 70 + roll() * 110 : Infinity
  while (done < work && at < 840) {
    // Work until the next save, the end of the job, or the moment when the machine is taken away.
    const start = at,
      want = every ? Math.min(every, work - done) : work - done,
      stop = Math.min(next, 840)
    if (at + want <= stop) {
      at += want
      done += want
      spans.push({ from: start, to: at, kind: 'work' })
      if (every && done < work) {
        spans.push({ from: at, to: at + 1, kind: 'save' })
        at += 1
      }
      paid += at - start
      if (at < next) continue
    } else {
      at = stop
      paid += at - start
      spans.push({ from: start, to: at, kind: 'lost' })
      if (!every) done = 0
      if (at >= 840) break
    }
    stops++
    spans.push({ from: at, to: at + 6, kind: 'wait' })
    at += 6
    next = at + 70 + roll() * 110
  }
  // Without saves, everything before an interruption is lost, not just the last piece.
  return {
    spans,
    stops,
    ready: done >= work,
    end: at,
    cost: (paid / 60) * (cheap ? 0.3 : 1),
    lost: spans.filter((s) => s.kind === 'lost').reduce((n, s) => n + s.to - s.from, 0),
  }
}

// ——— Lights off at night
export const week = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const
// Who needs the test shop, and when? On Thursday, Theo works late.
export const needs = (d: number, h: number) =>
  (d < 5 && h >= 8 && h < 18) || (d === 3 && h >= 20 && h < 22)
export type Lights = { from: number; to: number; weekend: boolean; bell: boolean }
export function lights({ from, to, weekend, bell }: Lights) {
  const cells = week.map((_, d) =>
    Array.from({ length: 24 }, (_, h) => {
      const plan = (weekend || d < 5) && h >= from && h < to,
        need = needs(d, h),
        on = plan || (bell && need)
      return on ? (need ? 'used' : 'idle') : need ? 'missing' : 'off'
    }),
  )
  const count = (k: string) => cells.flat().filter((c) => c === k).length
  return { cells, on: count('used') + count('idle'), idle: count('idle'), missing: count('missing') }
}

// ——— Who ordered this?
export const start = 9 // On this day, somebody forgets thirty big machines.
export const usual = (() => {
  const roll = dice(8)
  return Array.from({ length: 30 }, (_, i) =>
    Math.round((40 * (0.9 + roll() * 0.2) + (i + 1 === 28 ? 26 : 0)) * 1),
  )
})()
export const extra = 180
export type Watch = { kind: 'none' | 'spent' | 'odd'; limit: number; tag: boolean }
export const budget = 1500
export function month({ kind, limit, tag }: Watch) {
  let sum = 0,
    seen = 0
  const false_: number[] = []
  // First, what would the month look like if nobody stopped it?
  const wild = usual.map((u, i) => u + (i + 1 >= start ? extra : 0))
  for (let d = 1; d <= 30 && !seen; d++) {
    sum += wild[d - 1]
    const before = usual.slice(Math.max(0, d - 8), d - 1),
      mean = before.length ? before.reduce((n, x) => n + x, 0) / before.length : 40
    if (kind === 'spent' && sum > budget) seen = d
    if (kind === 'odd' && d > 3 && wild[d - 1] > mean * (1 + limit / 100)) {
      if (d >= start) seen = d
      else false_.push(d)
    }
  }
  const noticed = seen || 30,
    // With a name on the machine, one message is enough. Without one, the search takes three days.
    stopped = Math.min(30, noticed + (tag ? 0 : 3)),
    days = usual.map((u, i) => u + (i + 1 >= start && i + 1 <= stopped ? extra : 0))
  // After that, a day with planned extra work may still ring the bell.
  if (kind === 'odd')
    for (let d = stopped + 1; d <= 30; d++) {
      const mean = usual.slice(Math.max(0, d - 8), d - 1).reduce((n, x) => n + x, 0) / Math.min(7, d - 1)
      if (days[d - 1] > mean * (1 + limit / 100)) false_.push(d)
    }
  return {
    days,
    noticed,
    stopped,
    damage: (stopped - start + 1) * extra,
    alarms: false_,
    sum: days.reduce((n, x) => n + x, 0),
  }
}

// ——— Half the bill
export const measures = [
  { key: 'shrink', name: 'Take smaller machines', days: 3, say: 'They’re half empty' },
  { key: 'promise', name: 'Promise them for a year', days: 1, say: '35% off what’s running now' },
  { key: 'night', name: 'Lights off in the playground', days: 1, say: 'At night and on weekends' },
  { key: 'cold', name: 'Old photos onto cold shelves', days: 1, say: 'After 90 days' },
  { key: 'small', name: 'Send smaller pictures', days: 2, say: 'Nobody sees a difference' },
  { key: 'diary', name: 'Keep diaries for 30 days', days: 1, say: 'So far, it’s forever' },
  { key: 'rewrite', name: 'Rewrite the shop as functions', days: 25, say: 'The big idea' },
] as const
export type Measure = (typeof measures)[number]['key']
export function halved(order: readonly Measure[]) {
  const bill = { Machines: 3400, Playground: 600, Photos: 900, Traffic: 600, Diaries: 500 }
  let promised = 0
  for (const k of order) {
    if (k === 'shrink') {
      // Whoever has promised pays for the promise, even if less is running.
      if (!promised) bill.Machines *= 0.5
    } else if (k === 'promise') {
      bill.Machines = Math.round(bill.Machines * 0.65)
      promised = bill.Machines
    } else if (k === 'night') bill.Playground = 210
    else if (k === 'cold') bill.Photos = 400
    else if (k === 'small') bill.Traffic = 200
    else if (k === 'diary') bill.Diaries = 100
    else if (k === 'rewrite') bill.Machines = Math.max(promised, Math.round(bill.Machines * 0.4))
  }
  return {
    bill,
    sum: Object.values(bill).reduce((n, x) => n + x, 0),
    days: order.reduce((n, k) => n + measures.find((m) => m.key === k)!.days, 0),
    stuck:
      order.includes('promise') &&
      order.includes('shrink') &&
      order.indexOf('promise') < order.indexOf('shrink'),
  }
}
