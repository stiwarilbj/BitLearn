import { roofAt } from '../read/stones.ts'

// The numbers behind the simulators of “Where Does the Time Go?”

// ——— The roof: how many sums per second are possible, if each stone needs so many sums and bytes?
export const cards = {
  laptop: { name: 'A laptop', peak: 9000, wide: 256 },
  gaming: { name: 'RTX 4090', peak: 82600, wide: 1008 },
  hall: { name: 'H100', peak: 67000, wide: 3350 },
} as const
export type Card = keyof typeof cards
export function under(card: Card, sums: number, bytes: number) {
  const { peak, wide } = cards[card],
    per = sums / bytes,
    got = roofAt(peak, wide, per),
    corner = peak / wide
  return {
    peak,
    wide,
    per,
    got,
    corner,
    // How busy the sums and the road are, if everything goes well
    sums: got / peak,
    road: Math.min(1, got / per / wide),
  }
}

// ——— From the number on the box to what a kernel really gets
export const box = 82.6 // trillion sums per second
export const reasons = [
  { key: 'pair', name: 'Only additions, no “times, then plus”', cut: 0.5, say: '½' },
  { key: 'lanes', name: 'Four of ten seats are empty', cut: 0.6, say: '60%' },
  { key: 'edge', name: 'Blocks that don’t fill the rooms', cut: 0.75, say: '¾' },
  { key: 'warm', name: 'The card is warm and runs slower', cut: 0.9, say: '90%' },
  { key: 'exact', name: 'Double precision', cut: 1 / 64, say: '1⁄64' },
] as const
export function label(on: Set<string>, per: number) {
  const steps = [{ name: 'On the box', now: box }]
  let now: number = box
  for (const r of reasons)
    if (on.has(r.key)) {
      now *= r.cut
      steps.push({ name: r.name, now })
    }
  // The road from the warehouse brings 1,008 GB per second.
  const road = 1.008 * per
  if (road < now) {
    now = road
    steps.push({ name: 'The trolleys can’t bring more', now })
  }
  return { steps, got: now }
}

// ——— When does the clock start, and when does it stop?
export const runs = [212, 8.1, 7.9, 8.0, 12.6, 8.0, 7.9, 8.1, 8.0]
export const truth = 8
export type Middle = 'average' | 'median' | 'best'
export function measure(wait: boolean, skip: number, how: Middle, many: number) {
  // Without waiting, the clock only sees how long it takes to hand over the slip.
  const seen = (wait ? runs : runs.map((r) => (r > 100 ? 204 : 0.004))).slice(skip, skip + many),
    list = [...seen].sort((a, b) => a - b),
    value =
      how === 'average'
        ? seen.reduce((a, b) => a + b, 0) / seen.length
        : how === 'best'
          ? list[0]
          : (list[(list.length - 1) >> 1] + list[list.length >> 1]) / 2
  return { seen, value, off: Math.abs(value - truth) / truth }
}

// ——— How much of a number is still there with fewer bits?
export type Format = 'float' | 'half' | 'brain' | 'byte' | 'nibble'
export const formats: Record<Format, { name: string; bits: number; say: string }> = {
  float: { name: '32 bits', bits: 32, say: 'float' },
  half: { name: '16 bits', bits: 16, say: 'half' },
  brain: { name: '16 bits, wide range', bits: 16, say: 'bfloat16' },
  byte: { name: '8 bits', bits: 8, say: 'a whole number from 0 to 255' },
  nibble: { name: '4 bits', bits: 4, say: 'a whole number from 0 to 15' },
}
// Keep so many digits after the first one in binary
const digits = (v: number, n: number) => {
  if (!v) return 0
  const e = Math.floor(Math.log2(Math.abs(v))),
    step = 2 ** (e - n)
  return Math.round(v / step) * step
}
export function store(f: Format, v: number, top: number) {
  if (f === 'float') return Math.fround(v)
  if (f === 'half') {
    const r = digits(v, 10)
    return Math.abs(r) > 65504 ? Infinity : r
  }
  if (f === 'brain') return digits(v, 7)
  const steps = f === 'byte' ? 255 : 15
  return (Math.round((Math.max(0, Math.min(top, v)) / top) * steps) / steps) * top
}
export const jobs = {
  light: { name: 'Brightness, 0 to 1', top: 1, limit: 0.005 },
  count: { name: 'Prices, up to 90,000', top: 90000, limit: 0.005 },
} as const
export type Job = keyof typeof jobs
export const strip = (job: Job) =>
  Array.from({ length: 48 }, (_, i) => jobs[job].top * (0.02 + 0.98 * (i / 47)) ** 1.5)
