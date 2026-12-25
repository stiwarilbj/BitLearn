// The calculations behind the twelfth unit of Scalability, Security and Reliability: seeing inside

const seed = (n: number) => {
  const x = Math.sin(n * 91.7 + 47.3) * 43758.5453
  return x - Math.floor(x)
}

// ——— Four numbers on the wall
export type Gauge = 'traffic' | 'errors' | 'slow' | 'full' | 'cpu' | 'temp' | 'users' | 'lines'
export const gauges: { key: Gauge; name: string }[] = [
  { key: 'traffic', name: 'Requests a second' },
  { key: 'errors', name: 'Share of errors' },
  { key: 'slow', name: 'How long the slowest wait' },
  { key: 'full', name: 'How full the tightest spot is' },
  { key: 'cpu', name: 'Processor of server 2' },
  { key: 'temp', name: 'Room temperature' },
  { key: 'users', name: 'Accounts so far' },
  { key: 'lines', name: 'Lines of code' },
]
export const mornings = [
  {
    name: 'Tickets go on sale',
    show: ['traffic'],
    what: 'Ten times the visitors, and everything’s holding.',
  },
  { name: 'A broken update', show: ['errors'], what: 'One in eight purchases fails.' },
  {
    name: 'A query without an index',
    show: ['slow'],
    what: 'Most pages are quick. Some take nine seconds.',
  },
  {
    name: 'The disk is filling up',
    show: ['full'],
    what: 'Nothing’s wrong yet. In two hours, it will be.',
  },
  {
    name: 'The way to you is cut',
    show: ['traffic'],
    what: 'No errors, everything quick, and nobody’s there.',
  },
] as const
export function wall(on: readonly Gauge[]) {
  const list = mornings.map((m) => ({ ...m, seen: m.show.some((s) => on.includes(s)) }))
  return { list, seen: list.filter((m) => m.seen).length }
}
export function curve(g: Gauge, m: number): number[] {
  return Array.from({ length: 25 }, (_, t) => {
    const wob = seed(t + m * 31 + g.length * 7) * 0.06,
      up = t > 12 ? 1 : 0
    const base = {
      traffic: 0.3,
      errors: 0.03,
      slow: 0.15,
      full: 0.35,
      cpu: 0.4,
      temp: 0.5,
      users: 0.6,
      lines: 0.7,
    }[g]
    let v = base + wob
    if (g === 'traffic' && m === 0) v += up * 0.6
    if (g === 'traffic' && m === 4) v = up ? 0.02 : v
    if (g === 'errors' && m === 1) v += up * 0.6
    if (g === 'slow' && m === 2) v += up * 0.65
    if (g === 'full' && m === 3) v += Math.max(0, t - 8) * 0.032
    if (g === 'cpu' && m === 0) v += up * 0.12
    if (g === 'cpu') v += (seed(t * 3 + m) - 0.5) * 0.3
    return Math.max(0, Math.min(1, v))
  })
}

// ——— A diary worth reading
export type Ink = 'time' | 'order' | 'who' | 'what' | 'took' | 'secret' | 'every'
export const inks: { key: Ink; name: string; say: string; bytes: number }[] = [
  { key: 'time', name: 'When', say: '18:04:12', bytes: 20 },
  { key: 'order', name: 'Which order', say: 'order=4711', bytes: 14 },
  { key: 'who', name: 'Which customer, as a number', say: 'customer=812', bytes: 16 },
  { key: 'what', name: 'What went wrong, exactly', say: 'payment refused: timeout', bytes: 40 },
  { key: 'took', name: 'How long it took', say: 'took=9.2s', bytes: 12 },
  { key: 'secret', name: 'The whole request', say: 'card=4111 1111…', bytes: 900 },
  { key: 'every', name: 'Each step, even if all is well', say: 'entered function a()', bytes: 2400 },
]
export const asks = [
  { q: 'Ana says, “my order failed.” Which line is it?', need: ['order', 'who'] },
  { q: 'Since when has this been happening?', need: ['time'] },
  { q: 'Was it the payment partner?', need: ['what'] },
  { q: 'Is it slow, or is it broken?', need: ['took'] },
] as const
export function diary(on: readonly Ink[]) {
  const list = asks.map((a) => ({ q: a.q, ok: a.need.every((n) => on.includes(n)) })),
    bytes = inks.reduce((n, i) => n + (on.includes(i.key) ? i.bytes : 0), 0) + 4
  return {
    list,
    answered: list.filter((a) => a.ok).length,
    bytes,
    cost: (bytes * 6e6 * 30 * 0.5) / 1e9,
    secret: on.includes('secret'),
  }
}

