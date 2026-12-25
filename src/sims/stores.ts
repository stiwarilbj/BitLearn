// The calculations behind the fourth unit of Scalability, Security and Reliability: databases that
// have to hold more than one machine can.

// ——— Ask once, not a hundred times
export type Ask = 'each' | 'list' | 'join'
export function trips(rows: number, way: number, ask: Ask) {
  const count = ask === 'each' ? rows + 1 : ask === 'list' ? 2 : 1,
    work = 1 + rows * 0.03 + (ask === 'join' ? 1 : 0)
  return { count, travel: count * way, work, ms: count * way + work }
}

// ——— Copies for the readers
export type From = 'any' | 'main' | 'own'
export function readers(reads: number, copies: number, lag: number, from: From) {
  const writes = 200, // per second, and each one costs as much as 2 reads
    can = 4000 // reads per second for each machine
  // People look at what they wrote about one second later. Only few reads are of that kind.
  const own = reads * 0.05,
    toMain = from === 'main' || !copies ? reads : from === 'own' ? own : 0,
    main = (100 * (writes * 2 + toMain)) / can,
    copy = copies ? (100 * (writes + (reads - toMain) / copies)) / can : 0
  return {
    main,
    copy,
    // How many of 100 people don’t find their own comment
    missing: from !== 'any' || !copies ? 0 : Math.round(100 * Math.exp(-1 / Math.max(0.02, lag))),
  }
}

// ——— Cut it into pieces
export const keys = [
  { key: 'day', name: 'By day', say: 'Monday’s orders here, Tuesday’s there.' },
  { key: 'country', name: 'By country', say: 'Each country has a home of its own.' },
  { key: 'customer', name: 'By customer', say: 'All orders of one person stay together.' },
  { key: 'order', name: 'By order number', say: 'Scrambled, so that it’s even.' },
] as const
export type Cut = (typeof keys)[number]['key']
export const questions = [
  { name: 'My orders', share: 70 },
  { name: 'One certain order', share: 20 },
  { name: 'Sales of today', share: 10 },
] as const
const spread: Record<Cut, number[]> = {
  day: [2, 3, 5, 8, 12, 170],
  country: [104, 41, 24, 16, 10, 5],
  customer: [35, 31, 33, 36, 34, 31],
  order: [33, 34, 33, 33, 34, 33],
}
const visits: Record<Cut, number[]> = {
  day: [6, 6, 1],
  country: [1, 6, 6],
  customer: [1, 6, 6],
  order: [6, 1, 6],
}
// Order numbers that contain the customer’s shard can be found right away.
export function cut(key: Cut, hint: boolean) {
  const asks = visits[key].map((v, i) => (hint && key === 'customer' && i === 1 ? 1 : v))
  return {
    load: spread[key],
    asks,
    mean: asks.reduce((n, a, i) => n + (a * questions[i].share) / 100, 0),
    top: Math.max(...spread[key]) / 2,
  }
}

// ——— Moving with the lights on
export const chores = [
  { key: 'both', name: 'Write to both' },
  { key: 'copy', name: 'Copy the old rows' },
  { key: 'check', name: 'Compare both' },
  { key: 'read', name: 'Read from the new one' },
  { key: 'stop', name: 'Stop writing to the old one' },
  { key: 'drop', name: 'Delete the old one' },
] as const
export type Chore = (typeof chores)[number]['key']
export type House = {
  done: Chore[]
  old: number
  fresh: number
  lost: number
  errors: number
  wrong: number
  hour: number
  log: [string, 'good' | 'bad' | 'warm' | ''][]
}
export const house = (): House => ({
  done: [],
  old: 1000,
  fresh: 0,
  lost: 0,
  errors: 0,
  wrong: 0,
  hour: 0,
  log: [],
})
// Each chore takes an hour, and in that hour, 20 new rows come in.
export function chore(h: House, key: Chore): House {
  if (h.done.includes(key)) return h
  const done = [...h.done, key],
    has = (k: Chore) => h.done.includes(k)
  let { old, fresh, lost, errors, wrong } = h
  let say: [string, 'good' | 'bad' | 'warm' | ''] = ['', '']
  const rowsNew = has('both') || key === 'both',
    gone = has('drop') || key === 'drop',
    stopped = has('stop') || key === 'stop'
  if (key === 'both')
    say = has('copy')
      ? [
          `Both get new rows now. The ${h.hour * 20 - (h.fresh - 1000)} from the time in between are only in the old one.`,
          'warm',
        ]
      : ['From now on, both get every new row.', 'good']
  if (key === 'copy') {
    say = [`${old} old rows are copied over.`, has('both') ? 'good' : 'warm']
    fresh = old
    if (!has('both')) say[0] += ' New ones keep arriving, but only in the old one.'
  }
  if (key === 'check') {
    const gap = Math.max(0, old - fresh)
    say = !has('copy')
      ? ['There’s nothing to compare yet.', 'warm']
      : gap
        ? [`${gap} rows are missing in the new one. They’re copied again.`, 'good']
        : ['Both are the same. Now you can trust it.', 'good']
    if (has('copy')) fresh = old
  }
  if (key === 'read') {
    const gap = Math.max(0, old - fresh)
    wrong += gap
    say = gap
      ? [`Visitors can’t find ${gap} of their orders.`, 'bad']
      : has('check')
        ? ['Visitors read from the new one, and nobody notices.', 'good']
        : ['It works. You were lucky, because nobody had compared.', 'warm']
  }
  if (key === 'stop') {
    if (!rowsNew) {
      lost += 20
      say = ['New orders go nowhere at all.', 'bad']
    } else if (!has('read')) {
      wrong += 20
      say = ['Visitors still read from the old one, and it doesn’t get new rows anymore.', 'bad']
    } else say = ['The old one rests. If something’s wrong, it’s still there.', 'good']
  }
  if (key === 'drop') {
    if (!has('read')) {
      errors += 100
      say = ['Visitors were still reading from it. Now they get errors.', 'bad']
    } else if (!has('stop')) {
      errors += 20
      say = ['The program still wanted to write to it. Errors.', 'bad']
    } else say = ['The old house is empty, and gone.', 'good']
    lost += Math.max(0, old - fresh)
  }
  if (!gone && !stopped) old += 20
  if (rowsNew && has('copy')) fresh += 20
  else if (key === 'copy' && rowsNew) fresh = old
  return { done, old, fresh, lost, errors, wrong, hour: h.hour + 1, log: [...h.log, say] }
}

