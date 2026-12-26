// The calculations behind the seventh unit of Cloud-Native Architecture: watch it, change it, pay for it

// ——— Follow the bouquet. Eleven services work on one order, and only some of them make the customer wait.
export const spans = [
  { key: 'login', name: 'Login', ms: 30, step: 0 },
  { key: 'basket', name: 'Basket', ms: 80, step: 0 },
  { key: 'prices', name: 'Prices', ms: 60, step: 1 },
  { key: 'stock', name: 'Stock', ms: 210, step: 1 },
  { key: 'points', name: 'Points', ms: 120, step: 1 },
  { key: 'payment', name: 'Payment', ms: 60, step: 2 },
  { key: 'fraud', name: 'Fraud check', ms: 200, step: 2 },
  { key: 'courier', name: 'Courier', ms: 150, step: 3 },
  { key: 'mail', name: 'Mail', ms: 300, step: 3 },
  { key: 'stats', name: 'Statistics', ms: 380, step: 3 },
] as const
export type Part = (typeof spans)[number]['key']
export function follow(quick: readonly Part[]) {
  const long = (k: Part) => {
      const ms = spans.find((s) => s.key === k)!.ms
      return quick.includes(k) ? ms / 2 : ms
    },
    first = Math.max(long('login'), long('basket')),
    second = Math.max(long('prices'), long('stock'), long('points')),
    pay = long('payment') + long('fraud'),
    total = first + second + pay,
    rows = spans.map((s) => {
      const from = s.step === 0 ? 0 : s.step === 1 ? first : s.step === 2 ? first + second : total,
        // The fraud check runs in the middle of the payment.
        start = s.key === 'fraud' ? from + long('payment') / 2 : from,
        ms = s.key === 'payment' ? pay : long(s.key),
        waits = s.step === 2 || (s.step === 0 && ms === first) || (s.step === 1 && ms === second)
      return { ...s, from: start, to: start + ms, waits, quick: quick.includes(s.key) }
    })
  return {
    total,
    rows,
    end: Math.max(...rows.map((r) => r.to)),
    waits: rows.filter((r) => r.waits).length,
  }
}

// ——— Keep the strange ones. 240 orders, with four errors and five slow ones among them.
export type Trace = { i: number; ms: number; error: boolean; slow: boolean }
const oddError = [37, 92, 158, 211],
  oddSlow = [14, 66, 121, 177, 230]
export const traces: Trace[] = Array.from({ length: 240 }, (_, i) => {
  const slow = oddSlow.includes(i),
    error = oddError.includes(i)
  // Errors often come late, after somebody has waited for an answer in vain.
  return {
    i,
    error,
    slow,
    ms: error ? 6000 + (i % 3) * 900 : slow ? 3000 + (i % 5) * 700 : 180 + ((i * 47) % 300),
  }
})
// A dice throw for each order that always falls the same way, so that the picture doesn’t jump.
let dice = 5
const throws = traces.map(() => (dice = (dice * 48271) % 2147483647)),
  place = throws.map((x) => throws.filter((y) => y < x).length)
export type Sample = {
  when: 'start' | 'end'
  share: number
  errors: boolean
  slow: boolean
  wait: number
}
export function sample({ when, share, errors, slow, wait }: Sample) {
  const lucky = (i: number) => place[i] < (share * traces.length) / 100,
    list = traces.map((t) => {
      // Whoever decides too soon hasn’t seen the end of it yet.
      const seen = t.ms <= wait * 1000,
        keep = lucky(t.i) || (when === 'end' && seen && ((errors && t.error) || (slow && t.slow)))
      return { ...t, keep }
    }),
    kept = list.filter((t) => t.keep)
  return {
    list,
    share: Math.round((1000 * kept.length) / traces.length) / 10,
    errors: kept.filter((t) => t.error).length,
    slow: kept.filter((t) => t.slow).length,
    usual: kept.filter((t) => !t.error && !t.slow).length,
    // What the collector has to remember while it waits: 40 orders a second, 60 kilobytes each
    memory: when === 'end' ? Math.round((40 * wait * 60) / 100) / 10 : 0,
  }
}

