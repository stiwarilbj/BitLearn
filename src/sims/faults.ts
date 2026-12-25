import { dice } from './goal.ts'

// The calculations behind the ninth unit of Networking: finding faults, measuring and staying calm.

// ——— Read what really happened
export type Row = {
  t: number
  from: string
  to: string
  port: number
  flag: 'start' | 'data' | 'again' | 'reset'
  say: string
}
export type Filter = { who: string; port: number; flag: string }
export const people = ['Ana', 'Ben', 'Cleo', 'Dev', 'Eli', 'Fay'] as const
// Twelve seconds in an office. Ana opens the shop, and it takes five seconds.
export const capture: Row[] = (() => {
  const roll = dice(7),
    rows: Row[] = []
  for (let i = 0; i < 2400; i++) {
    const kind = roll(),
      who = people[Math.floor(roll() * 6)],
      t = roll() * 12
    if (kind < 0.05 && who !== 'Ana')
      rows.push({ t, from: who, to: 'names 1', port: 53, flag: 'start', say: 'where is mail.example?' })
    else if (kind < 0.09) rows.push({ t, from: who, to: 'mail', port: 993, flag: 'start', say: 'hello' })
    else if (kind < 0.12)
      rows.push({ t, from: 'files', to: who, port: 445, flag: 'again', say: 'the same piece again' })
    else if (kind < 0.13)
      rows.push({ t, from: 'old printer', to: who, port: 631, flag: 'reset', say: 'connection refused' })
    else
      rows.push({
        t,
        from: kind < 0.6 ? 'files' : 'video',
        to: who,
        port: kind < 0.6 ? 445 : 443,
        flag: 'data',
        say: '1,448 bytes',
      })
  }
  rows.push(
    { t: 2.004, from: 'Ana', to: 'names 1', port: 53, flag: 'start', say: 'where is shop.example?' },
    { t: 7.009, from: 'Ana', to: 'names 2', port: 53, flag: 'start', say: 'where is shop.example?' },
    { t: 7.021, from: 'names 2', to: 'Ana', port: 53, flag: 'data', say: 'at 203.0.113.80' },
    { t: 7.022, from: 'Ana', to: 'shop', port: 443, flag: 'start', say: 'hello' },
    { t: 7.046, from: 'shop', to: 'Ana', port: 443, flag: 'start', say: 'welcome' },
  )
  return rows.sort((a, b) => a.t - b.t)
})()
export function sift(f: Filter) {
  const rows = capture.filter(
    (r) =>
      (f.who === 'all' || r.from === f.who || r.to === f.who) &&
      (!f.port || r.port === f.port) &&
      (f.flag === 'all' || r.flag === f.flag),
  )
  let gap = 0,
    at = -1
  rows.forEach((r, i) => {
    if (i && r.t - rows[i - 1].t > gap) {
      gap = r.t - rows[i - 1].t
      at = i
    }
  })
  return { rows, gap, at }
}

// ——— Cut the problem in half
export const chain = [
  'Laptop',
  'Wi-Fi',
  'Switch',
  'Router',
  'Provider',
  'Firewall',
  'Balancer',
  'Web',
  'Database',
] as const
// The fault lies on the link before `fault` (1 to 8). A test reaches everything in front of it.
export const reach = (fault: number, to: number) => to < fault
export function left(fault: number, tried: number[]) {
  const good = Math.max(0, ...tried.filter((t) => reach(fault, t))),
    bad = Math.min(chain.length - 1, ...tried.filter((t) => !reach(fault, t)))
  return { good, bad, places: bad - good }
}

// ——— How fast is it really?
export type Test = {
  line: number
  air: boolean
  far: boolean
  streams: number
  seconds: number
  others: boolean
}
export function speed(t: Test) {
  const rtt = t.far ? 150 : 12, // ms
    window = 4 * 8, // Mbit per connection, 4 MB
    limits = {
      line: t.line * (t.others ? 0.55 : 1),
      air: t.air ? 480 : Infinity,
      window: (t.streams * window * 1000) / rtt,
      server: 5000,
    }
  const top = Math.min(...Object.values(limits)),
    who = (Object.keys(limits) as (keyof typeof limits)[]).find((k) => limits[k] === top)!
  // Slow start doubles every round trip from ten packets on.
  const round = rtt / 1000,
    rounds = Math.max(0, Math.log2((top * round) / (t.streams * 0.12))),
    warm = Math.min(rounds * round * 1.4, t.seconds),
    shown = (top * (t.seconds - warm * 0.75)) / t.seconds
  return {
    shown: Math.min(shown, top) * 0.95,
    top,
    who: warm * 0.75 > t.seconds * 0.2 ? ('start' as const) : who,
    limits,
  }
}

