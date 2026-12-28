// The numbers behind the simulators of “Work for a Thousand Machines”

// ——— Bring the work to the data
export function moving(s: { machines: number; near: boolean; wait: boolean }) {
  const tb = 20,
    // How many tasks find a free machine that has their chunk
    local = s.near ? (s.wait ? 0.98 : 0.6) : Math.min(1, 3 / s.machines),
    net = tb * (1 - local),
    // All lines between the racks together carry 10 GB/s. Each machine works through 1 GB/s.
    travel = (net * 1000) / 10 / 60,
    work = (tb * 1000) / s.machines / 60 + (s.wait && s.near ? 0.5 : 0)
  return { net, travel, work, total: Math.max(travel, work) + 0.5, local }
}

// ——— Map, shuffle, reduce
export const night = [
  ['Andes', 'nova', 21],
  ['Andes', 'comet', 21],
  ['Andes', 'nova', 22],
  ['Cape', 'nova', 21],
  ['Cape', 'flare', 22],
  ['Cape', 'flare', 22],
  ['Hilo', 'comet', 22],
  ['Hilo', 'flare', 23],
  ['Hilo', 'flare', 23],
  ['Palma', 'nova', 23],
  ['Palma', 'nova', 23],
  ['Palma', 'comet', 23],
] as const
export type Column = 0 | 1 | 2
export function mapped(by: Column, combine: boolean) {
  const boxes = ['Andes', 'Cape', 'Hilo', 'Palma'].map((site) => {
    const rows = night.filter((n) => n[0] === site).map((n) => [String(n[by]), 1] as [string, number])
    if (!combine) return rows
    const sum = new Map<string, number>()
    for (const [k, v] of rows) sum.set(k, (sum.get(k) ?? 0) + v)
    return [...sum]
  })
  const groups = new Map<string, number[]>()
  for (const [k, v] of boxes.flat().sort((a, b) => (a[0] < b[0] ? -1 : 1)))
    groups.set(k, [...(groups.get(k) ?? []), v])
  return { boxes, groups: [...groups], sent: boxes.flat().length }
}

// ——— Waiting for the last one
export type Spell = { from: number; to: number; task: number; how: 'work' | 'twice' | 'lost' }
export function lastone(s: { tasks: number; slow: number; backup: boolean }) {
  // 960 minutes of work for eight machines. Machine 5 is slower than the others.
  const machines = 8,
    long = 960 / s.tasks,
    pace = Array.from({ length: machines }, (_, i) => (i === 4 ? s.slow : 1)),
    rows: Spell[][] = pace.map(() => []),
    free = pace.map(() => 0),
    done: number[] = []
  let next = 0
  while (next < s.tasks) {
    const i = free.indexOf(Math.min(...free))
    const to = free[i] + long * pace[i]
    rows[i].push({ from: free[i], to, task: next, how: 'work' })
    done[next] = to
    free[i] = to
    next++
  }
  let extra = 0
  if (s.backup) {
    // At the end, whoever is idle starts the slowest task once more.
    for (;;) {
      const i = free.indexOf(Math.min(...free)),
        now = free[i],
        late = done.indexOf(Math.max(...done))
      if (done[late] <= now + long + 0.01) break
      const old = rows.flat().find((r) => r.task === late && r.how === 'work')
      if (!old || rows.flat().some((r) => r.task === late && r.how === 'twice')) break
      const to = now + long
      rows[i].push({ from: now, to, task: late, how: 'twice' })
      extra += long
      old.how = 'lost'
      old.to = to
      free[i] = to
      done[late] = to
    }
  }
  return { rows, end: Math.max(...done), extra: (extra / 960) * 100, long }
}

