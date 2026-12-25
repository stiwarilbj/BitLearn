import { apart, roundTrip, type City } from '../read/world.ts'

// Models for “Addresses and Routes”. The views are in Routes.tsx.

// ——— Thirty-two switches
export const toNumber = (ip: string) =>
  ip.split('.').reduce((n, part) => (n * 256 + (Number(part) & 255)) >>> 0, 0)
export const toAddress = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.')
export const isAddress = (s: string) =>
  /^\d{1,3}(\.\d{1,3}){3}$/.test(s.trim()) && s.split('.').every((p) => +p < 256)
export const within = (ip: number, net: number, bits: number) =>
  bits === 0 || ip >>> (32 - bits) === net >>> (32 - bits)
const kinds: [string, number, string, string][] = [
  ['10.0.0.0', 8, 'private', 'Private. It works inside a home or an office, and nowhere else.'],
  ['172.16.0.0', 12, 'private', 'Private. It works inside a home or an office, and nowhere else.'],
  ['192.168.0.0', 16, 'private', 'Private, the kind most home routers hand out.'],
  ['127.0.0.0', 8, 'self', 'This machine itself. Nothing ever leaves the computer.'],
  ['169.254.0.0', 16, 'lost', 'A stopgap. The device asked for an address, and nobody answered.'],
  ['100.64.0.0', 10, 'shared', 'Shared by many customers of one provider.'],
  [
    '224.0.0.0',
    4,
    'group',
    'Not for a single machine. Addresses up here are set aside for groups and tests.',
  ],
  ['0.0.0.0', 8, 'none', 'No real address. It stands for “any” or “none yet”.'],
]
export function kindOf(ip: number) {
  const hit = kinds.find(([net, bits]) => within(ip, toNumber(net), bits))
  return hit
    ? { kind: hit[2], say: hit[3] }
    : { kind: 'public', say: 'Public. In the entire internet, it belongs to one place.' }
}

// ——— Splitting a block of 256 addresses
export type Block = { at: number; bits: number }
export const sizeOf = (bits: number) => 2 ** (32 - bits)
export const usable = (bits: number) => sizeOf(bits) - 2
export const groups = { guests: 'Guests', office: 'Office', tills: 'Tills', cameras: 'Cameras' }
export type Group = keyof typeof groups
export const halve = (all: Block[], i: number): Block[] =>
  all.flatMap((b, k) =>
    k !== i || b.bits >= 30
      ? [b]
      : [
          { at: b.at, bits: b.bits + 1 },
          { at: b.at + sizeOf(b.bits + 1), bits: b.bits + 1 },
        ],
  )
// Only two halves of the same block can be joined again.
export function join(all: Block[], i: number): Block[] {
  const b = all[i],
    twin = all.findIndex((x) => x.bits === b.bits && x.at === (b.at ^ sizeOf(b.bits)))
  if (twin < 0 || b.bits <= 24) return all
  return all
    .filter((_, k) => k !== i && k !== twin)
    .concat({ at: Math.min(b.at, all[twin].at), bits: b.bits - 1 })
    .sort((x, y) => x.at - y.at)
}
// The largest group chooses first and takes the smallest block that’s large enough.
export function seat(all: Block[], need: Record<Group, number>) {
  const taken = new Map<number, Group>(),
    left: Group[] = []
  for (const g of (Object.keys(need) as Group[]).toSorted((a, b) => need[b] - need[a])) {
    const fit = all
      .map((b, i) => [usable(b.bits), i])
      .filter(([room, i]) => room >= need[g] && !taken.has(i))
      .toSorted((a, b) => a[0] - b[0] || a[1] - b[1])[0]
    if (fit) taken.set(fit[1], g)
    else left.push(g)
  }
  return { taken, left, served: 4 - left.length }
}

