import { between, dice, sites, type Site } from './plans.ts'

// The numbers behind the simulators of “Shapes of a System”

// ——— Who remembers?
export type Where = 'inside' | 'shared' | 'visitor'
export const guests = [
  'Ana',
  'Ben',
  'Cem',
  'Dia',
  'Eli',
  'Fay',
  'Gus',
  'Hoa',
  'Ida',
  'Jon',
  'Kim',
  'Leo',
]
export type Guest = { name: string; server: number; list: 'kept' | 'lost' | 'waits' }
export const seated = (): Guest[] =>
  guests.map((name, i) => ({ name, server: i % 4, list: 'kept' as const }))
// One server goes off. Its visitors move to the next one that’s still on, with or without their lists.
export function leave(all: Guest[], on: boolean[], where: Where): Guest[] {
  let next = 0
  const free = on.flatMap((x, i) => (x ? [i] : []))
  return all.map((g) =>
    on[g.server] || !free.length
      ? g
      : {
          ...g,
          server: free[next++ % free.length],
          list: where === 'inside' ? 'lost' : g.list,
        },
  )
}

// ——— One boss, many, or none
export type Boss = 'one' | 'each' | 'none'
export function change(shape: Boss, cut: boolean, dark: boolean) {
  const alive = sites.filter((s) => !(dark && s === 'Palma'))
  return sites.map((site) => {
    if (!alive.includes(site)) return { site, wait: null, why: 'without power' }
    const alone = cut && site === 'Cape',
      others = alive.filter((s) => s !== site && !alone && !(cut && s === 'Cape'))
    if (shape === 'each') return { site, wait: 1, why: 'asks nobody' }
    if (shape === 'one') {
      if (dark) return { site, wait: null, why: 'has no boss' }
      if (site === 'Palma') return { site, wait: 1, why: 'is the boss' }
      return alone
        ? { site, wait: null, why: 'can’t reach the boss' }
        : { site, wait: between(site, 'Palma'), why: 'asks Palma' }
    }
    const near = others.map((s) => ({ s, ms: between(site, s) })).sort((a, b) => a.ms - b.ms)
    return near.length < 2
      ? { site, wait: null, why: 'is alone, and three have to agree' }
      : { site, wait: near[1].ms, why: `asks ${near[0].s} and ${near[1].s}` }
  })
}

// ——— Share a disk, or share nothing
export const need = { night: 24, day: 4, tb: 120 }
export function shared(shape: 'own' | 'pool', night: number, day: number, cache: number) {
  // Each server sends 1 GB a second while files are on the move.
  const moves = shape === 'own' && night > day ? need.tb * (1 - day / night) : 0,
    late = moves ? (moves * 1000) / day / 3600 : 0
  return {
    moves,
    late,
    hours: Math.round(night * 10 + day * 14),
    slow: shape === 'own' ? 8 : Math.round(8 * (cache / 100) + 90 * (1 - cache / 100)),
    short: +(night < need.night) + +(day < need.day),
  }
}

// ——— The brain and the hands
export const span = 480
export function headless(s: { away: number; keep: number; skip: boolean }) {
  const from = 60,
    to = from + s.away,
    dies = 120
  const served = Array.from({ length: span / 5 + 1 }, (_, i): number => {
    const t = i * 5,
      gone = t >= from && t < to
    if (gone && t >= from + s.keep) return 0
    // One of ten servers is dead, and only the brain could take it off the list.
    return !s.skip && t >= dies && (gone || t < dies + 5) ? 90 : 100
  })
  return { served, mean: served.reduce((a, b) => a + b, 0) / served.length, from, to, dies }
}

// ——— Many small copies
export const people = 48
export const racks = 12
export const cellsOf = [1, 2, 3, 4, 6, 12]
const roll = dice(11)
const pairs = Array.from({ length: people }, () => {
  const a = Math.floor(roll() * racks)
  return [a, (a + 1 + Math.floor(roll() * (racks - 1))) % racks]
})
export function cells(n: number, mixed: boolean, bad: number) {
  const mine = (i: number) =>
    mixed ? pairs[i] : Array.from({ length: racks / n }, (_, k) => (i % n) * (racks / n) + k)
  const dead = new Set(mine(bad))
  const state = Array.from({ length: people }, (_, i) => {
    const own = mine(i),
      gone = own.filter((s) => dead.has(s)).length
    return gone === own.length ? 'down' : gone ? 'slow' : 'fine'
  })
  return { dead, state, down: state.filter((s) => s === 'down').length }
}

// ——— Who holds up whom?
export const parts = [
  { name: 'Names', x: 330, y: 40 },
  { name: 'Keys', x: 330, y: 140 },
  { name: 'Login', x: 200, y: 185 },
  { name: 'Catalog', x: 70, y: 140 },
  { name: 'Disks', x: 70, y: 40 },
  { name: 'Alarm', x: 200, y: 255 },
  { name: 'Releases', x: 330, y: 255 },
  { name: 'Network', x: 200, y: 10 },
] as const
// The first one needs the second one before it can start.
export const holds = [
  ['Names', 'Network'],
  ['Disks', 'Names'],
  ['Names', 'Keys'],
  ['Keys', 'Login'],
  ['Login', 'Catalog'],
  ['Catalog', 'Disks'],
  ['Alarm', 'Login'],
  ['Releases', 'Login'],
  ['Disks', 'Network'],
] as const
export function boot(soft: boolean[]) {
  const up: string[] = [],
    rounds: string[][] = []
  for (;;) {
    const now = parts
      .map((p) => p.name)
      .filter((p) => !up.includes(p) && holds.every(([a, b], i) => a !== p || soft[i] || up.includes(b)))
    if (!now.length) return { rounds, up }
    rounds.push(now)
    up.push(...now)
  }
}

// ——— Three sketches on a wall
export type Shape = 'boss' | 'cells' | 'votes'
export const troubles = [
  ['cut', 'The line to Hilo is cut'],
  ['flood', 'Palma is flooded'],
  ['bug', 'A new version doesn’t start'],
] as const
export type Trouble = (typeof troubles)[number][0]
export function wall(shape: Shape, on: Trouble[], slowly: boolean) {
  const broken = (s: Site) => on.includes('bug') && (slowly ? s === 'Cape' : true),
    wet = (s: Site) => on.includes('flood') && s === 'Palma',
    cut = (s: Site) => on.includes('cut') && s === 'Hilo',
    well = sites.filter((s) => !broken(s) && !wet(s))
  const home = !well.includes('Palma') ? (well.includes('Andes') ? 'Andes' : null) : 'Palma',
    talking = well.filter((s) => !cut(s))
  return sites.map((s) => {
    if (wet(s)) return { site: s, ok: false, say: 'under water' }
    if (broken(s)) return { site: s, ok: false, say: 'doesn’t start' }
    if (shape === 'cells') return { site: s, ok: true, say: 'works alone' }
    if (cut(s))
      return { site: s, ok: false, say: shape === 'boss' ? 'can’t ask the boss' : 'is outvoted' }
    if (shape === 'boss')
      return home
        ? { site: s, ok: true, say: s === home ? 'is the boss' : `asks ${home}` }
        : { site: s, ok: false, say: 'has no boss' }
    return talking.length >= 3
      ? { site: s, ok: true, say: `${talking.length} of 5 agree` }
      : { site: s, ok: false, say: `only ${talking.length} of 5` }
  })
}
