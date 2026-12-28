import type { BandRow, LogRow } from '../read/sky.ts'
import { dice } from './plans.ts'

// The numbers behind the simulators of “A Store for Small Things”

// ——— A file that only grows
export const starsHere = ['Mira', 'Vega', 'Algol'] as const
export type Entry = { star: string; bright: number | null; torn?: boolean }
export type Tail = { file: Entry[]; index: Record<string, number>; on: boolean }
export const blank = (): Tail => ({ file: [], index: {}, on: true })
export function put(t: Tail, star: string, bright: number | null): Tail {
  if (!t.on) return t
  const index = { ...t.index }
  if (bright === null) delete index[star]
  else index[star] = t.file.length
  return { ...t, file: [...t.file, { star, bright }], index }
}
// The power fails in the middle of a line. The index was only in memory.
export const pull = (t: Tail): Tail =>
  t.on ? { file: [...t.file, { star: '?', bright: null, torn: true }], index: {}, on: false } : t
export function back(t: Tail): Tail {
  let next = blank()
  for (const e of t.file.filter((e) => !e.torn)) next = put(next, e.star, e.bright)
  return next
}
export const alive = (t: Tail) => Object.keys(t.index).length

// ——— Sorted, sealed and stacked
const names =
  'Mira Vega Algol Rigel Deneb Spica Altair Castor Pollux Sirius Bellatrix Hadar Izar Kochab Lesath Naos Regulus Tania Wezen Zosma Capella Electra Fomalhaut Gienah'.split(
    ' ',
  )
export const written = names
export type Pile = { memory: string[]; files: string[][] }
export function add(p: Pile, star: string, room: number): Pile {
  const memory = [...p.memory, star].sort()
  return memory.length < room ? { ...p, memory } : { memory: [], files: [memory, ...p.files] }
}
export const fill = (n: number, room: number) =>
  names.slice(0, n).reduce((p, s) => add(p, s, room), { memory: [], files: [] } as Pile)
// From the newest to the oldest, until it turns up
export function find(p: Pile, star: string) {
  if (p.memory.includes(star)) return { looked: 0, found: true, at: -1 }
  const at = p.files.findIndex((f) => f.includes(star))
  return { looked: at < 0 ? p.files.length : at + 1, found: at >= 0, at }
}
const place = (s: string) => s.toUpperCase().charCodeAt(0) - 65
export const bandsOf = (p: Pile, hit: number): BandRow[] => [
  {
    name: 'Memory',
    bands: p.memory.length
      ? [
          {
            from: place(p.memory[0]),
            to: place(p.memory.at(-1)!) + 1,
            say: '',
            how: hit < 0 ? 'hot' : '',
          },
        ]
      : [],
  },
  ...p.files.map((f, i) => ({
    name: 'File ' + (p.files.length - i),
    bands: [
      {
        from: place(f[0]),
        to: place(f.at(-1)!) + 1,
        say: f[0] + ' to ' + f.at(-1),
        how: i === hit ? ('hot' as const) : ('' as const),
      },
    ],
  })),
]

// ——— Probably not in here
export const field = 96
export const inside = names.slice(0, 10)
export const outside = names.slice(10)
const mix = (s: string, k: number) => {
  let h = 2166136261 ^ Math.imul(k + 1, 0x9e3779b1)
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  h ^= h >>> 13
  h = Math.imul(h, 0x5bd1e995)
  return (h ^ (h >>> 15)) >>> 0
}
export const spots = (s: string, bits: number, k: number) =>
  Array.from({ length: k }, (_, i) => mix(s, i) % bits)
export function maybe(per: number, k: number) {
  const bits = per * inside.length,
    on = new Set(inside.flatMap((s) => spots(s, bits, k)))
  const says = (s: string) => spots(s, bits, k).every((i) => on.has(i))
  return { bits, on, says, wrong: outside.filter(says), chance: (1 - Math.exp(-k / per)) ** k }
}