// ——— An average hides the spike
export const moments = 1000 // ms
export function traffic(even: boolean, seed: number) {
  const roll = dice(seed),
    load = Array.from({ length: moments }, () => 22 + roll() * 9)
  for (let at = 60; at < moments - 60; at += 170 + Math.floor(roll() * 60)) {
    const long = even ? 48 : 5
    for (let i = 0; i < long; i++) load[at + i] += (240 * 5) / long
  }
  // The buffer holds what the line carries in two milliseconds.
  let wait = 0,
    lost = 0
  for (const l of load) {
    wait += l - 100
    if (wait < 0) wait = 0
    if (wait > 200) {
      lost += wait - 200
      wait = 200
    }
  }
  return { load, lost: Math.round((lost / load.reduce((a, b) => a + b, 0)) * 1000) / 10 }
}
export function look(load: number[], size: number) {
  const out: number[] = []
  for (let i = 0; i < load.length; i += size) {
    const part = load.slice(i, i + size)
    out.push(part.reduce((a, b) => a + b, 0) / part.length)
  }
  return out
}

// ——— Change it without fear
export type Site = {
  rules: 'old' | 'bad' | 'new'
  draft: 'bad' | 'new'
  timer: number
  minutes: number
  drives: number
  down: number
  read: boolean
  said: string
  saved: boolean
}
export const site = (): Site => ({
  rules: 'old',
  draft: 'bad',
  timer: 0,
  minutes: 0,
  drives: 0,
  down: 0,
  read: false,
  saved: true,
  said: 'You’re connected to a router 120 km away. The old rules are running.',
})
export const locked = (s: Site) => s.rules === 'bad'
export const finished = (s: Site) => s.rules === 'new' && !s.timer
function pass(s: Site, minutes: number): Site {
  const n = { ...s, minutes: s.minutes + minutes }
  if (s.timer && s.timer <= minutes) {
    n.down += locked(s) ? s.timer : 0
    n.timer = 0
    if (s.rules !== 'old') {
      n.rules = 'old'
      n.said = 'The timer ran out, and the router went back to the old rules by itself. You’re in again.'
    }
  } else {
    n.timer = s.timer ? s.timer - minutes : 0
    n.down += locked(s) ? minutes : 0
  }
  return n
}
export type Deed = 'timer' | 'read' | 'load' | 'check' | 'keep' | 'wait' | 'drive'
export function act(s: Site, what: Deed): Site {
  switch (what) {
    case 'timer':
      return {
        ...pass(s, 1),
        timer: 10,
        said: 'If you don’t confirm within 10 minutes, the old rules come back.',
      }
    case 'read':
      return {
        ...pass(s, 3),
        draft: 'new',
        read: true,
        said: 'Found it: “drop everything” stands above the rule that lets you in. Fixed.',
      }
    case 'load': {
      const n = pass({ ...s, rules: s.draft }, 1)
      return {
        ...n,
        said:
          n.rules === 'bad'
            ? 'The new rules are running. Your screen has frozen.'
            : 'The new rules are running, and you’re still here.',
      }
    }
    case 'check': {
      const n = pass(s, 1)
      return {
        ...n,
        said: locked(n)
          ? 'No answer. You’ve locked yourself out.'
          : 'You can log in, and the branch can work.',
      }
    }
    case 'keep':
      return {
        ...pass({ ...s, timer: 0 }, 1),
        said: s.rules === 'new' ? 'Confirmed. The new rules stay.' : 'Confirmed.',
      }
    case 'wait':
      return (() => {
        const n = pass(s, 5)
        return n.said === s.said
          ? {
              ...n,
              said: locked(n)
                ? n.timer
                  ? `Still locked out. The timer has ${n.timer} minutes left.`
                  : 'Still locked out. Nothing will change by itself.'
                : 'Five minutes pass.',
            }
          : n
      })()
    case 'drive':
      return {
        ...s,
        minutes: s.minutes + 95,
        down: s.down + (locked(s) ? 95 : 0),
        drives: s.drives + 1,
        rules: 'old',
        timer: 0,
        said: 'After 95 minutes on the road, you plug in a cable and undo it by hand.',
      }
  }
}

