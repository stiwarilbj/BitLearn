// The calculations behind the eleventh unit of Scalability, Security and Reliability: how good is good enough?

// ——— What does “up” mean?
export type Probe = 'ping' | 'page' | 'fast' | 'buy'
export const day = Array.from({ length: 24 }, (_, h) => {
  const visits = [
    8, 4, 2, 2, 3, 8, 20, 45, 70, 90, 420, 260, 140, 110, 95, 90, 100, 130, 170, 210, 190, 120, 60, 25,
  ][h]
  // What share of the requests worked, as each probe sees it
  const night = h === 3,
    slow = h === 10,
    pay = h === 18,
    part = h === 20
  return {
    visits,
    ping: night ? 0 : 1,
    page: night ? 0 : part ? 0.75 : 1,
    fast: night ? 0 : slow ? 0.35 : part ? 0.75 : 1,
    buy: night ? 0 : slow ? 0.35 : pay ? 0.1 : part ? 0.75 : 1,
    why: night
      ? 'A server restarts'
      : slow
        ? 'Pages take nine seconds'
        : pay
          ? 'Paying doesn’t work'
          : part
            ? 'One of four servers is broken'
            : '',
  }
})
export function report(probe: Probe, count: 'hours' | 'visits') {
  const w = day.map((d) => (count === 'hours' ? 1 : d.visits)),
    all = w.reduce((n, x) => n + x, 0)
  const says = (100 * day.reduce((n, d, i) => n + d[probe] * w[i], 0)) / all
  const visits = day.reduce((n, d) => n + d.visits, 0),
    truth = (100 * day.reduce((n, d) => n + d.buy * d.visits, 0)) / visits
  return { says, truth, gap: Math.abs(says - truth), visits, unhappy: visits * (1 - truth / 100) }
}

// ——— How many nines?
export const levels = [99, 99.5, 99.9, 99.95, 99.99, 99.999] as const
export const minutes = (percent: number, days = 365) => (1 - percent / 100) * days * 1440
export const holes = [
  {
    key: 'update',
    name: 'Weekly update, 2 minutes each',
    fix: 'Update without a break',
    min: 104,
    days: 5,
  },
  {
    key: 'disk',
    name: 'A broken disk in February',
    fix: 'A spare disk that takes over',
    min: 180,
    days: 3,
  },
  { key: 'cert', name: 'A certificate nobody renewed', fix: 'Renew it automatically', min: 95, days: 1 },
  {
    key: 'move',
    name: 'Moving the database in August',
    fix: 'Move it while it’s running',
    min: 240,
    days: 8,
  },
  {
    key: 'pay',
    name: 'The payment partner was down',
    fix: 'A second payment partner',
    min: 130,
    days: 10,
  },
] as const
export type Hole = (typeof holes)[number]['key']
export function yearWith(fixed: readonly Hole[]) {
  const down = holes.reduce<number>((n, h) => n + (fixed.includes(h.key) ? 0 : h.min), 0),
    days = holes.reduce<number>((n, h) => n + (fixed.includes(h.key) ? h.days : 0), 0)
  return { down, days, percent: 100 * (1 - down / (365 * 1440)) }
}

// ——— Chains and spares
export const links = [
  { key: 'door', name: 'Load balancer', up: 0.9999, cost: 1 },
  { key: 'web', name: 'Web server', up: 0.995, cost: 1 },
  { key: 'db', name: 'Database', up: 0.999, cost: 3 },
  { key: 'pay', name: 'Payment partner', up: 0.998, cost: 4 },
  { key: 'mail', name: 'Mail sender', up: 0.99, cost: 2 },
] as const
export type Link = (typeof links)[number]['key']
export function chain(spare: readonly Link[], loose: boolean, apart: boolean) {
  let up = 1
  const list = links.map((l) => {
    const two = spare.includes(l.key),
      own = two ? 1 - (1 - l.up) ** 2 : l.up,
      counts = !(loose && l.key === 'mail')
    if (counts) up *= own
    return { ...l, two, own, counts }
  })
  // Everything in one building stands or falls together
  if (!apart) up *= 0.9995
  const cost =
    links.reduce<number>((n, l) => n + (spare.includes(l.key) ? l.cost : 0), 0) + (apart ? 2 : 0)
  return { list, up: up * 100, cost, down: (1 - up) * 365 * 24 }
}

// ——— A budget for mistakes
export function month(o: { size: number; back: number; stop: boolean; goal: number }) {
  const budget = minutes(o.goal, 30),
    count = Math.ceil(40 / o.size),
    risk = Math.min(0.85, 0.03 * o.size ** 1.25)
  let left = budget,
    done = 0,
    owed = 0,
    luck = 0.4
  const line = [budget],
    events: { day: number; bad: boolean; min: number }[] = []
  for (let d = 1; d <= 30; d++) {
    owed += count / 30
    while (owed >= 1 - 1e-9) {
      owed -= 1
      if (o.stop && left <= 0) continue
      luck += risk
      const bad = luck >= 1,
        min = bad ? o.back * (1 + o.size / 8) : 0
      if (bad) luck -= 1
      left -= min
      done += Math.min(o.size, 40 - done)
      events.push({ day: d, bad, min })
    }
    line.push(left)
  }
  return { budget, line, events, left, done, broken: events.filter((e) => e.bad).length }
}