// ——— Addresses on loan in a café
export const terms = [10, 30, 60, 120, 240, 480, 1440]
const chance = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export type Guest = { from: number; till: number; free: number; slot: number }
// The café is open from 8 to 20. Minutes count from midnight.
export function cafe(visitors: number, size: number, lease: number) {
  const roll = chance(7)
  const arrivals = Array.from({ length: visitors }, () => {
    const rush = roll() < 0.45 ? 720 + (roll() + roll() - 1) * 75 : 480 + roll() * 660
    return { from: Math.round(rush), stay: Math.round(20 + 50 * roll()) }
  }).toSorted((a, b) => a.from - b.from)
  const busy = Array(size).fill(0) as number[],
    guests: Guest[] = [],
    away: number[] = []
  let asked = 0
  for (const { from, stay } of arrivals) {
    const slot = busy.findIndex((t) => t <= from)
    if (slot < 0) {
      away.push(from)
      continue
    }
    // A device renews at half time. After it has left, the rest of the loan runs on.
    const renewals = Math.floor(stay / (lease / 2)),
      free = from + renewals * (lease / 2) + lease
    asked += 1 + renewals
    busy[slot] = free
    guests.push({ from, till: from + stay, free, slot })
  }
  return { guests, away, asked }
}
export function shelf(guests: Guest[], size: number, t: number) {
  return Array.from({ length: size }, (_, slot) => {
    const g = guests.find((x) => x.slot === slot && x.from <= t && t < x.free)
    return !g ? 'free' : t < g.till ? 'here' : 'gone'
  })
}
export const clock = (m: number) =>
  `${Math.floor(m / 60) % 24}:${String(Math.round(m) % 60).padStart(2, '0')}`

// ——— The router’s notebook
export const home = {
  laptop: '192.168.1.20',
  phone: '192.168.1.21',
  console: '192.168.1.22',
}
export type Thing = keyof typeof home
export type Note = { who: Thing; port: number; door: number; age: number }
export const outside = '203.0.113.5'
export const gameDoor = 25565
// The router keeps the port if it can. If another device uses it already, it takes the next one.
export function write(notes: Note[], who: Thing, port: number): Note[] {
  let door = port
  while (notes.some((n) => n.door === door)) door++
  return [...notes, { who, port, door, age: 0 }]
}
export function deliver(notes: Note[], door: number, open: boolean): Thing | undefined {
  if (open && door === gameDoor) return 'console'
  return notes.find((n) => n.door === door)?.who
}

// ——— IPv6 against IPv4
export type Race = { six: number; four: number; lead: number; both: boolean; broken: boolean }
export const patience = 21000
export function eyes({ six, four, lead, both, broken }: Race) {
  const sixDone = broken ? Infinity : six
  const start = both ? lead : broken ? patience : Infinity
  const fourDone = sixDone <= start ? Infinity : start + four
  const total = Math.min(sixDone, fourDone)
  return {
    total,
    start,
    used4: sixDone > start,
    winner: sixDone <= fourDone ? ('six' as const) : ('four' as const),
  }
}

// ——— A routing table
export type Path = { net: string; bits: number; to: string }
export const table: Path[] = [
  { net: '0.0.0.0', bits: 0, to: 'Internet' },
  { net: '10.0.0.0', bits: 8, to: 'Main office' },
  { net: '10.4.0.0', bits: 16, to: 'Warehouse' },
  { net: '10.4.7.0', bits: 24, to: 'Lab' },
]
export const moved = '10.4.7.192'
export function lookup(rows: Path[], ip: number) {
  const hits = rows.filter((r) => within(ip, toNumber(r.net), r.bits))
  return { hits, best: hits.toSorted((a, b) => b.bits - a.bits)[0] as Path | undefined }
}
// How many addresses would take this road
export function reached(rows: Path[], to: string) {
  const rest = rows.filter((r) => r.to === to)
  return rest.reduce((sum, r) => {
    const inner = rows.filter(
      (x) => x !== r && x.bits > r.bits && within(toNumber(x.net), toNumber(r.net), r.bits),
    )
    return sum + sizeOf(r.bits) - inner.reduce((s, x) => s + sizeOf(x.bits), 0)
  }, 0)
}