// ——— Two of everything?
export type Plan = { up: number; count: number; duct: boolean; power: boolean; auto: boolean }
export const hours = 8766 // per year
export function outage(p: Plan) {
  const off = 1 - p.up / 100,
    alone = off ** p.count * hours,
    duct = p.duct ? 6 : 0,
    power = p.power ? 4 : 0,
    // Each time the first line fails, someone or something has to switch over.
    falls = p.count > 1 ? (off * hours) / 4 : 0,
    swap = falls * (p.auto ? 5 / 3600 : 40 / 60)
  return { alone, duct, power, swap, sum: alone + duct + power + swap }
}
// Ten years, with a mark for each failure
export function decade(p: Plan, seed: number) {
  const roll = dice(seed),
    long = 4 / hours,
    lines = range(p.count).map(() => marks(roll, ((1 - p.up / 100) * hours) / 4, long))
  const both = marks(roll, (p.duct ? 0.5 : 0) + (p.power ? 0.6 : 0), long * 2)
  return { lines, both }
}
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
function marks(roll: () => number, perYear: number, long: number) {
  const out: [number, number][] = []
  let t = 0
  for (;;) {
    t += -Math.log(1 - roll()) / Math.max(perYear, 1e-6)
    if (t >= 10) return out
    out.push([t, Math.max(long, 0.02)])
  }
}

// ——— Too many guests at the door
export type Guard = { upstream: boolean; cookies: boolean; limit: number }
export const real = 200 // honest visitors per second
export const door = { line: 10, table: 4000, server: 3000 } // Gbit/s, half-open connections, requests per second
export const waves = [
  { name: 'a small one', gbit: 0.2, knocks: 20000, asks: 0 },
  { name: 'a clever one', gbit: 0.4, knocks: 3000, asks: 30000 },
  { name: 'a huge one', gbit: 400, knocks: 100000, asks: 5000 },
] as const
export function siege(wave: number, g: Guard) {
  const w = waves[wave],
    clean = g.upstream ? 0.01 : 1,
    gbit = w.gbit * clean + 0.1,
    line = Math.min(1, door.line / gbit)
  // Fake knocks stay in the table for 30 seconds each. With cookies, nothing is written down.
  const knocks = w.knocks * clean * line,
    table = g.cookies ? 1 : Math.min(1, door.table / (knocks * 30 + real * 0.1))
  // The limit per address: bots ask a lot, but a school behind one address does as well.
  const bots = 1500,
    each = (w.asks * clean) / bots,
    passed = bots * Math.min(each, g.limit),
    honest = g.limit >= 20 ? 1 : g.limit >= 5 ? 0.97 : 0.8,
    asks = passed + real * honest,
    server = Math.min(1, door.server / asks)
  const served = line * table * server * honest
  return { line, table, server, honest, served: 100 * served, gbit, passed }
}

// ——— Ten past three
export type Night = {
  minutes: number
  seen: boolean
  asked: boolean
  inside: boolean
  told: number
  fixed: boolean
  worse: boolean
  log: string[]
}
export const night = (): Night => ({
  minutes: 0,
  seen: false,
  asked: false,
  inside: false,
  told: 0,
  fixed: false,
  worse: false,
  log: ['3:10 Your phone rings. The shop, the phones and the VPN are gone.'],
})
export type Step = 'graphs' | 'ask' | 'tell' | 'restart' | 'side' | 'undo'
const clock = (m: number) => `${3 + Math.floor((10 + m) / 60)}:${String((10 + m) % 60).padStart(2, '0')}`
export function next(s: Night, step: Step): Night {
  const cost = { graphs: 3, ask: 2, tell: 2, restart: 20, side: 4, undo: 3 }[step],
    n = { ...s, minutes: s.minutes + cost }
  const say = (t: string) => ({ ...n, log: [...s.log, `${clock(n.minutes)} ${t}`] })
  if (step === 'graphs')
    return {
      ...say(
        'At 3:02, the number of routes in the core jumped from 10,000 to 900,000. Both routers ran out of memory.',
      ),
      seen: true,
    }
  if (step === 'ask')
    return {
      ...say('The change log says: 3:02, step 6 of 7, “remove old filter”. Somebody has worked on it.'),
      asked: true,
    }
  if (step === 'tell')
    return {
      ...say(
        'You write to everybody: “We know about it, we’re working on it, next news in 15 minutes.” The phone stops ringing.',
      ),
      told: s.told || n.minutes,
    }
  if (step === 'restart')
    return {
      ...say(
        'The routers start, learn 900,000 routes again, and fall over again. That was twenty minutes.',
      ),
      worse: true,
    }
  if (step === 'side')
    return {
      ...say(
        'The usual way in leads through the broken network. But there’s a small modem with a line of its own. You’re in.',
      ),
      inside: true,
    }
  if (!s.inside)
    return say('You want to undo something, but you can’t log in. The way there is broken as well.')
  if (!s.asked) return say('You’re in, but what should you undo? Nobody has looked at what has changed.')
  return {
    ...say('You put the filter back. One minute later, the routers are up. The shop is open.'),
    fixed: true,
  }
}
