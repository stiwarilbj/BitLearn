import { apart, roundTrip, type City } from '../read/world.ts'

// The numbers behind the simulators of “Before the First Box”
export const sites = ['Andes', 'Cape', 'Hilo', 'Palma', 'Alice'] as const satisfies readonly City[]
export type Site = (typeof sites)[number]
export const between = (a: Site, b: Site) => roundTrip(apart(a, b))
// The same numbers every time, spread evenly between 0 and 1
export function dice(seed: number) {
  let x = seed >>> 0
  return () => {
    x = (x + 0x6d2b79f5) >>> 0
    let t = Math.imul(x ^ (x >>> 15), 1 | x)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ——— How far does one computer get?
export const box = { disks: 24, each: 30, write: 6, cores: 192 }
export type Keep = 'all' | 'half' | 'changed'
export const share: Record<Keep, number> = { all: 1, half: 0.5, changed: 0.02 }
export function onebox(s: { sites: number; pictures: number; gb: number; keep: Keep }) {
  const tb = (s.sites * s.pictures * s.gb) / 1000,
    room = (box.disks * box.each) / 2,
    night = 10 * 3600
  return {
    tb,
    room,
    // Two minutes of one core for every gigabyte
    computing: (tb * 1000 * 120) / (box.cores * night),
    writing: (tb * 1000) / (box.write * night),
    lasts: room / (tb * share[s.keep]),
  }
}

// ——— A cut line, and four kinds of data
export const things = ['alert', 'picture', 'command', 'comment'] as const
export type Thing = (typeof things)[number]
export const ways = [
  ['stop', 'Stop until the line is back'],
  ['go', 'Both sides go on alone'],
  ['queue', 'Put it in a line for later'],
] as const
export type Way = (typeof ways)[number][0]
type End = { harm: number; annoyed: number; say: string }
const end = (harm: number, annoyed: number, say: string): End => ({ harm, annoyed, say })
export const ends: Record<Thing, Record<Way, End>> = {
  alert: {
    stop: end(
      1,
      0,
      'A star explodes at 22:40, and nobody is told. At 01:00, it’s behind clouds everywhere.',
    ),
    go: end(
      0,
      0,
      'The mountain sends it out by itself. Some phones get it twice and drop the second one.',
    ),
    queue: end(1, 0, 'It goes out at 01:00, two hours and twenty minutes late. The best part is over.'),
  },
  picture: {
    stop: end(1, 0, 'The camera stops, because it can’t deliver. Three hours of sky are gone for good.'),
    go: end(
      1,
      0,
      'Both sides give out the number 4,113. Two different pictures now have the same name.',
    ),
    queue: end(0, 0, '300 pictures wait on a disk on the mountain. By 02:10, all of them are through.'),
  },
  command: {
    stop: end(
      0,
      1,
      'Nobody can steer from outside. Pilar has to do it by hand for three hours and grumbles.',
    ),
    go: end(1, 0, 'Two programs pull the same mirror to two different stars. The motor gives up.'),
    queue: end(
      1,
      0,
      'At 01:00, eleven old commands arrive at once, and the mirror swings around like mad.',
    ),
  },
  comment: {
    stop: end(0, 1, 'Visitors can’t write anything, although nobody would have minded a short delay.'),
    go: end(
      0,
      0,
      'Each side shows its own comments. Later, they’re put together by time. Nobody notices.',
    ),
    queue: end(0, 0, 'The comments turn up at 01:00. Two people wondered for a moment. That’s all.'),
  },
}
export const badNight = (w: Record<Thing, Way>) => ({
  harm: things.filter((t) => ends[t][w[t]].harm).length,
  annoyed: things.filter((t) => ends[t][w[t]].annoyed).length,
})

// ——— The napkin: pictures, size, line. A line is never completely ours, so we count on 80 percent.
export const usable = 0.8
export function napkin(s: { pictures: number; gb: number; gbit: number }) {
  const tb = (s.pictures * s.gb) / 1000,
    gbits = tb * 8000,
    perPicture = (s.gb * 8) / (s.gbit * usable),
    hours = gbits / (s.gbit * usable) / 3600
  // The night begins at 20:00 and lasts ten hours. The last picture can’t arrive before it’s taken.
  const done = 20 + Math.max(10 + perPicture / 3600, hours)
  return {
    tb,
    gbits,
    perPicture,
    hours,
    done,
    late: Math.max(0, done - 32),
    need: gbits / 36000 / usable,
  }
}

// ——— A year with many disks
export const wall = [1, 10, 100, 500, 1000, 2000, 5000, 10000, 20000, 50000]
export function year(disks: number, afr: number, seed = 5) {
  const roll = dice(seed + disks),
    daily = (disks * afr) / 100 / 365
  // How many fail on one day: a Poisson number, drawn by its definition
  const days = Array.from({ length: 365 }, () => {
    let left = roll(),
      p = Math.exp(-daily),
      n = 0
    while (left > p && n < 60) {
      left -= p
      n++
      p *= daily / n
    }
    return n
  })
  let quiet = 0,
    run = 0
  for (const d of days) {
    run = d ? 0 : run + 1
    quiet = Math.max(quiet, run)
  }
  return {
    days,
    broken: days.reduce((a, b) => a + b, 0),
    red: days.filter(Boolean).length,
    quiet,
    expect: (disks * afr) / 100,
  }
}

// ——— Where should the leader live?
export function trips(home: Site, rounds: number, copies: number) {
  const near = sites.filter((s) => s !== home).sort((a, b) => between(home, a) - between(home, b)),
    confirm = copies ? between(home, near[copies - 1]) : 0,
    waits = sites.map((s) => ({ site: s, way: rounds * between(s, home), all: 0 }))
  for (const w of waits) w.all = w.way + confirm
  return { near: near.slice(0, copies), confirm, waits, worst: Math.max(...waits.map((w) => w.all)) }
}

// ——— Counting together. Every worker finds 1,000 flashes a second, and the counter reads 5,000
// messages a second. A worker spends half a millisecond on each message.
export function counting(workers: number, bundle: number) {
  const alone = (workers * 1000) / (1 + 0.5 / bundle),
    most = 5000 * bundle,
    rate = Math.min(alone, most)
  return {
    rate,
    messages: rate / bundle,
    busy: Math.min(1, alone / most),
    stale: (bundle * workers * 1000) / rate,
  }
}

// ——— Three plans and what matters to you
export const wishes = ['Costs little', 'Loses nothing', 'Quick to read', 'Little work'] as const
export const plans = [
  { name: 'One archive in Palma', marks: [5, 1, 3, 4] },
  { name: 'Two archives, Palma and Hilo', marks: [2, 5, 4, 2] },
  { name: 'Rented storage in a cloud', marks: [2, 5, 2, 5] },
]
export const usual = [2, 5, 4, 2]
export function weigh(weights: number[]) {
  const total = weights.reduce((a, b) => a + b, 0) || 1,
    list = plans.map((p) => ({
      name: p.name,
      sum: p.marks.reduce((s, m, i) => s + m * weights[i], 0) / total,
    })),
    order = [...list].sort((a, b) => b.sum - a.sum)
  return { list, first: order[0].name, gap: order[0].sum - order[1].sum }
}

// ——— The first night: a disk dies at 22:40, and the line is cut from 01:15 to 04:15.
export type Plan = {
  buffer: 1 | 6 | 48
  twin: boolean
  gbit: 0.5 | 1 | 2
  finder: 'here' | 'palma'
  satellite: boolean
}
const hourly = 0.4
export function firstNight(p: Plan) {
  const out = p.gbit * 0.45 * usable,
    room = p.buffer * hourly
  const cost =
    { 1: 50, 6: 100, 48: 300 }[p.buffer] * (p.twin ? 2 : 1) +
    { 0.5: 1200, 1: 2000, 2: 3500 }[p.gbit] +
    (p.finder === 'here' ? 800 : 300) +
    (p.satellite ? 600 : 0)
  let waiting = 0,
    lost = 0,
    full = 0
  const line: number[] = [],
    minute = 1 / 60
  // Minute by minute from 20:00
  for (let m = 0; m < 48 * 60; m++) {
    const t = 20 + m / 60,
      cut = t >= 25.25 && t < 28.25
    if (m === 160 && !p.twin) {
      // Everything on the dead disk that isn't in Palma yet
      lost += waiting
      waiting = 0
    }
    if (t < 30) {
      waiting += hourly * minute
      if (waiting > room) {
        full += waiting - room
        waiting = room
      }
    }
    if (!cut) waiting = Math.max(t < 30 ? 0.012 : 0, waiting - out * minute)
    if (m % 10 === 0) line.push(waiting)
    if (t >= 30 && waiting <= 0) {
      // An alert is small, but it needs somebody who finds it and a way out.
      const late = p.finder === 'here' && p.satellite ? 1 : 180
      return { lost: Math.round((lost + full) / 0.004), late, cost, done: t, line, room }
    }
  }
  return { lost: Math.round((lost + full) / 0.004), late: 180, cost, done: 68, line, room }
}