export function squeeze(f: Format, job: Job) {
  const real = strip(job),
    kept = real.map((v) => store(f, v, jobs[job].top)),
    off = Math.max(...kept.map((v, i) => Math.abs(v - real[i]) / jobs[job].top))
  return { real, kept, off, trolleys: formats[f].bits / 4, bits: formats[f].bits }
}

// ——— Five steps for a picture, and how often everybody walks to the warehouse
export const steps = [
  { name: 'Brighten', sums: 1, near: false },
  { name: 'Tint', sums: 3, near: false },
  { name: 'Blur', sums: 9, near: true },
  { name: 'Darken the edge', sums: 5, near: false },
  { name: 'Clamp', sums: 2, near: false },
]
export function trips(cut: boolean[]) {
  const groups: number[][] = [[0]]
  steps
    .slice(1)
    .forEach((_, i) => (cut[i] ? groups.push([i + 1]) : groups[groups.length - 1].push(i + 1)))
  // Blur needs the finished stones of the neighbors, so it can only stand at the front of a kernel.
  const bad = groups.filter((g) => g.slice(1).some((k) => steps[k].near)),
    times = groups.map((g) => ({
      walk: 200 + (steps[g[0]].near ? 40 : 0),
      sums: g.reduce((n, k) => n + steps[k].sums * 4, 0),
    }))
  return {
    groups,
    right: !bad.length,
    walks: groups.length * 2,
    time: times.reduce((n, t) => n + Math.max(t.walk, t.sums), 0),
    sums: times.reduce((n, t) => n + t.sums, 0),
  }
}

// ——— The display says “busy” as soon as anybody is in the hall
export const hall = { rooms: 24, crews: 16 }
export function busy(rooms: number, crews: number, seats: number, gap: number) {
  const on = 1 - gap / 100
  return {
    display: rooms && crews && seats ? on : 0,
    real: ((rooms * crews * seats) / (hall.rooms * hall.crews * 32)) * on,
  }
}

// ——— What a job costs in time and in energy, at different speeds
export type Work = 'sums' | 'walks'
export function power(work: Work, clock: number, limit = 700) {
  const f = clock / 2000,
    // A higher clock needs a higher voltage, and that counts twice.
    volt = 0.7 + 0.3 * f,
    sums = work === 'sums' ? 100 : 28,
    walks = work === 'sums' ? 30 : 100,
    time = Math.max(sums / f, walks),
    // Even an idle room needs power, as long as the clock ticks.
    calc = 520 * f * volt * volt * (0.35 + 0.65 * (sums / f / time)),
    road = 160 * (walks / time),
    watts = 90 + calc + road
  return { time, watts, over: watts > limit, energy: (watts * time) / 1000 }
}

// ——— A slow kernel with four suspects
export const suspects = [
  {
    key: 'truck',
    name: 'The wall drives back and forth',
    part: 62,
    left: 1,
    shows: 'Time on the truck',
  },
  {
    key: 'trolley',
    name: 'Every stone comes on its own trolley',
    part: 24,
    left: 3,
    shows: 'Trolley space used',
  },
  {
    key: 'crew',
    name: 'Half of the crew waits at every if',
    part: 8,
    left: 4,
    shows: 'Seats that work',
  },
  { key: 'blocks', name: 'The blocks are too small', part: 6, left: 2, shows: 'Rooms in use' },
] as const
export function brake(fixed: Set<string>) {
  const parts = suspects.map((s) => ({ ...s, now: fixed.has(s.key) ? s.left : s.part })),
    time = parts.reduce((n, p) => n + p.now, 0)
  return { parts, time, faster: 100 / time }
}