// ——— Rehearse in the dark. The new price service answers along, and nobody hears it.
export const bugs = [
  {
    key: 'round',
    name: 'Three roses at $4.99, 10% off',
    old: '$13.47',
    new: '$13.48',
    every: 40,
    right: 'old',
    why: '3 × 4.99 = 14.97, and 10% off makes 13.473',
  },
  {
    key: 'coupon',
    name: 'A coupon and points together',
    old: '$21.00',
    new: '$26.00',
    every: 700,
    right: 'old',
    why: '30.00 − 4.00 for the coupon − 5.00 for the points = 21.00',
  },
  {
    key: 'free',
    name: 'A free card, bought alone',
    old: '−$0.01',
    new: '$0.00',
    every: 5000,
    right: 'new',
    why: 'A free card costs nothing. It doesn’t bring you a cent.',
  },
] as const
export type Bug = (typeof bugs)[number]['key']
export type Dark = {
  share: number
  sandbox: boolean
  hours: number
  slow: number
  calm: number
  seen: Record<Bug, number>
  done: Bug[]
  wrong: number
  twice: number
}
export const freshDark: Dark = {
  share: 10,
  sandbox: false,
  hours: 0,
  slow: 0,
  calm: 0,
  seen: { round: 0, coupon: 0, free: 0 },
  done: [],
  wrong: 0,
  twice: 0,
}
export const perHour = 4000
// Both versions ask the same table. From a certain point on, real customers notice it.
export const darkMs = (share: number) => Math.round(40 + Math.max(0, share - 50) * 1.4)
export function hour(d: Dark): Dark {
  const n = (perHour * d.share) / 100,
    more = { hours: d.hours + 1, slow: d.slow + (darkMs(d.share) > 45 ? 1 : 0) }
  if (!n) return { ...d, ...more }
  // How often a mistake has turned up depends on how many orders have been compared since the start.
  const seen = { ...d.seen },
    before = d.calm
  let odd = 0
  for (const b of bugs)
    if (!d.done.includes(b.key)) {
      const found = Math.floor((before + n) / b.every) - Math.floor(before / b.every)
      seen[b.key] += found
      odd += found
    }
  return { ...d, ...more, calm: before + n, seen, twice: d.twice + (d.sandbox ? 0 : Math.round(n / 8)) }
}
export const settle = (d: Dark, b: Bug, side: 'old' | 'new'): Dark =>
  side === bugs.find((x) => x.key === b)!.right
    ? { ...d, done: [...d.done, b], seen: { ...d.seen, [b]: 0 }, calm: 0 }
    : { ...d, wrong: d.wrong + 1 }

// ——— May I go now? Stock wants to get rid of a field, and two others still read it.
export const readers = ['Shop', 'App'] as const
export type Ver = { Shop: 1 | 2; App: 1 | 2; Stock: 1 | 2 | 3 }
// Stock 1 has `price`, Stock 2 has `price` and `cents`, Stock 3 only has `cents`.
export const fits = (reader: 1 | 2, stock: 1 | 2 | 3) => (reader === 1 ? stock < 3 : stock > 1)
export const pair = (who: string, reader: number, stock: number) => `${who} ${reader} × Stock ${stock}`
export type Go = { live: Ver; tested: string[]; broken: number; moves: number }
export const freshGo: Go = {
  live: { Shop: 1, App: 1, Stock: 1 },
  tested: [
    pair('Shop', 1, 1),
    pair('App', 1, 1),
    pair('Shop', 1, 2),
    pair('Shop', 2, 1),
    pair('Shop', 2, 2),
    pair('App', 1, 3),
  ],
  broken: 0,
  moves: 0,
}
export const known = (g: Go, who: (typeof readers)[number], r: 1 | 2, s: 1 | 2 | 3) =>
  g.tested.includes(pair(who, r, s)) ? (fits(r, s) ? 'yes' : 'no') : 'open'
