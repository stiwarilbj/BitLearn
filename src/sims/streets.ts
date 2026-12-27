import { dice } from './goal.ts'
import { lay } from '../run/gpu/pictures.ts'

// The numbers behind the simulators of “More Than One Workshop”

// ——— One ramp for unloading, one hall, one ramp for loading
export const jobs = { in: 4, lay: 6, out: 4 }
export type Bar = { wall: number; from: number; to: number }
export function ramp(lines: number, walls: number, pinned: boolean) {
  const free = { in: 0, lay: 0, out: 0 },
    line = Array(lines).fill(0) as number[],
    bars: Record<keyof typeof jobs, Bar[]> = { in: [], lay: [], out: [] }
  let office = 0
  for (let wall = 0; wall < walls; wall++) {
    const l = wall % lines
    for (const k of ['in', 'lay', 'out'] as const) {
      const from = Math.max(free[k], line[l], office),
        to = from + jobs[k]
      bars[k].push({ wall, from, to })
      free[k] = line[l] = to
      // Without locked pages, the office stands next to the truck until it’s empty.
      if (!pinned && k !== 'lay') office = to
    }
  }
  return { bars, time: Math.max(...line) }
}

// ——— Two buildings with four halls each, and three kinds of roads (GB per second)
export const roads = { yard: 450, truck: 63, street: 50 }
export type Leg = { a: string; b: string; road: keyof typeof roads }
export function route(from: number, to: number, yard: boolean, straight: boolean): Leg[] {
  const home = (h: number) => (h < 4 ? 'A' : 'B'),
    hall = (h: number) => `hall${h}`
  if (from === to) return []
  if (home(from) === home(to))
    return yard
      ? [{ a: hall(from), b: hall(to), road: 'yard' }]
      : [
          { a: hall(from), b: home(from), road: 'truck' },
          { a: home(to), b: hall(to), road: 'truck' },
        ]
  return straight
    ? [{ a: hall(from), b: hall(to), road: 'street' }]
    : [
        { a: hall(from), b: home(from), road: 'truck' },
        { a: home(from), b: home(to), road: 'street' },
        { a: home(to), b: hall(to), road: 'truck' },
      ]
}
export const travel = (legs: Leg[], gb: number) =>
  legs.reduce((ms, l) => ms + (gb / roads[l.road]) * 1000, 0)

// ——— A picture that several halls soften together
export const wall = { wide: 40, high: 32, rounds: 12 }
type Rgb = number[]
const start = () => lay('fish', wall.wide, wall.high).flatMap((c) => [c >> 16, (c >> 8) & 255, c & 255])
// One round for the rows from a to b. Whatever isn’t in there is simply missing.
function soften(cells: Rgb, a: number, b: number) {
  const out = cells.slice(),
    { wide } = wall
  for (let y = a; y < b; y++)
    for (let x = 0; x < wide; x++)
      for (let c = 0; c < 3; c++) {
        let sum = 0,
          n = 0
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++)
            if (y + dy >= a && y + dy < b && x + dx >= 0 && x + dx < wide) {
              sum += cells[((y + dy) * wide + x + dx) * 3 + c]
              n++
            }
        out[(y * wide + x) * 3 + c] = sum / n
      }
  return out
}
const whole = (() => {
  let c = start()
  for (let i = 0; i < wall.rounds; i++) c = soften(c, 0, wall.high)
  return c
})()
export function split(halls: number, rows: number, every: number) {
  const part = wall.high / halls,
    row = wall.wide * 3
  let now = start()
  for (let round = 0; round < wall.rounds; round += every) {
    const next = now.slice()
    for (let h = 0; h < halls; h++) {
      const a = Math.max(0, h * part - rows),
        b = Math.min(wall.high, (h + 1) * part + rows)
      let mine = now
      for (let i = 0; i < Math.min(every, wall.rounds - round); i++) mine = soften(mine, a, b)
      for (let i = h * part * row; i < (h + 1) * part * row; i++) next[i] = mine[i]
    }
    now = next
  }
  const cells = Array.from({ length: wall.wide * wall.high }, (_, i) => {
      const [r, g, b] = [0, 1, 2].map((k) => Math.round(now[i * 3 + k]))
      return (r << 16) | (g << 8) | b
    }),
    // How far off each stone is, from 0 to 255
    off = cells.map((_, i) => {
      const far = Math.max(...[0, 1, 2].map((k) => Math.abs(now[i * 3 + k] - whole[i * 3 + k])))
      return far > 0.05 ? far : 0
    })
  return {
    cells,
    off,
    wrong: off.filter(Boolean).length,
    trips: rows ? Math.ceil(wall.rounds / every) : 0,
    twice: 2 * rows * (halls - 1),
  }
}