// ——— A line at the counter
export const cores = 8,
  open = 400 // requests that want something from the database
export function counter(connections: number) {
  const busy = Math.min(connections, open),
    // Up to about two per core, more hands get more done. After that, they stand in each other’s way.
    speed = busy / (1 + 0.045 * (busy - 1) + 0.0032 * busy * (busy - 1)),
    done = speed * 200, // per second
    atDesk = (busy / done) * 1000
  return { done, atDesk, total: (open / done) * 1000, line: open - busy }
}

// ——— Do the work before they ask
export type When = 'look' | 'change' | 'clock'
export function work(looks: number, changes: number, when: When, every: number) {
  const full = 50, // milliseconds to add up everything
    bit = 2 // milliseconds to correct one number
  const cost =
    when === 'look'
      ? looks * full
      : when === 'change'
        ? changes * bit + looks * 0.5
        : (60 / every) * full + looks * 0.5
  return { cost, wait: when === 'look' ? full : 0.5, old: when === 'clock' ? every : 0 }
}

// ——— Off to the attic
export const months = 60
export const looks = Array.from({ length: months }, (_, i) => Math.exp(-i / 2.4) + 0.004)
const allLooks = looks.reduce((a, b) => a + b, 0)
export function attic(keep: number, split: boolean) {
  const each = 0.1, // terabytes per month
    hot = keep * each,
    cold = (months - keep) * each
  return {
    cost: hot * 230 + cold * 8,
    quick: (100 * looks.slice(0, keep).reduce((a, b) => a + b, 0)) / allLooks,
    // Searching gets slower with everything that lies around, unless each month has its own drawer.
    search: 4 + (split ? 1 : keep) * 1.5,
    backup: hot * 0.8,
  }
}

// ——— Reviews for the whole world
export const eras = [
  { name: 'A thousand', rows: 1e3, reads: 2, needs: [] },
  { name: 'A million', rows: 1e6, reads: 300, needs: ['index'] },
  { name: 'A hundred million', rows: 1e8, reads: 20000, needs: ['index', 'cache', 'copies'] },
  {
    name: 'A billion',
    rows: 1e9,
    reads: 200000,
    needs: ['index', 'cache', 'copies', 'attic', 'shards'],
  },
] as const
export const tools = [
  { key: 'index', name: 'An index', say: 'Finds the reviews of one product at once.', work: 1 },
  { key: 'cache', name: 'A cache', say: 'The popular products don’t reach the database.', work: 3 },
  { key: 'copies', name: 'Read copies', say: 'Three machines answer instead of one.', work: 5 },
  { key: 'attic', name: 'An attic', say: 'Old reviews move to cheap storage.', work: 8 },
  { key: 'shards', name: 'Pieces on 16 machines', say: 'Cut by product.', work: 40 },
] as const
export type Tool = (typeof tools)[number]['key']
export function grow(era: number, on: readonly Tool[]) {
  const e = eras[era],
    missing = e.needs.filter((n) => !on.includes(n as Tool)),
    extra = on.filter((t) => !(e.needs as readonly string[]).includes(t))
  return { missing, extra, days: tools.reduce((n, t) => n + (on.includes(t.key) ? t.work : 0), 0) }
}
