// The calculations behind the fifth unit of Scalability, Security and Reliability: growing without
// going broke.

// ——— One program or thirty?
export const parts = [
  'Shows',
  'Search',
  'Seats',
  'Cart',
  'Payment',
  'Tickets',
  'Mail',
  'Reports',
] as const
// How many calls each click needs between two parts
export const calls: [number, number, number][] = [
  [0, 1, 6],
  [0, 2, 4],
  [2, 3, 9],
  [3, 4, 8],
  [4, 5, 5],
  [5, 6, 1],
  [2, 5, 3],
  [3, 7, 1],
  [0, 3, 2],
]
export function cutUp(group: readonly number[], people: number) {
  const services = new Set(group).size,
    across = calls.filter(([a, b]) => group[a] !== group[b]).reduce((n, c) => n + c[2], 0),
    teams = Math.ceil(people / 7),
    biggest = Math.max(...group.map((g) => group.filter((x) => x === g).length))
  return {
    services,
    across,
    ms: across * 3, // each call over the network takes about 3 ms, instead of next to nothing
    // How many people get in each other’s way: teams that share a program
    crowd: Math.max(0, teams - services),
    // Programs that nobody has time for
    lonely: Math.max(0, services - Math.max(1, Math.round(people / 5))),
    biggest,
  }
}

// ——— Don’t wait for everyone
// The slowest of n helpers: each one is quick 97 times out of 100 and slow three times.
const hash = (a: number, b: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return x - Math.floor(x)
}
export const reply = (round: number, helper: number, second = 0) =>
  hash(round + 1, helper * 3 + second * 57 + 1) < 0.03
    ? 400 + 500 * hash(round, helper + 9)
    : 12 + 30 * hash(round, helper + 5 + second * 31)
export function ask(round: number, helpers: number, hedge: number, enough: number) {
  const times = Array.from({ length: helpers }, (_, h) => {
    const first = reply(round, h),
      twice = !!hedge && first > hedge
    return { first, twice, done: twice ? Math.min(first, hedge + reply(round, h, 1)) : first }
  })
  const sorted = times.map((t) => t.done).sort((a, b) => a - b),
    need = Math.max(1, Math.ceil((helpers * enough) / 100))
  return { times, wait: sorted[need - 1], extra: times.filter((t) => t.twice).length }
}
export function many(helpers: number, hedge: number, enough: number, rounds = 200) {
  const all = Array.from({ length: rounds }, (_, r) => ask(r, helpers, hedge, enough)),
    waits = all.map((a) => a.wait).sort((a, b) => a - b)
  return {
    waits,
    slow: (100 * waits.filter((w) => w > 200).length) / rounds,
    p99: waits[Math.floor(rounds * 0.99) - 1],
    extra: (100 * all.reduce((n, a) => n + a.extra, 0)) / (rounds * helpers),
  }
}

// ——— A thousand customers, one house
export function house(party: number, limit: number, rooms: number) {
  const can = 1000, // requests per second for the whole house
    floor = can / rooms,
    each = 40, // each of 12 neighbors, well behaved
    loud = Math.min(party, limit),
    perRoom = 12 / rooms
  // The loud one lives in room 0, together with a few others.
  const guests = Array.from({ length: 12 }, (_, i) => {
    const room = i % rooms,
      load = perRoom * each + (room === 0 ? loud : 0),
      got = load <= floor ? each : (each * floor) / load
    return { room, got, fine: got >= each * 0.95 }
  })
  const load0 = perRoom * each + loud,
    loudGets = load0 <= floor ? loud : (loud * floor) / load0
  return {
    guests,
    sleepless: guests.filter((g) => !g.fine).length,
    loudGets,
    used: (100 * Math.min(can, guests.reduce((n, g) => n + g.got, 0) + loudGets)) / can,
  }
}

