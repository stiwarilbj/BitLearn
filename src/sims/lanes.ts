import type { LogRow } from '../read/sky.ts'
import { dice } from './plans.ts'

// The numbers behind the simulators of “A Log for Everything”

// ——— One log, three readers
export const readers = ['Finder', 'Archive', 'Sky map'] as const
export type Bookmark = Record<(typeof readers)[number], number>
export const flashes = ['Mira', 'Vega', 'Algol', 'Rigel', 'Deneb', 'Spica', 'Hadar', 'Izar']
export const logWith = (n: number, marks: Bookmark): LogRow[] => [
  {
    name: 'flashes',
    first: 0,
    cells: Array.from({ length: n }, (_, i) => ({
      text: flashes[i % flashes.length],
      tone: flashes[i % flashes.length][0].toLowerCase(),
      how: '',
    })),
    marks: readers.map((r) => ({ at: marks[r], say: r })),
  },
]

// ——— Files that close
export function segments(s: { hours: number; keep: number; day: number }) {
  // Two nights of ten hours, 80 GB each, and quiet days in between
  const all: { from: number; to: number; gb: number; how: 'open' | 'kept' | 'gone' }[] = [],
    now = s.day * 24
  for (let t = 0; t < now; t += s.hours) {
    const to = Math.min(t + s.hours, now)
    let gb = 0
    for (let h = t; h < to; h++) gb += h % 24 < 10 ? 8 : 0
    all.push({ from: t, to, gb, how: to === now ? 'open' : 'kept' })
  }
  // A file goes when its last line is old enough. The open one always stays.
  for (const f of all) if (f.how === 'kept' && now - f.to >= s.keep * 24) f.how = 'gone'
  const left = all.filter((f) => f.how !== 'gone')
  return {
    all,
    files: left.length,
    gb: left.reduce((n, f) => n + f.gb, 0),
    oldest: Math.max(...left.map((f) => now - f.from)) / 24,
  }
}

// ——— Lanes for the crowd
export type By = 'any' | 'star' | 'site'
export const bigSites = [55, 15, 12, 12, 6] // percent of the flashes of each site
export function spread(lanes: number, by: By, helpers: number) {
  const roll = dice(4),
    load = Array.from({ length: lanes }, () => 0)
  if (by === 'any') load.fill(100 / lanes)
  else if (by === 'site') bigSites.forEach((p, i) => (load[(i * 3 + 1) % lanes] += p))
  else for (let i = 0; i < 2000; i++) load[Math.floor(roll() * lanes)] += 0.05
  // Each helper takes the next lanes. More helpers than lanes means that some have nothing to do.
  const work = Array.from({ length: helpers }, () => 0)
  load.forEach((p, i) => (work[i % helpers] += p))
  const each = 300, // flashes a second per helper
    speed = Math.min(...work.filter((w) => w).map((w) => (each * 100) / w))
  return {
    load,
    work,
    idle: work.filter((w) => !w).length,
    speed: Math.round(speed),
    order: by !== 'any',
  }
}