// ——— When should the phone ring?
export type Trouble = { name: string; from: number; long: number; share: number; real: boolean }
// Minutes from the start of three days. The share is the part of all requests that fail.
export const troubles: Trouble[] = [
  { name: 'Hiccup at 3 am', from: 180, long: 0.7, share: 1, real: false },
  { name: 'All down at noon', from: 720, long: 40, share: 1, real: true },
  { name: 'A slow leak', from: 1700, long: 1500, share: 0.007, real: true },
]
export function rings(o: { hours: number; speed: number; still: boolean }) {
  const allowed = 0.001,
    long = o.hours * 60,
    short = Math.max(5, long / 12)
  // How fast the budget burns, looking back over some minutes
  const burn = (t: Trouble, now: number, back: number) => {
    const a = Math.max(t.from, now - back),
      b = Math.min(t.from + t.long, now)
    return (0.0001 + (t.share * Math.max(0, b - a)) / back) / allowed
  }
  const list = troubles.map((t) => {
    let on = -1,
      off = -1
    for (let m = t.from; m < t.from + t.long + long + 60; m += 0.5) {
      const loud = burn(t, m, long) >= o.speed && (!o.still || burn(t, m, short) >= o.speed)
      if (loud && on < 0) on = m - t.from
      if (loud) off = m
    }
    const end = t.from + t.long
    return {
      ...t,
      on,
      after: on < 0 ? 0 : Math.max(0, off - end),
      spent: on < 0 ? (t.share * t.long) / 43.2 : (t.share * Math.min(on, t.long)) / 43.2,
    }
  })
  return {
    list,
    missed: list.filter((t) => t.real && t.on < 0).length,
    noise: list.filter((t) => !t.real && t.on >= 0).length,
    after: Math.max(...list.map((t) => t.after)),
    late: list[1].on,
  }
}

// ——— The price of perfect
export const shops = [
  { key: 'blog', name: 'A blog about theater', hour: 50 },
  { key: 'shop', name: 'The ticket shop', hour: 2000 },
  { key: 'help', name: 'The emergency number', hour: 1e7 },
] as const
export const priceOf = (nines: number) => 1000 * 8 ** (nines - 1)
export const lossOf = (nines: number, hour: number) => 8760 * 10 ** -nines * hour
export const sumOf = (nines: number, hour: number) => priceOf(nines) + lossOf(nines, hour)
export const bestOf = (hour: number) =>
  [1, 2, 3, 4, 5].reduce((a, b) => (sumOf(b, hour) < sumOf(a, hour) ? b : a))

// ——— A promise with a price
export const real = [99.97, 99.99, 99.93, 99.98, 99.72, 99.99, 99.96, 99.91, 99.99, 99.95, 99.98, 99.4]
export const offers = [
  { up: 99, more: 0 },
  { up: 99.5, more: 400 },
  { up: 99.9, more: 900 },
  { up: 99.95, more: 1000 },
  { up: 99.99, more: 1200 },
] as const
export function contract(offer: number, refund: number) {
  const o = offers[offer],
    fee = 5000 + o.more,
    broken = real.map((r) => r < o.up),
    count = broken.filter(Boolean).length,
    // Without a refund worth mentioning, or with a promise like that, the theaters won’t sign
    signed = refund >= 25 && o.up > 99
  return {
    fee,
    broken,
    count,
    signed,
    back: (count * fee * refund) / 100,
    year: signed ? 12 * fee - (count * fee * refund) / 100 : 0,
  }
}

// ——— A target for the ticket shop
export const journeys = [
  { key: 'look', name: 'Look at shows', harm: 40000, weeks: [1, 4, 20] },
  { key: 'buy', name: 'Buy a ticket', harm: 300000, weeks: [2, 6, 24] },
  { key: 'door', name: 'Show the ticket at the door', harm: 500000, weeks: [1, 3, 8] },
  { key: 'report', name: 'Monthly report for theaters', harm: 1000, weeks: [0, 3, 18] },
] as const
export const aims = [99, 99.9, 99.99] as const
export function plan(pick: readonly number[]) {
  const list = journeys.map((j, i) => {
    // You can’t be better than the payment partner you’re waiting for
    const up = j.key === 'buy' ? aims[pick[i]] * 0.9995 : aims[pick[i]]
    return { ...j, aim: aims[pick[i]], up, lost: j.harm * (100 - up), work: j.weeks[pick[i]] }
  })
  return {
    list,
    lost: list.reduce((n, j) => n + j.lost, 0),
    weeks: list.reduce((n, j) => n + j.work, 0),
  }
}