// ——— Follow one request
export type Span = { name: string; from: number; long: number; deep: number }
// What one purchase looks like. The options change the times.
export function trace(o: { once: boolean; cache: boolean; later: boolean; side: boolean }): Span[] {
  const seats = o.once ? 60 : 8 * 60,
    show = o.cache ? 5 : 180,
    list: Span[] = []
  let t = 20
  list.push({ name: 'Sign-in', from: t, long: 40, deep: 1 })
  t += 40
  const both = Math.max(show, seats)
  list.push({ name: 'Show and pictures', from: t, long: show, deep: 1 })
  const at = o.side ? t : t + show
  if (o.once) list.push({ name: 'All 8 seats at once', from: at, long: 60, deep: 1 })
  else
    for (let i = 0; i < 8; i++)
      list.push({ name: `Seat ${i + 1}`, from: at + i * 60, long: 60, deep: 1 })
  t += o.side ? both : show + seats
  list.push({ name: 'Payment partner', from: t, long: 420, deep: 1 })
  t += 420
  if (!o.later) {
    list.push({ name: 'Send the mail', from: t, long: 310, deep: 1 })
    t += 310
  }
  return [{ name: 'Buy a ticket', from: 0, long: t + 20, deep: 0 }, ...list]
}

// ——— Count without going broke
export type Tag = 'page' | 'status' | 'server' | 'country' | 'browser' | 'customer'
export const tags: { key: Tag; name: string; many: number }[] = [
  { key: 'page', name: 'Which page', many: 12 },
  { key: 'status', name: 'Went well or not', many: 2 },
  { key: 'server', name: 'Which server', many: 8 },
  { key: 'country', name: 'Which country', many: 60 },
  { key: 'browser', name: 'Which browser', many: 15 },
  { key: 'customer', name: 'Which customer', many: 1000000 },
]
export function series(on: readonly Tag[]) {
  const n = tags.reduce((x, t) => x * (on.includes(t.key) ? t.many : 1), 1)
  return { n, cost: on.length ? n * 0.05 : 0 }
}
export const wants = [
  { q: 'Is one page broken?', need: ['page', 'status'] },
  { q: 'Is one server sick?', need: ['server', 'status'] },
  { q: 'Is it only in one country?', need: ['country', 'status'] },
] as const
// Two separate counters. A question is answered if one of them has everything it needs.
export function counters(a: readonly Tag[], b: readonly Tag[]) {
  const one = series(a),
    two = series(b)
  const list = wants.map((w) => ({
    q: w.q,
    ok: [a, b].some((on) => w.need.every((t) => on.includes(t))),
  }))
  return {
    list,
    answered: list.filter((w) => w.ok).length,
    n: (a.length ? one.n : 0) + (b.length ? two.n : 0),
    cost: one.cost + two.cost,
  }
}

// ——— A picture that lies
// 24 hours of waiting times in seconds. One spike lasts for a few minutes only.
export const minutesOf = Array.from({ length: 288 }, (_, i) => {
  const busy = 0.3 + 0.12 * Math.sin(((i - 90) / 288) * 2 * Math.PI),
    spike = i >= 220 && i < 224 ? 5.6 : 0
  return busy + seed(i) * 0.08 + spike
})
export function zoom(step: number, how: 'mean' | 'max') {
  const out: number[] = []
  for (let i = 0; i < 288; i += step) {
    const part = minutesOf.slice(i, i + step)
    out.push(how === 'max' ? Math.max(...part) : part.reduce((a, b) => a + b, 0) / part.length)
  }
  return { at: out, top: Math.max(...out), hidden: Math.max(...out) < 1 }
}
// Four groups of numbers with the same average, that look nothing alike
export const shapes = [
  { name: 'All much the same', at: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2] },
  { name: 'Two groups', at: [0.5, 0.5, 0.5, 0.5, 0.5, 3.5, 3.5, 3.5, 3.5, 3.5] },
  { name: 'One far out', at: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 15.5] },
]

