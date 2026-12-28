import { between, sites, type Site } from './plans.ts'

// The numbers behind the simulators of “One Database, Five Mountains”

// ——— A thousand small kingdoms
export const blocks = [
  ['A', 180, 6],
  ['B', 90, 3],
  ['C', 160, 5],
  ['D', 110, 4],
  ['G', 130, 4],
  ['H', 60, 2],
  ['Ma', 90, 10],
  ['Mi', 70, 26],
  ['Mu', 60, 10],
  ['R', 140, 5],
  ['S', 170, 8],
  ['V', 60, 3],
] as const
export type Kingdom = { from: number; to: number; mb: number; writes: number; server: number }
export function kingdoms(cuts: readonly number[], moved: Record<number, number>) {
  const edges = [0, ...[...cuts].sort((a, b) => a - b), blocks.length],
    all = blocks.reduce((n, b) => n + b[2], 0)
  const list: Kingdom[] = edges.slice(0, -1).map((from, i) => {
    const part = blocks.slice(from, edges[i + 1])
    return {
      from,
      to: edges[i + 1],
      mb: part.reduce((n, b) => n + b[1], 0),
      writes: part.reduce((n, b) => n + b[2], 0),
      server: moved[from] ?? i % 5,
    }
  })
  const load = [0, 1, 2, 3, 4].map(
    (s) => (list.filter((k) => k.server === s).reduce((n, k) => n + k.writes, 0) / all) * 100,
  )
  return { list, load, largest: Math.max(...list.map((k) => k.mb)), worst: Math.max(...load) }
}

// ——— Where does the leader live?
// With five copies, two others have to answer
export const quorum = (lead: Site) =>
  sites
    .filter((s) => s !== lead)
    .map((s) => between(lead, s))
    .sort((a, b) => a - b)[1]
export const writeFrom = (site: Site, lead: Site) =>
  (site === lead ? 0 : between(site, lead)) + quorum(lead)
// The hours of the night on each mountain, in universal time
const nights: Record<Site, [number, number]> = {
  Andes: [0, 10],
  Cape: [18, 28],
  Hilo: [6, 16],
  Palma: [20, 30],
  Alice: [10, 20],
}
export const awake = (hour: number) =>
  sites.filter((s) => {
    const [a, b] = nights[s]
    return (hour >= a && hour < b) || (hour + 24 >= a && hour + 24 < b)
  })
export const slowness = (hour: number, lead: Site) => {
  const who = awake(hour)
  return who.reduce((n, s) => n + writeFrom(s, lead), 0) / who.length
}
export function leaders(s: { lead: Site; follow: boolean; every: number }) {
  let now = s.lead,
    moves = 0
  const day = Array.from({ length: 24 }, (_, hour) => {
    if (s.follow && hour % s.every === 0) {
      const span = Array.from({ length: s.every }, (_, i) => (hour + i) % 24),
        cost = (x: Site) => span.reduce((n, h) => n + slowness(h, x), 0),
        best = [...sites].sort((a, b) => cost(a) - cost(b))[0]
      if (hour && best !== now) moves++
      now = best
    }
    return { lead: now, ms: slowness(hour, now) }
  })
  if (s.follow && day[23].lead !== day[0].lead) moves++
  return { day, moves, mean: day.reduce((n, d) => n + d.ms, 0) / 24 }
}

// ——— A clock that admits it
export function honest(s: { unsure: number; drift: number; wait: boolean }) {
  // Palma’s clock is ahead by half of the drift, and Hilo’s clock is behind by the other half.
  const ahead = s.drift / 2,
    first = { real: 100, clock: 100 + ahead, stamp: 100 + ahead + s.unsure },
    // Wait until even the most careful reading of the own clock is past the stamp
    waited = s.wait ? 2 * s.unsure : 0,
    done = 100 + waited + 1,
    real = done + 1,
    second = { real, clock: real - ahead, stamp: real - ahead + s.unsure }
  return { first, second, done, waited, right: second.stamp > first.stamp, honest: ahead <= s.unsure }
}

// ——— Clocks without atoms
export const offsets = { Palma: 0, Andes: 40, Hilo: -30 } as const
export type Server = keyof typeof offsets
export type Note = {
  who: Server
  real: number
  clock: number
  time: number
  count: number
  back: boolean
}
export function stamped(who: readonly Server[], hybrid: boolean): Note[] {
  const list: Note[] = []
  who.forEach((w, i) => {
    const real = 200 + i * 10,
      clock = real + offsets[w],
      last = list.at(-1)
    let time = clock,
      count = 0
    if (hybrid && last && last.time >= clock) {
      time = last.time
      count = last.count + 1
    }
    const back = !!last && (time < last.time || (time === last.time && count <= last.count))
    list.push({ who: w, real, clock, time, count, back })
  })
  return list
}

