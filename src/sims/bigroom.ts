import { dice } from './plans.ts'

// The numbers behind the simulators of “Room for Big Pictures”

// ——— Cut a picture into chunks
export const cuts = [1, 4, 16, 64, 128, 256, 512, 1024] // MB
export function chunked(mb: number, servers: number) {
  const n = Math.ceil(4096 / mb),
    rounds = Math.ceil(n / servers),
    // 200 MB/s from each disk, and 8 ms until a chunk begins to flow
    seconds = rounds * (mb / 200 + 0.008),
    // 6 PB a year, three copies, 100 bytes of index for each chunk
    index = (6e9 / mb) * 100e-9
  return { n, rounds, seconds, index }
}

// ——— Who carries the pictures?
export function desk(s: { readers: number; through: boolean; remember: boolean }) {
  const each = 0.2, // GB/s
    gbs = s.through ? s.readers * each : 0,
    // Each reader opens three chunks a second. A remembered address is good for a few hundred of them.
    asks = s.readers * (s.remember ? 0.02 : 3),
    most = 1.2,
    speed = s.through ? Math.min(each, most / s.readers) * 1000 : 200
  return { gbs, asks, speed, busy: Math.max(gbs / most, asks / 5000) }
}

// ——— Three copies on shelves
export const racks = 3
export const wide = 4
export function placed(at: readonly number[]) {
  const rows = at.map((i) => Math.floor(i / wide)),
    used = new Set(rows).size
  // The copy travels along a chain, and trips between two racks are the narrow ones.
  const sorted = [...rows].sort(),
    cross = sorted.filter((r, i) => i && r !== sorted[i - 1]).length
  return {
    n: at.length,
    used,
    cross,
    left: at.length - Math.max(0, ...range(racks).map((r) => rows.filter((x) => x === r).length)),
  }
}
const range = (n: number) => Array.from({ length: n }, (_, i) => i)

// ——— Any six of nine
// Each letter is a point on a curve. The extra pieces are more points on the same curve, and any k
// points are enough to find it again. All arithmetic is modulo 257, so that nothing gets lost.
const P = 257
const mod = (a: number) => ((a % P) + P) % P
function power(a: number, n: number): number {
  let out = 1
  for (a = mod(a); n; n >>= 1, a = (a * a) % P) if (n & 1) out = (out * a) % P
  return out
}
export function curve(points: readonly (readonly [number, number])[], x: number) {
  let sum = 0
  points.forEach(([a, y], i) => {
    let up = y,
      down = 1
    points.forEach(([b], j) => {
      if (i === j) return
      up = mod(up * (x - b))
      down = mod(down * (a - b))
    })
    sum = mod(sum + up * power(down, P - 2))
  })
  return sum
}
export const word = 'ANDROMEDA'
export function pieces(k: number, m: number) {
  const data = range(k).map((i) => [i + 1, word.charCodeAt(i)] as const)
  return [...data.map((d) => d[1]), ...range(m).map((i) => curve(data, k + 1 + i))]
}
export function rebuilt(all: readonly number[], broken: readonly number[], k: number) {
  const left = all.map((v, i) => [i + 1, v] as const).filter((_, i) => !broken.includes(i))
  if (left.length < k) return ''
  return range(k)
    .map((i) => String.fromCharCode(curve(left.slice(0, k), i + 1)))
    .join('')
}

// ——— Always repairing
export function repairs(s: { copies: number; tb: number; helpers: number; share: number }) {
  const gbs = Math.min(s.helpers, 999) * 0.2 * (s.share / 100),
    hours = (s.tb * 1000) / Math.max(0.05, gbs) / 3600,
    years = hours / 8766,
    rate = 0.02
  // How often does one chunk lose all its copies? The next one has to die within the repair time.
  let lost = rate
  for (let i = s.copies; i > 1; i--) lost *= i * rate * years
  if (s.copies > 1) lost = lost * 1
  const perYear = lost * 1e8
  const roll = dice(9),
    dead = range(20)
      .map(() => roll() * 365)
      .sort((a, b) => a - b)
  return {
    hours,
    perYear,
    every: 1 / perYear,
    windows: dead.map((d) => ({ from: d, to: d + hours / 24 })),
  }
}

// ——— Small things, big boxes
export type Memo = 'files' | 'disk' | 'memory'
export function packing(s: { millions: number; way: Memo; kb: number }) {
  const n = s.millions * 1e6
  return {
    trips: s.way === 'files' ? 3 : s.way === 'disk' ? 2 : 1,
    // An entry of the file system has about 500 bytes. A place in a box needs 10.
    memory: s.way === 'memory' ? (n * 10) / 1e9 : 0.5,
    full: (n * 500) / 1e9,
    reads: Math.round(150 / (s.way === 'files' ? 3 : s.way === 'disk' ? 2 : 1)),
    files: s.way === 'files' ? n : Math.ceil((n * s.kb) / 1e8),
    tb: (n * s.kb) / 1e9,
  }
}

// ——— Twenty terabytes before breakfast
export type Scheme = 'three' | 'local' | 'spread'
export function morning(s: { early: boolean; small: boolean; scheme: Scheme }) {
  // Each mountain has 4 TB and a line with 1 Gbit/s. The line is cut from 01:00 to 04:00.
  const away = { three: 2, local: 1, spread: (7 / 9) * 1.5 }[s.scheme],
    tb = 4 * away * (s.small ? 0.5 : 1),
    hours = (tb * 1000) / 0.125 / 3600,
    begin = s.early ? 20 : 30
  let end = begin + hours
  if (begin < 25 && end > 25) end += 3
  if (s.early) end = Math.max(end, 30.1)
  return {
    hours,
    tb,
    end,
    begin,
    ready: end - 24,
    space: 6 * (s.scheme === 'three' ? 3 : 1.5) * (s.small ? 0.5 : 1),
    dark: s.scheme === 'local' ? 0 : 1,
  }
}