export function may(g: Go, who: keyof Ver) {
  const next = { ...g.live, [who]: g.live[who] + 1 } as Ver,
    list = readers
      .filter((r) => who === 'Stock' || r === who)
      .map((r) => ({ who: r, is: known(g, r, next[r], next.Stock), v: next[r], stock: next.Stock }))
  return {
    next,
    list,
    is: list.some((x) => x.is === 'no') ? 'no' : list.some((x) => x.is === 'open') ? 'open' : 'yes',
  }
}
export function deploy(g: Go, who: keyof Ver): Go {
  const { next } = may(g, who),
    bad = readers.filter((r) => !fits(next[r], next.Stock)).length
  // If it breaks, everybody notices, and it’s taken back.
  return { ...g, moves: g.moves + 1, live: bad ? g.live : next, broken: g.broken + bad }
}

// ——— What does one bouquet cost? What each service has reserved, and what it needs at its busiest.
export const rents = [
  { key: 'shop', name: 'Shop', asks: 180, most: 62, usual: 24 },
  { key: 'search', name: 'Search', asks: 140, most: 38, usual: 11 },
  { key: 'photos', name: 'Photo cards', asks: 120, most: 105, usual: 46 },
  { key: 'stock', name: 'Stock', asks: 80, most: 27, usual: 9 },
  { key: 'payment', name: 'Payment', asks: 60, most: 17, usual: 5 },
  { key: 'trial', name: 'Trial from last spring', asks: 120, most: 0, usual: 0 },
] as const
export type Rent = (typeof rents)[number]['key']
export const price = 30,
  bouquets = 60_000
export function bill(asks: Record<Rent, number>, sold = bouquets) {
  const cores = rents.reduce((n, r) => n + asks[r.key], 0)
  return {
    cores,
    dollars: cores * price,
    cents: Math.round((cores * price * 1000) / sold) / 10,
    tight: rents.filter((r) => asks[r.key] < r.most).length,
    used: Math.round((100 * rents.reduce((n, r) => n + r.usual, 0)) / Math.max(1, cores)),
  }
}

// ——— Do you need any of this? Hours a week that something costs, and hours that it saves.
export const firms = [
  { key: 'flower', name: 'A flower shop', people: 1, say: 'one person, 40 orders a day' },
  { key: 'start', name: 'A start-up', people: 8, say: 'eight people, one product' },
  { key: 'posy', name: 'Posy today', people: 180, say: '180 people in 30 teams' },
] as const
export type Firm = (typeof firms)[number]['key']
export const tools = [
  {
    key: 'tests',
    name: 'Tests and releases that run by themselves',
    care: (p: number) => 2 + 0.02 * p,
    saves: (p: number) => 3 + p,
  },
  {
    key: 'rented',
    name: 'Somebody else runs the database',
    care: (p: number) => 1 + 0.02 * p,
    saves: (p: number) => 3 + 0.3 * p,
  },
  {
    key: 'cut',
    name: 'Many services instead of one program',
    care: (p: number) => 12 + 0.6 * p,
    saves: (p: number) => 0.035 * p * p,
  },
  {
    key: 'cluster',
    name: 'A cluster of your own',
    care: (p: number) => 14 + 0.3 * p,
    saves: (p: number) => 0.008 * p * p,
  },
  {
    key: 'log',
    name: 'A log for news',
    care: (p: number) => 8 + 0.1 * p,
    saves: (p: number) => 0.006 * p * p,
  },
  {
    key: 'trace',
    name: 'Following each order',
    care: (p: number) => 2 + 0.05 * p,
    saves: (p: number) => 0.005 * p * p,
  },
  { key: 'team', name: 'A platform team of three', care: () => 105, saves: (p: number) => 0.02 * p * p },
] as const
export type Tool = (typeof tools)[number]['key']
export function firm(key: Firm, on: readonly Tool[]) {
  const { people } = firms.find((f) => f.key === key)!,
    hours = people * 35,
    list = tools.map((t) => ({
      key: t.key,
      care: t.care(people),
      saves: t.saves(people),
      on: on.includes(t.key),
    })),
    care = list.reduce((n, t) => n + (t.on ? t.care : 0), 0),
    trouble = list.reduce((n, t) => n + (t.on ? 0 : t.saves), 0)
  return { hours, list, care, trouble, left: Math.round((100 * (hours - care - trouble)) / hours) }
}