// ——— Closer to the people
export const cities = [
  { name: 'New York', x: 27, y: 40, lon: -74, lat: 41, people: 30 },
  { name: 'São Paulo', x: 36, y: 70, lon: -47, lat: -24, people: 12 },
  { name: 'Frankfurt', x: 51, y: 33, lon: 9, lat: 50, people: 28 },
  { name: 'Mumbai', x: 68, y: 50, lon: 73, lat: 19, people: 14 },
  { name: 'Tokyo', x: 88, y: 41, lon: 140, lat: 36, people: 12 },
  { name: 'Sydney', x: 91, y: 76, lon: 151, lat: -34, people: 4 },
] as const
const rad = (d: number) => (d * Math.PI) / 180
export function km(a: number, b: number) {
  const p = cities[a],
    q = cities[b],
    h =
      Math.sin(rad(q.lat - p.lat) / 2) ** 2 +
      Math.cos(rad(p.lat)) * Math.cos(rad(q.lat)) * Math.sin(rad(q.lon - p.lon) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}
// There and back. Light in glass covers 200 km per millisecond, and cables take detours.
export const trip = (a: number, b: number) => 2 + (2 * km(a, b) * 1.5) / 200
export function near(on: readonly number[], home: number, chatty: boolean) {
  const rounds = chatty ? 4 : 1
  const read = cities.map((_, i) => rounds * Math.min(...on.map((s) => trip(i, s)))),
    write = cities.map((_, i) => trip(i, home)),
    mean = (l: number[]) => l.reduce((n, x, i) => n + (x * cities[i].people) / 100, 0)
  return {
    read,
    write,
    mean: mean(read),
    worst: Math.max(...read),
    meanWrite: mean(write),
    cost: on.length,
  }
}

// ——— What does a click cost?
export const posts = [
  {
    key: 'server',
    name: 'Servers',
    full: 210,
    lean: 130,
    fix: 'Right size',
    say: 'They’re idle 70% of the time.',
  },
  {
    key: 'data',
    name: 'Database',
    full: 180,
    lean: 150,
    fix: 'Drop a copy',
    say: 'A copy that nobody reads from.',
  },
  {
    key: 'traffic',
    name: 'Data sent out',
    full: 320,
    lean: 95,
    fix: 'Smaller pictures',
    say: '2 MB per page, mostly posters.',
  },
  {
    key: 'logs',
    name: 'Logs',
    full: 260,
    lean: 40,
    fix: 'Keep 1 of 20',
    say: 'Every success is written down, too.',
  },
  {
    key: 'talk',
    name: 'Between buildings',
    full: 90,
    lean: 30,
    fix: 'Ask next door',
    say: 'Services call each other across zones.',
  },
  {
    key: 'ask',
    name: 'Outside helpers',
    full: 140,
    lean: 60,
    fix: 'Remember answers',
    say: 'The same address is looked up again and again.',
  },
] as const
export type Post = (typeof posts)[number]['key']
export function bill(clicks: number, on: readonly Post[]) {
  const per = posts.reduce((n, p) => n + (on.includes(p.key) ? p.lean : p.full), 0) / 1e6
  return { per, month: per * clicks * 1e6 }
}

// ——— Less is faster
export const pieces = [
  {
    key: 'poster',
    name: 'Posters',
    kb: 1900,
    slim: 210,
    say: 'Sent as big as a wall, shown as big as a stamp.',
  },
  {
    key: 'script',
    name: 'Program',
    kb: 620,
    slim: 180,
    say: 'Two thirds are for pages you haven’t opened.',
  },
  { key: 'font', name: 'Fonts', kb: 310, slim: 60, say: 'Four styles, and only two are used.' },
  { key: 'data', name: 'Data', kb: 480, slim: 35, say: 'All fields of all shows, for a list of names.' },
  { key: 'text', name: 'Page', kb: 90, slim: 22, say: 'Not compressed.' },
  { key: 'track', name: 'Trackers', kb: 540, slim: 0, say: 'Eleven, and nobody remembers why.' },
] as const
export type Piece = (typeof pieces)[number]['key']
export function weigh(on: readonly Piece[], mbit: number) {
  const kb = pieces.reduce((n, p) => n + (on.includes(p.key) ? p.slim : p.kb), 0)
  return { kb, seconds: 0.3 + (kb * 8) / (mbit * 1000), money: (kb / 1e6) * 0.08 * 1e6 }
}

// ——— From a garage to a stadium
export const stages = [
  { name: '100', users: 1e2, money: 1, trouble: '' },
  { name: '1,000', users: 1e3, money: 3, trouble: 'back' },
  { name: '10,000', users: 1e4, money: 10, trouble: 'split' },
  { name: '100,000', users: 1e5, money: 40, trouble: 'cache' },
  { name: '1 million', users: 1e6, money: 300, trouble: 'copies' },
  { name: '10 million', users: 1e7, money: 1500, trouble: 'shards' },
] as const
export const moves = [
  { key: 'back', name: 'Backups, and a way to try them', cost: 1, from: 1 },
  { key: 'split', name: 'Database on its own machine, two servers', cost: 3, from: 2 },
  { key: 'cache', name: 'A cache, and pictures from the edge', cost: 8, from: 3 },
  { key: 'copies', name: 'Read copies, and a list for later', cost: 40, from: 4 },
  { key: 'teams', name: 'A few services, one per team', cost: 60, from: 5 },
  { key: 'shards', name: 'Data in pieces, two continents', cost: 180, from: 5 },
] as const
export type Move = (typeof moves)[number]['key']
export type Firm = {
  stage: number
  built: Move[]
  cash: number
  downs: number
  wasted: number
  log: { say: string; hue: 'good' | 'bad' | 'warm' }[]
}
export const firm = (): Firm => ({ stage: 0, built: [], cash: 4, downs: 0, wasted: 0, log: [] })
export function build(f: Firm, key: Move): Firm {
  const m = moves.find((x) => x.key === key)!
  if (f.built.includes(key) || f.cash < m.cost) return f
  const early = m.from - f.stage - 1
  return {
    ...f,
    built: [...f.built, key],
    cash: f.cash - m.cost,
    wasted: f.wasted + (early > 0 ? 1 : 0),
    log: [
      ...f.log,
      {
        say: `${m.name}: ${early > 0 ? 'built too early, and it needs care from now on' : 'done'}.`,
        hue: early > 0 ? 'warm' : 'good',
      },
    ],
  }
}
export function grow(f: Firm): Firm {
  if (f.stage >= 5) return f
  const s = stages[f.stage + 1],
    need = moves.filter((m) => m.from <= f.stage + 1 && !f.built.includes(m.key)),
    down = need.length
  return {
    ...f,
    stage: f.stage + 1,
    downs: f.downs + down,
    cash: Math.max(0, f.cash + s.money * (down ? 0.5 : 1) - f.built.length * 0.2),
    log: [
      ...f.log,
      down
        ? {
            say: `${s.name} users, and it breaks: “${need[0].name}” is missing. Half of the money is gone.`,
            hue: 'bad',
          }
        : { say: `${s.name} users, and everything holds.`, hue: 'good' },
    ],
  }
}
