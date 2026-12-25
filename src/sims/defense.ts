// The calculations behind the tenth unit of Scalability, Security and Reliability: catching the thief

// ——— Not so fast
export type Limiter = 'window' | 'bucket'
export const patterns = ['Steady', 'All at once', 'At the full hour'] as const
// 60 seconds with some number of requests each
export function arrivals(kind: number): number[] {
  return Array.from({ length: 60 }, (_, t) =>
    kind === 0 ? 2 : kind === 1 ? (t === 10 ? 30 : t > 30 ? 1 : 0) : t === 29 || t === 30 ? 20 : 0,
  )
}
// A window counts to `limit` and starts again every 30 seconds. A bucket fills with `limit`/30 tokens a second.
export function limiter(kind: Limiter, list: readonly number[], limit: number, size: number) {
  let tokens = kind === 'bucket' ? size : limit,
    let_ = 0,
    no = 0
  const levels: number[] = [],
    ok: number[] = []
  list.forEach((n, t) => {
    if (kind === 'window' && t % 30 === 0) tokens = limit
    if (kind === 'bucket') tokens = Math.min(size, tokens + limit / 30)
    const go = Math.min(n, Math.floor(tokens + 1e-9))
    tokens -= go
    let_ += go
    no += n - go
    ok.push(go)
    levels.push(tokens)
  })
  // The most that got through in any two seconds
  const peak = Math.max(...ok.map((n, i) => n + (ok[i + 1] ?? 0)))
  return { ok, levels, passed: let_, refused: no, peak }
}

// ——— Customers or robots?
export const visitors = [
  { name: 'Ana, wants two tickets', count: 700, fast: 0, odd: 0, known: 1, home: 1, person: true },
  { name: 'Ben, with a screen reader', count: 40, fast: 0, odd: 1, known: 0, home: 1, person: true },
  { name: 'A school with one address', count: 60, fast: 1, odd: 0, known: 0, home: 1, person: true },
  { name: 'A search engine', count: 20, fast: 1, odd: 1, known: 1, home: 0, person: true },
  { name: 'A simple robot', count: 3000, fast: 1, odd: 1, known: 0, home: 0, person: false },
  {
    name: 'A clever robot in ordinary homes',
    count: 900,
    fast: 0,
    odd: 0,
    known: 0,
    home: 1,
    person: false,
  },
] as const
export const signs = [
  { key: 'fast', name: 'Clicks very fast' },
  { key: 'odd', name: 'Moves in an unusual way' },
  { key: 'new', name: 'Never been here before' },
  { key: 'cloud', name: 'Comes from a data center' },
] as const
export type Sign = (typeof signs)[number]['key']
export type Then = 'block' | 'puzzle' | 'account'
export function gate(on: readonly Sign[], need: number, then: Then) {
  const list = visitors.map((v) => {
    const points =
        (on.includes('fast') ? v.fast : 0) +
        (on.includes('odd') ? v.odd : 0) +
        (on.includes('new') ? 1 - v.known : 0) +
        (on.includes('cloud') ? 1 - v.home : 0),
      stopped = on.length > 0 && points >= need
    // How many of those that are stopped still get in
    const through = !stopped
      ? 1
      : then === 'block'
        ? 0
        : then === 'puzzle'
          ? v.person
            ? 0.7
            : 0.4
          : v.person
            ? 0.95
            : 0.02
    return { ...v, points, stopped, in: Math.round(v.count * through) }
  })
  const people = list.filter((v) => v.person),
    robots = list.filter((v) => !v.person)
  const sum = (l: typeof list, k: 'in' | 'count') => l.reduce((n, v) => n + v[k], 0)
  return { list, lost: sum(people, 'count') - sum(people, 'in'), robots: sum(robots, 'in') }
}

// ——— Something isn’t right
// A million sign-ins a day. One in 10,000 is a thief.
export function alarm(o: { wrong: number; focus: boolean; second: boolean }) {
  const events = o.focus ? 50000 : 1e6,
    bad = o.focus ? 95 : 100, // on new devices, where nearly all the thieves are
    hit = o.second ? 0.99 * 0.95 : 0.99,
    wrong = (o.wrong / 100) * (o.second ? 0.05 : 1)
  const found = bad * hit,
    noise = (events - bad) * wrong
  return {
    events,
    bad,
    found,
    noise,
    total: found + noise,
    right: (100 * found) / (found + noise),
    missed: 100 - found,
  }
}