// ——— Mother’s Day. Ten days to get ready, and four surprises.
export const plans10 = [
  { key: 'early', name: 'Call the copies at seven, not when it’s full', days: 1 },
  { key: 'first', name: 'A short line, with orders first', days: 2 },
  { key: 'letter', name: 'Tell the courier by letter, and don’t wait', days: 3 },
  { key: 'book', name: 'A notebook with the numbers of all orders', days: 1 },
  { key: 'rehearse', name: 'A rehearsal with eight times the load', days: 2 },
  { key: 'trace', name: 'Follow each order, and keep the strange ones', days: 2 },
  { key: 'mesh', name: 'A service mesh', days: 5 },
  { key: 'second', name: 'A second cluster in Dublin', days: 7 },
] as const
export type Prep = (typeof plans10)[number]['key']
export const prepDays = 10
// Orders per hour in thousands, from seven in the morning
export const coming = [1, 2, 7, 12, 8, 7, 6, 4, 2, 1]
export function sunday(on: readonly Prep[], freeze: boolean) {
  const has = (k: Prep) => on.includes(k),
    days = plans10.reduce((n, p) => n + (has(p.key) ? p.days : 0), 0)
  let line = 0,
    lost = 0,
    done = 0,
    twice = 0
  const hours = coming.map((n, i) => {
    const at = 7 + i,
      what: string[] = []
    let can = has('early') || at >= 11 ? 9 : at === 10 ? 6 : 3
    if (at >= 9 && !has('early') && at < 11) what.push('the new copies aren’t there yet')
    // Without the rehearsal, nobody knows that the database only takes so many connections.
    if (!has('rehearse') && can > 6) {
      can = 6
      if (n > 5) what.push('the database is out of connections')
    }
    // From ten to one, the courier’s computer needs 20 seconds for each answer.
    if (at >= 10 && at < 13 && !has('letter')) {
      can = Math.min(can, 2)
      what.push('everybody’s waiting for the courier')
    }
    // At one, somebody changes a price in a hurry.
    if (at >= 13 && !freeze) {
      const bad = has('trace') ? at < 14 : at < 16
      if (bad) {
        can = Math.min(can, 2)
        what.push('a small change from this morning has a mistake in it')
      }
    }
    const all = line + n,
      now = Math.min(all, can)
    line = all - now
    done += now
    // Whoever waits in a long line leaves. With orders first, only the lookers do.
    const patience = has('first') ? 4 : 2,
      gone = Math.max(0, line - patience) * (has('first') ? 0.5 : 1)
    line -= gone
    lost += gone
    // The florists’ messages come twice at noon.
    if (at === 12 && !has('book')) {
      twice = 1.2
      what.push('messages come twice, and so do 1,200 bouquets')
    }
    return { at, n, now, line, gone, what }
  })
  // The same trouble several hours in a row is one line of news.
  const news: { from: number; to: number; say: string }[] = []
  for (const h of hours)
    for (const say of h.what) {
      const same = news.find((x) => x.say === say && x.to === h.at)
      if (same) same.to = h.at + 1
      else news.push({ from: h.at, to: h.at + 1, say })
    }
  return {
    news,
    hours,
    days,
    done,
    lost: lost + line,
    twice,
    share: Math.round((1000 * done) / coming.reduce((a, b) => a + b, 0)) / 10,
  }
}