// ——— Rumors about routes
export const nets = ['Video', 'North', 'Carrier A', 'Metro', 'Campus', 'Carrier B', 'Coast', 'Island', 'Carrier C', 'Valley', 'Impostor'] // prettier-ignore
export const spots = [[46, 52], [128, 34], [150, 112], [62, 152], [94, 226], [214, 186], [250, 46], [330, 64], [292, 128], [232, 256], [342, 212]] // prettier-ignore
export const ties = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 6], [2, 5], [2, 8], [3, 4], [3, 5], [4, 5], [5, 9], [5, 8], [6, 8], [6, 7], [7, 8], [8, 10]] // prettier-ignore
export type Fake = 'none' | 'same' | 'part'
export type Reply = 'whole' | 'part' | 'halves'
const bitsOf = { none: 0, same: 22, part: 24, whole: 22, halves: 25 }
export function rumor(fake: Fake, reply: Reply, checks: boolean, rounds: number) {
  // For each network: the way to the real site and to the impostor, as the number of steps
  const hear = (from: number, until: number, blocked: number[]) => {
    const steps = nets.map(() => Infinity)
    steps[from] = 0
    for (let r = 0; r < until; r++) {
      const next = [...steps]
      for (const [a, b] of ties)
        for (const [x, y] of [
          [a, b],
          [b, a],
        ])
          if (!blocked.includes(y) && steps[x] + 1 < next[y]) next[y] = steps[x] + 1
      steps.splice(0, steps.length, ...next)
    }
    return steps
  }
  const real = hear(0, 9, []),
    news = hear(0, rounds, []),
    lies = fake === 'none' ? nets.map(() => Infinity) : hear(10, rounds, checks ? [8] : [])
  const goes = nets.map((_, i) => {
    if (i === 10) return fake === 'none' ? 0 : 10
    if (i === 0 || lies[i] === Infinity) return 0
    const good = news[i] < Infinity ? bitsOf[reply] : 22,
      far = news[i] < Infinity ? news[i] : real[i]
    if (bitsOf[fake] !== good) return bitsOf[fake] > good ? 10 : 0
    return lies[i] < far ? 10 : 0
  })
  return { goes, lies, wrong: goes.filter((g, i) => g === 10 && i !== 10).length }
}

// ——— Cables under the sea
export type Cable = { a: City; b: City; room: number; land?: boolean; wrap?: boolean }
const c = (a: City, b: City, room: number, more: Partial<Cable> = {}): Cable => ({ a, b, room, ...more })
export const cables: Cable[] = [
  c('Frankfurt', 'London', 200, { land: true }),
  c('Frankfurt', 'Marseille', 200, { land: true }),
  c('Marseille', 'Lisbon', 200, { land: true }),
  c('New York', 'London', 60),
  c('New York', 'Miami', 90, { land: true }),
  c('Miami', 'Fortaleza', 40),
  c('Fortaleza', 'São Paulo', 60, { land: true }),
  c('Fortaleza', 'Lisbon', 30),
  c('Lisbon', 'Lagos', 24),
  c('Lagos', 'Cape Town', 20),
  c('Marseille', 'Djibouti', 50),
  c('Djibouti', 'Nairobi', 20),
  c('Djibouti', 'Mumbai', 50),
  c('Mumbai', 'Singapore', 40),
  c('Singapore', 'Tokyo', 40),
  c('Singapore', 'Sydney', 30),
]
export const spares: Record<string, Cable> = {
  none: c('Lagos', 'Lagos', 0),
  south: c('Cape Town', 'Nairobi', 20),
  west: c('Lagos', 'Fortaleza', 24),
  east: c('Cape Town', 'Mumbai', 20),
}
// What each city wants from the data center in Frankfurt, in terabits per second
export const wants: Partial<Record<City, number>> = {
  'New York': 12,
  'São Paulo': 9,
  Lagos: 8,
  'Cape Town': 6,
  Nairobi: 3,
  Mumbai: 16,
  Singapore: 10,
  Tokyo: 8,
  Sydney: 6,
}
export const nameOf = (l: Cable) => `${l.a}–${l.b}`
export function world(cut: string[], spare = 'none') {
  const lines = [...cables, ...(spare === 'none' ? [] : [spares[spare]])].filter(
    (l) => !cut.includes(nameOf(l)),
  )
  const far = new Map<City, number>([['Frankfurt', 0]]),
    via = new Map<City, Cable>(),
    done = new Set<City>()
  for (;;) {
    const here = [...far].filter(([x]) => !done.has(x)).toSorted((a, b) => a[1] - b[1])[0]
    if (!here) break
    done.add(here[0])
    for (const l of lines) {
      const to = l.a === here[0] ? l.b : l.b === here[0] ? l.a : undefined
      if (!to) continue
      // Cables make detours, and machines on the way need a moment.
      const d = here[1] + roundTrip(apart(l.a, l.b)) * 1.25 + 2
      if (d < (far.get(to) ?? Infinity)) {
        far.set(to, d)
        via.set(to, l)
      }
    }
  }
  const load = new Map<string, number>(),
    offline: City[] = []
  for (const [city, amount] of Object.entries(wants) as [City, number][]) {
    if (!far.has(city)) {
      offline.push(city)
      continue
    }
    for (let at = city; at !== 'Frankfurt';) {
      const l = via.get(at)!
      load.set(nameOf(l), (load.get(nameOf(l)) ?? 0) + amount)
      at = l.a === at ? l.b : l.a
    }
  }
  const full = lines.filter((l) => (load.get(nameOf(l)) ?? 0) > l.room)
  return { lines, far, load, offline, full, via }
}