// ——— Every hall has a list, and all of them need the sum of all lists
export type Way = 'one' | 'ring'
export function sums(way: Way, n: number, t: number) {
  // Which halls are already in each piece of each list
  const own = Array.from({ length: n }, (_, h) => Array.from({ length: n }, () => new Set([h]))),
    sent = Array(n).fill(0) as number[],
    steps = 2 * (n - 1)
  let last: { from: number; to: number; piece: number }[] = []
  for (let s = 0; s < Math.min(t, steps); s++) {
    last = []
    if (way === 'one') {
      const [from, to] = s < n - 1 ? [s + 1, 0] : [0, s - n + 2]
      for (let p = 0; p < n; p++) for (const h of own[from][p]) own[to][p].add(h)
      sent[from]++
      last = [{ from, to, piece: -1 }]
    } else {
      const first = s < n - 1,
        before = own.map((l) => l.map((x) => new Set(x)))
      for (let h = 0; h < n; h++) {
        const piece = first ? (h - s + n) % n : (h + 1 - (s - n + 1) + 2 * n) % n,
          to = (h + 1) % n
        for (const x of before[h][piece]) own[to][piece].add(x)
        sent[h] += 1 / n
        last.push({ from: h, to, piece })
      }
    }
  }
  return {
    own: own.map((l) => l.map((x) => x.size)),
    steps,
    last,
    done: own.every((l) => l.every((x) => x.size === n)),
    most: Math.max(...sent),
    // How long it takes if one list needs one second
    time: way === 'one' ? steps : steps / n,
  }
}

// ——— A copy, a floor, or a slice for each card
export type Cut = 'copy' | 'floor' | 'slice'
export function cards(cut: Cut, size: number, n: number, pieces: number, yard: boolean) {
  const road = yard ? roads.yard : roads.street,
    work = 500,
    mem = cut === 'copy' ? size : size / n,
    talk =
      n < 2
        ? 0
        : cut === 'copy'
          ? ((2 * (n - 1)) / n) * (size / 4 / road) * 1000
          : cut === 'slice'
            ? (27 / road) * 1000
            : 2,
    // With floors, the upper ones wait at the beginning and the lower ones at the end.
    busy = (cut === 'floor' ? pieces / (pieces + n - 1) : 1) * (work / (work + talk))
  return { mem, fits: mem <= 80, talk, busy }
}

// ——— Seven customers in one workshop
export type Share = 'turns' | 'together' | 'walls'
export function guests(way: Share, loud: number) {
  const own = 5,
    quiet = way === 'turns' ? own + own * loud + 4 : way === 'together' ? own + 3 + loud * 0.9 : own + 7
  return {
    quiet,
    // How much of the hall is in use
    busy:
      way === 'turns' ? 0.45 : way === 'together' ? 0.9 : Math.min(1, 0.25 + 0.03 * Math.min(loud, 5)),
    down: way === 'together' ? 7 : 1,
  }
}

// ——— Halls go dark. Work since the last save is lost. All times in minutes
export const life = 50_800 * 60
export const saving = { store: 5, near: 1 / 3 }
export type Saving = keyof typeof saving
export const back = 4
export function useful(halls: number, every: number, save: number) {
  const gap = life / halls,
    lost = Math.min(1, (every / 2 + back) / gap)
  return {
    gap,
    saving: save / (every + save),
    lost,
    part: Math.max(0, (1 - lost) * (every / (every + save))),
  }
}
export type Hour = { from: number; to: number; is: 'work' | 'save' | 'lost' | 'back' }
export function day(halls: number, every: number, save: number, seed: number, length = 1440) {
  const roll = dice(seed),
    gap = life / halls,
    next = () => -Math.log(1 - roll() * 0.9999) * gap,
    out: Hour[] = []
  let t = 0,
    fall = next()
  while (t < length && out.length < 4000) {
    const work = t + every
    if (fall < work + save) {
      // Nothing of this stretch survives.
      out.push({ from: t, to: Math.max(t, fall), is: 'lost' })
      out.push({ from: fall, to: fall + back, is: 'back' })
      t = Math.max(t, fall) + back
      fall = t + next()
    } else {
      out.push({ from: t, to: work, is: 'work' }, { from: work, to: work + save, is: 'save' })
      t = work + save
    }
  }
  return out.map((h) => ({ ...h, to: Math.min(h.to, length) })).filter((h) => h.to > h.from)
}

// ——— The bill for a large training run
export type Hall = { billions: number; words: number; halls: number; fast: boolean; every: number }
export function bill(p: Hall) {
  const sums = 6 * p.billions * 1e9 * p.words * 1e12,
    talk = (p.fast ? 0.02 : 0.08) * Math.log2(p.halls / 8),
    u = useful(p.halls, p.every, saving.near),
    each = 989e12 * 0.4,
    seconds = (sums / (each * p.halls) / u.part) * (1 + talk),
    hours = (seconds / 3600) * p.halls,
    price = p.fast ? 2.4 : 2.1
  return {
    sums,
    days: seconds / 86400,
    cost: (hours * price) / 1e6,
    parts: {
      work: u.part / (1 + talk),
      talk: (u.part * talk) / (1 + talk),
      save: 1 - u.part,
    },
    gap: u.gap,
  }
}