// ——— One very heavy key
export const heavy = [
  ['Milky Way', 4200],
  ['Andromeda', 900],
  ['Mira', 420],
  ['Vega', 380],
  ['Algol', 350],
  ['Rigel', 330],
  ['Deneb', 310],
  ['Spica', 290],
  ['Hadar', 270],
  ['Izar', 250],
  ['Naos', 230],
  ['Zosma', 210],
] as const
export function shared(s: { pots: number; cut: number; many: number }) {
  const pots = Array.from({ length: s.pots }, () => [] as { key: string; n: number }[]),
    hash = (t: string) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 11)
  heavy.forEach(([key, n], i) => {
    const parts = i < s.many ? s.cut : 1
    for (let p = 0; p < parts; p++) pots[(hash(key) + p) % s.pots].push({ key, n: n / parts })
  })
  const load = pots.map((p) => p.reduce((a, x) => a + x.n, 0)),
    all = load.reduce((a, b) => a + b, 0)
  return {
    pots,
    load,
    worst: Math.max(...load) / (all / s.pots),
    minutes: Math.max(...load) / 60,
    steps: s.many && s.cut > 1 ? s.many * s.cut : 0,
  }
}

// ——— A plan, not a list
export type Trick = 'early' | 'columns' | 'small'
export function planned(on: readonly Trick[]) {
  // 10 million flashes with 50 columns (2 KB), and a table of 48 universities
  const rows = 1e7,
    wide = on.includes('columns') ? 0.08 : 2, // KB
    keep = on.includes('early') ? 0.01 : 1,
    read = (rows * wide) / 1e6,
    after = (rows * keep * wide) / 1e6,
    shuffle = on.includes('small') ? 0.001 : after,
    joined = rows * keep
  return {
    steps: [
      ['Read the flashes', read],
      ['Join with 48 universities', shuffle],
      ['Keep the brightest', joined * wide * 1e-6 * 0.1],
    ] as const,
    seconds: read / 1.2 + shuffle / 0.4 + joined / 2e6 + 0.6,
    moved: shuffle,
    read,
  }
}

// ——— Who gets which machine?
export const cores = 16
export const memory = 64
export const wishes = [
  { name: 'Maps', cores: 8, gb: 32 },
  { name: 'Stack', cores: 10, gb: 20 },
  { name: 'Index', cores: 2, gb: 44 },
  { name: 'Alerts', cores: 2, gb: 4 },
  { name: 'Match', cores: 8, gb: 32 },
  { name: 'Train', cores: 12, gb: 12 },
  { name: 'Cache', cores: 4, gb: 40 },
  { name: 'Mail', cores: 2, gb: 8 },
] as const
export type Seat = Record<string, number | undefined>
export const used = (seat: Seat, m: number) => {
  const here = wishes.filter((w) => seat[w.name] === m)
  return { cores: here.reduce((n, w) => n + w.cores, 0), gb: here.reduce((n, w) => n + w.gb, 0) }
}
export const fits = (seat: Seat, name: string, m: number) => {
  const w = wishes.find((x) => x.name === name)!,
    u = used({ ...seat, [name]: undefined }, m)
  return u.cores + w.cores <= cores && u.gb + w.gb <= memory
}
export type Order = 'come' | 'big'
export function packed(order: Order): Seat {
  const seat: Seat = {},
    weight = (w: (typeof wishes)[number]) => Math.max(w.cores / cores, w.gb / memory),
    line = order === 'come' ? wishes : [...wishes].sort((a, b) => weight(b) - weight(a))
  for (const w of line)
    for (let m = 0; m < 5; m++)
      if (fits(seat, w.name, m)) {
        seat[w.name] = m
        break
      }
  return seat
}

// ——— The whole sky by Monday
export function weekend(s: { machines: number; cheap: number; minutes: number; backup: boolean }) {
  const total = 500_000, // hours of one core
    cores = s.machines * 64,
    // A cheap machine is taken away about once in ten hours, and half a task is lost on average.
    lost = (s.cheap / 100) * Math.min(0.9, (0.1 * (s.minutes / 60)) / 2),
    start = 0.5 / s.minutes, // half a minute to begin each task
    work = total * (1 + lost / (1 - Math.min(0.9, lost)) + start),
    tail = s.backup ? s.minutes / 60 : (s.minutes / 60) * 6,
    hours = work / cores + tail,
    price = (s.cheap / 100) * 0.012 + (1 - s.cheap / 100) * 0.04
  return {
    hours,
    cost: work * price * (s.backup ? 1.03 : 1),
    lost: lost * 100,
    tasks: (total * 60) / s.minutes,
    tail,
  }
}