// ——— The alarm that cried wolf
export const alarms = [
  { key: 'cpu', name: 'Processor above 80 percent', night: 9, real: 0, only: false },
  { key: 'disk', name: 'Disk above 70 percent', night: 6, real: 0, only: false },
  { key: 'restart', name: 'A server has restarted', night: 5, real: 0, only: false },
  { key: 'pay', name: 'Fewer than half the usual purchases', night: 1, real: 1, only: true },
  { key: 'burn', name: 'The error budget burns 6 times too fast', night: 1, real: 1, only: true },
  { key: 'full', name: 'The disk will be full within 4 hours', night: 1, real: 1, only: true },
  { key: 'cert', name: 'The certificate runs out in 60 days', night: 3, real: 0, only: false },
] as const
export type Bell = (typeof alarms)[number]['key']
export function week(on: readonly Bell[]) {
  const list = alarms.filter((a) => on.includes(a.key)),
    rings = list.reduce((n, a) => n + a.night, 0),
    real = list.reduce<number>((n, a) => n + a.real, 0),
    // The more often it was for nothing, the more often people turn over and go back to sleep
    trust = rings ? Math.max(0.1, 1 - (rings - real) * 0.045) : 1
  return { rings, real, trust: trust * 100, caught: real * trust, missed: 3 - real * trust }
}

// ——— Is it me or them?
export const places = ['New York', 'Denver', 'Los Angeles', 'Toronto'] as const
export const faults = [
  { name: 'Our update is broken', inside: false, outside: [0, 0, 0, 0], partner: true, other: true },
  { name: 'A cable near Denver', inside: true, outside: [1, 0, 1, 1], partner: true, other: true },
  {
    name: 'The payment partner is down',
    inside: false,
    outside: [0, 0, 0, 0],
    partner: false,
    other: true,
  },
  { name: 'Our name doesn’t resolve', inside: true, outside: [0, 0, 0, 0], partner: true, other: true },
] as const
export type Look = 'inside' | 'outside' | 'partner' | 'other'
// Which of the four faults still fit what you’ve looked at?
export function suspects(fault: number, seen: readonly Look[]) {
  const f = faults[fault]
  return faults
    .filter((x) => seen.every((k) => JSON.stringify(x[k]) === JSON.stringify(f[k])))
    .map((x) => x.name)
}

// ——— Slow since Tuesday
export type Cut = 'page' | 'browser' | 'country' | 'server' | 'size'
export const cuts: { key: Cut; name: string; rows: { name: string; before: number; now: number }[] }[] =
  [
    {
      key: 'page',
      name: 'Page',
      rows: [
        { name: 'Start', before: 0.3, now: 0.3 },
        { name: 'Show', before: 0.4, now: 0.4 },
        { name: 'My orders', before: 0.5, now: 2.4 },
      ],
    },
    {
      key: 'browser',
      name: 'Browser',
      rows: [
        { name: 'Chrome', before: 0.4, now: 0.9 },
        { name: 'Safari', before: 0.4, now: 0.9 },
        { name: 'Firefox', before: 0.4, now: 0.9 },
      ],
    },
    {
      key: 'country',
      name: 'Country',
      rows: [
        { name: 'US', before: 0.4, now: 0.9 },
        { name: 'Canada', before: 0.4, now: 0.9 },
        { name: 'UK', before: 0.5, now: 1 },
      ],
    },
    {
      key: 'server',
      name: 'Server',
      rows: [
        { name: 'Server 1', before: 0.4, now: 0.9 },
        { name: 'Server 2', before: 0.4, now: 0.9 },
        { name: 'Server 3', before: 0.4, now: 0.9 },
      ],
    },
    {
      key: 'size',
      name: 'Orders so far',
      rows: [
        { name: '1 to 5', before: 0.4, now: 0.4 },
        { name: '6 to 50', before: 0.5, now: 0.8 },
        { name: 'Over 50', before: 0.7, now: 9.1 },
      ],
    },
  ]
export const changes = [
  { key: 'color', name: 'New color for the button', day: 'Monday', fix: false },
  { key: 'list', name: '“My orders” now shows the seats, too', day: 'Tuesday', fix: true },
  { key: 'mail', name: 'New text in the mail', day: 'Tuesday', fix: false },
  { key: 'server', name: 'A fourth server', day: 'Wednesday', fix: false },
] as const