// ——— Tidy up at night
export type Tidy = 'late' | 'early'
export function tidy(s: { way: Tidy; merge: number; pause: boolean }) {
  const night = 40, // MB a second from 20:00 to 06:00
    again = s.way === 'late' ? 4 : 10, // how often each byte is written again
    base = s.way === 'late' ? 8 : 4 // files a read has to look into
  const files: number[] = []
  let left = 0,
    stall = 0
  for (let h = 0; h <= 24; h++) {
    const dark = h < 10,
      able = s.pause && dark ? 0 : s.merge
    left = Math.max(0, left + (dark ? night * again : 4 * again) * 3.6 - able * 3.6) // GB to merge
    const n = base + left / (again * 40)
    if (n > 40) stall++
    files.push(Math.min(n, 60))
  }
  return {
    files,
    stall,
    worst: Math.round(Math.max(...files)),
    after: Math.round(files[24]),
    room: s.way === 'late' ? 1.8 : 1.1,
    // At night, the disk manages 500 MB a second for everything.
    busy: (night * 1 + (s.pause ? 0 : s.merge)) / 500,
  }
}

// ——— Who holds which star?
const letters = 'ABCDEFGHIJKL'
export const crew = (n: number) => letters.slice(0, n).split('')
export const keys = Array.from({ length: 4000 }, (_, i) => mix('star ' + i, 7) / 4294967296)
export type Point = { at: number; who: string }
export const points = (who: string[], each: number): Point[] =>
  who
    .flatMap((w) =>
      Array.from({ length: each }, (_, i) => ({ at: mix(w + '-' + i, 3) / 4294967296, who: w })),
    )
    .sort((a, b) => a.at - b.at)
export function owner(ring: Point[], at: number) {
  let lo = 0,
    hi = ring.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (ring[mid].at < at) lo = mid + 1
    else hi = mid
  }
  return ring[lo % ring.length].who
}
export function shares(who: string[], each: number) {
  const ring = points(who, each),
    n = Object.fromEntries(who.map((w) => [w, 0]))
  for (const k of keys) n[owner(ring, k)]++
  return { ring, n, spread: Math.max(...Object.values(n)) / (keys.length / who.length) }
}
export function moved(before: string[], after: string[], each: number) {
  const a = points(before, each),
    b = points(after, each)
  return keys.filter((k) => owner(a, k) !== owner(b, k)).length / keys.length
}

// ——— Three copies, two answers
export function answers(s: { read: number; write: number; all: boolean; slow: boolean }) {
  const roll = dice(5),
    one = (i: number) =>
      s.slow && i === 2 && roll() < 0.5 ? 200 : roll() < 0.02 ? 120 : 6 + 10 * roll(),
    wait = (need: number) => {
      const t = [0, 1, 2].map(one)
      // Asking only as many as needed means asking a random few.
      if (s.all) return t.sort((a, b) => a - b)[need - 1]
      const from = Math.floor(roll() * 3)
      return Math.max(...Array.from({ length: need }, (_, k) => t[(from + k) % 3]))
    }
  const reads = Array.from({ length: 1000 }, () => wait(s.read)).sort((a, b) => a - b),
    writes = Array.from({ length: 1000 }, () => wait(s.write)).sort((a, b) => a - b)
  return {
    fresh: s.read + s.write > 3,
    reads,
    p50: Math.round(reads[500]),
    p99: Math.round(reads[990]),
    w99: Math.round(writes[990]),
    // With one copy gone, are there still enough?
    alone: +(s.read < 3) + +(s.write < 3),
    messages: s.all ? 3 : s.read,
  }
}

// ——— A store of your own
export type Safe = 'never' | 'often' | 'each'
export function garage(s: { safe: Safe; bits: number; merge: boolean; copies: number }) {
  const writes = 3000, // a second, at the peak
    files = s.merge ? 5 : 60,
    miss = s.bits ? (1 - Math.exp(-0.69)) ** (s.bits * 0.69) : 1
  return {
    // One broken disk, and a power cut for all of them at once
    lostOne: s.copies > 1 ? 0 : 1e7,
    lostAll: s.safe === 'each' ? 0 : s.safe === 'often' ? writes * 0.1 : writes * 30,
    write: (s.safe === 'each' ? 1.2 : 0.05) + (s.copies > 1 ? 0.6 : 0),
    read: 0.1 * (1 + (files - 1) * miss),
    disks: s.copies * (s.merge ? 1.1 : 3),
  }
}
export const logOf = (t: Tail): LogRow[] => [
  {
    name: 'stars.log',
    first: 0,
    cells: t.file.map((e, i) => ({
      text: e.torn ? '???' : e.star + ' ' + (e.bright ?? '✕'),
      tone: e.star[0].toLowerCase(),
      how: e.torn ? 'bad' : t.on && t.index[e.star] !== i ? 'gone' : '',
    })),
    marks: Object.entries(t.index).map(([star, at]) => ({ at, say: star })),
  },
]