// ——— Lock it, but keep the traces
export type Step = 'off' | 'net' | 'copy' | 'log' | 'pass' | 'fresh'
export const steps: { key: Step; name: string; say: string }[] = [
  { key: 'net', name: 'Pull the network cable', say: 'It keeps running, but talks to nobody.' },
  { key: 'copy', name: 'Copy the memory and the disk', say: 'Everything the thief left behind.' },
  { key: 'log', name: 'Save the logs somewhere else', say: 'Before somebody deletes them.' },
  { key: 'off', name: 'Switch it off', say: 'And with that, the memory is empty.' },
  { key: 'pass', name: 'Change all passwords and keys', say: 'Everything this server knew.' },
  { key: 'fresh', name: 'Build a new server from scratch', say: 'And don’t repair the old one.' },
]
export function contain(done: readonly Step[]) {
  const at = (s: Step) => done.indexOf(s),
    has = (s: Step) => at(s) >= 0
  const cut = Math.min(has('net') ? at('net') : 99, has('off') ? at('off') : 99)
  // The thief copies another 2,000 customers for each step until the line is cut
  const lost = 2000 * Math.min(done.length, cut === 99 ? done.length : cut + 1)
  const memory = has('copy') && (!has('off') || at('copy') < at('off')),
    log = has('log') && (cut === 99 || at('log') <= cut + 2),
    disk = has('copy')
  // A new password that’s typed in while the thief is still listening is no new password
  const pass = has('pass') && cut < at('pass')
  const clean = has('fresh') && pass
  return {
    lost,
    cut: cut < 99,
    traces: (memory ? 1 : 0) + (log ? 1 : 0) + (disk ? 1 : 0),
    pass,
    clean,
    heard: has('pass') && !pass,
  }
}

// ——— What you don’t have
export const fields = [
  { key: 'mail', name: 'Mail address', need: 'to send the ticket', who: 1 },
  { key: 'name', name: 'Full name', need: 'for the ticket', who: 40 },
  { key: 'birth', name: 'Date of birth', need: 'nobody remembers', who: 400 },
  { key: 'zip', name: 'ZIP code', need: 'to suggest theaters', who: 9000 },
  { key: 'sex', name: 'Gender', need: 'for “Mr.” or “Ms.”', who: 2 },
  { key: 'card', name: 'Card number', need: 'the payment partner has it', who: 1 },
] as const
export type Field = (typeof fields)[number]['key']
export function keepOnly(on: readonly Field[], months: number, zip3: boolean) {
  const has = (f: Field) => on.includes(f)
  const direct = has('name') || has('card')
  // About 335 million people in the US. Born on a certain day, living in one ZIP code, being of one sex.
  let same = 335e6
  if (has('zip')) same /= zip3 ? 900 : 33000
  if (has('birth')) same /= 365 * 78
  if (has('sex')) same /= 2
  const crowd = direct ? 1 : Math.max(1, same)
  return {
    crowd,
    direct,
    people: 14000 * months,
    works: has('mail'),
    harm:
      14000 *
      months *
      (0.5 +
        (has('card') ? 40 : 0) +
        (has('birth') ? 3 : 0) +
        (has('name') ? 1 : 0) +
        (has('zip') ? 0.5 : 0)),
  }
}

// ——— Pay someone to break in
export function bounty(pay: number, scope: number, answer: number) {
  const hunters = 6 * Math.log2(1 + pay / 150) * scope * (answer <= 7 ? 1 : answer <= 30 ? 0.6 : 0.2),
    found = Math.min(24, hunters * 0.55),
    noise = 3 + hunters * 1.6 + (pay > 4000 ? 40 : 0)
  return {
    hunters,
    found,
    noise,
    cost: found * pay + noise * 25,
    left: 24 - found,
    sold: answer > 30 ? Math.round(found * 0.5) : 0,
    damage: (24 - found) * 4000,
  }
}

// ——— The weekend break-in
export const cards = [
  {
    key: 'who',
    name: 'Who may decide on a weekend?',
    say: 'One name, and a second one. With phone numbers on paper.',
    hours: 2,
  },
  { key: 'log', name: 'Logs in a place the thief can’t reach', say: 'Kept for a year.', hours: 5 },
  {
    key: 'alarm',
    name: 'Alarm for “far more than usual”',
    say: 'Such as 12,000 customers read in an hour.',
    hours: 9,
  },
  { key: 'cut', name: 'Practice pulling the cable', say: 'Twice a year, for real.', hours: 3 },
  { key: 'less', name: 'Delete what’s older than a year', say: 'It can’t be stolen then.', hours: 0 },
  { key: 'letter', name: 'A letter to customers, ready to go', say: 'It only needs a date.', hours: 4 },
] as const
export type Card = (typeof cards)[number]['key']
export function weekend(on: readonly Card[]) {
  const has = (c: Card) => on.includes(c)
  const noticed = has('alarm') ? 1 : 11 // hours after Saturday, 2 am
  const decided = noticed + (has('who') ? 0.5 : 4),
    out = decided + (has('cut') ? 0.5 : 3),
    customers = Math.min(has('less') ? 60000 : 240000, 12000 * out),
    known = has('log'),
    told = out + (known ? 6 : 60) + (has('letter') ? 2 : 14)
  return {
    noticed,
    decided,
    out,
    customers,
    known,
    told,
    affected: known ? customers : has('less') ? 60000 : 240000,
  }
}