// ——— Read the past
// Mira’s brightness: how many seconds ago, and what was written then
export const story = [
  [0.4, 9.1],
  [2, 8.7],
  [40, 6.2],
  [18_000, 3.4],
  [70_000, 3.6],
  [400_000, 3.3],
] as const
export const ages = [0, 1, 3, 5, 60, 43_200, 86_400]
export const keeps = [1, 6, 24, 168, 720] // hours
export function past(s: { from: Site; age: number; keep: number }) {
  const old = s.age >= 3,
    ms = old || s.from === 'Palma' ? 1 : between(s.from, 'Palma'),
    gone = s.age > s.keep * 3600,
    seen = story.find((v) => v[0] >= s.age)
  return {
    ms,
    old,
    gone,
    seen: gone ? undefined : seen,
    space: [1, 3, 9, 60, 260][keeps.indexOf(s.keep)],
  }
}

// ——— A change in two kingdoms
export type Deal = {
  step: number
  dead: boolean
  record: 'none' | 'open' | 'done' | 'off'
  cells: ('old' | 'draft' | 'new')[]
  read: ('old' | 'new' | 'wait')[] | null
}
export const fresh = (): Deal => ({
  step: 0,
  dead: false,
  record: 'none',
  cells: ['old', 'old'],
  read: null,
})
export const steps = (safe: boolean) =>
  safe
    ? [
        'Open a record',
        'Draft in the Andes',
        'Draft in Hilo',
        'Record: done',
        'Tidy up in the Andes',
        'Tidy up in Hilo',
      ]
    : ['Write in the Andes', 'Write in Hilo']
export function onward(d: Deal, safe: boolean): Deal {
  const n: Deal = { ...d, cells: [...d.cells], read: null, step: d.step + 1 }
  if (!safe) n.cells[d.step] = 'new'
  else if (d.step === 0) n.record = 'open'
  else if (d.step < 3) n.cells[d.step - 1] = 'draft'
  else if (d.step === 3) n.record = 'done'
  else n.cells[d.step - 4] = 'new'
  return n
}
export function look(d: Deal): Deal {
  const n: Deal = { ...d, cells: [...d.cells] }
  n.read = d.cells.map((c) => {
    if (c !== 'draft') return c === 'new' ? 'new' : 'old'
    if (d.record === 'done') return 'new'
    return d.dead ? 'old' : 'wait'
  })
  // Whoever finds a draft without an owner tidies it up
  if (d.dead) n.cells = d.cells.map((c, i) => (c === 'draft' ? (n.read![i] as 'old' | 'new') : c))
  if (d.dead && d.record === 'open') n.record = 'off'
  return n
}

// ——— What are you waiting for?
export function year(s: { catalog: 'palma' | 'near'; plan: 'many' | 'near'; trips: number }) {
  const pages = 200_000,
    ms = s.catalog === 'palma' ? 95 : 5,
    sunny = (361 * pages * s.trips * ms) / 1000 / 3600,
    // Four cuts of three hours, and one mountain of five is alone
    failed = s.catalog === 'palma' ? Math.round((12 / 24) * (pages / 5)) : 0,
    late = (failed * 60) / 3600 // each one tries again for a minute
  return {
    sunny,
    failed,
    late,
    wrong: s.plan === 'near' ? 40 : 0,
    page: s.trips * ms,
    refused: s.plan === 'many' ? 6 : 0,
  }
}

// ——— One catalog for five mountains
export type Way = 'home' | 'palma' | 'copies' | 'alone'
export const ways: Record<Way, { name: string; read: number; write: number; exact: boolean }> = {
  home: { name: 'each row at home', read: 186, write: 106, exact: true },
  palma: { name: 'all in Palma', read: 172, write: 258, exact: true },
  copies: { name: 'copies everywhere', read: 1, write: 450, exact: true },
  alone: { name: 'each for itself', read: 1, write: 2, exact: false },
}
export const tables = [
  { name: 'Schedule', say: 'Each row belongs to one mountain', read: 999, write: 120, exact: true },
  {
    name: 'Star names',
    say: 'Read all the time, changed once a week',
    read: 5,
    write: 999,
    exact: true,
  },
  { name: 'Accounts', say: 'Checked at every click, rarely changed', read: 5, write: 999, exact: true },
  { name: 'Budget', say: 'One number for all, a few times a day', read: 200, write: 300, exact: true },
  {
    name: 'Flash counts',
    say: '2,800 a second, and roughly is enough',
    read: 5,
    write: 5,
    exact: false,
  },
] as const
export const suits = (i: number, way: Way) => {
  const t = tables[i],
    w = ways[way]
  return {
    read: w.read <= t.read,
    write: w.write <= t.write,
    exact: w.exact || !t.exact,
    all: w.read <= t.read && w.write <= t.write && (w.exact || !t.exact),
  }
}