// ——— Who’s really up to date?
export type Ack = '0' | '1' | 'all'
export type Copy = { name: string; has: number; up: boolean; insync: boolean }
export type Topic = {
  copies: Copy[]
  end: number
  safe: number
  told: number
  lost: number
  refused: number
}
export const start = (): Topic => ({
  copies: ['A', 'B', 'C'].map((name) => ({ name, has: 0, up: true, insync: true })),
  end: 0,
  safe: 0,
  told: 0,
  lost: 0,
  refused: 0,
})
const safeTo = (c: Copy[]) => Math.min(...c.filter((x) => x.insync).map((x) => x.has))
export function send(t: Topic, ack: Ack, need: number, slow: boolean): Topic {
  const [lead] = t.copies
  if (!lead.up) return { ...t, refused: t.refused + 1 }
  if (ack === 'all' && t.copies.filter((c) => c.insync && c.up).length < need)
    return { ...t, refused: t.refused + 1 }
  const end = t.end + 1
  const copies = t.copies.map((c, i) =>
    !c.up ? c : { ...c, has: i === 0 ? end : slow && c.name === 'C' ? c.has : ack === 'all' ? end : end - 1 },
  )
  // Whoever is three behind isn’t counted anymore.
  const now = copies.map((c) => ({ ...c, insync: c.up && end - c.has < 3 }))
  const all = ack === 'all' ? now.map((c) => ({ ...c, insync: c.insync && c.has === end })) : now
  return { ...t, copies: all, end, safe: safeTo(all), told: end }
}
export function fall(t: Topic): Topic {
  const rest = t.copies.slice(1).filter((c) => c.up),
    next = rest.filter((c) => c.insync).sort((a, b) => b.has - a.has)[0]
  if (!next)
    return { ...t, copies: t.copies.map((c, i) => (i ? c : { ...c, up: false, insync: false })) }
  const gone = t.told - next.has
  return {
    ...t,
    copies: [
      next,
      ...rest.filter((c) => c !== next).map((c) => ({ ...c, has: Math.min(c.has, next.has) })),
      { ...t.copies[0], up: false, insync: false },
    ],
    end: next.has,
    safe: next.has,
    told: next.has,
    lost: t.lost + Math.max(0, gone),
  }
}

// ——— Readers in a team
export type Way = 'all' | 'some'
export function share(lanes: number, team: string[]) {
  const got = Object.fromEntries(team.map((t) => [t, [] as number[]]))
  for (let i = 0; i < lanes; i++) if (team.length) got[team[i % team.length]].push(i)
  return got
}
// Everyone keeps what they have, and only what’s left over is handed out.
export function keepShare(lanes: number, team: string[], before: Record<string, number[]>) {
  const got = Object.fromEntries(team.map((t) => [t, [...(before[t] ?? [])]])),
    most = Math.ceil(lanes / Math.max(1, team.length))
  const free = Array.from({ length: lanes }, (_, i) => i).filter(
    (i) => !Object.values(got).some((g) => g.includes(i)),
  )
  for (const t of team) while (got[t].length > most) free.push(got[t].pop()!)
  for (const i of free) {
    const least = [...team].sort((a, b) => got[a].length - got[b].length)[0]
    if (least) got[least].push(i)
  }
  // Someone new may still have nothing. So those with the most give one away, until it’s even.
  for (;;) {
    const line = [...team].sort((a, b) => got[a].length - got[b].length),
      [least, rich] = [line[0], line.at(-1)]
    if (!least || !rich || got[rich].length - got[least].length < 2) return got
    got[least].push(got[rich].pop()!)
  }
}
export const moves = (a: Record<string, number[]>, b: Record<string, number[]>) =>
  Object.entries(b).reduce((n, [t, l]) => n + l.filter((i) => !(a[t] ?? []).includes(i)).length, 0)

// ——— Ten million flashes a night
export function night(s: {
  lanes: number
  machines: number
  copies: number
  keep: number
  helpers: number
  dead: boolean
}) {
  const peak = 2800, // flashes a second
    kb = 80,
    alive = s.machines - +s.dead,
    // Every copy is written once, and three teams read everything.
    disk = ((peak * kb) / 1000) * (s.copies / alive),
    net = ((peak * kb) / 1000) * ((s.copies + 3) / alive),
    gb = (1e7 * kb * s.copies * s.keep) / 1e6 / s.machines,
    busy = Math.min(s.lanes, s.helpers)
  return {
    disk,
    net,
    gb,
    idle: Math.max(0, s.helpers - s.lanes),
    speed: busy * 200,
    late: busy * 200 < peak,
    lost: s.copies < 2 && s.dead ? 1 : 0,
    stands: s.copies < 3 && s.dead ? 1 : 0, // two have to confirm
    peak,
  }
}
